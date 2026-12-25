import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { ExternalLink, Play } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { scrollByY } from "../hooks/useSmoothScroll";
import { shortVideos, instagramItems, moreInstagramItems, itemKey, thumbUrl, platformLabel, type MediaItem } from "../media";
import { VideoLightbox } from "./VideoLightbox";

const items: MediaItem[] = [...instagramItems, ...shortVideos, ...moreInstagramItems];

// La galerie n'est épinglée que si l'écran a la place de la montrer en entier et
// se pilote à la souris ou au pavé tactile ; sur téléphone et tablette, elle
// défile au doigt.
const PIN_QUERY = "(min-width: 768px) and (min-height: 600px) and (pointer: fine)";

/**
 * Vignette d'une carte. Les vignettes sont des fichiers locaux
 * (public/reels/reel-<id>.webp) : tant qu'un fichier manque, la carte affiche
 * un aplat au compte Instagram plutôt qu'une image cassée.
 */
function Thumb({ item, base, handle }: { item: MediaItem; base: string; handle: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="absolute inset-0 bg-black flex flex-col items-center justify-center gap-4 text-[#fffef7]">
        <div className="w-14 h-14 rounded-full border border-fluo flex items-center justify-center">
          <Play className="w-6 h-6 text-fluo" />
        </div>
        <div className="text-caption uppercase">@{handle}</div>
      </div>
    );
  }

  return (
    <img
      src={thumbUrl(item, base)}
      alt=""
      loading="lazy"
      onError={() => setFailed(true)}
      className="absolute inset-0 w-full h-full object-cover"
    />
  );
}

/**
 * Pinned horizontal gallery: the section is a tall scroll track whose sticky
 * viewport stays put while vertical scroll is mapped 1:1 onto horizontal travel
 * of the rail. The page keeps scrolling normally once the last video is reached,
 * so the reader is carried through the whole gallery without the scroll ever
 * being blocked. Touch screens don't get it: there the rail is a plain
 * horizontal scroller, swiped with the finger.
 */
export function Social() {
  const { t, ui } = useLanguage();
  const trackRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);
  const [stickyHeight, setStickyHeight] = useState(0);
  const [index, setIndex] = useState(0);
  const [pinned, setPinned] = useState(() => window.matchMedia(PIN_QUERY).matches);
  const [openVideo, setOpenVideo] = useState<Extract<MediaItem, { kind: "youtube" }> | null>(null);
  const BASE = import.meta.env.BASE_URL;

  useLayoutEffect(() => {
    const measure = () => {
      const rail = railRef.current;
      const sticky = stickyRef.current;
      if (!rail || !sticky) return;
      setDistance(Math.max(0, rail.scrollWidth - window.innerWidth));
      setStickyHeight(sticky.offsetHeight);
    };
    measure();

    const observer = new ResizeObserver(measure);
    if (railRef.current) observer.observe(railRef.current);
    if (stickyRef.current) observer.observe(stickyRef.current);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  useEffect(() => {
    const query = window.matchMedia(PIN_QUERY);
    const onChange = () => setPinned(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });
  // Sur téléphone, c'est la galerie elle-même qui défile
  const { scrollXProgress } = useScroll({ container: railRef });

  const x = useTransform(scrollYProgress, [0, 1], [0, -distance]);
  const progressWidth = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  const swipeWidth = useTransform(scrollXProgress, [0, 1], ["0%", "100%"]);

  // Several cards share the viewport on wide screens, so the counter tracks scroll
  // progress across the gallery rather than a single card width — that keeps it in
  // step with the progress bar and lets it reach n/n exactly at the end.
  const steps = Math.max(1, items.length - 1);

  const follow = (p: number) => {
    const idx = Math.min(steps, Math.max(0, Math.round(p * steps)));
    setIndex((prev) => (prev !== idx ? idx : prev));
  };
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    if (pinned) follow(p);
  });
  useMotionValueEvent(scrollXProgress, "change", (p) => {
    if (!pinned) follow(p);
  });

  // Vertical scroll inside the track maps 1:1 onto horizontal travel, so one
  // counter step is distance/steps pixels of page scroll (of the rail's own
  // scroll on phones).
  const step = (dir: number) => {
    if (pinned) scrollByY((dir * distance) / steps);
    else railRef.current?.scrollBy({ left: (dir * distance) / steps });
  };

  // Galerie épinglée : une carte atteinte au clavier est amenée à l'écran en
  // faisant défiler la page d'autant (même rapport 1:1). Pas au clic souris : la
  // carte quitterait le pointeur. Sur téléphone, le navigateur s'en charge seul.
  const revealCard = (card: HTMLElement) => {
    if (!pinned || !card.matches(":focus-visible")) return;
    const pad = parseFloat(getComputedStyle(card.parentElement!).paddingLeft);
    const left = card.offsetLeft + x.get();
    const right = left + card.offsetWidth;
    const dx = right > window.innerWidth - pad ? right - (window.innerWidth - pad) : left < pad ? left - pad : 0;
    if (dx) window.scrollBy(0, dx);
  };

  // Quand toutes les cartes tiennent à l'écran, rien ne défile : compteur,
  // flèches et barre de progression n'ont alors plus de raison d'être.
  const scrollable = distance > 0;

  return (
    <div
      id="reseaux"
      ref={trackRef}
      data-swipe-track={pinned || undefined}
      className="relative font-editorial bg-[#fffef7] text-black print:hidden"
      style={{ height: pinned && stickyHeight ? stickyHeight + distance : undefined }}
    >
      <div
        ref={stickyRef}
        className={`flex flex-col justify-center gap-8 py-16 ${pinned ? "sticky top-0 h-[100svh] overflow-clip" : ""}`}
      >
        <div className="px-5 sm:px-8 flex items-end justify-between gap-6 flex-wrap">
          <div className="flex flex-col gap-6">
            <h2 className="text-caption uppercase text-fluo">{ui.social}</h2>
            <div className="text-heading max-w-[22ch]">{ui.videosLabel}</div>
            <div className="flex flex-wrap gap-2">
              {[
                { label: "Instagram", url: t.contact.instagram, handle: t.contact.instagramHandle },
                { label: "TikTok", url: t.contact.tiktok, handle: t.contact.tiktokHandle },
              ].map((account) => (
                <a
                  key={account.label}
                  href={account.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-body text-[#fffef7] bg-black hover:bg-[#1a1a1a] rounded-full px-6 py-3"
                >
                  {account.label} @{account.handle}
                  <ExternalLink className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>
          {scrollable && <div className="flex items-center gap-4">
            <div className="text-caption uppercase text-[#666666] whitespace-nowrap">
              [ {index + 1} / {items.length} ]
            </div>
            <button
              onClick={() => step(-1)}
              aria-label={ui.previous}
              className="w-12 h-12 rounded-full border border-[#aaaaaa] hover:border-black flex items-center justify-center text-sm"
            >
              ←
            </button>
            <button
              onClick={() => step(1)}
              aria-label={ui.next}
              className="w-12 h-12 rounded-full border border-[#aaaaaa] hover:border-black flex items-center justify-center text-sm"
            >
              →
            </button>
          </div>}
        </div>

        <motion.div
          ref={railRef}
          data-lenis-prevent-horizontal={pinned ? undefined : true}
          style={{ x: pinned ? x : 0 }}
          className={`flex gap-6 px-5 sm:px-8 ${
            pinned
              ? "w-max"
              : "overflow-x-auto scroll-smooth snap-x snap-mandatory scroll-px-5 sm:scroll-px-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          }`}
        >
          {items.map((item) => {
            const isYoutube = item.kind === "youtube";
            const content = (
              <>
                <div className="relative w-full aspect-[9/16] overflow-hidden bg-[#101731]">
                  <Thumb item={item} base={BASE} handle={t.contact.instagramHandle} />
                  <div className="absolute inset-0 hidden md:flex items-center justify-center opacity-0 group-hover:opacity-100 bg-black/40">
                    <div className="w-14 h-14 rounded-full bg-[#fffef7]/90 flex items-center justify-center">
                      <Play className="w-6 h-6 text-black" />
                    </div>
                  </div>
                  <div className="absolute left-4 top-4 text-caption uppercase text-[#fffef7] border border-[#fffef773] rounded-full px-3 py-1.5">
                    {platformLabel(item)}
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 text-caption uppercase text-[#666666]">
                  {platformLabel(item)}
                  {!isYoutube && <ExternalLink className="w-3.5 h-3.5" />}
                </div>
              </>
            );
            const className = "group relative flex-none flex flex-col gap-4 text-left snap-start";
            // Width is capped by the pinned viewport height so the whole card,
            // header and progress bar always fit on one screen; on phones, so the
            // card itself does, even held sideways.
            const style = {
              width: `min(72vw, 300px, calc((100svh - ${pinned ? 356 : 96}px) * 0.5625))`,
            } as const;

            return isYoutube ? (
              <button
                key={itemKey(item)}
                onClick={() => setOpenVideo(item)}
                onFocus={(e) => revealCard(e.currentTarget)}
                className={className}
                style={style}
              >
                {content}
              </button>
            ) : (
              <a
                key={itemKey(item)}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                onFocus={(e) => revealCard(e.currentTarget)}
                className={className}
                style={style}
              >
                {content}
              </a>
            );
          })}
        </motion.div>

        {scrollable && <div className="px-5 sm:px-8 flex items-center gap-2">
          <div className="flex-1 h-px bg-[#e8e6dd] relative">
            <motion.div
              className="absolute left-0 top-0 h-px bg-black"
              style={{ width: pinned ? progressWidth : swipeWidth }}
            ></motion.div>
          </div>
          <div className="text-caption uppercase text-[#666666] whitespace-nowrap">{ui.swipeHint}</div>
        </div>}
      </div>

      {openVideo && (
        <VideoLightbox vertical videoId={openVideo.id} watchUrl={openVideo.url} onClose={() => setOpenVideo(null)} />
      )}
    </div>
  );
}
