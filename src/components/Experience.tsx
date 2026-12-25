import { useState } from "react";
import { motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { staggerContainer, staggerItem } from "../lib/motionVariants";
import { Cut } from "../lib/pixels";

export function Experience() {
  const { t, ui } = useLanguage();
  const [openIndices, setOpenIndices] = useState<Set<number>>(new Set());

  const toggle = (i: number) => {
    setOpenIndices((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };

  return (
    <motion.section
      id="experience"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.1 }}
      variants={staggerContainer}
      className="font-editorial bg-[#fffef7] text-black page-x section-y grid-12 gap-y-9"
    >
      <div className="col-span-12 flex flex-col gap-4 lg:sticky lg:top-[calc(var(--header)+1.5rem)] lg:col-span-5 lg:self-start">
        <h2 className="text-caption uppercase text-fluo">{ui.experienceTitle}</h2>
        <Cut className="text-heading">{ui.experienceSubtitle}</Cut>
      </div>

      <motion.div variants={staggerContainer} className="rows col-span-12 flex flex-col lg:col-span-7 lg:pt-[calc(1em+0.9rem)]">
        {t.experience.map((exp, i) => {
          const open = openIndices.has(i);
          return (
            <motion.div
              key={i}
              variants={staggerItem}
              className="row border-t border-[#aaaaaa]"
            >
              <button
                type="button"
                onClick={() => toggle(i)}
                aria-expanded={open}
                className="exp-toggle group w-full flex flex-col sm:flex-row gap-3 sm:gap-(--gap) py-6 lg:py-[clamp(1.5rem,2vw,3rem)] text-left cursor-pointer"
              >
                <div className="text-caption uppercase text-[#666666] sm:w-[9.5em] sm:pt-[0.35em] shrink-0">{exp.period}</div>
                <div className="flex flex-col items-start gap-2 flex-1">
                  <div className="text-subheading">{exp.title}</div>
                  <div className="text-body-sm text-[#666666]">
                    {exp.company} · {exp.location}
                  </div>
                  {/* Visual affordance only — the whole row is the real button */}
                  <span className="exp-pill btn btn-line mt-2 min-h-9! px-4! py-2! text-caption uppercase">
                    {open ? ui.hideDetail : ui.showDetail}
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
                    />
                  </span>
                </div>
              </button>
              <motion.div
                initial={false}
                animate={{ height: open ? "auto" : 0 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="exp-panel overflow-hidden"
              >
                <p className="text-body-sm text-[#666666] max-w-[60ch] text-pretty sm:ml-[calc(9.5*clamp(0.8125rem,0.78rem+0.12vw,1rem)+var(--gap))] pb-8">
                  {exp.description}
                </p>
              </motion.div>
            </motion.div>
          );
        })}
      </motion.div>
    </motion.section>
  );
}
