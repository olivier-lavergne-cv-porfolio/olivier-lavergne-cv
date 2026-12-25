import { useEffect, useState, type RefObject } from "react";
import { useLanguage } from "../context/LanguageContext";
import { scrollToTop } from "../hooks/useSmoothScroll";
import { Monogram } from "./navigation";

/**
 * Navigation du téléphone et de la tablette, sous le pouce. Le bouton Menu ne
 * bouge jamais : il ferme aussi. Entre le premier écran, qui a ses propres
 * boutons, et la fin de page, la barre se déploie : retour en haut et contact.
 */
export function Dock({
  open,
  onToggle,
  buttonRef,
}: {
  open: boolean;
  onToggle: () => void;
  buttonRef: RefObject<HTMLButtonElement | null>;
}) {
  const { ui } = useLanguage();
  const [between, setBetween] = useState(false);

  useEffect(() => {
    const update = () => {
      const cta = document.querySelector("[data-cta]")?.getBoundingClientRect();
      const end = document.getElementById("contact")?.getBoundingClientRect();
      setBetween(!!cta && !!end && cta.bottom < 0 && end.top > window.innerHeight * 0.55);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const wide = between && !open;

  return (
    <div className="font-editorial page-x pointer-events-none fixed inset-x-0 bottom-4 z-[110] flex justify-end lg:hidden">
      <div
        data-wide={wide}
        className="pointer-events-auto flex max-w-full items-center rounded-full border border-[#fffef7]/25 bg-black p-1 text-[#fffef7]"
      >
        <div className="dock-more min-w-0">
          <div inert={!wide} className="flex min-w-0 items-center overflow-hidden">
            <button
              onClick={scrollToTop}
              aria-label={ui.home}
              className="focus-in flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full"
            >
              <Monogram />
            </button>
            <a
              href="#contact"
              className="focus-in text-body-sm flex h-11 items-center whitespace-nowrap pl-1 pr-3 min-[360px]:pl-2 min-[360px]:pr-5"
            >
              {ui.startProject}
            </a>
          </div>
        </div>
        <button
          ref={buttonRef}
          onClick={onToggle}
          aria-expanded={open}
          aria-controls="menu"
          className="focus-in text-body-sm h-11 min-w-[5.5rem] shrink-0 cursor-pointer rounded-full bg-[#fffef7] px-5 text-black active:bg-[#ff209a]"
        >
          {open ? ui.close : ui.menu}
        </button>
      </div>
    </div>
  );
}
