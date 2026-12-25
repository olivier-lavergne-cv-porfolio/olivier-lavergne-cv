import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { ExternalLink, Play } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { scrollByY } from "../hooks/useSmoothScroll";
import { galleryItems as items, itemKey, thumbUrl, platformLabel, type MediaItem, type YoutubeItem } from "../media";
import { Cut } from "../lib/pixels";
import { VideoLightbox } from "./VideoLightbox";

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
      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-(--out) group-hover:scale-[1.05]"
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
  const [openVideo, setOpenVideo] = useState<{ video: YoutubeItem; source: HTMLElement } | null>(null);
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

  const intro = (
    <>
      <div className="flex flex-col gap-4">
        <h2 className="text-caption uppercase text-fluo">{ui.social}</h2>
        <Cut className="text-heading">{ui.videosLabel}</Cut>
      </div>
      <div className={`flex flex-wrap gap-2 ${pinned ? "flex-col items-start" : ""}`}>
        {[
          { label: "Instagram", url: t.contact.instagram, handle: t.contact.instagramHandle },
          { label: "TikTok", url: t.contact.tiktok, handle: t.contact.tiktokHandle },
        ].map((account) => (
          <a
            key={account.label}
            href={account.url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ink group text-body-sm max-sm:px-[1.2em]"
          >
            {account.label} @{account.handle}
            <span className="swap">
              <ExternalLink className="h-4 w-4" />
            </span>
          </a>
        ))}
      </div>
    </>
  );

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
        className={`flex flex-col ${
          pinned
            ? "sticky top-0 h-[100svh] justify-center gap-[clamp(0.75rem,2.2svh,1.5rem)] overflow-clip"
            : "section-y gap-8"
        }`}
      >
        {!pinned && <div className="page-x flex flex-col gap-6">{intro}</div>}

        {/* Épinglée, la galerie s'ouvre sur son titre : il part avec les cartes, qui
            prennent alors toute la hauteur de l'écran */}
        <motion.div
          ref={railRef}
          data-lenis-prevent-horizontal={pinned ? undefined : true}
          style={{ x: pinned ? x : 0 }}
          className={`page-x flex gap-(--gap) ${
            pinned
              ? "w-max"
              : "overflow-x-auto scroll-smooth snap-x snap-mandatory scroll-px-(--gutter) [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          }`}
        >
          {pinned && (
            <div className="flex w-[clamp(18rem,30vw,54rem)] flex-none flex-col justify-between gap-8 pb-9">{intro}</div>
          )}
          {items.map((item) => {
            const isYoutube = item.kind === "youtube";
            const content = (
              <>
                <div
                  data-thumb
                  data-tag={isYoutube ? ui.play : platformLabel(item)}
                  className="relative w-full aspect-[9/16] overflow-hidden bg-[#101731]"
                >
                  <Thumb item={item} base={BASE} handle={t.contact.instagramHandle} />
                </div>
                <div className="flex items-center justify-between gap-2 text-caption uppercase text-[#666666] group-hover:text-black">
                  {platformLabel(item)}
                  <span className="swap">
                    {isYoutube ? <Play className="w-3.5 h-3.5" /> : <ExternalLink className="w-3.5 h-3.5" />}
                  </span>
                </div>
              </>
            );
            const className = "group relative flex-none flex flex-col gap-3 text-left snap-start cursor-pointer";
            // La hauteur d'écran commande : la carte, son libellé et la barre de
            // progression tiennent toujours ensemble, même téléphone couché.
            const style = {
              width: pinned
                ? "min(44rem, calc((100svh - 10.5rem) * 0.5625))"
                : "min(74vw, 26rem, calc((100svh - 8rem) * 0.5625))",
            } as const;

            return isYoutube ? (
              <button
                key={itemKey(item)}
                onClick={(e) => setOpenVideo({ video: item, source: e.currentTarget.querySelector<HTMLElement>("[data-thumb]")! })}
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

        {scrollable && (
          <div className="page-x flex items-center gap-4">
            <div className="text-caption uppercase text-[#666666] whitespace-nowrap tabular-nums">
              {index + 1} / {items.length}
            </div>
            <div className="flex-1 h-px bg-[#d5d2c6] relative">
              <motion.div
                className="absolute left-0 -top-px h-[3px] bg-black"
                style={{ width: pinned ? progressWidth : swipeWidth }}
              ></motion.div>
            </div>
            <div className="text-caption hidden uppercase text-[#666666] whitespace-nowrap sm:block">{ui.swipeHint}</div>
            <div className="flex gap-2">
              {([[-1, "←", ui.previous], [1, "→", ui.next]] as const).map(([dir, arrow, label]) => (
                <button
                  key={arrow}
                  onClick={() => step(dir)}
                  aria-label={label}
                  className="btn btn-line min-h-11! w-11 p-0! text-sm"
                >
                  {arrow}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {openVideo && (
        <VideoLightbox
          vertical
          video={openVideo.video}
          source={openVideo.source}
          onClose={() => setOpenVideo(null)}
        />
      )}
    </div>
  );
}
