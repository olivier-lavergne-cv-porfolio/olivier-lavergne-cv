import { useEffect, useRef, useState, type ReactNode } from "react";
import { useInView } from "motion/react";

/**
 * Le vocabulaire du hero, étendu au reste de la page : blocs de 13 et 26px,
 * positions tenues puis coupées, à 24 images par seconde.
 */
const PINK = "#ff209a";
const TICK = 1000 / 24;
const STEPS = 6;

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Point = { x: number; y: number };

export const centerOf = (el: Element): Point => {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
};

/**
 * Coupe en pixels noirs, plein écran, partie de `from`. `cover` : les blocs
 * couvrent la page, puis `swap` change ce qu'il y a dessous. `uncover` : l'écran
 * est déjà noir, `swap` a lieu tout de suite, puis les blocs s'effacent.
 */
export function pixelCut(mode: "cover" | "uncover", from: Point, swap: () => void) {
  if (calm()) return swap();

  const w = window.innerWidth;
  const h = window.innerHeight;
  const cell = Math.max(39, Math.round(Math.hypot(w, h) / 30 / 13) * 13);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:150;pointer-events:none";
  const ctx = canvas.getContext("2d")!;

  const reach = Math.hypot(Math.max(from.x, w - from.x), Math.max(from.y, h - from.y));
  const cells: (Point & { step: number; pink: boolean })[] = [];
  for (let y = 0; y < h; y += cell)
    for (let x = 0; x < w; x += cell) {
      const far = Math.hypot(x + cell / 2 - from.x, y + cell / 2 - from.y) / reach;
      cells.push({ x, y, step: Math.min(STEPS - 1, Math.floor((far * 0.7 + Math.random() * 0.3) * STEPS)), pink: Math.random() < 0.07 });
    }

  const paint = (step: number) => {
    ctx.clearRect(0, 0, w, h);
    for (const c of cells) {
      const on = mode === "cover" ? c.step <= step : c.step > step;
      if (!on) continue;
      // Le front de la coupe laisse passer quelques pixels roses
      ctx.fillStyle = c.pink && c.step === (mode === "cover" ? step : step + 1) ? PINK : "#000";
      ctx.fillRect(c.x, c.y, cell, cell);
    }
  };

  document.body.appendChild(canvas);
  if (mode === "uncover") {
    ctx.fillRect(0, 0, w, h);
    swap();
  }
  let step = 0;
  const next = () => {
    if (step < STEPS) {
      paint(step++);
      window.setTimeout(next, TICK);
      return;
    }
    if (mode === "cover") {
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, w, h);
      swap();
      requestAnimationFrame(() => canvas.remove());
    } else canvas.remove();
  };
  if (mode === "cover") next();
  else window.setTimeout(next, TICK * 2);
}

/** Grand titre qui entre en trois coupes la première fois qu'il est vu. */
export function Cut({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.4 });
  return (
    <div ref={ref} className={`cut ${seen ? "cut-in" : ""} ${className}`}>
      {children}
    </div>
  );
}

/**
 * Lisière : la page crème se défait en blocs noirs avant de passer au noir. Les
 * blocs s'allument à mesure qu'on descend.
 */
export function PixelEdge() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const density = [0.07, 0.2, 0.42, 0.68, 0.9];
    let cells: { x: number; y: number; at: number; pink: boolean }[] = [];
    let size = 26;
    let drawn = -1;

    const build = () => {
      const w = canvas.clientWidth;
      size = w < 640 ? 20 : Math.round(Math.max(26, w / 56));
      canvas.width = w;
      canvas.height = size * density.length;
      canvas.style.height = `${canvas.height}px`;
      // Tirage fixe : le motif ne change pas d'un affichage à l'autre
      let seed = 11;
      const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
      cells = [];
      density.forEach((d, row) => {
        for (let x = 0; x < w; x += size) {
          const kept = rnd() < d;
          const at = (1 - (row + 1) / density.length) * 0.65 + rnd() * 0.35;
          const pink = rnd() < 0.045;
          if (kept) cells.push({ x, y: row * size, at, pink });
        }
      });
      drawn = -1;
      draw();
    };
    const draw = () => {
      const r = canvas.getBoundingClientRect();
      const travel = window.innerHeight * 0.45;
      const p = calm() ? 1 : Math.min(1, Math.max(0, (window.innerHeight - r.top - r.height * 0.5) / travel));
      const level = Math.round(p * 14) / 14;
      if (level === drawn) return;
      drawn = level;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const c of cells) {
        if (c.at > level) continue;
        ctx.fillStyle = c.pink ? PINK : "#000";
        ctx.fillRect(c.x, c.y, size, size);
      }
    };

    build();
    const observer = new ResizeObserver(build);
    observer.observe(canvas.parentElement!);
    window.addEventListener("scroll", draw, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", draw);
    };
  }, []);

  return (
    <div aria-hidden="true" className="bg-[#fffef7] print:hidden">
      {/* Hauteur annoncée en CSS, au pixel près : build() l'arrondit à sa grille */}
      <canvas ref={ref} className="block h-[100px] w-full sm:h-[max(130px,8.93vw)]" />
    </div>
  );
}

/**
 * Le curseur pixel du hero, devenu étiquette : sur un élément `data-tag`, il
 * porte le mot (« Lire », « Instagram ») et avance par pas de 13px. Souris
 * seulement.
 */
export function PixelCursor() {
  const ref = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let x = 0;
    let y = 0;
    const place = () => {
      const under = document.elementFromPoint(x, y);
      // Un bouton posé sur l'image garde son propre curseur
      const own = under?.closest("a, button");
      const tagged = under?.closest<HTMLElement>("[data-tag]");
      setLabel(tagged && (!own || own === tagged || own.contains(tagged)) ? tagged.dataset.tag! : "");
      if (ref.current)
        ref.current.style.transform = `translate(${Math.round(x / 13) * 13}px, ${Math.round(y / 13) * 13}px)`;
    };
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      place();
    };
    const leave = () => setLabel("");
    // Un clic peut ouvrir le lecteur sous une souris immobile
    const settle = () => requestAnimationFrame(place);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", place, { passive: true });
    window.addEventListener("click", settle);
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", place);
      window.removeEventListener("click", settle);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`font-editorial pointer-events-none fixed left-0 top-0 z-[120] ${label ? "" : "invisible"}`}
    >
      <div className="text-caption flex h-[39px] -translate-x-1/2 -translate-y-1/2 items-center whitespace-nowrap bg-[#ff209a] px-[13px] uppercase text-black">
        {label}
      </div>
    </div>
  );
}
