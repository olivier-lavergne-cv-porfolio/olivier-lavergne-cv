import React, { createContext, useContext, useEffect, useState } from 'react';
import { CV_DATA_FR, CV_DATA_EN } from '../data';
import { BASE } from '../site';

export type Language = 'fr' | 'en';

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: typeof CV_DATA_FR;
  ui: {
    expertise: string;
    contact: string;
    download: string;
    startProject: string;
    viewProject: string;
    featured: string;
    letsTalk: string;
    skillsTitle: string;
    skillsSubtitle: string;
    experienceTitle: string;
    experienceSubtitle: string;
    videosLabel: string;
    watchOn: string;
    social: string;
    menu: string;
    play: string;
    swipeHint: string;
    filter: string;
    all: string;
    client: string;
    craft: string;
    need: string;
    answer: string;
    delivered: string;
    showDetail: string;
    hideDetail: string;
    close: string;
    previous: string;
    next: string;
    backToTop: string;
    videos: string;
    career: string;
    watchShowreel: string;
    pauseImage: string;
    resumeImage: string;
    readMore: string;
    readLess: string;
    copy: string;
    copied: string;
    home: string;
  }
}

const UI_FR = {
  expertise: "Expertise",
  contact: "Contact",
  download: "CV PDF",
  startProject: "Démarrer un projet",
  viewProject: "Voir le projet",
  featured: "En Vedette",
  letsTalk: "Let's talk",
  skillsTitle: "Compétences",
  skillsSubtitle: "De la prise de vue à l'IA générative.",
  experienceTitle: "Parcours & Expérience",
  experienceSubtitle: "Vingt ans, six étapes.",
  videosLabel: "Vidéos & Motion Design",
  watchOn: "Voir sur",
  social: "Réseaux",
  menu: "Menu",
  play: "Lire",
  swipeHint: "Glisse ou fais défiler →",
  filter: "Filtrer les vidéos",
  all: "Tout",
  client: "Client",
  craft: "Savoir-faire",
  need: "Besoin",
  answer: "Réponse",
  delivered: "Livré",
  showDetail: "Voir le détail",
  hideDetail: "Masquer le détail",
  close: "Fermer",
  previous: "Vidéo précédente",
  next: "Vidéo suivante",
  backToTop: "Retour en haut",
  videos: "Vidéos",
  career: "Parcours",
  watchShowreel: "Voir le showreel",
  pauseImage: "Arrêter l'image animée",
  resumeImage: "Relancer l'image animée",
  readMore: "Lire la suite",
  readLess: "Réduire",
  copy: "Copier l'adresse",
  copied: "Adresse copiée",
  home: "Haut de page",
};

const UI_EN = {
  expertise: "Expertise",
  contact: "Contact",
  download: "PDF Resume",
  startProject: "Start a project",
  viewProject: "View project",
  featured: "Featured",
  letsTalk: "Let's talk",
  skillsTitle: "Skills",
  skillsSubtitle: "From filming to generative AI.",
  experienceTitle: "Career & Experience",
  experienceSubtitle: "Twenty years, six stages.",
  videosLabel: "Videos & Motion Design",
  watchOn: "Watch on",
  social: "Social",
  menu: "Menu",
  play: "Play",
  swipeHint: "Swipe or scroll →",
  filter: "Filter videos",
  all: "All",
  client: "Client",
  craft: "Craft",
  need: "Need",
  answer: "Answer",
  delivered: "Delivered",
  showDetail: "View details",
  hideDetail: "Hide details",
  close: "Close",
  previous: "Previous video",
  next: "Next video",
  backToTop: "Back to top",
  videos: "Videos",
  career: "Career",
  watchShowreel: "Watch the showreel",
  pauseImage: "Pause the moving image",
  resumeImage: "Resume the moving image",
  readMore: "Read more",
  readLess: "Show less",
  copy: "Copy address",
  copied: "Address copied",
  home: "Top of page",
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const META: Record<Language, { title: string; description: string }> = {
  fr: {
    title: "Olivier Lavergne — Vidéaste & Motion Designer IA · Toulouse",
    description: "Olivier Lavergne — Vidéaste, Motion Designer & Expert IA Générative Créative. Plus de 20 ans de production vidéo pour Airbus, M6 Group. Toulouse & au-delà.",
  },
  en: {
    title: "Olivier Lavergne — Videographer & AI Motion Designer · Toulouse",
    description: "Olivier Lavergne — Videographer, Motion Designer & Creative Generative AI Expert. 20+ years of video production for Airbus, M6 Group. Toulouse & beyond.",
  },
};

/** Chaque langue a sa page, / et /en/ : c'est l'adresse qui décide de la langue. */
export const pagePath = (lang: Language) => BASE + (lang === 'en' ? 'en/' : '');
export const pageLang = (): Language => (location.pathname.startsWith(pagePath('en')) ? 'en' : 'fr');

export function LanguageProvider({ initial, children }: { initial: Language; children: React.ReactNode }) {
  const [lang, setLangState] = useState(initial);

  // La page change de langue sur place : l'adresse suit, sans étape de plus au
  // retour arrière. Celui-ci peut ramener à une étape vue dans l'autre langue.
  const setLang = (next: Language) => {
    history.replaceState(history.state, '', pagePath(next) + location.hash);
    setLangState(next);
  };
  useEffect(() => {
    const onPopState = () => setLangState(pageLang());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Lecteurs d'écran (voix), onglet et extrait suivent la langue affichée
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = META[lang].title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', META[lang].description);
  }, [lang]);

  const value = {
    lang,
    setLang,
    t: lang === 'fr' ? CV_DATA_FR : CV_DATA_EN,
    ui: lang === 'fr' ? UI_FR : UI_EN,
  };

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
