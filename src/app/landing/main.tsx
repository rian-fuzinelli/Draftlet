import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../../shared/styles/base.css';
import '../../features/landing/ui/landing.css';
import { Landing } from '../../features/landing';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Landing />
  </StrictMode>,
);
