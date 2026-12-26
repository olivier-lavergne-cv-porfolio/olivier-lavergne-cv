import { useEffect, useRef, useState } from "react";
import { canAutoplay } from "../media";
import { BASE } from "../site";

const DIR = `${BASE}showreel/`;

/** Durée du plan fixe entre deux passages de la boucle */
const HOLD = 4500;

/**
 * Fond du premier écran : une image fixe, et une boucle muette de 8 s montée dans
 * le showreel. L'image est un plan tenu : la boucle la coupe net, passe une fois,
 * puis lui rend la place.
 *
 * La boucle n'est demandée qu'une fois la page affichée. Elle s'arrête hors de
 * l'écran, onglet caché, ou sous le menu et le lecteur (`covered`).
 */
export function HeroImage({ paused, covered }: { paused: boolean; covered: boolean }) {
  const image = useRef<HTMLImageElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string>();
  const [seen, setSeen] = useState(true);
  const [loop, setLoop] = useState(false);
  const playing = seen && !paused && !covered;

  useEffect(() => {
    if (!canAutoplay()) return;
    const portrait = window.matchMedia("(orientation: portrait)");
    const load = () => setSrc(`${DIR}loop-${portrait.matches ? "tall" : "wide"}.mp4`);
    if (document.readyState === "complete") load();
    else window.addEventListener("load", load, { once: true });
    portrait.addEventListener("change", load);
    return () => {
      window.removeEventListener("load", load);
      portrait.removeEventListener("change", load);
    };
  }, []);

  useEffect(() => {
    let inView = true;
    const update = () => setSeen(inView && !document.hidden);
    const observer = new IntersectionObserver((entries) => {
      inView = entries.at(-1)!.isIntersecting;
      update();
    });
    observer.observe(image.current!);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  // Relancée au bouton, la boucle repart tout de suite, sans repasser par l'image
  useEffect(() => {
    if (paused) setLoop(true);
  }, [paused]);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (!playing) return v.pause();
    // Refusée par le navigateur (iPhone en économie d'énergie), elle laisse l'image
    const play = () => v.play().catch((e: DOMException) => e.name === "NotAllowedError" && setSrc(undefined));
    const start = window.setTimeout(play, loop ? 0 : HOLD);
    return () => clearTimeout(start);
  }, [src, playing, loop]);

  return (
    <div aria-hidden="true" className="print:hidden">
      <picture>
        {/* Écrans étroits : l'image recadrée debout, au même cadrage */}
        <source media="(max-aspect-ratio: 31/50)" srcSet={`${DIR}still-tall.webp`} />
        <img
          ref={image}
          src={`${DIR}still-1920.webp`}
          srcSet={`${DIR}still-1920.webp 1920w, ${DIR}still-2880.webp 2880w`}
          sizes="(orientation: portrait) 179svh, max(100vw, 236svh)"
          alt=""
          fetchPriority="high"
          className="push-in absolute inset-x-0 top-0 h-full w-full object-cover object-[62%_50%] landscape:h-[132%] landscape:object-top"
        />
      </picture>
      {src && (
        <div className={`absolute inset-0 ${loop && !paused ? "" : "invisible"}`}>
          <video
            ref={video}
            src={src}
            muted
            playsInline
            preload="auto"
            onPlaying={() => setLoop(true)}
            onEnded={(e) => {
              e.currentTarget.currentTime = 0;
              setLoop(false);
            }}
            className="h-full w-full object-cover"
          />
          <div className="grade-loop absolute inset-0" />
        </div>
      )}
    </div>
  );
}
