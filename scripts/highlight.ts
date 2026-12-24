import { classHighlighter, highlightCode } from '@lezer/highlight';
import { pythonLanguage } from '@codemirror/lang-python';
import { javascriptLanguage, typescriptLanguage } from '@codemirror/lang-javascript';
import { StandardSQL } from '@codemirror/lang-sql';
import { goLanguage } from '@codemirror/lang-go';
import { cppLanguage } from '@codemirror/lang-cpp';
import { cssLanguage } from '@codemirror/lang-css';
import { htmlLanguage } from '@codemirror/lang-html';
import { jsxLanguage, tsxLanguage } from '@codemirror/lang-javascript';
import { vueLanguage } from '@codemirror/lang-vue';
import { Marked } from 'marked';
const P = { py: pythonLanguage.parser, js: javascriptLanguage.parser, ts: typescriptLanguage.parser, sql: StandardSQL.language.parser, go: goLanguage.parser, cpp: cppLanguage.parser, html: htmlLanguage.parser, css: cssLanguage.parser, jsx: jsxLanguage.parser, tsx: tsxLanguage.parser, vue: vueLanguage.parser, svelte: vueLanguage.parser, json: javascriptLanguage.parser } as Record<string, { parse(s: string): import('@lezer/common').Tree }>;
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export function highlight(code: string, lang: string): string {
  const p = P[lang]; if (!p) return esc(code);
  let out = '';
  highlightCode(code, p.parse(code), classHighlighter, (t, c) => { out += c ? `<span class="${c}">${esc(t)}</span>` : esc(t); }, () => { out += '\n'; });
  return out;
}
const m = new Marked({ gfm: true, renderer: {
  code({ text, lang }) { return `<pre class="code" data-lang="${lang ?? ''}"><code>${highlight(text, lang ?? '')}</code></pre>\n`; },
  table(t) { const c = (x: { tokens: import('marked').Token[] }, tag: string) => `<${tag}>${this.parser.parseInline(x.tokens)}</${tag}>`; return `<div class="table"><table><thead><tr>${t.header.map((h) => c(h, 'th')).join('')}</tr></thead><tbody>${t.rows.map((r) => `<tr>${r.map((x) => c(x, 'td')).join('')}</tr>`).join('')}</tbody></table></div>`; },
  link({ href, tokens }) { return `<a href="${href}"${/^https?:/.test(href) ? ' target="_blank" rel="noreferrer"' : ''}>${this.parser.parseInline(tokens)}</a>`; },
} });
export const md = (s: string) => (s ? (m.parse(s) as string) : '');
