import { useLanguage } from "../context/LanguageContext";

export const PDF = {
  href: `${import.meta.env.BASE_URL}Olivier_Lavergne_CV.pdf`,
  download: "Olivier_Lavergne_CV.pdf",
};

/** Les sections, dans l'ordre de la page. */
export function useSections() {
  const { ui } = useLanguage();
  return [
    { id: "reseaux", label: ui.videos },
    { id: "about", label: ui.expertise },
    { id: "skills", label: ui.skillsTitle },
    { id: "experience", label: ui.career },
    { id: "contact", label: ui.contact },
  ];
}

/** Réseaux et CV, au pied du menu et de la page. */
export function useLinks() {
  const { t, ui } = useLanguage();
  return [
    { label: "LinkedIn", href: t.contact.linkedin, target: "_blank" },
    { label: "Instagram", href: t.contact.instagram, target: "_blank" },
    { label: "TikTok", href: t.contact.tiktok, target: "_blank" },
    { label: ui.download, ...PDF },
  ];
}

export function Monogram() {
  return (
    <svg viewBox="0 0 140 100" fillRule="evenodd" className="h-auto w-5" fill="currentColor" aria-hidden="true">
      <path d="M10,0 L70,0 L70,10 L80,10 L80,90 L70,90 L70,100 L10,100 L10,90 L0,90 L0,10 L10,10 Z M20,20 L60,20 L60,80 L20,80 Z" />
      <path d="M90,0 L110,0 L110,80 L140,80 L140,100 L90,100 Z" />
    </svg>
  );
}

export function LangToggle({ inverted = false }: { inverted?: boolean }) {
  const { lang, setLang } = useLanguage();
  const on = inverted ? "bg-[#fffef7] text-black" : "bg-black text-[#fffef7]";
  return (
    <div
      className={`text-caption flex items-center overflow-hidden rounded-full border uppercase ${
        inverted ? "border-[#fffef7]/60" : "border-[#aaaaaa]"
      }`}
    >
      {(["fr", "en"] as const).map((l) => (
        <button
          key={l}
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={`focus-in h-11 min-w-11 cursor-pointer px-3 uppercase ${lang === l ? on : ""}`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}
