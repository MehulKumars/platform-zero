/** The page studio: a tree of elements, the HTML and CSS it stands for, and a critic that explains design problems. */
export type Kind =
  | 'page'
  | 'header'
  | 'nav'
  | 'main'
  | 'section'
  | 'article'
  | 'footer'
  | 'aside'
  | 'box'
  | 'form'
  | 'list'
  | 'heading'
  | 'text'
  | 'link'
  | 'button'
  | 'image'
  | 'field'
  | 'choice'
  | 'badge'
  | 'divider';
export interface Node {
  id: string;
  kind: Kind;
  text?: string;
  props: Record<string, string>;
  kids: Node[];
}

export interface KindInfo {
  name: string;
  tag: string;
  group: 'Structure' | 'Layout' | 'Words' | 'Actions' | 'Media and input';
  about: string;
  holds?: boolean;
  text?: string;
  props: string[];
  start?: Record<string, string>;
  kids?: () => Node[];
}
const BOX = ['layout', 'gap', 'padding', 'align', 'justify', 'columns', 'fill', 'corner', 'border', 'width'];
export const KINDS: Record<Kind, KindInfo> = {
  page: { name: 'Page', tag: 'body', group: 'Structure', about: 'The whole page.', holds: true, props: ['gap', 'padding', 'fill'] },
  header: {
    name: 'Header',
    tag: 'header',
    group: 'Structure',
    about: 'The top of the site: its name and main links. Usually one per page.',
    holds: true,
    props: BOX,
    start: { layout: 'row', justify: 'between', align: 'center', padding: '4', gap: '4' },
  },
  nav: {
    name: 'Navigation',
    tag: 'nav',
    group: 'Structure',
    about: 'A group of links to the main places. Screen readers can jump straight to it.',
    holds: true,
    props: BOX,
    start: { layout: 'row', gap: '4' },
  },
  main: {
    name: 'Main',
    tag: 'main',
    group: 'Structure',
    about: 'What this page is for. Exactly one per page.',
    holds: true,
    props: BOX,
    start: { gap: '6', padding: '4' },
  },
  section: {
    name: 'Section',
    tag: 'section',
    group: 'Structure',
    about: 'A part of the page with its own heading.',
    holds: true,
    props: BOX,
    start: { gap: '3' },
  },
  article: {
    name: 'Card',
    tag: 'article',
    group: 'Structure',
    about: 'Something that makes sense on its own: a product, a post, a room.',
    holds: true,
    props: BOX,
    start: { gap: '2', padding: '4', border: 'line', corner: 'medium' },
  },
  aside: {
    name: 'Aside',
    tag: 'aside',
    group: 'Structure',
    about: 'Related, but not the main point: tips, filters, related links.',
    holds: true,
    props: BOX,
    start: { gap: '2', padding: '3' },
  },
  footer: {
    name: 'Footer',
    tag: 'footer',
    group: 'Structure',
    about: 'The end of the page: contact, legal, small links.',
    holds: true,
    props: BOX,
    start: { layout: 'row', gap: '4', padding: '4' },
  },
  box: {
    name: 'Group',
    tag: 'div',
    group: 'Layout',
    about: 'Holds things together so you can line them up. It has no meaning of its own.',
    holds: true,
    props: BOX,
    start: { layout: 'row', gap: '3' },
  },
  form: {
    name: 'Form',
    tag: 'form',
    group: 'Layout',
    about: 'Fields and a button that sends them.',
    holds: true,
    props: BOX,
    start: { gap: '3' },
  },
  list: {
    name: 'List',
    tag: 'ul',
    group: 'Layout',
    about: 'Several things of the same kind. Screen readers say how many there are.',
    holds: true,
    props: BOX,
    start: { gap: '2' },
  },
  heading: {
    name: 'Heading',
    tag: 'h2',
    group: 'Words',
    about: 'Names what follows. Levels go 1, 2, 3 without skipping.',
    text: 'A clear heading',
    props: ['level', 'size', 'tone', 'weight'],
    start: { level: '2' },
  },
  text: {
    name: 'Text',
    tag: 'p',
    group: 'Words',
    about: 'A paragraph.',
    text: 'Say one useful thing here.',
    props: ['size', 'tone', 'weight', 'width'],
  },
  badge: { name: 'Badge', tag: 'span', group: 'Words', about: 'One or two words about status.', text: 'New', props: ['tone'] },
  link: {
    name: 'Link',
    tag: 'a',
    group: 'Actions',
    about: 'Goes somewhere.',
    text: 'Read more',
    props: ['to', 'tone', 'size'],
    start: { to: '#' },
  },
  button: {
    name: 'Button',
    tag: 'button',
    group: 'Actions',
    about: 'Does something. One main button per view.',
    text: 'Save',
    props: ['look', 'size'],
    start: { look: 'main' },
  },
  image: {
    name: 'Image',
    tag: 'img',
    group: 'Media and input',
    about: "A picture, with words for people who can't see it.",
    props: ['alt', 'ratio', 'corner'],
    start: { alt: '', ratio: 'wide' },
  },
  field: {
    name: 'Text field',
    tag: 'input',
    group: 'Media and input',
    about: 'A box to type in, with its label.',
    text: 'Email',
    props: ['type', 'hint', 'required', 'labelled'],
    start: { type: 'text', labelled: 'yes' },
  },
  choice: {
    name: 'Checkbox',
    tag: 'input',
    group: 'Media and input',
    about: 'A yes or no, with its label.',
    text: 'Remember me',
    props: ['labelled'],
    start: { labelled: 'yes' },
  },
  divider: { name: 'Divider', tag: 'hr', group: 'Layout', about: 'A thin line between two topics.', props: [] },
};
export const PROPS: Record<string, { name: string; about: string; options?: [string, string][]; free?: boolean }> = {
  layout: {
    name: 'Direction',
    about: 'Which way the things inside run.',
    options: [
      ['column', 'Down'],
      ['row', 'Across'],
      ['grid', 'Grid'],
    ],
  },
  columns: {
    name: 'Columns',
    about: 'How a grid divides its space.',
    options: [
      ['2', '2'],
      ['3', '3'],
      ['4', '4'],
      ['auto', 'As many as fit'],
    ],
  },
  gap: {
    name: 'Space between',
    about: 'Space between the things inside.',
    options: [
      ['0', '0'],
      ['1', '4'],
      ['2', '8'],
      ['3', '12'],
      ['4', '16'],
      ['5', '24'],
      ['6', '32'],
      ['7', '48'],
    ],
  },
  padding: {
    name: 'Space inside',
    about: "Space between the edge and what's inside.",
    options: [
      ['0', '0'],
      ['1', '4'],
      ['2', '8'],
      ['3', '12'],
      ['4', '16'],
      ['5', '24'],
      ['6', '32'],
      ['7', '48'],
    ],
  },
  align: {
    name: 'Line up',
    about: 'Lines things up across the direction they run.',
    options: [
      ['stretch', 'Fill'],
      ['start', 'Start'],
      ['center', 'Centre'],
      ['end', 'End'],
    ],
  },
  justify: {
    name: 'Spread',
    about: 'Where the spare space goes.',
    options: [
      ['start', 'Start'],
      ['center', 'Centre'],
      ['end', 'End'],
      ['between', 'Push apart'],
    ],
  },
  width: {
    name: 'Width',
    about: 'How wide it may grow.',
    options: [
      ['full', 'Full'],
      ['page', 'Page'],
      ['read', 'Reading'],
      ['form', 'Form'],
    ],
  },
  fill: {
    name: 'Background',
    about: 'The colour behind.',
    options: [
      ['none', 'None'],
      ['soft', 'Soft'],
      ['brand', 'Brand'],
      ['dark', 'Dark'],
    ],
  },
  border: {
    name: 'Border',
    about: 'A line around it.',
    options: [
      ['none', 'None'],
      ['line', 'Line'],
    ],
  },
  corner: {
    name: 'Corners',
    about: 'How round the corners are.',
    options: [
      ['none', 'Square'],
      ['small', 'Small'],
      ['medium', 'Medium'],
      ['round', 'Round'],
    ],
  },
  level: {
    name: 'Level',
    about: 'Its place in the outline, not its size.',
    options: [
      ['1', '1'],
      ['2', '2'],
      ['3', '3'],
      ['4', '4'],
    ],
  },
  size: {
    name: 'Size',
    about: 'From the type scale.',
    options: [
      ['1', '14'],
      ['2', '16'],
      ['3', '20'],
      ['4', '25'],
      ['5', '31'],
      ['6', '39'],
      ['7', '49'],
    ],
  },
  weight: {
    name: 'Weight',
    about: 'How heavy the letters are.',
    options: [
      ['normal', 'Normal'],
      ['medium', 'Medium'],
      ['bold', 'Bold'],
    ],
  },
  tone: {
    name: 'Colour',
    about: 'What the colour says.',
    options: [
      ['normal', 'Normal'],
      ['quiet', 'Quiet'],
      ['faint', 'Faint'],
      ['brand', 'Brand'],
      ['good', 'Good'],
      ['bad', 'Bad'],
      ['light', 'Light'],
    ],
  },
  look: {
    name: 'Importance',
    about: 'How much attention it asks for.',
    options: [
      ['main', 'Main'],
      ['second', 'Second'],
      ['plain', 'Plain'],
      ['danger', 'Danger'],
    ],
  },
  type: {
    name: 'Kind',
    about: 'Decides the keyboard on a phone and the built-in checks.',
    options: [
      ['text', 'Text'],
      ['email', 'Email'],
      ['tel', 'Phone'],
      ['number', 'Number'],
      ['date', 'Date'],
      ['password', 'Password'],
      ['search', 'Search'],
    ],
  },
  ratio: {
    name: 'Shape',
    about: 'Width against height.',
    options: [
      ['wide', '16:9'],
      ['photo', '4:3'],
      ['square', '1:1'],
      ['small', 'Small square'],
    ],
  },
  required: {
    name: 'Required',
    about: 'Must be filled in.',
    options: [
      ['no', 'No'],
      ['yes', 'Yes'],
    ],
  },
  labelled: {
    name: 'Label',
    about: 'A visible label, or only grey text that vanishes while typing.',
    options: [
      ['yes', 'Visible'],
      ['no', 'Placeholder only'],
    ],
  },
  alt: { name: 'Words for the picture', about: "What the picture shows. Leave it empty only if it's pure decoration.", free: true },
  to: { name: 'Goes to', about: 'The address.', free: true },
  hint: { name: 'Hint', about: 'A short example or rule under the label.', free: true },
};

let n = 0;
const uid = () => `n${++n}`;
export const make = (kind: Kind, text?: string, props: Record<string, string> = {}, kids: Node[] = []): Node => ({
  id: uid(),
  kind,
  text: text ?? KINDS[kind].text,
  props: { ...KINDS[kind].start, ...props },
  kids,
});

/* ---------- the text form used in lessons ---------- */
export function parse(src: string): Node {
  const root: Node = { id: uid(), kind: 'page', props: {}, kids: [] },
    stack: [number, Node][] = [[-1, root]];
  for (const raw of src.split('\n')) {
    if (!raw.trim()) continue;
    const depth = raw.length - raw.trimStart().length,
      m = /^(\w+)(?: "((?:[^"\\]|\\.)*)")?((?: \w+=(?:"[^"]*"|\S+))*)\s*$/.exec(raw.trim());
    if (!m) throw new Error(`can't read this line: ${raw}`);
    if (!(m[1] in KINDS)) throw new Error(`unknown element "${m[1]}"`);
    const props: Record<string, string> = {};
    for (const p of m[3].matchAll(/(\w+)=("[^"]*"|\S+)/g)) {
      const k = p[1],
        v = p[2].replace(/^"|"$/g, '');
      if (!(k in PROPS)) throw new Error(`unknown setting "${k}"`);
      const o = PROPS[k].options;
      if (o && !o.some(([x]) => x === v)) throw new Error(`${k} can't be "${v}". Use ${o.map((x) => x[0]).join(', ')}`);
      if (!KINDS[m[1] as Kind].props.includes(k)) throw new Error(`${m[1]} has no "${k}"`);
      props[k] = v;
    }
    if (m[1] === 'page') {
      Object.assign(root.props, props);
      stack.length = 1;
      stack[0][0] = depth;
      continue;
    }
    while (stack.length > 1 && stack[stack.length - 1][0] >= depth) stack.pop();
    const parent = stack[stack.length - 1][1];
    if (!KINDS[parent.kind].holds) throw new Error(`${parent.kind} can't hold other elements`);
    const node = make(m[1] as Kind, m[2]?.replace(/\\"/g, '"'), props);
    parent.kids.push(node);
    stack.push([depth, node]);
  }
  return root;
}
export const write = (root: Node): string => {
  const line = (x: Node, d: number): string =>
    `${'  '.repeat(d)}${x.kind}${x.text !== undefined ? ` "${x.text.replace(/"/g, '\\"')}"` : ''}${Object.entries(x.props)
      .filter(([k, v]) => KINDS[x.kind].start?.[k] !== v)
      .map(([k, v]) => ` ${k}=${/^\S+$/.test(v) ? v : `"${v}"`}`)
      .join('')}\n${x.kids.map((k) => line(k, d + 1)).join('')}`;
  return (Object.keys(root.props).length ? line({ ...root, kids: [] }, 0) : '') + root.kids.map((k) => line(k, 0)).join('');
};

/* ---------- editing ---------- */
export const find = (root: Node, id: string): Node | undefined =>
  root.id === id ? root : root.kids.reduce<Node | undefined>((a, k) => a ?? find(k, id), undefined);
export const parentOf = (root: Node, id: string): Node | undefined =>
  root.kids.some((k) => k.id === id) ? root : root.kids.reduce<Node | undefined>((a, k) => a ?? parentOf(k, id), undefined);
export const update = (root: Node, id: string, f: (x: Node) => Node): Node =>
  root.id === id ? f(root) : root.kids.length ? { ...root, kids: root.kids.map((k) => update(k, id, f)) } : root;
export const remove = (root: Node, id: string): Node => ({ ...root, kids: root.kids.filter((k) => k.id !== id).map((k) => remove(k, id)) });
export const insert = (root: Node, parent: string, at: number, x: Node): Node =>
  update(root, parent, (p) => ({ ...p, kids: [...p.kids.slice(0, at), x, ...p.kids.slice(at)] }));
export function move(root: Node, id: string, parent: string, at: number): Node {
  const x = find(root, id),
    from = parentOf(root, id);
  if (!x || !from || find(x, parent)) return root;
  const i = from.kids.findIndex((k) => k.id === id);
  return insert(remove(root, id), parent, from.id === parent && i < at ? at - 1 : at, x);
}
export const copy = (x: Node): Node => ({ ...x, id: uid(), props: { ...x.props }, kids: x.kids.map(copy) });
export const walk = (root: Node, f: (x: Node, up: Node[]) => void, up: Node[] = []): void => {
  f(root, up);
  for (const k of root.kids) walk(k, f, [...up, root]);
};

/* ---------- the page it stands for ---------- */
const SPACE = ['0', '4px', '8px', '12px', '16px', '24px', '32px', '48px'],
  SIZE = ['', '0.875rem', '1rem', '1.25rem', '1.563rem', '1.953rem', '2.441rem', '3.052rem'],
  HSIZE: Record<string, string> = { 1: '6', 2: '4', 3: '3', 4: '2' };
export const COLOR = {
  page: '#ffffff',
  soft: '#f1f4f8',
  brand: '#1f5fbf',
  dark: '#1d2733',
  ink: '#1f2933',
  quiet: '#556070',
  faint: '#a9b2bd',
  good: '#1f6f43',
  bad: '#b3261e',
  light: '#ffffff',
};
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function rules(x: Node): string[] {
  const p = x.props,
    r: string[] = [],
    holds = KINDS[x.kind].holds;
  if (holds) {
    if (p.layout === 'grid')
      r.push(
        'display: grid',
        `grid-template-columns: ${p.columns === 'auto' ? 'repeat(auto-fit, minmax(14rem, 1fr))' : `repeat(${p.columns ?? '2'}, 1fr)`}`,
      );
    else r.push('display: flex', ...(p.layout === 'row' ? ['flex-wrap: wrap'] : ['flex-direction: column']));
    if (p.gap && p.gap !== '0') r.push(`gap: ${SPACE[+p.gap]}`);
    if (p.padding && p.padding !== '0') r.push(`padding: ${SPACE[+p.padding]}`);
    if (p.align && p.align !== 'stretch') r.push(`align-items: ${p.align === 'center' ? 'center' : `flex-${p.align}`}`);
    if (p.justify && p.justify !== 'start')
      r.push(`justify-content: ${p.justify === 'between' ? 'space-between' : p.justify === 'center' ? 'center' : 'flex-end'}`);
    if (p.fill === 'soft') r.push(`background: ${COLOR.soft}`);
    if (p.fill === 'brand') r.push(`background: ${COLOR.brand}`, 'color: white');
    if (p.fill === 'dark') r.push(`background: ${COLOR.dark}`, 'color: white');
    if (p.border === 'line') r.push('border: 1px solid #ccd4dd');
  }
  if (p.corner && p.corner !== 'none') r.push(`border-radius: ${{ small: '4px', medium: '10px', round: '999px' }[p.corner]}`);
  if (p.width && p.width !== 'full')
    r.push(
      `max-width: ${{ page: '70rem', read: '40rem', form: '24rem' }[p.width]}`,
      ...(holds ? ['width: 100%', 'margin-inline: auto'] : []),
    );
  if (x.kind === 'heading') r.push(`font-size: ${SIZE[+(p.size ?? HSIZE[p.level ?? '2'])]}`);
  else if (p.size) r.push(`font-size: ${SIZE[+p.size]}`);
  if (p.weight) r.push(`font-weight: ${{ normal: 400, medium: 500, bold: 700 }[p.weight]}`);
  if (p.tone && p.tone !== 'normal' && x.kind !== 'badge') r.push(`color: ${COLOR[p.tone as keyof typeof COLOR]}`);
  if (x.kind === 'badge')
    r.push(
      `color: ${COLOR[({ normal: 'ink', quiet: 'quiet', faint: 'faint', brand: 'brand', good: 'good', bad: 'bad', light: 'light' } as const)[(p.tone ?? 'normal') as 'normal']]}`,
    );
  if (x.kind === 'image')
    r.push(
      ...(p.ratio === 'small'
        ? ['width: 64px', 'aspect-ratio: 1']
        : ['width: 100%', `aspect-ratio: ${{ wide: '16 / 9', photo: '4 / 3', square: '1' }[p.ratio ?? 'wide'] ?? '16 / 9'}`]),
    );
  return r;
}
export const BASE = `* { box-sizing: border-box; margin: 0; }
body { font: 1rem/1.5 system-ui, sans-serif; color: ${COLOR.ink}; background: ${COLOR.page}; }
h1, h2, h3, h4 { line-height: 1.2; }
ul { list-style: none; padding: 0; }
a { color: ${COLOR.brand}; }
img { display: block; object-fit: cover; background: #dbe3ec; }
hr { width: 100%; border: 0; border-top: 1px solid #ccd4dd; }
button { font: inherit; font-weight: 600; min-height: 44px; padding: 8px 18px; border: 1px solid transparent; border-radius: 8px; cursor: pointer; }
.main { background: ${COLOR.brand}; color: white; }
.second { background: white; color: ${COLOR.brand}; border-color: ${COLOR.brand}; }
.plain { background: none; color: ${COLOR.brand}; }
.danger { background: ${COLOR.bad}; color: white; }
.badge { align-self: start; font-size: 0.875rem; font-weight: 600; padding: 2px 10px; border-radius: 999px; background: #eef2f7; }
.field { display: grid; gap: 4px; }
.field input { font: inherit; min-height: 44px; padding: 8px 12px; border: 1px solid #7b8794; border-radius: 6px; }
.field small { color: ${COLOR.quiet}; }
.choice { display: flex; gap: 8px; align-items: center; }`;
const PIC = (w: number, h: number) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><rect width="100%" height="100%" fill="#dbe3ec"/><circle cx="${w * 0.72}" cy="${h * 0.3}" r="${h * 0.11}" fill="#f6d98b"/><path d="M0 ${h * 0.85}L${w * 0.3} ${h * 0.45}L${w * 0.52} ${h * 0.7}L${w * 0.7} ${h * 0.52}L${w} ${h * 0.82}V${h}H0z" fill="#9db1c7"/></svg>`)}`;
export interface Shown {
  tag: string;
  cls: string;
  attrs: Record<string, string>;
  text?: string;
}
/** What one element becomes. Lists wrap each child in <li>. */
export function names(root: Node): Map<string, string> {
  const used = new Map<string, number>(),
    out = new Map<string, string>();
  walk(root, (x) => {
    if (x.kind === 'page') return;
    const base = x.kind === 'article' ? 'card' : x.kind === 'box' ? 'group' : x.kind,
      k = used.get(base) ?? 0;
    used.set(base, k + 1);
    out.set(x.id, `${base}-${k + 1}`);
  });
  return out;
}
export function toHtml(root: Node, title = 'My page'): { html: string; css: string } {
  const cls = names(root),
    css: string[] = [BASE],
    bodyRules = rules({ ...root, props: { ...root.props } }).filter((r) => !/^(display|flex)/.test(r) || root.props.gap);
  css.push(
    `body { min-height: 100vh; ${['display: flex', 'flex-direction: column', ...bodyRules.filter((r) => !/^(display|flex)/.test(r))].join('; ')}; }`,
  );
  /* Elements that look the same share one class, the way a person would write it. */
  const byRule = new Map<string, string>(),
    classOf = (x: Node): string => {
      const r = rules(x).join('; ');
      if (!r) return '';
      const k = `${x.kind}|${r}`,
        have = byRule.get(k);
      if (have) return have;
      const c = cls.get(x.id)!;
      byRule.set(k, c);
      css.push(`.${c} { ${r}; }`);
      return c;
    };
  const out = (x: Node, d: number, inList = false): string => {
    const pad = '  '.repeat(d),
      p = x.props,
      t = esc(x.text ?? ''),
      c = classOf(x),
      k = (extra = '') => {
        const s = [extra, c].filter(Boolean).join(' ');
        return s ? ` class="${s}"` : '';
      };
    const id = cls.get(x.id);
    let s: string;
    if (x.kind === 'heading') s = `<h${p.level ?? 2}${k()}>${t}</h${p.level ?? 2}>`;
    else if (x.kind === 'text') s = `<p${k()}>${t}</p>`;
    else if (x.kind === 'badge') s = `<span${k('badge')}>${t}</span>`;
    else if (x.kind === 'link') s = `<a href="${esc(p.to || '#')}"${k()}>${t}</a>`;
    else if (x.kind === 'button') s = `<button${k(p.look ?? 'main')}>${t}</button>`;
    else if (x.kind === 'divider') s = '<hr>';
    else if (x.kind === 'image') {
      const [w, h] = { wide: [640, 360], photo: [640, 480], square: [480, 480], small: [64, 64] }[p.ratio ?? 'wide'] ?? [640, 360];
      s = `<img src="${PIC(w, h)}" alt="${esc(p.alt ?? '')}" width="${w}" height="${h}"${k()}>`;
    } else if (x.kind === 'field') {
      const nm = (x.text ?? 'field').toLowerCase().replace(/\W+/g, '-'),
        inp = `<input id="${id}" name="${nm}" type="${p.type ?? 'text'}"${p.required === 'yes' ? ' required' : ''}`;
      s =
        p.labelled === 'no'
          ? `<div class="field"><input name="${nm}" type="${p.type ?? 'text'}" placeholder="${t}"${p.required === 'yes' ? ' required' : ''}></div>`
          : `<div class="field"><label for="${id}">${t}</label>${p.hint ? `<small id="${id}-hint">${esc(p.hint)}</small>` : ''}${inp}${p.hint ? ` aria-describedby="${id}-hint"` : ''}></div>`;
    } else if (x.kind === 'choice')
      s =
        p.labelled === 'no'
          ? `<div class="choice"><input type="checkbox"><span>${t}</span></div>`
          : `<label class="choice"><input type="checkbox" name="${(x.text ?? '').toLowerCase().replace(/\W+/g, '-')}"> ${t}</label>`;
    else {
      const tag = KINDS[x.kind].tag;
      s = x.kids.length
        ? `<${tag}${k()}>\n${x.kids.map((y) => out(y, d + 1, x.kind === 'list')).join('\n')}\n${pad}</${tag}>`
        : `<${tag}${k()}></${tag}>`;
    }
    return inList ? `${pad}<li>${s}</li>` : pad + s;
  };
  const body = root.kids.map((x) => out(x, 2)).join('\n');
  return {
    html: `<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="utf-8">\n    <meta name="viewport" content="width=device-width, initial-scale=1">\n    <title>${esc(title)}</title>\n    <link rel="stylesheet" href="style.css">\n  </head>\n  <body>\n${body}\n  </body>\n</html>\n`,
    css: css.join('\n') + '\n',
  };
}
export { rules, PIC };

/* ---------- the critic ---------- */
export const contrast = (a: string, b: string) => {
  const l = (h: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const v = parseInt(h.slice(i, i + 2), 16) / 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [x, y] = [l(a), l(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
export interface Note {
  id?: string;
  level: 'fix' | 'consider';
  title: string;
  why: string;
}
/** Looks at the page the way a reviewer would. "fix" is a real barrier for someone. "consider" is judgement. */
export function critique(root: Node): Note[] {
  const out: Note[] = [],
    add = (level: Note['level'], title: string, why: string, id?: string) => out.push({ level, title, why, id });
  const count = (k: Kind) => {
    let c = 0;
    walk(root, (x) => {
      if (x.kind === k) c++;
    });
    return c;
  };
  if (!root.kids.length)
    return [
      {
        level: 'consider',
        title: 'The page is empty',
        why: 'Start with what the visitor came for. One heading that says it is a good first element.',
      },
    ];
  const heads: Node[] = [];
  walk(root, (x) => {
    if (x.kind === 'heading') heads.push(x);
  });
  const h1 = heads.filter((x) => (x.props.level ?? '2') === '1').length;
  if (!h1) add('fix', 'No level 1 heading', 'People using a screen reader jump to it first to learn what the page is about.');
  if (h1 > 1) add('consider', 'More than one level 1 heading', 'With two main headings, neither is the main one.');
  heads.reduce((prev, x) => {
    const l = +(x.props.level ?? '2');
    if (prev && l > prev + 1)
      add(
        'fix',
        `Heading level jumps from ${prev} to ${l}`,
        'The outline has a gap, as if a chapter were missing. Choose the level by structure, then set the size separately.',
        x.id,
      );
    return l;
  }, 0);
  if (!count('main')) add('fix', 'No main area', "Without <main>, keyboard and screen reader users can't skip straight to the content.");
  if (count('main') > 1) add('fix', 'More than one main area', 'A page has one main thing. Use sections inside it.');
  walk(root, (x, up) => {
    const bgOf = () => {
      for (const u of [x, ...[...up].reverse()]) {
        const f = u.props.fill;
        if (f === 'brand') return COLOR.brand;
        if (f === 'dark') return COLOR.dark;
        if (f === 'soft') return COLOR.soft;
      }
      return COLOR.page;
    };
    if (['text', 'heading', 'link', 'badge'].includes(x.kind)) {
      const t = x.props.tone,
        bg = x.kind === 'badge' ? '#eef2f7' : bgOf(),
        onDark = bg === COLOR.brand || bg === COLOR.dark,
        fg =
          t && t !== 'normal'
            ? COLOR[t as keyof typeof COLOR]
            : x.kind === 'link'
              ? COLOR.brand
              : x.kind !== 'badge' && onDark
                ? '#ffffff'
                : COLOR.ink,
        big = +(x.props.size ?? (x.kind === 'heading' ? HSIZE[x.props.level ?? '2'] : '2')) >= 4,
        need = big ? 3 : 4.5,
        c = contrast(fg, bg);
      if (c < need)
        add(
          'fix',
          `"${(x.text ?? '').slice(0, 24)}" is hard to read`,
          `Its contrast is ${c.toFixed(1)} to 1. ${big ? 'Large' : 'Normal'} text needs at least ${need} to 1.`,
          x.id,
        );
    }
    if (x.kind === 'field' && x.props.labelled === 'no')
      add(
        'fix',
        `"${x.text}" has no visible label`,
        'Grey text inside a field disappears as soon as someone types, and then nobody can check what the field was for.',
        x.id,
      );
    if (x.kind === 'choice' && x.props.labelled === 'no')
      add('fix', `"${x.text}" isn't connected to its box`, 'Tapping the words should tick the box. That needs a real label.', x.id);
    if (x.kind === 'image' && !x.props.alt)
      add('consider', 'An image has no words', 'If the picture tells people something, say it. Leave it empty only for decoration.', x.id);
    if ((x.kind === 'link' || x.kind === 'button') && /^(click here|here|read more|more|submit|ok|link)$/i.test((x.text ?? '').trim()))
      add(
        'consider',
        `"${x.text}" doesn't say what happens`,
        'People scan links and buttons on their own. Name the result: "Book a table", "See the menu".',
        x.id,
      );
    if (
      x.kind === 'text' &&
      !x.props.width &&
      (x.text ?? '').length > 180 &&
      !up.some((u) => ['read', 'form'].includes(u.props.width ?? '')) &&
      !up.some((u) => u.props.layout === 'grid')
    )
      add(
        'consider',
        'Lines get very long on a wide screen',
        'Between 45 and 75 characters per line is comfortable. Set the width to Reading.',
        x.id,
      );
    const mains = x.kids.filter((k) => k.kind === 'button' && (k.props.look ?? 'main') === 'main');
    if (mains.length > 1)
      add(
        'consider',
        'Two main buttons side by side',
        'When everything is important, nothing is. Keep one and make the other second.',
        mains[1].id,
      );
    const pads = x.kids.filter((k) => k.kind === 'article').map((k) => k.props.padding ?? '0');
    if (new Set(pads).size > 1)
      add(
        'consider',
        'Cards in one group have different inside space',
        "Things that are the same kind should look the same, or people search for a meaning that isn't there.",
        x.id,
      );
    if (KINDS[x.kind].holds && x.kind !== 'page' && x.kids.length > 1 && (x.props.gap ?? '0') === '0')
      add(
        'consider',
        `Nothing separates the things inside this ${KINDS[x.kind].name.toLowerCase()}`,
        'Space shows what belongs together. Give it a gap.',
        x.id,
      );
    if (KINDS[x.kind].holds && x.kind !== 'page' && !x.kids.length)
      add('consider', `This ${KINDS[x.kind].name.toLowerCase()} is empty`, 'Put something in it, or take it out.', x.id);
    if (x.kind === 'section' && x.kids.length && !x.kids.some((k) => k.kind === 'heading' || k.kids.some((y) => y.kind === 'heading')))
      add('consider', 'A section without a heading', 'If it has no name, it may only need to be a group.', x.id);
  });
  const sizes = new Set<string>();
  walk(root, (x) => {
    if (['text', 'heading', 'link'].includes(x.kind)) sizes.add(x.props.size ?? (x.kind === 'heading' ? HSIZE[x.props.level ?? '2'] : '2'));
  });
  if (sizes.size > 5) add('consider', `${sizes.size} different text sizes`, 'Three or four sizes are enough to show what matters.');
  return out.sort((a, b) => (a.level === b.level ? 0 : a.level === 'fix' ? -1 : 1));
}
