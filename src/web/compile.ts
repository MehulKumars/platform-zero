/** Turns the learner's files into code the preview can run. Used by the compile worker. */
import { Parser, parse } from 'acorn';
import jsx from 'acorn-jsx';
import { full } from 'acorn-walk';
import { transform } from 'sucrase';
import { INLINE } from './inline.ts';
import type { Compiled, Files, Kit } from './types.ts';

type Any = any; // eslint-disable-line
export class CompileError extends Error {
  file: string;
  line?: number;
  constructor(file: string, message: string, line?: number) {
    super(message);
    this.file = file;
    this.line = line;
  }
}

const PLAIN: [RegExp, string][] = [
  [/Unterminated JSX contents/, 'A JSX tag was opened but never closed.'],
  [/Expected corresponding JSX closing tag for <?([\w.]+)>?/, 'A closing tag is missing or in the wrong order. Expected </$1>.'],
  [/Unexpected token, expected "(.+?)"/, 'Something is missing here. Expected $1.'],
  [/Unterminated string constant|Unterminated template/, 'A string was opened but never closed.'],
  [/Unexpected token/, "This doesn't read as valid code. Check brackets, commas and quotes just before this point."],
];
const plain = (m: string) => {
  const s = m.replace(/^Error transforming [^:]+: /, '').replace(/\s*\(\d+:\d+\)\s*$/, '');
  for (const [re, to] of PLAIN) {
    const x = re.exec(s);
    if (x) return to.replace('$1', x[1] ?? '');
  }
  return s;
};

/** Adds a stop for loops that never end, and points location and history at the preview's own address bar. */
export function guard(code: string, file: string, share = false): string {
  let ast: Any;
  try {
    ast = parse(code, {
      ecmaVersion: 'latest',
      sourceType: 'script',
      allowReturnOutsideFunction: true,
      allowAwaitOutsideFunction: true,
      locations: true,
      allowHashBang: true,
    });
  } catch (e: Any) {
    throw new CompileError(file, plain(e.message), e.loc?.line);
  }
  const edits: [number, number, string][] = [],
    declared = new Set<string>(),
    skip = new Set<Any>();
  if (share)
    for (const n of ast.body) {
      if (n.type === 'VariableDeclaration' && n.kind !== 'var') edits.push([n.start, n.start + n.kind.length, 'var']);
      if (n.type === 'ClassDeclaration') edits.push([n.start, n.start, `var ${n.id.name}=`]);
    }
  full(ast, (n: Any) => {
    if (/^(For|While|DoWhile|ForIn|ForOf)Statement$/.test(n.type)) {
      if (n.body.type === 'BlockStatement') edits.push([n.body.start + 1, n.body.start + 1, '__pzL();']);
      else {
        edits.push([n.body.start, n.body.start, '{__pzL();']);
        edits.push([n.body.end, n.body.end, '}']);
      }
    }
    if (n.type === 'VariableDeclarator' && n.id.type === 'Identifier') {
      declared.add(n.id.name);
      skip.add(n.id);
    }
    if (/Function/.test(n.type))
      for (const p of n.params)
        full(p, (x: Any) => {
          if (x.type === 'Identifier') declared.add(x.name);
        });
    if (n.type === 'MemberExpression' && !n.computed) {
      skip.add(n.property);
      if (
        n.object.type === 'Identifier' &&
        ['window', 'document', 'globalThis', 'self'].includes(n.object.name) &&
        ['location', 'history'].includes(n.property.name)
      ) {
        edits.push([n.start, n.end, n.property.name === 'location' ? '__pzLocation' : '__pzHistory']);
        skip.add(n.object);
      }
    }
    if ((n.type === 'Property' || n.type === 'MethodDefinition' || n.type === 'PropertyDefinition') && !n.computed) {
      if (n.shorthand) skip.add(n.value);
      skip.add(n.key);
    }
  });
  full(ast, (n: Any) => {
    if (n.type === 'Identifier' && (n.name === 'location' || n.name === 'history') && !skip.has(n) && !declared.has(n.name))
      edits.push([n.start, n.end, n.name === 'location' ? '__pzLocation' : '__pzHistory']);
  });
  edits.sort((a, b) => b[0] - a[0] || b[1] - a[1]);
  let out = code;
  const seen = new Set<string>();
  for (const [a, b, s] of edits) {
    const k = `${a}:${b}:${s}`;
    if (seen.has(k) && a !== b) continue;
    seen.add(k);
    out = out.slice(0, a) + s + out.slice(b);
  }
  return out;
}
/** The fast compiler lets some broken JSX through, such as a wrong closing tag. A stricter parser reads it first. */
const Strict = Parser.extend(jsx());
function strictJsx(code: string, file: string, ts: boolean) {
  const src = ts ? transform(code, { transforms: ['jsx', 'typescript'], jsxRuntime: 'preserve', filePath: file }).code : code;
  Strict.parse(src, {
    ecmaVersion: 'latest',
    sourceType: 'module',
    locations: true,
    allowAwaitOutsideFunction: true,
    allowReturnOutsideFunction: true,
  });
}
export function toScript(code: string, file: string, opt: { ts?: boolean; jsx?: boolean; module?: boolean; share?: boolean } = {}): string {
  if (opt.module === false) return guard(code, file, opt.share);
  const transforms: Any[] = ['imports'];
  if (opt.ts) transforms.push('typescript');
  if (opt.jsx) transforms.push('jsx');
  try {
    if (opt.jsx) strictJsx(code, file, !!opt.ts);
    return guard(
      transform(code, {
        transforms,
        jsxRuntime: 'automatic',
        production: true,
        preserveDynamicImport: false,
        filePath: file,
        enableLegacyTypeScriptModuleInterop: false,
      }).code,
      file,
    );
  } catch (e: Any) {
    if (e instanceof CompileError) throw e;
    throw new CompileError(file, plain(e.message), e.loc?.line ?? Number(/\((\d+):\d+\)/.exec(e.message)?.[1]) ?? undefined);
  }
}
/** Marks functions that say 'use server' or 'use cache' so the Next.js model can register them. */
export function directives(code: string, file: string): string {
  const ast: Any = parse(code, {
      ecmaVersion: 'latest',
      sourceType: 'script',
      allowAwaitOutsideFunction: true,
      allowReturnOutsideFunction: true,
    }),
    edits: [number, string][] = [],
    body = ast.body
      .filter((x: Any) => x.type === 'ExpressionStatement' && x.expression.type === 'Literal')
      .map((x: Any) => x.expression.value),
    fileCache = body.some((x: Any) => String(x).startsWith('use cache'));
  let k = 0;
  const has = (n: Any, d: string) =>
    n.body?.type === 'BlockStatement' &&
    n.body.body.some((x: Any) => x.type === 'ExpressionStatement' && String(x.directive ?? '').startsWith(d));
  full(ast, (n: Any) => {
    if (!/^(FunctionDeclaration|FunctionExpression|ArrowFunctionExpression)$/.test(n.type)) return;
    const top = fileCache && n.type === 'FunctionDeclaration' && ast.body.includes(n) && n.async,
      w = has(n, 'use server')
        ? ['__pzAction(', ')']
        : has(n, 'use cache') || top
          ? ['__pzCache(', `, ${JSON.stringify(n.id?.name ?? `${file}:${++k}`)})`]
          : null;
    if (!w) return;
    if (n.type === 'FunctionDeclaration')
      edits.push([
        n.end,
        `;${n.id.name}=${w[0]}${n.id.name}${w[1]};${new RegExp(`exports\\.(\\w+) = ${n.id.name}\\b`).test(code) ? [...code.matchAll(new RegExp(`exports\\.(\\w+) = ${n.id.name}\\b`, 'g'))].map((m) => `exports.${m[1]}=${n.id.name};`).join('') : ''}`,
      ]);
    else {
      edits.push([n.start, w[0]]);
      edits.push([n.end, w[1]]);
    }
  });
  let out = code;
  for (const [at, s] of edits.sort((a, b) => b[0] - a[0])) out = out.slice(0, at) + s + out.slice(at);
  return out;
}
const hash = (s: string) => {
  let h = 5381;
  for (const c of s) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0;
  return h.toString(36).slice(0, 5);
};
export function cssModule(css: string, file: string) {
  const classes: Record<string, string> = {},
    h = hash(file);
  const out = css.replace(
    /(^|[\s,>+~(])((?:[\w-]*)(?:\.[A-Za-z_][\w-]*)+)(?=[^{};]*\{)/g,
    (_m, a: string, sel: string) => a + sel.replace(/\.([A-Za-z_][\w-]*)/g, (_x, c: string) => `.${(classes[c] ??= `${c}_${h}`)}`),
  );
  return { css: out, classes };
}

async function vueFile(src: string, file: string): Promise<{ code: string; css: string }> {
  const C: Any = await import('@vue/compiler-sfc/dist/compiler-sfc.esm-browser.js'),
    id = hash(file),
    { descriptor, errors } = C.parse(src, { filename: file });
  if (errors.length) throw new CompileError(file, errors[0].message, errors[0].loc?.start.line);
  const scoped = descriptor.styles.some((s: Any) => s.scoped),
    opts = { id, inlineTemplate: true, genDefaultAs: '__c', templateOptions: { scoped, id: `data-v-${id}` } };
  let code: string;
  try {
    if (descriptor.script || descriptor.scriptSetup) {
      code = C.compileScript(descriptor, opts).content;
      if (!descriptor.scriptSetup && descriptor.template) {
        const t = C.compileTemplate({ source: descriptor.template.content, filename: file, id, scoped });
        if (t.errors.length) throw t.errors[0];
        code += `\n${t.code.replace('export function render', 'function render')}\n__c.render = render;`;
      }
    } else {
      const t = C.compileTemplate({ source: descriptor.template.content, filename: file, id, scoped });
      if (t.errors.length) throw t.errors[0];
      code = `${t.code.replace('export function render', 'function render')}\nconst __c = { render };`;
    }
  } catch (e: Any) {
    throw new CompileError(file, String(e.message).split('\n')[0].replace('[@vue/compiler-sfc] ', ''), e.loc?.start?.line);
  }
  const css = descriptor.styles
    .map((s: Any) => C.compileStyle({ source: s.content, filename: file, id: `data-v-${id}`, scoped: s.scoped }).code)
    .join('\n');
  const name = file
    .split('/')
    .pop()!
    .replace(/\.vue$/, '');
  return {
    code: `${code}\n__c.__name ??= ${JSON.stringify(name)};${scoped ? `__c.__scopeId = "data-v-${id}";` : ''}\nexport default __c;`,
    css,
  };
}
async function svelteFile(src: string, file: string): Promise<{ code: string; css: string }> {
  const S: Any = await import('svelte/compiler');
  try {
    const r = /\.svelte\.[jt]s$/.test(file)
      ? S.compileModule(src, { filename: file, generate: 'client' })
      : S.compile(src, { filename: file, generate: 'client', css: 'external', dev: false });
    return { code: r.js.code, css: r.css?.code ?? '' };
  } catch (e: Any) {
    throw new CompileError(file, String(e.message).split('\n')[0], e.start?.line);
  }
}
/** Angular's own build adds metadata for input(), output() and friends. In the browser we add the same metadata ourselves. */
async function angularFile(src: string, file: string): Promise<string> {
  const ts: Any = (await import('typescript')).default;
  const add: Any = (ctx: Any) => (sf: Any) => {
    const f = ctx.factory;
    let used = false;
    const obj = (o: Record<string, Any>) =>
      f.createObjectLiteralExpression(
        Object.entries(o).map(([k, v]) =>
          f.createPropertyAssignment(
            k,
            typeof v === 'boolean' ? (v ? f.createTrue() : f.createFalse()) : typeof v === 'string' ? f.createStringLiteral(v) : v,
          ),
        ),
      );
    const dec = (n: string, ...a: Any[]) => {
      used = true;
      return f.createDecorator(f.createCallExpression(f.createPropertyAccessExpression(f.createIdentifier('__ng'), n), undefined, a));
    };
    const visit = (n: Any): Any => {
      if (ts.isPropertyDeclaration(n) && n.initializer && ts.isCallExpression(n.initializer) && ts.isIdentifier(n.name)) {
        const c = n.initializer,
          e = c.expression,
          name = ts.isIdentifier(e) ? e.text : ts.isPropertyAccessExpression(e) && ts.isIdentifier(e.expression) ? e.expression.text : '',
          required = ts.isPropertyAccessExpression(e) && e.name.text === 'required';
        const optArg = c.arguments[required ? 0 : 1],
          aliasP = optArg && ts.isObjectLiteralExpression(optArg) && optArg.properties.find((p: Any) => p.name?.text === 'alias'),
          alias = aliasP ? aliasP.initializer.text : n.name.text;
        let ds: Any[] = [];
        if (name === 'input') ds = [dec('Input', obj({ isSignal: true, alias, required, transform: f.createIdentifier('undefined') }))];
        else if (name === 'model')
          ds = [dec('Input', obj({ isSignal: true, alias, required })), dec('Output', f.createStringLiteral(`${alias}Change`))];
        else if (name === 'output') ds = [dec('Output', f.createStringLiteral(alias))];
        else if (['viewChild', 'viewChildren', 'contentChild', 'contentChildren'].includes(name))
          ds = [
            dec(
              name[0].toUpperCase() + name.slice(1),
              c.arguments[0],
              f.createObjectLiteralExpression([f.createPropertyAssignment('isSignal', f.createTrue())]),
            ),
          ];
        if (ds.length)
          return f.updatePropertyDeclaration(n, [...ds, ...(n.modifiers ?? [])], n.name, n.questionToken, n.type, n.initializer);
      }
      return ts.visitEachChild(n, visit, ctx);
    };
    const out = ts.visitEachChild(sf, visit, ctx);
    return used
      ? f.updateSourceFile(out, [
          f.createImportDeclaration(
            undefined,
            f.createImportClause(false, undefined, f.createNamespaceImport(f.createIdentifier('__ng'))),
            f.createStringLiteral('@angular/core'),
          ),
          ...out.statements,
        ])
      : out;
  };
  const r = ts.transpileModule(src, {
    fileName: file,
    reportDiagnostics: true,
    transformers: { before: [add] },
    compilerOptions: {
      module: ts.ModuleKind.ES2022,
      target: ts.ScriptTarget.ES2022,
      experimentalDecorators: true,
      emitDecoratorMetadata: false,
      useDefineForClassFields: false,
      verbatimModuleSyntax: false,
    },
  });
  const d = r.diagnostics?.[0];
  if (d)
    throw new CompileError(
      file,
      plain(ts.flattenDiagnosticMessageText(d.messageText, ' ')),
      d.file ? d.file.getLineAndCharacterOfPosition(d.start).line + 1 : undefined,
    );
  return r.outputText;
}

const LIB: [RegExp, string][] = [
  [/^react-dom\/server/, 'react-html'],
  [/^(react|react-dom)(\/|$)/, 'react'],
  [/^(react-router|zustand|@tanstack\/react-query)/, 'react-extra'],
  [/^zod$/, 'zod'],
  [/^vue$/, 'vue'],
  [/^svelte(\/|$)/, 'svelte'],
  [/^(@angular\/|rxjs)/, 'angular'],
  [/^(hono(\/|$)|@hono\/)/, 'hono'],
  [/^express$/, 'express'],
  [
    /^(node:)?(http|crypto|sqlite|buffer|events|stream|path|url|querystring|util|fs|fs\/promises|async_hooks|timers|timers\/promises|assert|assert\/strict)$/,
    'node',
  ],
];
/** Compiles every file. A syntax error stops at the first one and says where it is. */
export async function compile(files: Files, kit: Kit): Promise<Compiled> {
  const modules: Compiled['modules'] = {},
    libs = new Set<string>();
  if (kit === 'react' || kit === 'fullstack' || kit === 'next') libs.add('react');
  if (kit === 'vue') libs.add('vue');
  if (kit === 'svelte') libs.add('svelte');
  if (kit === 'angular') libs.add('angular');
  if (kit === 'next') libs.add('rsc').add('next');
  if (kit === 'next' && Object.values(files).some((f) => /['"]use cache/.test(f))) libs.add('react-html');
  /* A script the page loads with type=module is a module, whatever it looks like. */
  const asModule = new Set(
    Object.entries(files)
      .filter(([f]) => /\.html$/.test(f))
      .flatMap(([, s]) =>
        [...s.matchAll(/<script\b[^>]*>/gi)]
          .filter((m) => /type=["']module/i.test(m[0]))
          .map((m) => /\ssrc=["'](?:\.\/|\/)?([^"']+)/i.exec(m[0])?.[1] ?? ''),
      ),
  );
  const classic =
    kit === 'html' &&
    Object.entries(files).reduce(
      (n, [f, s]) =>
        n +
        (/\.html$/.test(f)
          ? [...s.matchAll(INLINE)].filter((m) => !/module/.test(m[1])).length
          : /\.js$/.test(f) && !asModule.has(f) && !/^\s*(import|export)\s/m.test(s)
            ? 1
            : 0),
      0,
    ) > 1;
  try {
    for (const [f, src] of Object.entries(files)) {
      const ext = /\.svelte\.[jt]s$/.test(f) ? 'svelte.js' : f.split('.').pop()!;
      let code = '';
      if (ext === 'css') {
        modules[f] = f.endsWith('.module.css') ? { code: '', ...cssModule(src, f) } : { code: '', css: src };
        if (/@import\s+["']tailwindcss/.test(src)) libs.add('tailwind');
        continue;
      }
      if (ext === 'json') {
        try {
          JSON.parse(src);
        } catch (e: Any) {
          throw new CompileError(f, `This isn't valid JSON: ${e.message}`);
        }
        modules[f] = { code: '' };
        continue;
      }
      if (ext === 'html' && kit === 'html') {
        let i = 0;
        for (const m of src.matchAll(INLINE)) {
          const n = `${f}#${i++}`;
          modules[n] = {
            code: toScript('\n'.repeat(src.slice(0, m.index).split('\n').length - 1) + m[2], f, {
              module: /module/.test(m[1]),
              share: classic,
            }),
          };
        }
        continue;
      }
      if (ext === 'vue') {
        const r = await vueFile(src, f);
        modules[f] = { code: (code = toScript(r.code, f, { ts: true })), css: r.css };
      } else if (ext === 'svelte' || ext === 'svelte.js') {
        const r = await svelteFile(src, f);
        modules[f] = { code: (code = toScript(r.code, f)), css: r.css };
      } else if (kit === 'angular' && ext === 'ts') modules[f] = { code: (code = toScript(await angularFile(src, f), f)) };
      else if (/^(m?js|jsx|ts|tsx)$/.test(ext)) {
        const mod = kit !== 'html' || /^\s*(import|export)\b/m.test(src) || asModule.has(f),
          dir = /^\s*(?:\/\/.*\n|\/\*[\s\S]*?\*\/|\s)*['"]use (client|server)['"]/.exec(src)?.[1];
        modules[f] = {
          code: (code = (kit === 'next' ? (c: string) => directives(c, f) : (c: string) => c)(
            toScript(src, f, {
              ts: ext === 'ts' || ext === 'tsx',
              jsx: ext === 'jsx' || ext === 'tsx' || (ext === 'js' && kit !== 'html'),
              module: mod,
              share: classic,
            }),
          )),
          client: dir === 'client',
          server: dir === 'server',
        };
      } else continue;
      for (const m of code.matchAll(/require\(['"]([^'"]+)['"]\)/g))
        for (const [re, l] of LIB)
          if (re.test(m[1])) {
            libs.add(l);
            if (/^(node:)?sqlite$/.test(m[1])) libs.add('sql');
          }
    }
    if (libs.has('express')) libs.add('node');
    return { modules, libs: [...libs] };
  } catch (e: Any) {
    if (e instanceof CompileError) return { modules, libs: [...libs], error: { file: e.file, line: e.line, message: e.message } };
    return { modules, libs: [...libs], error: { message: String(e?.message ?? e) } };
  }
}
