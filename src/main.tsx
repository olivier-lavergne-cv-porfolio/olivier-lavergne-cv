import { createRoot, hydrateRoot } from 'react-dom/client';
import { Root } from './Root';
import './index.css';
import { pageLang, pagePath } from './context/LanguageContext';

function start() {
  // Ancienne adresse de la version anglaise
  if (new URLSearchParams(location.search).get('lang') === 'en' && pageLang() === 'fr') {
    return location.replace(pagePath('en') + location.hash);
  }

  const root = document.getElementById('root')!;
  const app = <Root lang={pageLang()} />;
  // En développement, la page n'est pas écrite d'avance (cf. prerender) : #root est vide
  if (root.hasChildNodes()) hydrateRoot(root, app);
  else createRoot(root).render(app);
}

// Script `async` (cf. index.html) : la page s'affiche, et se place à la section
// demandée, sans l'attendre. Il peut en revanche arriver avant la fin du HTML.
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
else start();
