import type { Milestone, Project } from './types.ts';
export type Notes = Record<string, string>;
export interface Section { head: string; parts: { kind: 'text' | 'link' | 'picture'; label: string; text: string }[] }

const words = (s = '') => s.trim().split(/\s+/).filter(Boolean).length;
/** Only web addresses are kept, so nothing typed here can become a link that runs code. */
export const webLink = (s = '') => {
  try {
    const u = new URL(s.trim());
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : '';
  } catch {
    return '';
  }
};
/** A stage is finished when every question has a real answer and every line of the bar is ticked. */
export function stageDone(m: Milestone, at: number, notes: Notes, ticks: string[]) {
  const fields = Object.fromEntries((m.fields ?? []).filter((f) => f.kind !== 'picture').map((f) => [f.key, f.kind === 'link' ? !!webLink(notes[f.key]) : words(notes[f.key]) >= (f.min ?? 8)]));
  return { fields, all: Object.values(fields).every(Boolean) && (m.checks ?? []).every((_, i) => ticks.includes(`${at}.${i}`)) };
}
/** Collects the answers under their headings, in the order the headings first appear. Empty headings are left out, and so are pictures from stages not reached yet. */
export function caseStudy(p: Project, notes: Notes, stages = p.milestones.length): Section[] {
  const out = new Map<string, Section>();
  for (const [i, m] of p.milestones.entries()) for (const f of m.fields ?? []) {
    if (!f.head || (f.kind === 'picture' && i >= stages)) continue;
    const s = out.get(f.head) ?? { head: f.head, parts: [] }, text = f.kind === 'picture' ? f.label : f.kind === 'link' ? webLink(notes[f.key]) : (notes[f.key] ?? '').trim();
    if (text) s.parts.push({ kind: f.kind, label: f.label, text });
    out.set(f.head, s);
  }
  return [...out.values()].filter((s) => s.parts.some((x) => x.kind !== 'picture'));
}
export const asMarkdown = (name: string, pitch: string, s: Section[]) =>
  `# ${name}\n\n${pitch}\n\n${s.map((x) => `## ${x.head}\n\n${x.parts.map((y) => (y.kind === 'picture' ? `[Picture: ${y.text}]` : y.kind === 'link' ? `[${y.label}](${y.text})` : y.text)).join('\n\n')}`).join('\n\n')}\n`;
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
/** A plain page that already reads well, so the learner's own pictures and words do the work. */
export const asPage = (name: string, pitch: string, who: string, s: Section[]) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(name)}</title>
<meta name="description" content="${esc(pitch)}">
<style>
:root { color-scheme: light dark; --ink: #1b1d22; --soft: #5b606b; --page: #ffffff; --line: #dcdfe5; }
@media (prefers-color-scheme: dark) { :root { --ink: #eceef2; --soft: #a5abb8; --page: #14161a; --line: #343944; } }
* { box-sizing: border-box; }
body { margin: 0; background: var(--page); color: var(--ink); font: 1.125rem/1.6 system-ui, sans-serif; }
main { max-width: 42rem; margin: 0 auto; padding: clamp(2rem, 8vw, 6rem) 1.25rem; }
h1 { font-size: clamp(2.25rem, 7vw, 3.75rem); line-height: 1.05; letter-spacing: -0.03em; margin: 0 0 1rem; text-wrap: balance; }
h2 { font-size: 1.5rem; line-height: 1.2; letter-spacing: -0.015em; margin: 3.5rem 0 0.75rem; }
p { margin: 0 0 1rem; }
.intro { font-size: 1.25rem; color: var(--soft); }
figure { margin: 2rem 0; }
figure div { display: grid; place-items: center; aspect-ratio: 16 / 10; border: 1px dashed var(--line); border-radius: 12px; color: var(--soft); padding: 1rem; text-align: center; }
img { display: block; width: 100%; height: auto; border-radius: 12px; }
a { color: inherit; text-underline-offset: 0.2em; }
</style>
</head>
<body>
<main>
<h1>${esc(name)}</h1>
<p class="intro">${esc(pitch)}${who ? ` By ${esc(who)}.` : ''}</p>
${s.map((x) => `<h2>${esc(x.head)}</h2>\n${x.parts.map((y) => (y.kind === 'picture' ? `<!-- Replace this figure's div with <img src="your-file.webp" alt="What the picture shows" width="1600" height="1000"> -->\n<figure><div>${esc(y.text)}</div></figure>` : y.kind === 'link' ? `<p><a href="${esc(y.text)}">${esc(y.label)}</a></p>` : y.text.split(/\n{2,}/).map((z) => `<p>${esc(z).replace(/\n/g, '<br>')}</p>`).join('\n'))).join('\n')}`).join('\n')}
</main>
</body>
</html>
`;
