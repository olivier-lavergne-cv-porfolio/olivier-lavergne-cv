import { useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { Download, Menu, X } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { isJumping, lockScroll, unlockScroll } from "../hooks/useSmoothScroll";

export function Header() {
  const { lang, setLang, t, ui } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const { scrollY } = useScroll();
  const lastY = useRef(0);
  // Levé par un lien du menu : jusqu'à l'arrivée, l'en-tête reste masqué pour
  // ne pas recouvrir le haut de la section atteinte, même en remontant
  const jumping = useRef(false);

  useMotionValueEvent(scrollY, "change", (latest) => {
    if (menuOpen) return;
    const diff = latest - lastY.current;
    if (jumping.current) {
      jumping.current = isJumping();
      setHidden(latest >= 80);
    } else if (latest < 80) setHidden(false);
    else if (diff > 4) setHidden(true);
    else if (diff < -4) setHidden(false);
    lastY.current = latest;
  });

  // Menu ouvert : la page reste figée derrière. Il se ferme avec Échap, d'un
  // appui à côté, ou quand l'écran devient assez large pour s'en passer
  useEffect(() => {
    if (!menuOpen) return;
    const wide = window.matchMedia("(min-width: 768px)");
    const close = () => setMenuOpen(false);
    const onPointerDown = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) close();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      close();
      menuButtonRef.current?.focus();
    };

    lockScroll();
    wide.addEventListener("change", close);
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      unlockScroll();
      wide.removeEventListener("change", close);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const navLinks = [
    { href: "#about", label: ui.expertise },
    { href: "#experience", label: ui.experience },
    { href: "#reseaux", label: ui.social },
    { href: "#contact", label: ui.contact },
  ];

  const pdf = `${import.meta.env.BASE_URL}Olivier_Lavergne_CV.pdf`;

  // Langue et PDF : dans la barre à partir de md, dans le menu en dessous, où
  // ils la feraient passer sur deux lignes
  const langToggle = (
    <div className="flex items-center rounded-full border border-[#aaaaaa] overflow-hidden text-caption uppercase">
      <button
        onClick={() => setLang("fr")}
        aria-pressed={lang === "fr"}
        className={`px-2.5 py-2 ${lang === "fr" ? "bg-black text-[#fffef7]" : "hover:text-[#666666]"}`}
      >
        FR
      </button>
      <button
        onClick={() => setLang("en")}
        aria-pressed={lang === "en"}
        className={`px-2.5 py-2 ${lang === "en" ? "bg-black text-[#fffef7]" : "hover:text-[#666666]"}`}
      >
        EN
      </button>
    </div>
  );

  return (
    <motion.header
      ref={headerRef}
      animate={{ y: hidden ? "-100%" : "0%" }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="font-editorial sticky top-0 z-50 bg-[#fffef7] text-black relative"
    >
      <div className="flex items-center justify-between gap-4 flex-wrap px-5 py-4 sm:px-8">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 rounded-full bg-black shrink-0 flex items-center justify-center" aria-hidden="true">
            <svg viewBox="0 0 140 100" fillRule="evenodd" className="w-5 h-auto text-[#fffef7]" fill="currentColor">
              <path d="M10,0 L70,0 L70,10 L80,10 L80,90 L70,90 L70,100 L10,100 L10,90 L0,90 L0,10 L10,10 Z M20,20 L60,20 L60,80 L20,80 Z" />
              <path d="M90,0 L110,0 L110,80 L140,80 L140,100 L90,100 Z" />
            </svg>
          </div>
          <div className="text-caption uppercase leading-tight">
            {t.name}
          </div>
        </div>

        <div className="flex items-center gap-6">
          <nav className="hidden md:flex items-center gap-6 text-caption uppercase">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => {
                  jumping.current = true;
                }}
                className="hover:text-[#666666]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <div className="hidden md:block">{langToggle}</div>

            <a
              href={pdf}
              download="Olivier_Lavergne_CV.pdf"
              aria-label={ui.download}
              className="hidden md:flex w-9 h-9 rounded-full border border-[#aaaaaa] hover:border-black items-center justify-center"
            >
              <Download className="w-4 h-4" />
            </a>

            <button
              ref={menuButtonRef}
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-label={ui.menu}
              className="md:hidden text-body-sm text-[#fffef7] bg-black rounded-full px-6 py-3"
            >
              {menuOpen ? <X className="w-4 h-5" /> : ui.menu}
            </button>
          </div>
        </div>
      </div>

      {menuOpen && (
        // Posé par-dessus la page, qui ne bouge donc pas à l'ouverture
        <nav
          data-lenis-prevent
          className="md:hidden absolute top-full inset-x-0 max-h-[calc(100dvh-100%)] overflow-y-auto overscroll-contain bg-[#fffef7] flex flex-col border-y border-[#e8e6dd] px-5 py-4 gap-4 text-body-sm uppercase"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => {
                jumping.current = true;
                setMenuOpen(false);
              }}
              className="hover:text-[#666666]"
            >
              {link.label}
            </a>
          ))}
          <a
            href={pdf}
            download="Olivier_Lavergne_CV.pdf"
            className="flex items-center gap-2 hover:text-[#666666]"
          >
            {ui.download}
            <Download className="w-4 h-4" />
          </a>
          <div className="self-start">{langToggle}</div>
        </nav>
      )}
    </motion.header>
  );
}
