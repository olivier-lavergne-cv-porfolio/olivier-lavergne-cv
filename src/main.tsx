import { StrictMode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'motion/react';
import App from './App.tsx';
import './index.css';
import { LanguageProvider } from './context/LanguageContext';

// Rendu synchrone : le navigateur cherche la section d'une adresse en #contact dès
// la fin de la lecture du HTML ; elle doit déjà exister à ce moment-là
flushSync(() =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <MotionConfig reducedMotion="user">
        <LanguageProvider>
          <App />
        </LanguageProvider>
      </MotionConfig>
    </StrictMode>,
  ),
);
