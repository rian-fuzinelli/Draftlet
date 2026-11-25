// Drafts slice: the document library (create, open, rename, duplicate,
// delete, restore, purge), its persistence in localStorage, and the UI that
// manages it. Other slices and the app shell import only from this file.
export * from './model/library';
export { excerpt } from './model/excerpt';
export { saveErrorText, type SaveFailure } from './model/saveErrors';
export { useLibrary, type SaveState } from './hooks/useLibrary';
export { Sidebar, type SidebarProps } from './ui/Sidebar';
export { TrashRow } from './ui/TrashRow';
export { TitleField } from './ui/TitleField';
export { EmptyState } from './ui/EmptyState';
export { SaveIndicator } from './ui/SaveIndicator';
