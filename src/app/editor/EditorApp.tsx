import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { EditorView } from '@codemirror/view';
import { Keyboard, PanelLeft } from 'lucide-react';
import { Mark, Wordmark } from '../../shared/ui/brand/Logo';
import { useToast } from '../../shared/ui/Toasts';
import { useMediaQuery } from '../../shared/lib/useMediaQuery';
import { modKey } from '../../shared/lib/platform';
import { HOME_PATH } from '../../shared/config';
import {
  EmptyState,
  SaveIndicator,
  Sidebar,
  TitleField,
  activeDoc,
  createDoc,
  duplicateDoc,
  liveDocs,
  openDoc,
  purgeDoc,
  renameDoc,
  restoreDoc,
  saveErrorText,
  trashDoc,
  trashedDocs,
  updateContent,
  useLibrary,
} from '../../features/drafts';
import { MarkdownEditor, Toolbar } from '../../features/editing';
import { Preview } from '../../features/preview';
import { ExportMenu, exportDraft, type ExportFormat } from '../../features/export';
import { plural, textStats } from '../../features/stats';
import { ShortcutsDialog, useGlobalShortcuts } from '../../features/shortcuts';
import { ModeSwitch, ThemeToggle, useViewPreferences } from '../../features/view-preferences';

/**
 * The editor screen. It composes the slices (drafts, editing, preview,
 * export, stats, shortcuts, view preferences) and owns only layout state.
 */
export function EditorApp() {
  const { library, update, saveState, saveNow, revision } = useLibrary();
  const toast = useToast();
  const compact = useMediaQuery('(max-width: 820px)');
  const prefs = useViewPreferences(compact);
  const { effectiveMode } = prefs;

  const [view, setView] = useState<EditorView | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const titleInput = useRef<HTMLInputElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  const doc = activeDoc(library);

  useEffect(() => {
    document.title = doc ? `${doc.title} / Draftlet` : 'Draftlet';
  }, [doc?.title]);

  const stats = useMemo(() => textStats(doc?.content ?? ''), [doc?.content]);

  // ---- document actions -------------------------------------------------
  const newDraft = useCallback(() => {
    update((lib) => createDoc(lib).library);
    setDrawerOpen(false);
    prefs.ensureEditing();
  }, [update, prefs.ensureEditing]);

  const deleteDraft = useCallback(
    (id: string) => {
      const target = library.docs.find((d) => d.id === id);
      update((lib) => trashDoc(lib, id));
      toast({
        message: (
          <>
            Moved <b>{target?.title}</b> to Recently deleted.
          </>
        ),
        action: { label: 'Undo', run: () => update((lib) => restoreDoc(lib, id)) },
      });
    },
    [library.docs, update, toast],
  );

  const renameFromSidebar = useCallback(
    (id: string) => {
      update((lib) => openDoc(lib, id));
      setDrawerOpen(false);
      window.setTimeout(() => {
        titleInput.current?.focus();
        titleInput.current?.select();
      }, 30);
    },
    [update],
  );

  const doExport = useCallback(
    (format: ExportFormat) => {
      if (!doc) return;
      const name = exportDraft(doc.title, doc.content, format);
      toast(
        {
          tone: 'export',
          message: (
            <>
              <b>{name}</b> is on its way to your downloads.
            </>
          ),
        },
        3600,
      );
    },
    [doc, toast],
  );

  // ---- global shortcuts -------------------------------------------------
  useGlobalShortcuts({
    save: () => {
      const result = saveNow();
      toast(result.ok ? { message: 'Saved in this browser.' } : { tone: 'warn', message: saveErrorText(result.reason) }, 2200);
    },
    newDraft,
    togglePreview: prefs.togglePreview,
    toggleHelp: () => setShortcutsOpen((o) => !o),
  });

  // Keep the preview roughly in step with the editor in split view.
  const syncScroll = useCallback(
    (ratio: number) => {
      const el = previewRef.current?.closest<HTMLElement>('.pane');
      if (!el || effectiveMode !== 'split') return;
      el.scrollTop = ratio * (el.scrollHeight - el.clientHeight);
    },
    [effectiveMode],
  );

  const showSidebar = compact ? drawerOpen : prefs.sidebarOpen;

  return (
    <div className={`shell ${showSidebar ? 'has-sidebar' : ''} ${compact ? 'is-compact' : ''}`}>
      <header className="topbar">
        <div className="topbar__start">
          <button
            className="icon-btn tip tip--below"
            data-tip={showSidebar ? 'Hide drafts' : 'Show drafts'}
            aria-label={showSidebar ? 'Hide drafts' : 'Show drafts'}
            aria-expanded={showSidebar}
            onClick={() => (compact ? setDrawerOpen((o) => !o) : prefs.toggleSidebar())}
          >
            <PanelLeft size={18} />
          </button>
          <a href={HOME_PATH} className="topbar__brand" aria-label="Draftlet home">
            {compact ? <Mark size={24} /> : <Wordmark size={24} />}
          </a>
          {doc && (
            <TitleField
              key={doc.id}
              inputRef={titleInput}
              value={doc.title}
              onCommit={(title) => update((lib) => renameDoc(lib, doc.id, title))}
            />
          )}
        </div>

        <div className="topbar__end">
          <ModeSwitch mode={effectiveMode} compact={compact} onChange={prefs.setMode} />
          <span className="topbar__divider" aria-hidden="true" />
          <ThemeToggle theme={prefs.theme} onToggle={prefs.toggleTheme} />
          <button
            className="icon-btn tip tip--below tip--end topbar__shortcuts"
            data-tip={`Shortcuts  ${modKey}+/`}
            aria-label="Keyboard shortcuts"
            onClick={() => setShortcutsOpen(true)}
          >
            <Keyboard size={18} />
          </button>
          <ExportMenu onExport={doExport} disabled={!doc} />
        </div>
      </header>

      {compact && drawerOpen && <div className="scrim" onClick={() => setDrawerOpen(false)} />}
      <aside className={`shell__sidebar ${showSidebar ? 'is-open' : ''}`} aria-hidden={!showSidebar}>
        <Sidebar
          library={library}
          onOpen={(id) => {
            update((lib) => openDoc(lib, id));
            setDrawerOpen(false);
          }}
          onNew={newDraft}
          onRename={renameFromSidebar}
          onDuplicate={(id) => {
            update((lib) => duplicateDoc(lib, id));
            toast({ message: 'Duplicated. You are now editing the copy.' });
          }}
          onDelete={deleteDraft}
          onRestore={(id) => {
            update((lib) => restoreDoc(lib, id));
            toast({ message: 'Restored.' });
          }}
          onPurge={(id) => update((lib) => purgeDoc(lib, id))}
          onClose={compact ? () => setDrawerOpen(false) : undefined}
        />
      </aside>

      <main className="shell__main">
        {doc ? (
          <>
            {effectiveMode !== 'read' && <Toolbar view={view} />}
            <div className={`workspace workspace--${effectiveMode}`}>
              <section className="pane pane--editor" aria-hidden={effectiveMode === 'read'}>
                <MarkdownEditor
                  key={`${doc.id}:${revision}`}
                  className="editor"
                  label={`Markdown source of ${doc.title}`}
                  initialValue={doc.content}
                  onView={setView}
                  autoFocus={!compact}
                  onScrollRatio={syncScroll}
                  onChange={(content) => update((lib) => updateContent(lib, doc.id, content))}
                />
              </section>
              <section className="pane pane--preview" aria-hidden={effectiveMode === 'write'}>
                <div className="sheet">
                  <Preview ref={previewRef} source={doc.content} label={`Preview of ${doc.title}`} />
                  {!doc.content.trim() && <p className="preview-empty">Your words will show up here, formatted.</p>}
                </div>
              </section>
            </div>
          </>
        ) : (
          <EmptyState
            onNew={newDraft}
            hasTrash={trashedDocs(library).length > 0}
            onShowDrafts={() => (compact ? setDrawerOpen(true) : prefs.setSidebarOpen(true))}
          />
        )}
      </main>

      <footer className="statusbar">
        {doc ? (
          <>
            <span>{plural(stats.words, 'word')}</span>
            <span className="hide-xs">{plural(stats.characters, 'character')}</span>
            <span className="hide-xs">{stats.readingMinutes} min read</span>
          </>
        ) : (
          <span>{plural(liveDocs(library).length, 'draft')}</span>
        )}
        <SaveIndicator state={saveState} />
      </footer>

      <ShortcutsDialog open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
    </div>
  );
}
