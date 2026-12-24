import { useEffect, useRef } from 'react';
import { Compartment, EditorState, Prec, type Extension } from '@codemirror/state';
import {
  Decoration,
  drawSelection,
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
} from '@codemirror/view';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { bracketMatching, indentOnInput, indentUnit, syntaxHighlighting } from '@codemirror/language';
import { autocompletion, closeBrackets, closeBracketsKeymap, completionKeymap } from '@codemirror/autocomplete';
import { searchKeymap } from '@codemirror/search';
import { classHighlighter } from '@lezer/highlight';
import { useStore } from './store.tsx';

const js = (o: { jsx?: boolean; typescript?: boolean }) => () => import('@codemirror/lang-javascript').then((m) => m.javascript(o));
const LANGS: Record<string, () => Promise<Extension>> = {
  py: () => import('@codemirror/lang-python').then((m) => m.python()),
  js: js({ jsx: true }),
  jsx: js({ jsx: true }),
  mjs: js({}),
  ts: js({ typescript: true }),
  tsx: js({ jsx: true, typescript: true }),
  sql: () => import('@codemirror/lang-sql').then((m) => m.sql()),
  go: () => import('@codemirror/lang-go').then((m) => m.go()),
  cpp: () => import('@codemirror/lang-cpp').then((m) => m.cpp()),
  html: () => import('@codemirror/lang-html').then((m) => m.html()),
  svg: () => import('@codemirror/lang-html').then((m) => m.html()),
  css: () => import('@codemirror/lang-css').then((m) => m.css()),
  vue: () => import('@codemirror/lang-vue').then((m) => m.vue()),
  svelte: () => import('@codemirror/lang-vue').then((m) => m.vue()),
  json: js({}),
};
const WEB = ['⇥', '(', ')', '{', '}', '=>', ';', '=', '[', ']', "'", '`', '$', '.', '<', '>', '/', '+', '-', '&', '|', '!'];
const KEYS: Record<string, string[]> = {
  py: ['⇥', '(', ')', '[', ']', ':', '=', '"', '_', '{', '}', '#', '+', '-', '*', '/', '<', '>'],
  ts: ['⇥', '(', ')', '{', '}', ':', '=>', ';', '=', '<', '>', '[', ']', '|', '"', '?', '!'],
  sql: ['(', ')', ',', ';', "'", '=', '*', '.', '<', '>', '_', '%'],
  go: ['⇥', '(', ')', '{', '}', ':=', '[', ']', '"', '.', '&', '*', '<-', '=', '!', '<', '>'],
  cpp: ['⇥', '(', ')', '{', '}', ';', '<', '>', '&', '*', '::', '[', ']', '=', '"', '#', '->', '+', '-'],
  html: ['⇥', '<', '>', '/', '=', '"', '-', '.', '#', '&'],
  css: ['⇥', '{', '}', ':', ';', '-', '.', '#', '(', ')', '%', ',', '>'],
};
const mark = Decoration.line({ class: 'cm-mark' });
const indentFor = (lang: string) => (lang === 'go' ? '\t' : lang === 'py' || lang === 'cpp' ? '    ' : '  ');

interface Props {
  lang: string;
  value: string;
  onChange?: (s: string) => void;
  onRun?: () => void;
  line?: number;
  label: string;
  readOnly?: boolean;
  tall?: boolean;
}
export function Editor({ lang, value, onChange, onRun, line, label, readOnly, tall }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView>(null);
  const cb = useRef({ onChange, onRun });
  cb.current = { onChange, onRun };
  const conf = useRef({ lang: new Compartment(), mark: new Compartment() });
  const font = useStore((s) => s.settings.font);

  useEffect(() => {
    const c = conf.current;
    const v = new EditorView({
      parent: host.current!,
      state: EditorState.create({
        doc: value,
        extensions: [
          lineNumbers(),
          ...(readOnly ? [EditorState.readOnly.of(true)] : [highlightActiveLine(), highlightActiveLineGutter()]),
          history(),
          drawSelection(),
          indentOnInput(),
          bracketMatching(),
          closeBrackets(),
          autocompletion({ activateOnTyping: false }),
          syntaxHighlighting(classHighlighter),
          EditorState.tabSize.of(indentFor(lang) === '  ' ? 2 : 4),
          indentUnit.of(indentFor(lang)),
          c.lang.of([]),
          c.mark.of([]),
          Prec.high(keymap.of([{ key: 'Mod-Enter', run: () => (cb.current.onRun?.(), true) }])),
          keymap.of([...closeBracketsKeymap, ...defaultKeymap, ...searchKeymap, ...historyKeymap, ...completionKeymap, indentWithTab]),
          // Last, so an open search box or completion list gets Escape first.
          Prec.lowest(keymap.of([{ key: 'Escape', run: (x) => (x.contentDOM.blur(), true) }])),
          EditorView.contentAttributes.of({
            'aria-label': `${label}. ${readOnly ? 'Read only.' : 'Press Escape, then Tab, to leave the editor.'}`,
            tabindex: '0',
            autocapitalize: 'off',
            autocorrect: 'off',
            spellcheck: 'false',
          }),
          EditorView.updateListener.of((u) => {
            if (u.docChanged) cb.current.onChange?.(u.state.doc.toString());
          }),
        ],
      }),
    });
    view.current = v;
    let live = true;
    void LANGS[lang]?.().then((x) => live && v.dispatch({ effects: c.lang.reconfigure(x) }));
    return () => {
      live = false;
      v.destroy();
      view.current = null;
    };
  }, [lang, readOnly]);

  useEffect(() => {
    const v = view.current;
    if (v && v.state.doc.toString() !== value) v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: value } });
  }, [value]);

  useEffect(() => {
    const v = view.current;
    if (!v) return;
    const ok = line && line <= v.state.doc.lines;
    const at = ok ? v.state.doc.line(line).from : 0;
    v.dispatch({ effects: conf.current.mark.reconfigure(ok ? EditorView.decorations.of(Decoration.set([mark.range(at)])) : []) });
    if (ok) v.dispatch({ effects: EditorView.scrollIntoView(at, { y: 'nearest' }) });
  }, [line, lang]);

  const type = (k: string) => {
    const v = view.current!;
    v.dispatch(v.state.replaceSelection(k === '⇥' ? indentFor(lang) : k));
    v.focus();
  };
  return (
    <div
      className={`editor ${tall ? 'tall' : ''} ${readOnly ? 'locked' : ''}`}
      style={{ '--code-size': `${font}px` } as React.CSSProperties}
    >
      <div ref={host} className="cmhost" />
      {!readOnly && (
        <div className="keys" role="group" aria-label="Quick symbols">
          {(KEYS[lang] ?? WEB).map((k) => (
            <button
              key={k}
              type="button"
              tabIndex={-1}
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => type(k)}
              aria-label={k === '⇥' ? 'Indent' : k}
            >
              {k}
            </button>
          ))}
        </div>
      )}
      {!readOnly && <p className="leave">Esc, then Tab, leaves the editor</p>}
    </div>
  );
}
