import { useEffect } from "react";
import Lenis from "lenis";

let lenisInstance: Lenis | null = null;

export function useSmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({
      autoRaf: true,
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      // Les liens du menu défilent jusqu'à leur section (cf. isJumping)
      anchors: { userData: { jump: true } },
      // Galerie épinglée (cf. Social) : un geste horizontal du pavé tactile la
      // fait avancer lui aussi, mais s'arrête à ses extrémités
      virtualScroll: (data) => {
        const track = (data.event.target as Element).closest<HTMLElement>("[data-swipe-track]");
        if (track && Math.abs(data.deltaX) > Math.abs(data.deltaY)) {
          const start = track.getBoundingClientRect().top + window.scrollY;
          const end = start + track.offsetHeight - window.innerHeight;
          const delta = Math.min(Math.max(lenis.targetScroll + data.deltaX, start), end) - lenis.targetScroll;
          data.deltaY = delta * data.deltaX > 0 ? delta : 0;
        }
        return true;
      },
    });
    lenisInstance = lenis;
    return () => {
      lenisInstance = null;
      lenis.destroy();
    };
  }, []);
}

/** Vrai tant qu'un lien du menu fait défiler la page jusqu'à sa section. */
export function isJumping() {
  return lenisInstance?.isScrolling === "smooth" && lenisInstance.userData.jump === true;
}

/** Va droit à une section, sans défilement : la coupe du menu cache le saut. */
export function jumpTo(hash: string) {
  if (lenisInstance) lenisInstance.scrollTo(hash, { immediate: true, force: true });
  else document.querySelector(hash)?.scrollIntoView();
}

/** Scrolls the page by a delta, staying in sync with Lenis' own target position. */
export function scrollByY(delta: number) {
  if (lenisInstance) {
    lenisInstance.scrollTo(lenisInstance.targetScroll + delta, { duration: 0.8 });
  } else {
    window.scrollBy({ top: delta, behavior: "smooth" });
  }
}

/**
 * Fige / relâche le défilement de la page (popup vidéo ouverte). Lenis fait
 * défiler la page en JavaScript : un `overflow: hidden` sur le body ne
 * l'arrête pas, il faut le mettre en pause lui-même.
 */
export function lockScroll() {
  lenisInstance?.stop();
  document.documentElement.style.overflow = "hidden";
}

export function unlockScroll() {
  document.documentElement.style.overflow = "";
  lenisInstance?.start();
}

export function scrollToTop() {
  if (lenisInstance) {
    lenisInstance.scrollTo(0, { duration: 1.2 });
  } else {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}
