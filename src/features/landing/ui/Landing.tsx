import { lazy, Suspense, useId, useState, type ReactNode } from 'react';
import { FileCode, FileText } from 'lucide-react';
import { Mark, Wordmark } from '../../../shared/ui/brand/Logo';
import { APP_PATH, REPO_URL } from '../../../shared/config';
import { renderMarkdown } from '../../preview/model/markdown';
import { exportDraft } from '../../export/model/export';
import { DEMO_DOC } from '../../../shared/content/samples';
import { SmallByDesign } from './SmallByDesign';
import { GitHubMark, PaperClip, Scribble } from './art';

// The demo carries the whole editor; load it after the page text is up.
const DemoSheet = lazy(() => import('./DemoSheet').then((m) => ({ default: m.DemoSheet })));

export function Landing() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Nav />
      <main id="main">
        <Hero />
        <HowItWorks />
        <Features />
        <SmallByDesign />
        <Closing />
      </main>
      <Footer />
    </>
  );
}

function Nav() {
  return (
    <header className="nav">
      <a href="./" className="nav__brand" aria-label="Draftlet home">
        <Wordmark size={28} />
      </a>
      <nav className="nav__links" aria-label="Sections">
        <a href="#features">Features</a>
        <a href="#how">How it works</a>
        <a href={REPO_URL} className="nav__gh">
          <GitHubMark /> GitHub
        </a>
      </nav>
      <a href={APP_PATH} className="btn btn--primary nav__cta">
        Open editor
      </a>
    </header>
  );
}

function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__text">
        <p className="hero__label">A little tool for big thoughts</p>
        <h1 id="hero-title" className="hero__title">
          <span className="hero__hash" aria-hidden="true">
            #
          </span>
          Less setup.
          <br />
          More writing.<span className="caret" aria-hidden="true" />
        </h1>
      </div>
      <div className="hero__aside">
        <p className="hero__lede">
          A tiny Markdown editor that stays out of your way. Write, preview and export your thoughts. No accounts, no
          clutter, no nonsense.
        </p>
        <div className="hero__ctas">
          <a href={APP_PATH} className="btn btn--primary">
            Start writing →
          </a>
          <a href={REPO_URL} className="btn">
            <GitHubMark /> Explore on GitHub
          </a>
        </div>
        <p className="hero__fine">MIT licensed. Your drafts stay in your browser.</p>
      </div>

      <div className="hero__stage">
        <PaperClip className="hero__clip" />
        <Suspense fallback={<div className="demo demo--loading" aria-hidden="true" />}>
          <DemoSheet />
        </Suspense>
        <p className="note note--src" aria-hidden="true">
          Markdown goes in here.
          <br />
          Go on, type something.
          <Scribble className="note__arrow note__arrow--src" d="M8 64C12 36 30 16 66 8" />
        </p>
        <p className="note note--out" aria-hidden="true">
          and comes out like this
          <Scribble className="note__arrow note__arrow--out" d="M70 8C40 8 14 24 6 56" />
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function HowItWorks() {
  return (
    <section id="how" className="how" aria-labelledby="how-title">
      <div className="section-head">
        <h2 id="how-title" className="section-title">
          Three steps. That is the whole manual.
        </h2>
        <p className="section-sub">Draftlet has no onboarding, because there is nothing to set up.</p>
      </div>
      <ol className="steps">
        <Step n="01" title="Open" text="No signup, no account, no onboarding. The editor is ready the moment the page is.">
          <OpenArt />
        </Step>
        <Step n="02" title="Write" text="Write Markdown and see your content rendered instantly, side by side.">
          <WriteArt />
        </Step>
        <Step n="03" title="Take it with you" text="Export your work as Markdown or as a standalone HTML page. It is just a file.">
          <ExportArt />
        </Step>
      </ol>
    </section>
  );
}

function Step({ n, title, text, children }: { n: string; title: string; text: string; children: ReactNode }) {
  return (
    <li className="step">
      <div className="step__art">{children}</div>
      <div className="step__copy">
        <span className="step__n">{n}</span>
        <h3 className="step__title">{title}</h3>
        <p className="step__text">{text}</p>
      </div>
    </li>
  );
}

function OpenArt() {
  return (
    <div className="art-open" aria-hidden="true">
      <div className="art-open__bar">
        <span className="art-open__dots" />
        <span className="art-open__url">draftlet/app</span>
      </div>
      <div className="art-open__page">
        <span className="art-open__caret" />
        <span className="art-open__signup">Create account</span>
        <span className="art-open__nope">not needed</span>
      </div>
    </div>
  );
}

function WriteArt() {
  return (
    <div className="art-write" aria-hidden="true">
      <code className="art-write__src">
        <span className="tok-mark">**</span>hello<span className="tok-mark">**</span>{' '}
        <span className="tok-mark">_</span>there<span className="tok-mark">_</span>
      </code>
      <svg className="art-write__arrow" viewBox="0 0 60 24">
        <path d="M2 12c18-8 34-8 52 0m-7-6 7 6-8 4" fill="none" stroke="var(--clay)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="art-write__out">
        <b>hello</b> <i>there</i>
      </span>
    </div>
  );
}

function ExportArt() {
  return (
    <div className="art-export" aria-hidden="true">
      <svg className="art-export__plane" viewBox="0 0 120 70">
        <path d="M4 54c22 6 44 0 60-18" fill="none" stroke="var(--line-strong)" strokeWidth="1.4" strokeDasharray="3 4" />
        <path d="M60 30 112 6 96 52l-14-15-22-7Z" fill="var(--sheet)" stroke="var(--ink)" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="m82 37 30-31M82 37l-2 14 8-8" fill="none" stroke="var(--ink)" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
      <span className="file-chip file-chip--md">
        <FileText size={13} /> draft.md
      </span>
      <span className="file-chip file-chip--html">
        <FileCode size={13} /> draft.html
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */

interface Feature {
  id: string;
  title: string;
  text: string;
  snippet: ReactNode;
}

function Features() {
  const features: Feature[] = [
    {
      id: 'preview',
      title: 'Live Markdown preview',
      text: 'Write Markdown and see the result instantly. Headings, lists, tables, code with syntax colors, quotes and images, all rendered as you type.',
      snippet: <LivePreviewSnippet />,
    },
    {
      id: 'local',
      title: 'Local-first',
      text: 'Your documents remain in your browser. Draftlet saves every change to local storage a moment after you type, and keeps deleted drafts for 30 days in case you change your mind.',
      snippet: <LocalSnippet />,
    },
    {
      id: 'export',
      title: 'Simple exports',
      text: 'Download Markdown or HTML files. The .md file is your source, byte for byte. The .html file is a complete page with readable styles and no outside requests.',
      snippet: <ExportSnippet />,
    },
    {
      id: 'keys',
      title: 'Keyboard friendly',
      text: 'Useful shortcuts for common writing actions, and a list of all of them one keystroke away.',
      snippet: <KeysSnippet />,
    },
    {
      id: 'light',
      title: 'Lightweight',
      text: 'No backend, no accounts, no analytics, no unnecessary dependencies. It is a folder of static files you can host anywhere.',
      snippet: <LightSnippet />,
    },
  ];
  const [active, setActive] = useState(features[0].id);
  const base = useId();
  const current = features.find((f) => f.id === active)!;

  return (
    <section id="features" className="features" aria-labelledby="features-title">
      <div className="spread">
        <div className="spread__page spread__page--left">
          <h2 id="features-title" className="spread__title">
            What’s in the notebook
          </h2>
          <div className="contents" role="tablist" aria-label="Features" aria-orientation="vertical">
            {features.map((f, i) => (
              <button
                key={f.id}
                id={`${base}-tab-${f.id}`}
                role="tab"
                aria-selected={f.id === active}
                aria-controls={`${base}-panel`}
                tabIndex={f.id === active ? 0 : -1}
                className={`contents__row ${f.id === active ? 'is-on' : ''}`}
                onClick={() => setActive(f.id)}
                onKeyDown={(e) => {
                  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
                  e.preventDefault();
                  const next = features[(i + (e.key === 'ArrowDown' ? 1 : features.length - 1)) % features.length];
                  setActive(next.id);
                  document.getElementById(`${base}-tab-${next.id}`)?.focus();
                }}
              >
                <span className="contents__name">{f.title}</span>
                <span className="contents__leader" aria-hidden="true" />
                <span className="contents__page">p. {i + 1}</span>
              </button>
            ))}
          </div>
          <p className="spread__hint">Pick a line to turn the page.</p>
        </div>
        <div className="spread__spine" aria-hidden="true" />
        <div
          className="spread__page spread__page--right"
          role="tabpanel"
          id={`${base}-panel`}
          aria-labelledby={`${base}-tab-${current.id}`}
          key={current.id}
        >
          <h3 className="feature__title">{current.title}</h3>
          <p className="feature__text">{current.text}</p>
          <div className="feature__snippet">{current.snippet}</div>
          <span className="spread__folio" aria-hidden="true">
            {features.indexOf(current) + 1}
          </span>
        </div>
      </div>
    </section>
  );
}

function LivePreviewSnippet() {
  const [text, setText] = useState('## Shopping\n- [x] notebook\n- [ ] **good** pen\n\n`ink.md` saved');
  return (
    <div className="snip snip--live">
      <label className="snip__src">
        <span className="snip__tag">you type</span>
        <textarea value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} rows={6} />
      </label>
      <div className="snip__out">
        <span className="snip__tag">you get</span>
        <div className="prose prose--snip" dangerouslySetInnerHTML={{ __html: renderMarkdown(text) }} />
      </div>
    </div>
  );
}

function LocalSnippet() {
  return (
    <div className="snip snip--local">
      <div className="snip__devtools">
        <div className="snip__crumbs">
          <span>Application</span>
          <span>Local storage</span>
          <span>this site</span>
        </div>
        <pre>
          <span className="j-key">"draftlet.library.v1"</span>: {'{'}
          {'\n  '}
          <span className="j-key">"docs"</span>: [{'{'}
          {'\n    '}
          <span className="j-key">"title"</span>: <span className="j-str">"Grocery list for a novel"</span>,
          {'\n    '}
          <span className="j-key">"content"</span>: <span className="j-str">"# Grocery list for a novel\n\n…"</span>,
          {'\n    '}
          <span className="j-key">"deletedAt"</span>: <span className="j-num">null</span>
          {'\n  '}
          {'}'}]{'\n'}
          {'}'}
        </pre>
      </div>
      <p className="snip__save">
        <span className="dot" /> Saved locally just now
      </p>
    </div>
  );
}

function ExportSnippet() {
  return (
    <div className="snip snip--export">
      <div className="fake-menu" role="group" aria-label="Export the demo draft">
        <p className="fake-menu__label">Download this draft as</p>
        <button className="fake-menu__item" onClick={() => exportDraft('Grocery list for a novel', DEMO_DOC, 'md')}>
          <FileText size={16} />
          <span>
            Markdown
            <small>The source, exactly as written</small>
          </span>
          <code>.md</code>
        </button>
        <button className="fake-menu__item" onClick={() => exportDraft('Grocery list for a novel', DEMO_DOC, 'html')}>
          <FileCode size={16} />
          <span>
            HTML page
            <small>Standalone, styled, opens anywhere</small>
          </span>
          <code>.html</code>
        </button>
      </div>
      <p className="snip__aside">These buttons work. They download the demo draft from the top of this page.</p>
    </div>
  );
}

function KeysSnippet() {
  const rows: [string[], string][] = [
    [['Ctrl/⌘', 'S'], 'Save'],
    [['Ctrl/⌘', 'N'], 'New draft'],
    [['Ctrl/⌘', 'B'], 'Bold'],
    [['Ctrl/⌘', 'I'], 'Italic'],
    [['Ctrl/⌘', 'K'], 'Insert link'],
    [['Ctrl/⌘', 'Shift', 'P'], 'Toggle preview'],
    [['Ctrl/⌘', '/'], 'All shortcuts'],
  ];
  return (
    <dl className="snip snip--keys">
      {rows.map(([keys, does]) => (
        <div key={does} className="snip__keyrow">
          <dt>
            {keys.map((k) => (
              <kbd key={k}>{k}</kbd>
            ))}
          </dt>
          <dd>{does}</dd>
        </div>
      ))}
    </dl>
  );
}

function LightSnippet() {
  const deps: [string, string][] = [
    ['react', 'the interface'],
    ['codemirror', 'the editor'],
    ['marked', 'Markdown → HTML'],
    ['dompurify', 'cleans that HTML'],
    ['highlight.js', 'colors code blocks'],
    ['lucide', 'the icons'],
  ];
  return (
    <div className="snip snip--light">
      <p className="snip__tag">everything Draftlet runs on</p>
      <ul className="deps">
        {deps.map(([name, role]) => (
          <li key={name}>
            <code>{name}</code>
            <span>{role}</span>
          </li>
        ))}
      </ul>
      <p className="snip__aside">No backend. No analytics. Fonts are bundled, so the page makes no requests to font services.</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function Closing() {
  return (
    <section className="closing" aria-labelledby="closing-title">
      <div className="closing__sheet">
        <Mark size={44} className="closing__mark" />
        <h2 id="closing-title" className="closing__title">
          A tiny place for your thoughts.
        </h2>
        <p className="closing__text">Open it, write something, preview it, export it, and leave.</p>
        <a href={APP_PATH} className="btn btn--primary btn--lg">
          Start writing →
        </a>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <Wordmark size={22} />
      <p>
        Free and open source under the <a href={`${REPO_URL}/blob/main/LICENSE`}>MIT license</a>. Built with React,
        CodeMirror, marked and DOMPurify.
      </p>
      <nav className="footer__links" aria-label="Footer">
        <a href={APP_PATH}>Open editor</a>
        <a href={REPO_URL}>Source on GitHub</a>
        <a href={`${REPO_URL}/blob/main/CONTRIBUTING.md`}>Contribute</a>
      </nav>
    </footer>
  );
}
