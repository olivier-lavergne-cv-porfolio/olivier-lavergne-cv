import { useState } from "react";
import { useLanguage } from "../context/LanguageContext";
import { PixelEdge } from "../lib/pixels";
import { useLinks } from "./navigation";

export function Footer() {
  const { t, ui, lang } = useLanguage();
  const links = useLinks();
  const [copied, setCopied] = useState(false);

  // Beaucoup de visiteurs n'ont pas de messagerie reliée au navigateur
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(t.contact.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      /* presse-papiers refusé : l'adresse reste lisible à côté */
    }
  };

  return (
    <footer className="font-editorial bg-black text-[#fffef7] print:bg-transparent print:text-black">
      <PixelEdge />
      <div id="contact" className="page-x section-y flex flex-col gap-[clamp(2.5rem,5vw,7rem)] print:pb-8!">
        <div className="flex flex-col gap-4">
          <h2 className="text-caption uppercase text-[#ff209a]">{ui.contact}</h2>
          {/* D'un bord à l'autre : sur une ligne dès la tablette, sur deux au
              téléphone. --line et --word : largeur de la phrase et de son mot le
              plus long, en em. */}
          <a
            href={`mailto:${t.contact.email}`}
            className="giant w-fit -ml-[0.05em] font-light leading-[0.95] tracking-[-0.05em]"
            style={(lang === "fr" ? { "--line": 7.5, "--word": 3.94 } : { "--line": 5.4, "--word": 2.76 }) as React.CSSProperties}
          >
            {ui.startProject}
          </a>
        </div>

        <div className="grid-12 items-end gap-y-10">
          <div className="col-span-12 flex flex-col items-start gap-5 lg:col-span-7">
            <div className="flex flex-wrap gap-2 text-body-sm sm:text-body print:hidden">
              <a href={`mailto:${t.contact.email}`} className="btn btn-paper max-sm:px-[1.2em]">
                {t.contact.email}
              </a>
              <button type="button" onClick={copy} aria-live="polite" className="btn btn-line-paper max-sm:px-[1.2em]">
                {copied ? ui.copied : ui.copy}
              </button>
            </div>
            <div className="flex flex-col">
              <div className="text-subheading">{t.name}</div>
              <a href={`tel:${t.contact.phone.replace(/\s/g, "")}`} className="link text-subheading flex min-h-11 items-center">
                {t.contact.phone}
              </a>
              {/* Boutons et liens sont masqués à l'impression : le CV imprimé
                  garde l'email et les adresses en clair */}
              <div className="hidden print:flex flex-col gap-1 text-body-sm">
                <span>{t.title} — {t.subtitle}</span>
                <span>{t.contact.email}</span>
                <span>{t.contact.linkedin.replace(/^https?:\/\//, "")}</span>
                <span>{t.contact.instagram.replace(/^https?:\/\//, "")}</span>
              </div>
            </div>
          </div>
          <ul className="text-subheading col-span-12 flex flex-wrap gap-x-7 lg:col-span-5 lg:justify-end print:hidden">
            {links.map(({ label, ...link }) => (
              <li key={label}>
                <a {...link} rel="noopener noreferrer" className="flex min-h-11 items-center">
                  <span className="link">{label}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="text-caption border-t border-[#fffef7]/30 page-x pt-6 pb-24 uppercase text-[#fffef7]/70 lg:pb-6 print:border-[#aaaaaa] print:pb-0 print:text-black">
        © OL Creative Design —{" "}
        <a
          href="https://www.google.com/maps/@43.6180419,1.4366606,3a,75y,258.99h,90t/data=!3m7!1e1!3m5!1siHg9kulbr2lOLcxFxLxiTQ!2e0!6shttps:%2F%2Fstreetviewpixels-pa.googleapis.com%2Fv1%2Fthumbnail%3Fcb_client%3Dmaps_sv.tactile%26w%3D900%26h%3D600%26pitch%3D0%26panoid%3DiHg9kulbr2lOLcxFxLxiTQ%26yaw%3D258.99!7i16384!8i8192?entry=ttu&g_ep=EgoyMDI2MDgxOS4wIKXMDSoASAFQAw%3D%3D"
          target="_blank"
          rel="noopener noreferrer"
          className="-my-3.5 inline-block py-3.5"
        >
          <span className="link">{t.contact.location}</span>
        </a>
      </div>
    </footer>
  );
}
