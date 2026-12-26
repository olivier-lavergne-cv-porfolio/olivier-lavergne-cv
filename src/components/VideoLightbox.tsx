import { useEffect, useRef, useState } from "react";
import { ExternalLink, X } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { lockScroll, unlockScroll } from "../hooks/useSmoothScroll";
import { TYPES, videoUrl, type Project, type Video } from "../media";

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
 *
 * Un projet de la galerie, en 9:16, est accompagné de sa fiche : à côté de la
 * vidéo si l'écran est couché, dessous s'il est debout.
 */
export function VideoLightbox({
  video,
  source,
  onClose,
}: {
  video: Video | Project;
  source: HTMLElement;
  onClose: () => void;
}) {
  const { ui, lang } = useLanguage();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const flight = useRef<Animation | null>(null);
  const [stage, setStage] = useState<"opening" | "open" | "closing">("opening");
  const [loaded, setLoaded] = useState(false);
  const open = stage === "open";
  const project = "types" in video ? video : null;
  const image = source.querySelector("img")?.currentSrc;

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
    if (project) source.style.visibility = "hidden";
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
      aria-label={video.title}
      data-stage={stage}
      data-lenis-prevent
      className="player font-editorial fixed inset-0 z-[200] m-0 flex h-full max-h-none w-full max-w-none overflow-y-auto overscroll-contain p-4 text-[#fffef7] backdrop:bg-transparent sm:p-8"
      onClick={(e) => {
        // Clic sur le fond (le <dialog> lui-même), pas sur son contenu
        if (e.target === e.currentTarget) close();
      }}
    >
      {/* Cadre aussi grand que la hauteur d'écran le permet. `m-auto` et non un
          centrage flex, qui couperait le haut d'une fiche plus haute que l'écran */}
      <div
        className={`m-auto flex w-full flex-col gap-3 ${
          project
            ? "landscape:grid landscape:w-auto landscape:grid-cols-[auto_minmax(0,clamp(27rem,25vw,40rem))] landscape:grid-rows-[auto_1fr] landscape:gap-x-[clamp(1.5rem,4vw,5rem)]"
            : "max-w-[calc((100dvh-8rem)*16/9)]"
        }`}
      >
        <div
          className={`flex gap-3 ${open ? "" : "opacity-0"} ${
            project ? "items-start justify-between landscape:col-start-2" : "items-center justify-end"
          }`}
        >
          {project ? (
            <div className="flex flex-col gap-1">
              <h2 className="text-heading-sm">{project.title}</h2>
              <p className="text-caption uppercase text-[#fffef7]/70">
                {[...project.types.map((type) => TYPES[type][lang]), project.year].filter(Boolean).join(" · ")}
              </p>
            </div>
          ) : (
            <a
              href={video.url}
              target="_blank"
              rel="noopener noreferrer"
              className="link text-caption uppercase whitespace-nowrap"
            >
              {ui.watchOn} {video.host}
            </a>
          )}
          <button
            ref={closeRef}
            onClick={close}
            aria-label={ui.close}
            className="shrink-0 w-11 h-11 -mr-3 rounded-full flex cursor-pointer items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div
          ref={frameRef}
          className={`${
            project
              ? "relative aspect-[9/16] w-[min(100%,calc((100dvh-11rem)*9/16))] self-center landscape:sticky landscape:top-0 landscape:col-start-1 landscape:row-span-2 landscape:row-start-1 landscape:w-[calc((100dvh-4rem)*9/16)] landscape:self-start"
              : "relative aspect-video w-full"
          } ${open ? "bg-black" : ""}`}
        >
          {stage !== "closing" &&
            (video.file ? (
              <video
                src={videoUrl(video.id)}
                poster={image}
                controls
                autoPlay
                playsInline
                onLoadedMetadata={() => setLoaded(true)}
                className={`absolute inset-0 w-full h-full ${open ? "" : "opacity-0"}`}
              />
            ) : (
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`}
                title="YouTube"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                onLoad={() => setLoaded(true)}
                className={`absolute inset-0 w-full h-full ${open ? "" : "opacity-0"}`}
              ></iframe>
            ))}
          <img
            ref={imageRef}
            src={image}
            alt=""
            className={`pointer-events-none object-cover ${open ? "absolute! inset-0! h-full! w-full!" : "fixed"} ${
              open && loaded ? "invisible" : ""
            }`}
          />
        </div>
        {project && <Details project={project} className={open ? "cut-in" : "opacity-0"} />}
      </div>
    </dialog>
  );
}

function Details({ project, className }: { project: Project; className: string }) {
  const { ui, lang } = useLanguage();
  const story = project[lang];
  const rows = [
    [ui.client, project.client],
    [ui.craft, story.craft],
    [ui.need, story.need],
    [ui.answer, story.answer],
    [ui.delivered, story.delivered],
  ].filter(([, value]) => value);

  return (
    <div className={`flex flex-col items-start gap-6 pt-2 landscape:col-start-2 landscape:self-end ${className}`}>
      {story.text && <p className="text-subheading text-pretty">{story.text}</p>}
      {rows.length > 0 && (
        <dl className="w-full">
          {rows.map(([label, value]) => (
            <div key={label} className="flex gap-4 border-t border-[#fffef7]/25 py-3">
              <dt className="text-caption w-[7.5rem] shrink-0 pt-[0.15em] uppercase text-[#fffef7]/70">{label}</dt>
              <dd className="text-body text-pretty">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      <a
        href={project.url}
        target="_blank"
        rel="noopener noreferrer"
        className="btn btn-line-paper group text-body-sm"
      >
        {ui.watchOn} {project.host}
        <span className="swap">
          <ExternalLink className="h-4 w-4" />
        </span>
      </a>
    </div>
  );
}
