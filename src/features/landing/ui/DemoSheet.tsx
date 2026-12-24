import { useMemo, useState } from 'react';
import { Columns2, Download, Eye, PenLine } from 'lucide-react';
import { Mark } from '../../../shared/ui/brand/Logo';
import { MarkdownEditor } from '../../editing';
import { Preview } from '../../preview';
import { DEMO_DOC } from '../../../shared/content/samples';
import { plural, textStats } from '../../stats';
import { exportDraft } from '../../export';

type Mode = 'write' | 'split' | 'read';

/**
 * The real editor and preview, running inside the landing page. Nothing typed
 * here is stored; it is a demo you can play with.
 */
export function DemoSheet() {
  const [source, setSource] = useState(DEMO_DOC);
  // Phones get one pane at a time, like the real app.
  const [mode, setMode] = useState<Mode>(() =>
    typeof window !== 'undefined' && window.matchMedia('(max-width: 760px)').matches ? 'write' : 'split',
  );
  const stats = useMemo(() => textStats(source), [source]);

  return (
    <div className="demo" data-mode={mode}>
      <div className="demo__bar">
        <Mark size={20} animated={false} />
        <span className="demo__title">Grocery list for a novel</span>
        <div className="demo__modes" role="radiogroup" aria-label="Demo view">
          {(
            [
              ['write', 'Write', <PenLine size={13} key="w" />],
              ['split', 'Split', <Columns2 size={13} key="s" />],
              ['read', 'Read', <Eye size={13} key="r" />],
            ] as const
          ).map(([id, label, icon]) => (
            <button key={id} role="radio" aria-label={label} aria-checked={mode === id} className={mode === id ? 'is-on' : ''} onClick={() => setMode(id)}>
              {icon}
              <span>{label}</span>
            </button>
          ))}
        </div>
        <button className="demo__export" onClick={() => exportDraft('Grocery list for a novel', source, 'md')}>
          <Download size={13} /> <span>.md</span>
        </button>
      </div>
      <div className="demo__body">
        <div className="demo__pane demo__pane--src">
          <MarkdownEditor
            className="demo__editor"
            label="Demo Markdown editor"
            initialValue={DEMO_DOC}
            onChange={setSource}
            placeholder="Type some Markdown…"
          />
        </div>
        <div className="demo__pane demo__pane--out">
          <Preview source={source} className="demo__prose" label="Demo preview" />
        </div>
      </div>
      <div className="demo__status">
        <span>{plural(stats.words, 'word')}</span>
        <span>{plural(stats.characters, 'character')}</span>
        <span className="demo__note">Demo: this sheet forgets everything on reload</span>
      </div>
    </div>
  );
}
