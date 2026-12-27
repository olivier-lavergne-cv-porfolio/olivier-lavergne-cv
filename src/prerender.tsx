import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import type { ReactNode } from "react";
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import { META, type Language } from "./context/LanguageContext";
import { mainVideo } from "./media";
import { Root } from "./Root";
import { SITE } from "./site";

/**
 * Dernière étape de la compilation (cf. package.json) : écrit les deux pages du
 * site, / en français et /en/ en anglais, son plan et robots.txt. Les moteurs de
 * recherche et les aperçus de partage y lisent tout le contenu sans exécuter de
 * JavaScript, et le visiteur voit la page sans l'attendre.
 */
const urls: Record<Language, string> = { fr: SITE, en: `${SITE}en/` };

const TEXT: Record<Language, { share: string; job: string; image: string; locale: string; video: string; about: string }> = {
  fr: {
    share: "Olivier Lavergne — Vidéaste & Motion Designer IA",
    job: "Vidéaste, Motion Designer & Expert IA Générative Créative",
    image: "og-image.png",
    locale: "fr_FR",
    video: "Showreel d'Olivier Lavergne",
    about: "Extraits de vidéos, de motion design et de créations en IA générative réalisés par Olivier Lavergne.",
  },
  en: {
    share: "Olivier Lavergne — Videographer & AI Motion Designer",
    job: "Videographer, Motion Designer & Creative Generative AI Expert",
    image: "og-image-en.png",
    locale: "en_US",
    video: "Olivier Lavergne's showreel",
    about: "Excerpts from videos, motion design and generative AI work by Olivier Lavergne.",
  },
};

const alternates = (Object.keys(urls) as Language[]).map((l) => ({ hreflang: l, href: urls[l] }));

/** Ce que la page dit d'elle-même : onglet, moteurs de recherche, LinkedIn, WhatsApp… */
function Head({ lang }: { lang: Language }): ReactNode {
  const { title, description } = META[lang];
  const { share, job, image, locale, video, about } = TEXT[lang];
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        name: "Olivier Lavergne",
        url: urls[lang],
        image: SITE + image,
        jobTitle: job,
        address: { "@type": "PostalAddress", addressLocality: "Toulouse", addressCountry: "FR" },
        knowsLanguage: ["fr", "en"],
        sameAs: [
          "https://linkedin.com/in/olivierlavergne",
          "https://instagram.com/ol_creative_design",
          "https://www.tiktok.com/@ol.creative.design",
        ],
      },
      {
        "@type": "VideoObject",
        name: video,
        description: about,
        uploadDate: "2025-09-02T05:33:31-07:00",
        duration: "PT1M50S",
        embedUrl: `https://www.youtube.com/embed/${mainVideo.id}`,
        thumbnailUrl: `${SITE}showreel/still-1920.webp`,
      },
    ],
  };
  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={urls[lang]} />
      {alternates.map((a) => (
        <link key={a.hreflang} rel="alternate" hrefLang={a.hreflang} href={a.href} />
      ))}
      <link rel="alternate" hrefLang="x-default" href={urls.fr} />
      <meta property="og:type" content="profile" />
      <meta property="og:site_name" content="Olivier Lavergne" />
      <meta property="og:title" content={share} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={urls[lang]} />
      <meta property="og:image" content={SITE + image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={`Olivier Lavergne — ${job}`} />
      <meta property="og:locale" content={locale} />
      <meta property="og:locale:alternate" content={TEXT[lang === "fr" ? "en" : "fr"].locale} />
      <meta property="profile:first_name" content="Olivier" />
      <meta property="profile:last_name" content="Lavergne" />
      <meta name="twitter:card" content="summary_large_image" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
    </>
  );
}

const page = readFileSync("dist/index.html", "utf8");
mkdirSync("dist/en", { recursive: true });
for (const lang of ["fr", "en"] as const) {
  writeFileSync(
    `dist/${lang === "en" ? "en/" : ""}index.html`,
    page
      .replace('<html lang="fr">', () => `<html lang="${lang}">`)
      .replace("<!--head-->", () => renderToStaticMarkup(<Head lang={lang} />))
      .replace('<div id="root">', () => `<div id="root">${renderToString(<Root lang={lang} />)}`),
  );
}

writeFileSync(
  "dist/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${Object.values(urls)
  .map(
    (url) => `  <url>
    <loc>${url}</loc>
${alternates.map((a) => `    <xhtml:link rel="alternate" hreflang="${a.hreflang}" href="${a.href}"/>`).join("\n")}
  </url>`,
  )
  .join("\n")}
</urlset>
`,
);

writeFileSync("dist/robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);
