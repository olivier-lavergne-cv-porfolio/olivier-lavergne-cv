import { StrictMode } from 'react';
import { MotionConfig } from 'motion/react';
import App from './App';
import { LanguageProvider, type Language } from './context/LanguageContext';

/** L'application, telle que la rendent la compilation (prerender) et le navigateur (main). */
export function Root({ lang }: { lang: Language }) {
  return (
    <StrictMode>
      <MotionConfig reducedMotion="user">
        <LanguageProvider initial={lang}>
          <App />
        </LanguageProvider>
      </MotionConfig>
    </StrictMode>
  );
}
