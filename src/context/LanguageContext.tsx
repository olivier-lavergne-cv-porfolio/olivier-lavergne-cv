import React, { createContext, useContext, useEffect, useState } from 'react';
import { CV_DATA_FR, CV_DATA_EN } from '../data';

type Language = 'fr' | 'en';

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: typeof CV_DATA_FR;
  ui: {
    expertise: string;
    experience: string;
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
    showreelSubtitle: string;
    watchOn: string;
    social: string;
    menu: string;
    play: string;
    swipeHint: string;
    showDetail: string;
    hideDetail: string;
    close: string;
    previous: string;
    next: string;
    backToTop: string;
  }
}

const UI_FR = {
  expertise: "Expertise",
  experience: "Expérience",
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
  showreelSubtitle: "Faire ressentir, d'abord.",
  watchOn: "Voir sur",
  social: "Réseaux",
  menu: "Menu",
  play: "Lire",
  swipeHint: "Glisse ou fais défiler →",
  showDetail: "Voir le détail",
  hideDetail: "Masquer le détail",
  close: "Fermer",
  previous: "Vidéo précédente",
  next: "Vidéo suivante",
  backToTop: "Retour en haut",
};

const UI_EN = {
  expertise: "Expertise",
  experience: "Experience",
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
  showreelSubtitle: "Feel it first.",
  watchOn: "Watch on",
  social: "Social",
  menu: "Menu",
  play: "Play",
  swipeHint: "Swipe or scroll →",
  showDetail: "View details",
  hideDetail: "Hide details",
  close: "Close",
  previous: "Previous video",
  next: "Next video",
  backToTop: "Back to top",
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const META: Record<Language, { title: string; description: string }> = {
  fr: {
    title: "Olivier Lavergne — Vidéaste & Motion Designer IA · Toulouse",
    description: "Olivier Lavergne — Vidéaste, Motion Designer & Expert IA Générative Créative. Plus de 20 ans de production vidéo pour Airbus, M6 Group. Toulouse & au-delà.",
  },
  en: {
    title: "Olivier Lavergne — Videographer & AI Motion Designer · Toulouse",
    description: "Olivier Lavergne — Videographer, Motion Designer & Creative Generative AI Expert. 20+ years of video production for Airbus, M6 Group. Toulouse & beyond.",
  },
};

const STORAGE_KEY = 'lang';

/**
 * Langue de départ : `?lang=en` dans l'URL, sinon le dernier choix du
 * visiteur, sinon le français. On ne suit volontairement pas la langue du
 * navigateur : Googlebot rend la page en anglais, il indexerait alors la
 * version EN au lieu de la version française.
 */
function initialLang(): Language {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get('lang');
    if (fromUrl === 'fr' || fromUrl === 'en') return fromUrl;
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'fr' || stored === 'en') return stored;
  } catch {
    /* stockage indisponible (navigation privée…) : langue par défaut */
  }
  return 'fr';
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>(initialLang);

  const setLang = (next: Language) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* sans stockage, le choix vaut pour la visite en cours */
    }
  };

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
