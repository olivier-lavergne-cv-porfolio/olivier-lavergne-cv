import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { HeroImage } from "./HeroImage";

/**
 * Hero « Monté au banc · signal vivant » (piste 4A du canvas Claude Design
 * « Motion design héro title »).
 *
 * L'entrée est faite de trois coupes franches — pas de fondu : chaque étape est
 * tenue puis coupée net (steps(1, end)), comme un montage au banc. Le titre est
 * dédoublé par une aberration chromatique rose fluo / rose clair qui se résorbe,
 * pendant que des blocs de glitch pixelisés et des tranches du bloc entier
 * décrochent brièvement. Le filet, le sur-titre et la description suivent en
 * décalé. Une fois l'entrée finie, le hero reste « vivant » : les glyphes
 * réagissent à la proximité du curseur, les deux lignes se décalent en sens
 * opposés, et un clic redéclenche une coupe.
 *
 * Le tout est posé sur l'image et la boucle du showreel (cf. HeroImage), qui
 * remplissent l'écran : un clic dessus ouvre la vidéo.
 *
 * L'entrée elle-même est en CSS et part dès le premier affichage ; le tremblement
 * des lettres, les blocs et le mode vivant sont pilotés en impératif via les Web
 * Animations API, comme le prototype : motion/react ne sert pas ici.
 */

const PINK_A = "255,32,154"; // #FF209A rose fluo
const PINK_B = "255,166,210"; // #FFA6D2 rose clair
const GRID = 26; // pas de la grille du glitch pixelisé
const INK = "#fffef7";
const STEP = "steps(1, end)";
const ENTRY = 1320; // fin de l'entrée du titre, en ms

/** Aberration chromatique : décalage `v` en em, opacité `a`. */
const sh = (v: number, a: number) =>
  `${v.toFixed(3)}em 0 0 rgba(${PINK_A},${a}), ${(-v).toFixed(3)}em 0 0 rgba(${PINK_B},${a})`;

function toTitleCase(str: string) {
  return str
    .toLowerCase()
    .split(" ")
    .map((w) => (w === "ia" || w === "ai" ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ");
}

function withNoBreak(str: string) {
  return str.replace(/ /g, " ");
}

/** Entrée d'un élément (cut-in) : début et durée en ms, sens et ampleur du décalage. */
const entry = (delay: number, duration: number, shift: number, style?: React.CSSProperties) =>
  ({ ...style, animationDelay: `${delay}ms`, animationDuration: `${duration}ms`, "--shift": shift }) as React.CSSProperties;

type FrameProps = {
  lines: [string, string];
  caption: string;
  description: string;
  covered: boolean;
  onPlay: (source: HTMLElement) => void;
};

/**
 * Remonté à chaque changement de langue (`key` côté parent) : l'animation
 * réécrit le DOM du titre glyphe par glyphe, un remontage est le moyen le plus
 * sûr de repartir d'un balisage propre.
 */
function HeroFrame({ lines: titleLines, caption, description, covered, onPlay }: FrameProps) {
  const { ui } = useLanguage();
  const frame = useRef<HTMLElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const f = frame.current;
    if (!f) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const block = f.querySelector<HTMLElement>("[data-block]");
    const flash = f.querySelector<HTMLElement>("[data-flash]");
    const lines = Array.from(f.querySelectorAll<HTMLElement>("[data-line]"));
    if (!block || !flash || !lines.length) return;

    const timers: number[] = [];
    const cleanups: (() => void)[] = [];

    /* ---- découpage en glyphes (mots insécables, métriques inchangées) ---- */
    lines.forEach((line) => {
      const words = (line.textContent || "").trim().split(/\s+/);
      line.dataset.txt = words.join(" ");
      line.textContent = "";
      words.forEach((w, wi) => {
        const ws = document.createElement("span");
        ws.style.display = "inline-block";
        ws.style.whiteSpace = "nowrap";
        for (const ch of w) {
          const g = document.createElement("span");
          g.dataset.g = "";
          g.style.display = "inline-block";
          g.style.willChange = "transform, opacity";
          g.textContent = ch;
          ws.appendChild(g);
        }
        line.appendChild(ws);
        if (wi < words.length - 1) line.appendChild(document.createTextNode(" "));
      });
    });
    const glyphs = Array.from(f.querySelectorAll<HTMLElement>("[data-g]"));

    /* ---- glitch pixelisé : blocs sur le titre ---- */
    const pixelBurst = (dur: number, count: number) => {
      f.querySelectorAll("[data-pix]").forEach((el) => el.remove());
      lines.forEach((l) => {
        const r = l.getBoundingClientRect();
        if (!r.width) return;
        const base = l.dataset.txt || "";
        const holder = document.createElement("div");
        holder.dataset.pix = "";
        holder.setAttribute("aria-hidden", "true");
        holder.style.cssText =
          "position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none";
        const ls = getComputedStyle(l).letterSpacing;
        const n = Math.max(2, Math.round(count * (r.width > 900 ? 1 : 0.6)));
        for (let i = 0; i < n; i++) {
          const bw = GRID * (1 + ((Math.random() * 4) | 0));
          const bh = GRID * (1 + ((Math.random() * 2) | 0));
          const bx = Math.floor((Math.random() * (r.width - bw)) / GRID) * GRID;
          const by = Math.floor((Math.random() * (r.height - bh)) / GRID) * GRID;
          const dx = (((Math.random() * 5) | 0) - 2) * GRID;
          const kind = Math.random();
          const b = document.createElement("div");
          if (kind < 0.62) {
            b.textContent = base;
            b.style.cssText =
              `position:absolute;top:0;left:0;white-space:nowrap;color:${INK};letter-spacing:${ls};` +
              `clip-path:inset(${by}px ${Math.max(0, r.width - bx - bw)}px ${Math.max(0, r.height - by - bh)}px ${bx}px);` +
              `transform:translateX(${dx}px)`;
          } else {
            b.style.cssText =
              `position:absolute;left:${bx}px;top:${by}px;width:${bw}px;height:${bh}px;` +
              `background:rgb(${kind < 0.85 ? PINK_B : PINK_A})`;
          }
          holder.appendChild(b);
        }
        l.appendChild(holder);
        timers.push(window.setTimeout(() => holder.remove(), Math.max(30, dur)));
      });
    };

    /* ---- glitch pixelisé : tranches de tout le bloc ---- */
    const blockBurst = (dur: number, count: number) => {
      f.querySelectorAll("[data-slab]").forEach((el) => el.remove());
      const fr = f.getBoundingClientRect();
      const holder = document.createElement("div");
      holder.dataset.slab = "";
      holder.setAttribute("aria-hidden", "true");
      holder.style.cssText = "position:absolute;inset:0;pointer-events:none;overflow:hidden";
      for (let i = 0; i < count; i++) {
        const h = GRID * (1 + ((Math.random() * 3) | 0));
        const y = Math.floor((Math.random() * (fr.height - h)) / GRID) * GRID;
        const dx = (((Math.random() * 7) | 0) - 3) * GRID;
        const s = document.createElement("div");
        s.style.cssText =
          `position:absolute;left:0;top:0;width:100%;height:${fr.height}px;overflow:hidden;` +
          `clip-path:inset(${y}px 0 ${Math.max(0, fr.height - y - h)}px 0);transform:translateX(${dx}px)`;
        const c = block.cloneNode(true) as HTMLElement;
        c.querySelectorAll("[data-pix]").forEach((el) => el.remove());
        c.style.transform = "none";
        s.appendChild(c);
        holder.appendChild(s);
        if (Math.random() < 0.4) {
          const t = document.createElement("div");
          t.style.cssText =
            `position:absolute;${dx > 0 ? "left:0" : "right:0"};top:${y}px;` +
            `width:${Math.abs(dx || GRID)}px;height:${h}px;background:rgb(${PINK_A})`;
          holder.appendChild(t);
        }
      }
      f.appendChild(holder);
      timers.push(window.setTimeout(() => holder.remove(), Math.max(30, dur)));
    };

    /* ---- mode vivant : souris & clic ---- */
    const goLive = () => {
      let gx: number[] = [];
      let lx: [number, number][] = [];
      const measure = () => {
        gx = glyphs.map((g) => {
          const r = g.getBoundingClientRect();
          return r.left + r.width / 2;
        });
        lx = lines.map((l) => {
          const r = l.getBoundingClientRect();
          return [r.left + r.width / 2, r.width];
        });
      };
      measure();
      glyphs.forEach((g) => {
        g.style.transition = "text-shadow 140ms linear, transform 140ms linear";
      });
      lines.forEach((l) => {
        l.style.transition = "transform 200ms cubic-bezier(.16,1,.3,1)";
      });

      let raf = 0;
      let pend = 0;
      let mx: number | null = null;
      const write = () => {
        raf = 0;
        glyphs.forEach((g, i) => {
          const near = mx == null ? 0 : Math.max(0, 1 - Math.abs(mx - gx[i]) / 420);
          const s = 0.052 * near * near;
          g.style.textShadow = near < 0.04 ? `0 0 0 rgba(${PINK_A},0)` : sh(s, 0.8 * near);
          g.style.transform = `translateX(${(near * near * 2.6).toFixed(2)}px)`;
        });
        lines.forEach((l, li) => {
          const dx = mx == null ? 0 : (mx - lx[li][0]) / lx[li][1];
          l.style.transform = `translateX(${(dx * 9 * (li ? -1 : 1)).toFixed(2)}px)`;
        });
      };
      const kick = () => {
        if (!raf) raf = requestAnimationFrame(write);
      };
      const onMove = (e: MouseEvent) => {
        mx = e.clientX;
        kick();
      };
      const onLeave = () => {
        mx = null;
        kick();
      };
      const onScroll = () => {
        if (!pend)
          pend = requestAnimationFrame(() => {
            pend = 0;
            measure();
          });
      };
      const onDown = () => {
        lines.forEach((l, li) => {
          const d = li ? -1 : 1;
          const held = l.style.transform || "translateX(0)";
          l.animate(
            [
              { transform: held, offset: 0, easing: STEP },
              { transform: `translateX(${30 * d}px)`, offset: 0.12, easing: STEP },
              { transform: `translateX(${-13 * d}px)`, offset: 0.34, easing: STEP },
              { transform: `translateX(${6 * d}px)`, offset: 0.6, easing: "linear" },
              { transform: held, offset: 1 },
            ],
            { duration: 420, easing: "linear" },
          );
        });
        flash.animate([{ opacity: 0.22 }, { opacity: 0 }], { duration: 130, easing: STEP });
        pixelBurst(95, 9);
      };
      f.addEventListener("mousemove", onMove, { passive: true });
      f.addEventListener("mouseleave", onLeave, { passive: true });
      f.addEventListener("mousedown", onDown);
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll, { passive: true });
      cleanups.push(() => {
        cancelAnimationFrame(raf);
        f.removeEventListener("mousemove", onMove);
        f.removeEventListener("mouseleave", onLeave);
        f.removeEventListener("mousedown", onDown);
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
      });

      // Décrochage rare : tranches -> blocs -> tranches. Le hero étant en haut
      // d'une page longue, on ne le joue que lorsqu'il est réellement à l'écran
      // et l'onglet actif : chaque passe clone tout le bloc, autant ne pas le
      // faire pour personne.
      let onScreen = true;
      const vio = new IntersectionObserver((es) => es.forEach((e) => (onScreen = e.isIntersecting)), {
        threshold: 0,
      });
      vio.observe(f);
      const drop = window.setInterval(() => {
        if (!onScreen || document.hidden || f.dataset.paused) return;
        blockBurst(105, 4);
        timers.push(window.setTimeout(() => pixelBurst(85, 8), 105));
        timers.push(window.setTimeout(() => blockBurst(65, 2), 210));
      }, 12000);
      cleanups.push(() => {
        vio.disconnect();
        clearInterval(drop);
      });
    };

    /* ---- entrée : trois coupes franches ---- */
    // Le titre entre en CSS dès le premier affichage (cut-in). Ce qui suit s'y
    // ajoute sur la même horloge : sur un réseau lent, l'entrée est déjà en cours,
    // ou finie, quand ce code arrive.
    const clock = Number(lines[0].getAnimations()[0]?.currentTime ?? ENTRY);
    glyphs.forEach((g, i) => {
      const j = ((i % 4) - 1.5) * 2.2;
      g.animate(
        [
          { transform: `translateX(${(j * 2).toFixed(1)}px)`, offset: 0, easing: STEP },
          { transform: `translateX(${(-j).toFixed(1)}px)`, offset: 0.34, easing: STEP },
          { transform: `translateX(${(j * 0.4).toFixed(1)}px)`, offset: 0.68, easing: "linear" },
          { transform: "translateX(0)", offset: 1 },
        ],
        { duration: 1200, delay: 120 - clock },
      );
    });
    flash.animate(
      [
        { opacity: 0, offset: 0, easing: STEP },
        { opacity: 0.92, offset: 0.02, easing: STEP },
        { opacity: 0, offset: 0.075, easing: STEP },
        { opacity: 0, offset: 0.34, easing: STEP },
        { opacity: 0.3, offset: 0.36, easing: STEP },
        { opacity: 0, offset: 0.395, easing: "linear" },
        { opacity: 0, offset: 1 },
      ],
      { duration: 1250, delay: 100 - clock },
    );
    const at = (t: number, fn: () => void) => t >= clock && timers.push(window.setTimeout(fn, t - clock));
    at(120, () => pixelBurst(110, 13));
    at(150, () => blockBurst(90, 3));
    at(540, () => pixelBurst(85, 9));
    at(575, () => blockBurst(70, 2));
    at(960, () => pixelBurst(65, 5));
    at(ENTRY, goLive);

    return () => {
      timers.forEach(clearTimeout);
      cleanups.forEach((fn) => fn());
      f.querySelectorAll("[data-pix], [data-slab]").forEach((el) => el.remove());
    };
    // Le composant est remonté par sa `key` quand la langue change : les textes
    // ne peuvent pas bouger sous cet effet.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section
      ref={frame}
      id="accueil"
      data-tag={ui.play}
      data-paused={paused || undefined}
      onClick={(e) => !(e.target as Element).closest("a, button") && onPlay(e.currentTarget)}
      className="font-editorial relative flex min-h-svh overflow-hidden bg-[#6a3e27] text-[#fffef7] print:min-h-0 print:bg-[#fffef7] print:text-black"
    >
      <HeroImage paused={paused} covered={covered} />
      {/* Étalonnage : le titre reste lisible sur les hautes lumières */}
      <div aria-hidden="true" className="grade absolute inset-0 print:hidden" />

      <div
        data-block
        className="page-x relative flex w-full flex-col justify-between gap-6 pt-[calc(var(--header)+clamp(0.25rem,3.5svh,3rem))] pb-24 sm:gap-10 sm:pb-[17px] lg:pb-[clamp(1.5rem,4.5svh,3.5rem)]"
      >
        <div data-titlewrap className="relative">
          {/* Le titre animé est découpé lettre par lettre, et serait lu ainsi :
              les lecteurs d'écran reçoivent l'aria-label à la place */}
          <h1 className="text-display m-0" aria-label={titleLines.join(", ")}>
            {titleLines.map((line, i) => (
              <span
                key={i}
                data-line
                aria-hidden="true"
                className="cut-in block overflow-hidden pb-[0.12em] -mb-[0.12em]"
                style={entry(120, 1200, i ? -1 : 1, { whiteSpace: i ? "nowrap" : undefined })}
              >
                {line}
              </span>
            ))}
          </h1>
        </div>

        <div className="shade flex flex-col gap-4">
          {/* Sans objet quand le visiteur limite déjà les animations */}
          <button
            type="button"
            onClick={() => setPaused(!paused)}
            aria-label={paused ? ui.resumeImage : ui.pauseImage}
            className="group absolute! right-0 bottom-full -mr-1.5 flex h-11 w-11 cursor-pointer items-center justify-center motion-reduce:hidden print:hidden"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black/30 group-hover:bg-[#ff209a] group-hover:text-black">
              {paused ? <Play className="h-3.5 w-3.5 fill-current" /> : <Pause className="h-3.5 w-3.5 fill-current" />}
            </span>
          </button>
          <div className="rule-in h-px bg-[#fffef7]/60 print:bg-[#aaaaaa]" />
          <div className="grid gap-y-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,5fr)_auto] lg:gap-x-(--gap)">
            <div className="overflow-hidden">
              <div className="cut-in text-caption uppercase" style={entry(1400, 520, 5)}>
                {caption}
              </div>
            </div>
            {/* Sous 1024px, l'image garde la place : la description suit, sous l'écran */}
            <p className="cut-in text-subheading m-0 hidden max-w-[46ch] text-pretty lg:block" style={entry(1540, 560, -2)}>
              {description}
            </p>
            <div
              data-cta
              className="cut-in flex flex-wrap gap-2 self-end text-body-sm lg:text-body print:hidden"
              style={entry(1640, 520, 3)}
            >
              <button
                type="button"
                onClick={() => onPlay(frame.current!)}
                className="btn btn-paper max-lg:px-[1.3em]"
              >
                {ui.watchShowreel}
              </button>
              {/* Dès 1024px, ce bouton est déjà dans l'en-tête */}
              <a href="#contact" className="btn btn-line-paper px-[1.3em] lg:hidden!">
                {ui.startProject}
              </a>
            </div>
          </div>
        </div>
      </div>

      <div
        data-flash
        className="absolute inset-0 pointer-events-none bg-black opacity-0"
        aria-hidden="true"
      />
    </section>
  );
}

export function Hero({ covered, onPlay }: { covered: boolean; onPlay: (source: HTMLElement) => void }) {
  const { t, lang } = useLanguage();
  const [titleLine1, titleLine2] = t.title.split(" / ");

  return (
    <>
      <HeroFrame
        key={lang}
        lines={[toTitleCase(titleLine1), withNoBreak(toTitleCase(titleLine2))]}
        caption={t.subtitle}
        description={t.description}
        covered={covered}
        onPlay={onPlay}
      />
      <p className="font-editorial page-x text-subheading m-0 bg-[#fffef7] pt-10 text-pretty lg:hidden">
        {t.description}
      </p>
    </>
  );
}
