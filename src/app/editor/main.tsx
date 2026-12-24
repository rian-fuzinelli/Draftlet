import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../../shared/styles/base.css';
import './editor-app.css';
import { ToastProvider } from '../../shared/ui/Toasts';
import { EditorApp } from './EditorApp';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <EditorApp />
    </ToastProvider>
  </StrictMode>,
);
