/** The code editor. CodeMirror is large, so a page shows its text and the code first, and the editor takes over when it arrives. */
import { lazy, Suspense } from 'react';
import { useStore } from './store.tsx';

export interface EditorProps {
  lang: string;
  value: string;
  onChange?: (s: string) => void;
  onRun?: () => void;
  line?: number;
  label: string;
  readOnly?: boolean;
  tall?: boolean;
}
const Real = lazy(() => import('./codemirror.tsx').catch(() => ({ default: Plain })));

export function Editor(p: EditorProps) {
  return (
    <Suspense fallback={<Waiting {...p} />}>
      <Real {...p} />
    </Suspense>
  );
}
const useSize = () => ({ '--code-size': `${useStore((s) => s.settings.font)}px` }) as React.CSSProperties;

function Waiting({ value, tall, readOnly }: EditorProps) {
  return (
    <div className={`editor ${tall ? 'tall' : ''} ${readOnly ? 'locked' : ''}`} style={useSize()} aria-busy="true">
      <pre className="plain" style={{ '--digits': String(value.split('\n').length).length } as React.CSSProperties}>
        {value}
      </pre>
    </div>
  );
}
/** If the editor can't be fetched, plain typing still works. */
function Plain({ value, onChange, onRun, label, readOnly, tall }: EditorProps) {
  return (
    <div className={`editor ${tall ? 'tall' : ''} ${readOnly ? 'locked' : ''}`} style={useSize()}>
      <textarea
        className="plain"
        aria-label={label}
        value={value}
        readOnly={readOnly}
        spellCheck={false}
        autoCapitalize="off"
        rows={Math.min(24, value.split('\n').length + 1)}
        onChange={(e) => onChange?.(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) onRun?.();
        }}
      />
    </div>
  );
}
