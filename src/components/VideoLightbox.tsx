import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { lockScroll, unlockScroll } from "../hooks/useSmoothScroll";

/**
 * Popup vidéo en <dialog> natif ouvert avec showModal() : le navigateur gère
 * le piège à focus, rend le reste de la page inerte et ferme sur Échap. Le
 * focus revient à l'élément qui l'a ouvert, et la page ne défile pas dessous.
 */
export function VideoLightbox({
  videoId,
  watchUrl,
  vertical = false,
  onClose,
}: {
  videoId: string;
  watchUrl: string;
  vertical?: boolean;
  onClose: () => void;
}) {
  const { ui } = useLanguage();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const opener = document.activeElement as HTMLElement | null;

    const onCancel = (e: Event) => {
      e.preventDefault(); // le parent démonte la popup lui-même
      onCloseRef.current();
    };
    dialog.addEventListener("cancel", onCancel);
    if (!dialog.open) dialog.showModal();
    closeRef.current?.focus();
    lockScroll();

    return () => {
      dialog.removeEventListener("cancel", onCancel);
      if (dialog.open) dialog.close();
      unlockScroll();
      opener?.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-label={`${ui.watchOn} YouTube`}
      className="font-editorial fixed inset-0 z-[200] m-0 w-full h-full max-w-none max-h-none bg-black/90 backdrop:bg-transparent p-4 sm:p-8 flex items-center justify-center"
      onClick={(e) => {
        // Clic sur le fond (le <dialog> lui-même), pas sur son contenu
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Cadre 16:9, ou 9:16 pour les Shorts, aussi grand que la hauteur d'écran le permet */}
      <div
        className={`w-full flex flex-col gap-3 ${vertical ? "max-w-[calc((100dvh-8rem)*9/16)]" : "max-w-[calc((100dvh-8rem)*16/9)]"}`}
      >
        <div className="flex items-center justify-end gap-3">
          <a
            href={watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-caption uppercase whitespace-nowrap text-[#fffef7] hover:opacity-70"
          >
            {ui.watchOn} YouTube
          </a>
          <button
            ref={closeRef}
            onClick={onClose}
            aria-label={ui.close}
            className="shrink-0 w-11 h-11 -mr-3 rounded-full flex items-center justify-center text-[#fffef7] hover:opacity-70"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className={`w-full bg-black ${vertical ? "aspect-[9/16]" : "aspect-video"}`}>
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
            title="YouTube"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full"
          ></iframe>
        </div>
      </div>
    </dialog>
  );
}
