import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { Download } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { isJumping } from "../hooks/useSmoothScroll";
import { LangToggle, Monogram, usePdf, useSections } from "./navigation";

/**
 * Sur ordinateur, la barre complète : elle s'efface en descendant et revient en
 * remontant. Sur téléphone et tablette, une simple ligne en haut de page : la
 * navigation est en bas, sous le pouce (cf. Dock).
 */
export function Header({ active }: { active: string }) {
  const { t, ui } = useLanguage();
  const sections = useSections();
  const pdf = usePdf();
  const [hidden, setHidden] = useState(false);
  const [overImage, setOverImage] = useState(true);
  const { scrollY } = useScroll();
  const lastY = useRef(0);
  // Levé par un lien du menu : jusqu'à l'arrivée, l'en-tête reste masqué pour
  // ne pas recouvrir le haut de la section atteinte, même en remontant
  const jumping = useRef(false);

  useMotionValueEvent(scrollY, "change", (latest) => {
    setOverImage(latest < document.getElementById("accueil")!.offsetHeight - 80);
    const diff = latest - lastY.current;
    if (jumping.current) {
      jumping.current = isJumping();
      setHidden(latest >= 80);
    } else if (latest < 80) setHidden(false);
    else if (diff > 4) setHidden(true);
    else if (diff < -4) setHidden(false);
    lastY.current = latest;
  });

  return (
    <motion.header
      animate={{ y: hidden ? "-101%" : "0%" }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className={`font-editorial relative top-0 z-50 mb-[calc(-1*var(--header))] flex h-(--header) items-center lg:sticky ${
        overImage ? "text-[#fffef7]" : "bg-[#fffef7] text-black"
      }`}
    >
      <div className="page-x flex w-full items-center justify-between gap-4">
        <a href="#accueil" className="flex min-h-11 items-center gap-3">
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
              overImage ? "bg-[#fffef7] text-black" : "bg-black text-[#fffef7]"
            }`}
          >
            <Monogram />
          </span>
          <span className="text-caption uppercase leading-tight">{t.name}</span>
        </a>

        <nav className="text-caption hidden items-center gap-[clamp(1rem,1.7vw,2.75rem)] uppercase lg:flex">
          {sections.slice(0, -1).map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              aria-current={active === s.id || undefined}
              onClick={() => {
                jumping.current = true;
              }}
              className="flex min-h-11 items-center gap-[0.55em]"
            >
              <i className="pixel" aria-hidden="true" />
              <span className="link">{s.label}</span>
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <LangToggle inverted={overImage} />
          <a
            {...pdf}
            aria-label={ui.download}
            className={`btn hidden! min-h-11! w-11 p-0! lg:inline-flex! ${overImage ? "btn-line-paper" : "btn-line"}`}
          >
            <Download className="h-4 w-4" />
          </a>
          <a
            href="#contact"
            onClick={() => {
              jumping.current = true;
            }}
            className={`btn text-body-sm hidden! min-h-11! py-0! lg:inline-flex! ${overImage ? "btn-paper" : "btn-ink"}`}
          >
            {ui.startProject}
          </a>
        </div>
      </div>
    </motion.header>
  );
}
