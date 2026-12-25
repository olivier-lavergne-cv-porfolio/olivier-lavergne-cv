import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useReducedMotion } from "motion/react";
import { useLanguage } from "../context/LanguageContext";
import { staggerContainer, staggerItem } from "../lib/motionVariants";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/**
 * Stat values share one entrance gesture (1.2s on the site easing curve): numeric
 * ones count up from zero, textual ones ("IA", "NYC/FR") roll through random glyphs
 * and settle letter by letter left to right.
 */
function StatValue({ value }: { value: string }) {
  const match = value.match(/^(\d+)(.*)$/);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const reducedMotion = useReducedMotion();
  // Textual values start on their real text so they stay legible before the
  // section is reached (and if the animation never runs); the roll overwrites
  // them on its first frame.
  const [display, setDisplay] = useState(() => (match ? "0" : value));

  useEffect(() => {
    if (!inView) return;

    if (reducedMotion) {
      setDisplay(match ? match[1] : value);
      return;
    }

    if (match) {
      const target = parseInt(match[1], 10);
      const controls = animate(0, target, {
        duration: 1.2,
        ease: [0.16, 1, 0.3, 1],
        onUpdate: (v) => setDisplay(Math.round(v).toString()),
      });
      return () => controls.stop();
    }

    const chars = [...value];
    const controls = animate(0, chars.length, {
      duration: 1.2,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (settled) => {
        setDisplay(
          chars
            .map((ch, i) =>
              !/[A-Za-z]/.test(ch) || i < settled
                ? ch
                : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
            )
            .join("")
        );
      },
      onComplete: () => setDisplay(value),
    });
    return () => controls.stop();
  }, [inView]);

  // À l'impression, la valeur réelle : le compteur n'a peut-être jamais tourné
  return (
    <>
      <span ref={ref} className="print:hidden">{match ? display + match[2] : display}</span>
      <span className="hidden print:inline">{value}</span>
    </>
  );
}

export function About() {
  const { t, ui } = useLanguage();
  const [open, setOpen] = useState(false);

  return (
    <motion.section
      id="about"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.1 }}
      variants={staggerContainer}
      className="font-editorial bg-[#fffef7] text-black page-x section-y grid-12 items-end gap-y-10"
    >
      <motion.div variants={staggerItem} className="col-span-12 flex flex-col lg:col-span-7">
        <div className="flex flex-col gap-4">
          <h2 className="text-caption uppercase text-fluo">{ui.expertise}</h2>
          <div className="text-heading-sm text-pretty">{t.about.paragraphs[0]}</div>
        </div>
        {/* Sur téléphone, la suite se déplie : la section tient sur un écran */}
        <div
          className={`mt-6 grid transition-[grid-template-rows] duration-500 ease-(--out) sm:grid-rows-[1fr] lg:mt-9 ${
            open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
          }`}
        >
          <div className="flex flex-col gap-4 overflow-hidden text-body text-[#666666] max-w-[62ch] text-pretty max-sm:[&>:last-child]:mb-6">
            <p>{t.about.paragraphs[1]}</p>
            <p>{t.about.paragraphs[2]}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="btn btn-line text-body-sm min-h-11! self-start sm:hidden!"
        >
          {open ? ui.readLess : ui.readMore}
        </button>
      </motion.div>

      <motion.div
        variants={staggerContainer}
        className="col-span-12 grid grid-cols-2 gap-x-(--gap) gap-y-7 lg:col-span-4 lg:col-start-9 lg:grid-cols-1 lg:gap-0"
      >
        {t.stats.map((stat, i) => (
          <motion.div
            key={i}
            variants={staggerItem}
            className="flex flex-col gap-1 lg:flex-row lg:items-baseline lg:justify-between lg:gap-4 lg:border-t lg:border-[#aaaaaa] lg:py-[clamp(0.75rem,1.2vw,1.75rem)]"
          >
            <div className="text-heading text-[clamp(2.25rem,11.5vw,3.375rem)]! lg:text-[clamp(2.5rem,4.1vw,7rem)]!">
              <StatValue value={stat.value} />
            </div>
            <div className="text-caption uppercase text-[#666666] max-w-[16ch] lg:text-right">{stat.label}</div>
          </motion.div>
        ))}
      </motion.div>
    </motion.section>
  );
}
