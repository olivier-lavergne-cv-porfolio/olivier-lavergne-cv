import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { lockScroll, unlockScroll } from "../hooks/useSmoothScroll";
import { thumbUrl, type YoutubeItem } from "../media";

const box = (r: DOMRect) => ({
  left: `${r.left}px`,
  top: `${r.top}px`,
  width: `${r.width}px`,
  height: `${r.height}px`,
});

/**
 * Popup vidéo en <dialog> natif ouvert avec showModal() : le navigateur gère
 * le piège à focus, rend le reste de la page inerte et ferme sur Échap. Le
 * focus revient à l'élément qui l'a ouvert, et la page ne défile pas dessous.
 *
 * L'image cliquée (`source`) grandit jusqu'au cadre du lecteur, et y retourne à
 * la fermeture. La vidéo se charge pendant ce temps ; l'image la couvre jusqu'à
 * ce qu'elle soit là.
 */
export function VideoLightbox({
  video,
  source,
  vertical = false,
  onClose,
}: {
  video: YoutubeItem;
  source: HTMLElement;
  vertical?: boolean;
  onClose: () => void;
}) {
  const { ui } = useLanguage();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const flight = useRef<Animation | null>(null);
  const [stage, setStage] = useState<"opening" | "open" | "closing">("opening");
  const [loaded, setLoaded] = useState(false);
  const open = stage === "open";

  // Fermer en plein vol fait demi-tour : l'image repart d'où elle est
  const fly = (from: HTMLElement, to: HTMLElement, duration: number, then: () => void) => {
    const path = [box(from.getBoundingClientRect()), box(to.getBoundingClientRect())];
    flight.current?.cancel();
    flight.current = imageRef.current!.animate(path, {
      duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : duration,
      easing: "cubic-bezier(0.16, 1, 0.3, 1)",
      fill: "both",
    });
    flight.current.finished.then(then).catch(() => {});
  };

  const close = () => {
    if (stage === "closing") return;
    setStage("closing");
    fly(imageRef.current!, source, 420, onClose);
  };
  const latestClose = useRef(close);
  latestClose.current = close;

  useEffect(() => {
    const dialog = dialogRef.current!;
    const opener = document.activeElement as HTMLElement | null;
    const onCancel = (e: Event) => {
      e.preventDefault(); // la popup se referme d'abord sur l'image
      latestClose.current();
    };
    dialog.addEventListener("cancel", onCancel);
    if (!dialog.open) dialog.showModal();
    closeRef.current?.focus();
    lockScroll();
    // La vignette d'une carte quitte sa place : elle ne reste pas en double
    if (vertical) source.style.visibility = "hidden";
    fly(source, frameRef.current!, 620, () => setStage("open"));

    return () => {
      flight.current?.cancel();
      dialog.removeEventListener("cancel", onCancel);
      if (dialog.open) dialog.close();
      unlockScroll();
      source.style.visibility = "";
      opener?.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-label={`${ui.watchOn} YouTube`}
      data-stage={stage}
      className="player font-editorial fixed inset-0 z-[200] m-0 w-full h-full max-w-none max-h-none backdrop:bg-transparent p-4 sm:p-8 flex items-center justify-center"
      onClick={(e) => {
        // Clic sur le fond (le <dialog> lui-même), pas sur son contenu
        if (e.target === e.currentTarget) close();
      }}
    >
      {/* Cadre 16:9, ou 9:16 pour les Shorts, aussi grand que la hauteur d'écran le permet */}
      <div
        className={`w-full flex flex-col gap-3 ${vertical ? "max-w-[calc((100dvh-8rem)*9/16)]" : "max-w-[calc((100dvh-8rem)*16/9)]"}`}
      >
        <div className={`flex items-center justify-end gap-3 ${open ? "" : "opacity-0"}`}>
          <a
            href={video.url}
            target="_blank"
            rel="noopener noreferrer"
            className="link text-caption uppercase whitespace-nowrap text-[#fffef7]"
          >
            {ui.watchOn} YouTube
          </a>
          <button
            ref={closeRef}
            onClick={close}
            aria-label={ui.close}
            className="shrink-0 w-11 h-11 -mr-3 rounded-full flex cursor-pointer items-center justify-center text-[#fffef7]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div
          ref={frameRef}
          className={`relative w-full ${vertical ? "aspect-[9/16]" : "aspect-video"} ${open ? "bg-black" : ""}`}
        >
          {stage !== "closing" && (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`}
              title="YouTube"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              onLoad={() => setLoaded(true)}
              className={`absolute inset-0 w-full h-full ${open ? "" : "opacity-0"}`}
            ></iframe>
          )}
          <img
            ref={imageRef}
            src={thumbUrl(video, import.meta.env.BASE_URL)}
            alt=""
            className={`pointer-events-none object-cover ${open ? "absolute! inset-0! h-full! w-full!" : "fixed"} ${
              open && loaded ? "invisible" : ""
            }`}
          />
        </div>
      </div>
    </dialog>
  );
}
