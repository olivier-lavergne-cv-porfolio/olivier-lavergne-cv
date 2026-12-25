import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Header } from "./components/Header";
import { Dock } from "./components/Dock";
import { Menu } from "./components/Menu";
import { Hero } from "./components/Hero";
import { Social } from "./components/Social";
import { About } from "./components/About";
import { Experience } from "./components/Experience";
import { Skills } from "./components/Skills";
import { Footer } from "./components/Footer";
import { BackToTop } from "./components/BackToTop";
import { ScrollProgress } from "./components/ScrollProgress";
import { VideoLightbox } from "./components/VideoLightbox";
import { useSections } from "./components/navigation";
import { useActiveSection } from "./hooks/useActiveSection";
import { jumpTo, lockScroll, unlockScroll, useSmoothScroll } from "./hooks/useSmoothScroll";
import { centerOf, PixelCursor, pixelCut } from "./lib/pixels";
import { mainVideo } from "./media";

export default function App() {
  useSmoothScroll();
  const active = useActiveSection(useSections().map((s) => s.id));
  const [menuOpen, setMenuOpen] = useState(false);
  const [showreel, setShowreel] = useState<HTMLElement | null>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

  // Le menu s'ouvre et se ferme sur une coupe en pixels, partie de son bouton
  const openMenu = () => pixelCut("cover", centerOf(menuButton.current!), () => flushSync(() => setMenuOpen(true)));
  const closeMenu = (hash?: string) =>
    pixelCut("uncover", centerOf(menuButton.current!), () => {
      flushSync(() => setMenuOpen(false));
      if (hash) jumpTo(hash);
    });

  // Menu ouvert : la page est figée et hors d'atteinte. Échap le ferme, comme un
  // écran devenu assez large pour s'en passer. (Effet synchrone : la page doit
  // être libérée avant le saut vers la section choisie.)
  useLayoutEffect(() => {
    if (!menuOpen) return;
    const wide = window.matchMedia("(min-width: 1024px)");
    const onWide = () => setMenuOpen(false);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      closeMenu();
      menuButton.current?.focus();
    };
    lockScroll();
    wide.addEventListener("change", onWide);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      unlockScroll();
      wide.removeEventListener("change", onWide);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  // La barre du navigateur et le rebond en bout de page prennent la couleur de ce
  // qu'ils touchent : l'image en haut, le noir du menu et du contact
  useEffect(() => {
    const color = menuOpen || active === "contact" ? "#000000" : active ? "#fffef7" : "#6a3e27";
    document.documentElement.style.backgroundColor = color;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", color);
  }, [menuOpen, active]);

  return (
    // overflow-x-clip (not -hidden) so the pinned Social section's position:sticky keeps working
    <div className="min-h-dvh bg-[#fffef7] flex flex-col selection:bg-[#ff209a]/30 overflow-x-clip">
      <div inert={menuOpen}>
        <ScrollProgress />
        <Header active={active} />
        <main>
          <Hero onPlay={setShowreel} />
          <Social />
          <About />
          <Skills />
          <Experience />
        </main>
        <Footer />
        <BackToTop />
      </div>

      <Dock open={menuOpen} onToggle={() => (menuOpen ? closeMenu() : openMenu())} buttonRef={menuButton} />
      {menuOpen && <Menu active={active} onNavigate={closeMenu} />}
      {showreel && <VideoLightbox video={mainVideo} source={showreel} onClose={() => setShowreel(null)} />}
      <PixelCursor />
    </div>
  );
}
