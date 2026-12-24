/** Turns a workspace into a project that runs on the learner's own machine. */
import { strToU8, zipSync } from 'fflate';
import type { Files, Kit } from './types.ts';

/** Versions the exported projects were tested with. Checked by tests/export.ts. */
export const VERSIONS: Record<string, string> = {
  react: '^19.3.1',
  'react-dom': '^19.3.1',
  vite: '^8.4.5',
  '@vitejs/plugin-react': '^6.4.0',
  'react-router': '^8.5.5',
  zustand: '^5.1.1',
  '@tanstack/react-query': '^5.108.9',
  zod: '^4.6.7',
  vue: '^3.5.48',
  '@vitejs/plugin-vue': '^6.0.0',
  svelte: '^5.63.0',
  '@sveltejs/vite-plugin-svelte': '^7.4.0',
  next: '^16.5.3',
  hono: '^5.0.5',
  '@hono/node-server': '^2.0.0',
  express: '^5.3.0',
  ws: '^8.18.0',
  tailwindcss: '^4.3.5',
  '@tailwindcss/vite': '^4.3.5',
  concurrently: '^10.1.0',
  '@angular/core': '^22.3.4',
  '@angular/common': '^22.3.4',
  '@angular/compiler': '^22.3.4',
  '@angular/platform-browser': '^22.3.4',
  '@angular/forms': '^22.3.4',
  rxjs: '^7.8.0',
  '@analogjs/vite-plugin-angular': '^3.2.1',
  '@angular/build': '^22.3.2',
  '@angular/compiler-cli': '^22.3.4',
  typescript: '~6.0.0',
};
const used = (files: Files) => {
  const out = new Set<string>();
  for (const [f, s] of Object.entries(files))
    if (/\.(jsx?|tsx?|mjs|vue|svelte)$/.test(f))
      for (const m of s.matchAll(/(?:from\s+|import\s*\(?\s*)['"]([^'"./][^'"]*)['"]/g)) {
        const n = m[1].startsWith('@') ? m[1].split('/').slice(0, 2).join('/') : m[1].split('/')[0];
        if (!n.startsWith('node:') && n in VERSIONS) out.add(n);
      }
  return [...out];
};
const pick = (names: string[]) => Object.fromEntries([...new Set(names)].sort().map((n) => [n, VERSIONS[n]]));

export function projectFiles(files: Files, kit: Kit, name: string, about = ''): Files {
  const slug =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'my-project';
  const deps = used(files),
    out: Files = { ...files },
    tw = Object.values(files).some((s) => /@import\s+["']tailwindcss/.test(s));
  const pkg = (scripts: Record<string, string>, d: string[], dev: string[]) => {
    out['package.json'] =
      JSON.stringify(
        {
          name: slug,
          private: true,
          version: '1.0.0',
          type: 'module',
          scripts,
          dependencies: pick(d),
          ...(dev.length ? { devDependencies: pick(dev) } : {}),
        },
        null,
        2,
      ) + '\n';
  };
  const html = (root: string, entry: string) =>
    `<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="utf-8" />\n    <meta name="viewport" content="width=device-width, initial-scale=1" />\n    <title>${name}</title>\n  </head>\n  <body>\n    ${root}\n    <script type="module" src="/${entry}"></script>\n  </body>\n</html>\n`;
  const entry = ['src/main.tsx', 'src/main.jsx', 'src/main.ts', 'src/main.js'].find((f) => f in files) ?? 'src/main.jsx';
  const api = 'server/index.js' in files || 'server/index.ts' in files || 'server.js' in files;
  const viteDev = { dev: 'vite', build: 'vite build', preview: 'vite preview' },
    serverFile = ['server/index.js', 'server/index.ts', 'server.js'].find((f) => f in files);
  let start = 'npm run dev';
  const config = (plugin: string, from: string, extra = '') => {
    out['vite.config.js'] =
      `import { defineConfig } from 'vite';\nimport ${plugin.replace(/\(.*$/, '').replace(/^\{?/, '')} from '${from}';\n${tw ? "import tailwindcss from '@tailwindcss/vite';\n" : ''}\nexport default defineConfig({\n  plugins: [${plugin}${tw ? ', tailwindcss()' : ''}],\n${api ? "  server: { proxy: { '/api': 'http://localhost:3000', '/ws': { target: 'ws://localhost:3000', ws: true } } },\n" : ''}${extra}});\n`;
  };
  /* A Hono app that only exports itself needs a file that starts it. */
  const starter = () => {
    if (!serverFile) return '';
    if (/export default (app|new Hono)/.test(files[serverFile]) && !/serve\(/.test(files[serverFile])) {
      out['start-server.js'] =
        `import { serve } from '@hono/node-server';\nimport app from './${serverFile}';\n\nserve({ fetch: app.fetch, port: 3000 }, () => console.log('Server on http://localhost:3000'));\n`;
      deps.push('@hono/node-server');
      return 'start-server.js';
    }
    return serverFile;
  };
  const scripts = (): Record<string, string> =>
    api
      ? {
          dev: 'concurrently -k "npm:dev:page" "npm:dev:server"',
          'dev:page': 'vite',
          'dev:server': `node --watch ${starter()}`,
          build: 'vite build',
        }
      : viteDev;
  /* A plain website is finished as it stands: no build step, every page and script stays where it is. */
  const pages = Object.keys(files).filter((f) => f.endsWith('.html')),
    plain = kit === 'html' && !tw && !deps.length && !Object.keys(files).some((f) => /\.[jt]sx$|\.ts$/.test(f));
  if (kit === 'html') {
    if (plain) pkg({ dev: 'vite' }, [], ['vite']);
    else {
      out['vite.config.js'] =
        `import { defineConfig } from 'vite';\n${tw ? "import tailwindcss from '@tailwindcss/vite';\n" : ''}\nexport default defineConfig({\n${tw ? '  plugins: [tailwindcss()],\n' : ''}  // Every page of the site, so the build includes them all.\n  build: { rollupOptions: { input: ${JSON.stringify(pages).replaceAll('"', "'").replaceAll("','", "', '")} } },\n});\n`;
      pkg(viteDev, deps, ['vite', ...(tw ? ['tailwindcss', '@tailwindcss/vite'] : [])]);
    }
  }
  /* Files the page asks for by address (pictures, data) belong in public/, or a build would leave them behind. */
  if (!plain && kit !== 'api') {
    const code = Object.entries(files).filter(([f]) => /\.(jsx?|tsx?|mjs|vue|svelte|css|html)$/.test(f));
    for (const f of Object.keys(files)) {
      if (/^(public|server)\/|\.(jsx?|tsx?|mjs|vue|svelte|css|html|md|db)$|(^|\/)\.|^(package|tsconfig|jsconfig)/.test(f)) continue;
      const base = f
        .split('/')
        .at(-1)!
        .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (code.some(([, t]) => new RegExp(`(from|import|import\\()\\s*['"][^'"]*${base}|url\\(['"]?[^)'"]*${base}`).test(t))) continue;
      out[`public/${f}`] = files[f];
      delete out[f];
    }
  }
  if (kit === 'react' || kit === 'fullstack') {
    const s = scripts();
    out['index.html'] ??= html('<div id="root"></div>', entry);
    config('react()', '@vitejs/plugin-react');
    pkg(
      s,
      ['react', 'react-dom', ...deps],
      ['vite', '@vitejs/plugin-react', ...(tw ? ['tailwindcss', '@tailwindcss/vite'] : []), ...(api ? ['concurrently'] : [])],
    );
  }
  if (kit === 'vue') {
    const s = scripts();
    out['index.html'] ??= html('<div id="app"></div>', entry);
    config('vue()', '@vitejs/plugin-vue');
    pkg(s, ['vue', ...deps], ['vite', '@vitejs/plugin-vue', ...(api ? ['concurrently'] : [])]);
  }
  if (kit === 'svelte') {
    const s = scripts();
    out['index.html'] ??= html('<div id="app"></div>', entry);
    config('svelte()', '@sveltejs/vite-plugin-svelte');
    out['vite.config.js'] = out['vite.config.js'].replace('import svelte from', 'import { svelte } from');
    pkg(
      s,
      deps.filter((d) => d !== 'svelte'),
      ['vite', 'svelte', '@sveltejs/vite-plugin-svelte', ...(api ? ['concurrently'] : [])],
    );
  }
  if (kit === 'angular') {
    out['index.html'] ??= html('<app-root></app-root>', entry);
    config('angular()', '@analogjs/vite-plugin-angular');
    out['tsconfig.json'] =
      JSON.stringify(
        {
          compilerOptions: {
            target: 'ES2022',
            module: 'ES2022',
            moduleResolution: 'bundler',
            strict: true,
            experimentalDecorators: true,
            skipLibCheck: true,
            lib: ['ES2022', 'DOM'],
            types: [],
          },
          include: ['src'],
        },
        null,
        2,
      ) + '\n';
    out['tsconfig.app.json'] = JSON.stringify({ extends: './tsconfig.json', files: [entry], include: ['src/**/*.ts'] }, null, 2) + '\n';
    pkg(
      viteDev,
      ['@angular/core', '@angular/common', '@angular/compiler', '@angular/platform-browser', '@angular/forms', 'rxjs', ...deps],
      ['vite', '@analogjs/vite-plugin-angular', '@angular/build', '@angular/compiler-cli', 'typescript'],
    );
  }
  if (kit === 'next') {
    if (Object.values(files).some((s) => /['"]use cache/.test(s))) out['next.config.mjs'] = 'export default { cacheComponents: true };\n';
    out['jsconfig.json'] = JSON.stringify({ compilerOptions: { paths: { '@/*': ['./*'] } } }, null, 2) + '\n';
    pkg({ dev: 'next dev', build: 'next build', start: 'next start' }, ['next', 'react', 'react-dom', ...deps], tw ? ['tailwindcss'] : []);
  }
  if (kit === 'api') {
    const s = starter();
    pkg({ dev: `node --watch ${s}`, start: `node ${s}` }, deps, []);
  }
  out['.gitignore'] = 'node_modules\ndist\n.next\n.env\n*.db\n';
  if ('.env' in files) {
    out['.env.example'] = files['.env'].replace(/=.*/g, '=');
    const p = JSON.parse(out['package.json']);
    for (const k of Object.keys(p.scripts)) p.scripts[k] = p.scripts[k].replace(/^node /, 'node --env-file=.env ');
    out['package.json'] = JSON.stringify(p, null, 2) + '\n';
  }
  const online = plain
    ? 'There is nothing to build. Upload this folder as it is to any static host, such as GitHub Pages or Cloudflare Pages.'
    : kit === 'next' || kit === 'api' || api
      ? `This needs a host that runs Node.js. ${kit === 'api' ? 'Start it with `npm start`.' : kit === 'next' ? 'Run `npm run build`, then `npm start`.' : 'Run `npm run build`, serve the `dist` folder, and send `/api` to the server.'} SQLite keeps its data in a file, so choose a host with a disk that survives restarts, or move to a hosted database.`
      : 'Run `npm run build` and upload the `dist` folder to any static host.';
  out['README.md'] ??=
    `# ${name}\n\n${about ? `${about}\n\n` : ''}## Run it\n\nYou need Node.js 24 or newer.\n\n\`\`\`sh\nnpm install\n${start}\n\`\`\`\n\n## Put it online\n\n${online}\n\nBuilt while learning on Platform Zero.\n`;
  return out;
}
export const zip = (files: Files, folder: string): Blob =>
  new Blob([zipSync(Object.fromEntries(Object.entries(files).map(([f, s]) => [`${folder}/${f}`, strToU8(s)])), { level: 6 }) as BlobPart], {
    type: 'application/zip',
  });
export function download(blob: Blob, name: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
