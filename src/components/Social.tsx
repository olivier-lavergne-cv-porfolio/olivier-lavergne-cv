import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, useInView, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { ExternalLink, Play } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { jumpTo, scrollByY } from "../hooks/useSmoothScroll";
import { canAutoplay, posterUrl, previewUrl, projects, TYPES, type Project, type ProjectType } from "../media";
import { Cut } from "../lib/pixels";
import { VideoLightbox } from "./VideoLightbox";

// Galerie épinglée : même condition que la variante `pin` d'index.css
const PIN_QUERY = "(min-width: 768px) and (min-height: 600px) and (pointer: fine)";

/**
 * Vignette d'une carte. Les vignettes sont des fichiers locaux
 * (public/reels/reel-<id>.webp) : tant qu'un fichier manque, la carte affiche
 * un aplat au compte Instagram plutôt qu'une image cassée.
 */
function Thumb({ id, handle }: { id: string; handle: string }) {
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
      src={posterUrl(id)}
      alt=""
      loading="lazy"
      onError={() => setFailed(true)}
      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-(--out) group-hover:scale-[1.05]"
    />
  );
}

/** Extrait muet, coupé net sur l'affiche dès qu'il joue. */
function Preview({ id, loop }: { id: string; loop: boolean }) {
  const [playing, setPlaying] = useState(false);
  return (
    <video
      src={previewUrl(id)}
      autoPlay
      muted
      playsInline
      loop={loop}
      onPlaying={() => setPlaying(true)}
      onEnded={() => setPlaying(false)}
      className={`absolute inset-0 h-full w-full object-cover ${playing ? "" : "invisible"}`}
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
  const { t, ui, lang } = useLanguage();
  const trackRef = useRef<HTMLDivElement>(null);
  const beltRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState<number>();
  const [index, setIndex] = useState(0);
  const [pinned, setPinned] = useState(false);
  const [openVideo, setOpenVideo] = useState<{ video: Project; source: HTMLElement } | null>(null);
  const [previewed, setPreviewed] = useState<string | null>(null);
  // Indéfini tant qu'aucun filtre n'a servi : les cartes n'entrent pas animées au chargement
  const [type, setType] = useState<ProjectType | null>();
  const items = projects.filter((p) => !type || p.types.includes(type));

  useLayoutEffect(() => {
    const query = window.matchMedia(PIN_QUERY);
    const onChange = () => setPinned(query.matches);
    onChange();
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  useLayoutEffect(() => {
    const moving = (pinned ? beltRef : railRef).current!;
    const measure = () => setDistance(Math.max(0, moving.scrollWidth - window.innerWidth));
    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(moving);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [pinned]);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });
  // Sur téléphone, c'est la galerie elle-même qui défile
  const { scrollXProgress } = useScroll({ container: railRef });

  const x = useTransform(scrollYProgress, [0, 1], [0, -(distance ?? 0)]);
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
    const delta = (dir * (distance ?? 0)) / steps;
    if (pinned) scrollByY(delta);
    else railRef.current?.scrollBy({ left: delta });
  };

  // Filtrer change la longueur de la piste : on repart de la première carte
  useLayoutEffect(() => {
    if (type === undefined) return;
    setIndex(0);
    if (!pinned) railRef.current!.scrollTo({ left: 0, behavior: "instant" });
    else if (trackRef.current!.getBoundingClientRect().top < 0) jumpTo(trackRef.current!);
  }, [type]);

  const preview = (project?: Project) => setPreviewed(project?.preview && canAutoplay() ? project.id : null);

  // Au doigt, rien ne se survole : la carte sur laquelle on s'arrête joue son extrait
  const inView = useInView(railRef, { amount: 0.6 });
  const current = items[index];
  useEffect(() => {
    if (pinned || !inView || openVideo) return;
    const settle = window.setTimeout(() => preview(current), 400);
    return () => {
      clearTimeout(settle);
      setPreviewed(null);
    };
  }, [pinned, inView, openVideo, current]);

  // Galerie épinglée : une carte atteinte au clavier est amenée à l'écran en
  // faisant défiler la page d'autant (même rapport 1:1). Pas au clic souris : la
  // carte quitterait le pointeur. Sur téléphone, le navigateur s'en charge seul.
  const revealCard = (card: HTMLElement, project: Project) => {
    if (!pinned || !card.matches(":focus-visible")) return;
    preview(project);
    const pad = parseFloat(getComputedStyle(beltRef.current!).paddingLeft);
    const left = card.offsetLeft + x.get();
    const right = left + card.offsetWidth;
    const dx = right > window.innerWidth - pad ? right - (window.innerWidth - pad) : left < pad ? left - pad : 0;
    if (dx) window.scrollBy(0, dx);
  };

  // Quand toutes les cartes tiennent à l'écran, rien ne défile : compteur,
  // flèches et barre de progression n'ont alors plus de raison d'être.
  const scrollable = distance !== 0;

  const title = (
    <div className="flex flex-col gap-4">
      <h2 className="text-caption uppercase text-fluo">{ui.social}</h2>
      <Cut className="text-heading">{ui.videosLabel}</Cut>
    </div>
  );
  const accounts = (
    <div className="flex flex-wrap gap-2 pin:flex-col pin:items-start">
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
  );
  const filters = (
    <div
      role="group"
      aria-label={ui.filter}
      className="text-body -ml-[1em] flex flex-wrap gap-x-[0.4em] pin:[@media(min-height:800px)]:flex-col"
    >
      {([null, "ads", "corporate", "ai", "art"] as const).map((id) => (
        <button
          key={id}
          type="button"
          onClick={() => setType(id)}
          aria-pressed={(type ?? null) === id}
          className="flex min-h-11 cursor-pointer items-center gap-[0.5em] text-[#666666] aria-pressed:text-black"
        >
          <i className="pixel" aria-hidden="true" />
          <span className="link">{id ? TYPES[id][lang] : ui.all}</span>
          <span className="text-caption tabular-nums">
            {id ? projects.filter((p) => p.types.includes(id)).length : projects.length}
          </span>
        </button>
      ))}
    </div>
  );

  return (
    <div
      id="reseaux"
      ref={trackRef}
      data-swipe-track={pinned || undefined}
      className="gallery relative font-editorial bg-[#fffef7] text-black print:hidden"
      style={{ "--count": items.length } as React.CSSProperties}
    >
      <div className="section-y flex flex-col gap-8 pin:sticky pin:top-0 pin:h-svh pin:justify-center pin:gap-[clamp(0.75rem,2.2svh,1.5rem)] pin:overflow-clip pin:py-0!">
        {/* Épinglée, la galerie s'ouvre sur son titre : il part avec les cartes, qui
            prennent alors toute la hauteur de l'écran */}
        <motion.div
          ref={beltRef}
          style={{ x: pinned ? x : 0 }}
          className="flex flex-col gap-8 pin:w-max pin:flex-row pin:gap-(--gap) pin:px-(--gutter)"
        >
          <div className="page-x flex flex-col gap-6 pin:w-(--intro) pin:flex-none pin:justify-between pin:px-0! pin:pb-14">
            {title}
            {filters}
            <div className="hidden pin:block">{accounts}</div>
          </div>
          <div
            ref={railRef}
            data-lenis-prevent-horizontal={pinned ? undefined : true}
            className="page-x flex gap-(--gap) overflow-x-auto scroll-smooth snap-x snap-mandatory scroll-px-(--gutter) [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pin:overflow-visible pin:px-0!"
          >
            {items.map((project, i) => {
              const playable = project.file || project.host === "YouTube";
              const content = (
                <>
                  <div
                    data-thumb
                    data-tag={playable ? ui.play : project.host}
                    className="relative w-full aspect-[9/16] overflow-hidden bg-[#101731]"
                  >
                    <Thumb id={project.id} handle={t.contact.instagramHandle} />
                    {previewed === project.id && <Preview id={project.id} loop={pinned} />}
                  </div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-body">{project.title}</div>
                      <div className="text-caption uppercase text-[#666666] group-hover:text-black">
                        {[project.client ?? TYPES[project.types[0]][lang], project.year].filter(Boolean).join(" · ")}
                      </div>
                    </div>
                    <span className="swap mt-[0.4em]">
                      {playable ? <Play className="w-3.5 h-3.5" /> : <ExternalLink className="w-3.5 h-3.5" />}
                    </span>
                  </div>
                </>
              );
              const card = {
                onFocus: (e: React.FocusEvent<HTMLElement>) => revealCard(e.currentTarget, project),
                onBlur: () => pinned && setPreviewed(null),
                onMouseEnter: () => pinned && preview(project),
                onMouseLeave: () => pinned && setPreviewed(null),
                className: `group relative flex-none flex flex-col gap-3 text-left snap-start cursor-pointer ${
                  type === undefined ? "" : "cut-in"
                }`,
                style: { width: "var(--card)", animationDelay: `${i * 50}ms` },
              };
              // Un changement de filtre remonte les cartes : elles rejouent leur entrée
              const key = `${type}-${project.id}`;

              return playable ? (
                <button
                  key={key}
                  onClick={(e) => setOpenVideo({ video: project, source: e.currentTarget.querySelector<HTMLElement>("[data-thumb]")! })}
                  {...card}
                >
                  {content}
                </button>
              ) : (
                <a key={key} href={project.url} target="_blank" rel="noopener noreferrer" {...card}>
                  {content}
                </a>
              );
            })}
          </div>
        </motion.div>

        {/* Invisible plutôt qu'absente : filtrer ne fait pas bouger les cartes */}
        <div className={`page-x flex items-center gap-4 ${scrollable ? "" : "invisible"}`}>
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

        <div className="page-x pin:hidden">{accounts}</div>
      </div>

      {openVideo && (
        <VideoLightbox video={openVideo.video} source={openVideo.source} onClose={() => setOpenVideo(null)} />
      )}
    </div>
  );
}
