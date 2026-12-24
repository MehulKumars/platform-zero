import { useEffect, useRef } from 'react';
import { EditorState, Compartment, type Extension } from '@codemirror/state';
import { Decoration, drawSelection, EditorView, highlightActiveLine, highlightActiveLineGutter, keymap, lineNumbers } from '@codemirror/view';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { bracketMatching, indentOnInput, indentUnit, syntaxHighlighting } from '@codemirror/language';
import { autocompletion, closeBrackets, closeBracketsKeymap, completionKeymap } from '@codemirror/autocomplete';
import { searchKeymap } from '@codemirror/search';
import { classHighlighter } from '@lezer/highlight';
import type { Lang } from '../engine/types.ts';
import { useStore } from './store.tsx';

const langs: Record<Lang, () => Promise<Extension>> = {
  py: () => import('@codemirror/lang-python').then((m) => m.python()), js: () => import('@codemirror/lang-javascript').then((m) => m.javascript()), ts: () => import('@codemirror/lang-javascript').then((m) => m.javascript({ typescript: true })),
  sql: () => import('@codemirror/lang-sql').then((m) => m.sql()), go: () => import('@codemirror/lang-go').then((m) => m.go()), cpp: () => import('@codemirror/lang-cpp').then((m) => m.cpp()),
};
const mark = Decoration.line({ class: 'cm-mark' });
const KEYS: Record<Lang, string[]> = { py: ['⇥', '(', ')', '[', ']', ':', '=', '"', '_', '{', '}', '#', '+', '-', '*', '/', '<', '>'], js: ['⇥', '(', ')', '{', '}', '=>', ';', '=', '[', ']', "'", '`', '$', '.', '+', '-', '<', '>', '&', '|', '!'], ts: ['⇥', '(', ')', '{', '}', ':', '=>', ';', '=', '<', '>', '[', ']', '|', '"', '?', '!'], sql: ['(', ')', ',', ';', "'", '=', '*', '.', '<', '>', '_', '%'], go: ['⇥', '(', ')', '{', '}', ':=', '[', ']', '"', '.', '&', '*', '<-', '=', '!', '<', '>'], cpp: ['⇥', '(', ')', '{', '}', ';', '<', '>', '&', '*', '::', '[', ']', '=', '"', '#', '->', '+', '-'] };

export function Editor({ lang, value, onChange, onRun, line, label, small }: { lang: Lang; value: string; onChange: (s: string) => void; onRun?: () => void; line?: number; label: string; small?: boolean }) {
  const host = useRef<HTMLDivElement>(null), view = useRef<EditorView>(null), cb = useRef({ onChange, onRun }); cb.current = { onChange, onRun };
  const conf = useRef({ lang: new Compartment(), mark: new Compartment() }); const font = useStore((s) => s.settings.font);
  useEffect(() => {
    const c = conf.current, v = new EditorView({ parent: host.current!, state: EditorState.create({ doc: value, extensions: [
      lineNumbers(), highlightActiveLine(), highlightActiveLineGutter(), history(), drawSelection(), indentOnInput(), bracketMatching(), closeBrackets(), autocompletion({ activateOnTyping: false }), syntaxHighlighting(classHighlighter),
      EditorState.tabSize.of(4), indentUnit.of(lang === 'go' ? '\t' : lang === 'py' ? '    ' : '  '), c.lang.of([]), c.mark.of([]),
      keymap.of([{ key: 'Mod-Enter', run: () => { cb.current.onRun?.(); return true; } }, { key: 'Escape', run: (x) => { x.contentDOM.blur(); return true; } }, ...closeBracketsKeymap, ...defaultKeymap, ...searchKeymap, ...historyKeymap, ...completionKeymap, indentWithTab]),
      EditorView.contentAttributes.of({ 'aria-label': `${label}. Press Escape, then Tab, to leave the editor.`, autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false' }),
      EditorView.updateListener.of((u) => { if (u.docChanged) cb.current.onChange(u.state.doc.toString()); }),
    ] }) });
    view.current = v; let live = true; langs[lang]().then((x) => live && v.dispatch({ effects: c.lang.reconfigure(x) }));
    return () => { live = false; v.destroy(); view.current = null; };
  }, [lang]);
  useEffect(() => { const v = view.current; if (v && v.state.doc.toString() !== value) v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: value } }); }, [value]);
  useEffect(() => { const v = view.current; if (!v) return; const ok = line && line <= v.state.doc.lines; v.dispatch({ effects: conf.current.mark.reconfigure(ok ? EditorView.decorations.of(Decoration.set([mark.range(v.state.doc.line(line).from)])) : []) }); if (ok) v.dispatch({ effects: EditorView.scrollIntoView(v.state.doc.line(line).from, { y: 'nearest' }) }); }, [line, lang]);
  const type = (k: string) => { const v = view.current!; const s = k === '⇥' ? (lang === 'go' ? '\t' : lang === 'py' ? '    ' : '  ') : k; v.dispatch(v.state.replaceSelection(s)); v.focus(); };
  return <div className={small ? 'editor small' : 'editor'} style={{ fontSize: font }}>
    <div ref={host} />
    <div className="keys" role="group" aria-label="Quick symbols">{KEYS[lang].map((k) => <button key={k} type="button" tabIndex={-1} onPointerDown={(e) => e.preventDefault()} onClick={() => type(k)} aria-label={k === '⇥' ? 'Indent' : k}>{k}</button>)}</div>
  </div>;
}
