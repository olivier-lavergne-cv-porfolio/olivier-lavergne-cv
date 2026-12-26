import { BASE } from "./site";

const DIR = `${BASE}reels/`;

export type Video = {
  id: string;
  title: string;
  /** Là où la vidéo est publiée */
  host: "YouTube" | "Instagram";
  url: string;
  /** Vidéo entière hébergée ici (public/reels/reel-<id>.mp4) : elle se lit sur place */
  file?: boolean;
};

/** Filtres de la galerie, dans l'ordre d'affichage. */
export const TYPES = {
  ads: { fr: "Publicité", en: "Advertising" },
  corporate: { fr: "Corporate", en: "Corporate" },
  ai: { fr: "IA générative", en: "Generative AI" },
  art: { fr: "Art & culture", en: "Art & culture" },
};
export type ProjectType = keyof typeof TYPES;

type Story = {
  text?: string;
  /** Étude de cas */
  craft?: string;
  need?: string;
  answer?: string;
  delivered?: string;
};

export type Project = Video & {
  /** Le premier est affiché sur la carte, sauf si un client est connu */
  types: ProjectType[];
  year?: number;
  client?: string;
  /** Extrait muet de 5 s (public/reels/preview-<id>.mp4) */
  preview?: boolean;
  fr: Story;
  en: Story;
};

export const mainVideo: Video = {
  id: "Fp3g5hr6RAU",
  title: "Showreel",
  host: "YouTube",
  url: "https://youtu.be/Fp3g5hr6RAU",
};

/** La galerie, dans l'ordre d'affichage. */
export const projects: Project[] = [
  {
    id: "De3pjEeR_kZ",
    title: "Ads & Motion",
    host: "Instagram",
    url: "https://www.instagram.com/reel/De3pjEeR_kZ/",
    types: ["ads", "ai"],
    year: 2026,
    file: true,
    preview: true,
    fr: {
      craft: "Film publicitaire, motion design, IA générative",
      need: "Donner son rythme à une marque, du brief à l'écran.",
      answer: "Prises de vues réelles et images générées par IA se répondent dans un même montage.",
      delivered: "Des films pour des marques, des chaînes de télévision et des agences, de New York à Toulouse.",
    },
    en: {
      craft: "Ad films, motion design, generative AI",
      need: "Give a brand its rhythm, from brief to screen.",
      answer: "Live action and AI-generated images answer each other in a single edit.",
      delivered: "Films for brands, TV networks and agencies, from New York to Toulouse.",
    },
  },
  {
    id: "De3pThNR1Zw",
    title: "Corporate & Motion",
    host: "Instagram",
    url: "https://www.instagram.com/reel/De3pThNR1Zw/",
    types: ["corporate"],
    year: 2026,
    client: "Airbus, M6 Group",
    file: true,
    preview: true,
    fr: {
      craft: "Film d'entreprise, motion design, 3D",
      need: "Rendre clairs des sujets complexes, et donner envie de les regarder.",
      answer: "Une forme pour chaque sujet\u00a0: schéma animé, personnage, objet en 3D ou tournage.",
      delivered: "Des films d'entreprise et des animations, de l'aéronautique à la télévision.",
    },
    en: {
      craft: "Corporate films, motion design, 3D",
      need: "Make complex subjects clear, and worth watching.",
      answer: "A form for each subject: animated diagram, character, 3D object or live footage.",
      delivered: "Corporate films and animations, from aerospace to television.",
    },
  },
  {
    id: "De3pHE1Rk7x",
    title: "Artist Stories",
    host: "Instagram",
    url: "https://www.instagram.com/reel/De3pHE1Rk7x/",
    types: ["art"],
    year: 2026,
    file: true,
    preview: true,
    fr: {
      craft: "Direction artistique, vidéo, photo, édition, web",
      need: "Faire vivre l'univers d'un artiste de street art au-delà de ses toiles.",
      answer: "Atelier, expositions, peinture en direct\u00a0: une seule direction artistique sur tous les supports.",
      delivered: "Vidéos, photos, livre d'art et site web.",
    },
    en: {
      craft: "Art direction, video, photo, publishing, web",
      need: "Bring a street artist's world to life beyond the canvas.",
      answer: "Studio, exhibitions, live painting: one creative direction across every medium.",
      delivered: "Videos, photos, art book and website.",
    },
  },
  {
    id: "uLMkjJjTc9s",
    title: "Ads Flow",
    host: "YouTube",
    url: "https://www.youtube.com/shorts/uLMkjJjTc9s",
    types: ["ads", "ai"],
    year: 2025,
    preview: true,
    fr: {
      text: "Des spots imaginés et fabriqués en IA générative. Une rose se verse dans un flacon, un cube noir s'ouvre sur une voiture, une machine à écrire devient une signature.",
    },
    en: {
      text: "Spots imagined and made with generative AI. A rose pours itself into a bottle, a black cube opens onto a car, a typewriter turns into a signature.",
    },
  },
  {
    id: "0kBfVG1fZxs",
    title: "CyberTour",
    host: "YouTube",
    url: "https://www.youtube.com/shorts/0kBfVG1fZxs",
    types: ["corporate"],
    fr: { text: "Annonce du Cyber Tour\u00a0: une journée consacrée à la cybersécurité, au Théâtre de la Cité, à Toulouse." },
    en: { text: "Announcement for the Cyber Tour: a day devoted to cybersecurity at the Théâtre de la Cité in Toulouse." },
  },
  {
    id: "DfUYMZvNSv0",
    title: "FHX",
    host: "Instagram",
    url: "https://www.instagram.com/reel/DfUYMZvNSv0/",
    types: ["ai"],
    year: 2026,
    file: true,
    preview: true,
    fr: {
      text: "Portraits en noir et blanc générés par IA, animés puis passés au glitch\u00a0: balayage, décalage des couleurs, coupes franches.",
    },
    en: {
      text: "Black-and-white portraits generated with AI, animated then glitched: scan lines, colour shifts, hard cuts.",
    },
  },
  {
    id: "DfSwfkut6nN",
    title: "Tokyo",
    host: "Instagram",
    url: "https://www.instagram.com/reel/DfSwfkut6nN/",
    types: ["ai"],
    year: 2026,
    file: true,
    preview: true,
    fr: {
      text: "Une suite de plans de cinéma générés par IA\u00a0: un trône sous les néons, un kimono dans une rame de métro, un cri.",
    },
    en: {
      text: "A run of cinematic shots generated with AI: a throne under neon lights, a kimono in a subway car, a scream.",
    },
  },
  {
    // Montage d'extraits d'un film : il se regarde sur Instagram, où il est crédité
    id: "DffmgajtJM0",
    title: "Ossessione",
    host: "Instagram",
    url: "https://www.instagram.com/reel/DffmgajtJM0/",
    types: ["art"],
    year: 2026,
    fr: {},
    en: {},
  },
];

/**
 * Affiches de la galerie : WebP verticaux de 720px de large (cwebp -q 78 -m 6
 * -sharp_yuv -resize 720 0).
 */
export const posterUrl = (id: string) => `${DIR}reel-${id}.webp`;

/** Vignettes de 240px de large, pour la pellicule du menu. */
export const miniUrl = (id: string) => `${DIR}mini-${id}.webp`;

/** MP4 de 540 et 720px de large (libx264, -movflags +faststart). */
export const previewUrl = (id: string) => `${DIR}preview-${id}.mp4`;
export const videoUrl = (id: string) => `${DIR}reel-${id}.mp4`;

/** Vrai si une vidéo peut partir seule : ni animations réduites, ni données comptées. */
export function canAutoplay() {
  const net = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return (
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
    !net?.saveData &&
    (net?.effectiveType ?? "4g") === "4g"
  );
}
