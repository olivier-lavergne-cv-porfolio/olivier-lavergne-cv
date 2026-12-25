import { useState } from "react";
import { motion } from "motion/react";
import { useLanguage } from "../context/LanguageContext";
import { staggerContainer, staggerItem } from "../lib/motionVariants";
import { Cut } from "../lib/pixels";

type Skill = { icon: React.ComponentType<{ className?: string }>; category: string; items: string[] };

/**
 * Une carte par domaine, repliée au départ : l'en-tête (icône + intitulé) est
 * le bouton, le rond +/− à droite n'est qu'une affordance. Le repli passe par
 * grid-template-rows 1fr → 0fr, ce qui anime une hauteur inconnue sans avoir à
 * la mesurer. À l'impression les panneaux sont rouverts (cf. index.css).
 */
function SkillCard({ skill, className }: { skill: Skill; className: string }) {
  const [open, setOpen] = useState(false);

  return (
    <motion.div variants={staggerItem} className={`${className} flex-col border-t border-[#aaaaaa]`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="skills-toggle group flex items-start justify-between gap-3 py-4 lg:py-[clamp(1rem,1.5vw,2.25rem)] text-subheading text-left cursor-pointer"
      >
        <span className="flex items-baseline gap-[0.45em]">
          <skill.icon className="size-[0.8em] shrink-0 translate-y-[0.1em]" />
          {skill.category}
        </span>
        <span
          aria-hidden="true"
          data-open={open}
          className="skills-symbol plus shrink-0"
        >
        </span>
      </button>

      <div
        className={`skills-panel grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className="flex flex-wrap gap-2 pb-6">
            {skill.items.map((item, j) => (
              <span
                key={j}
                className="text-caption uppercase border border-[#aaaaaa] rounded-full px-3 py-1.5"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function Skills() {
  const { t, ui } = useLanguage();

  return (
    <motion.section
      id="skills"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.1 }}
      variants={staggerContainer}
      className="font-editorial bg-[#fffef7] text-black page-x section-y grid-12 gap-y-9"
    >
      <div className="col-span-12 flex flex-col gap-4 lg:sticky lg:top-[calc(var(--header)+1.5rem)] lg:col-span-5 lg:self-start">
        <h2 className="text-caption uppercase text-fluo">{ui.skillsTitle}</h2>
        <Cut className="text-heading">{ui.skillsSubtitle}</Cut>
      </div>

      <motion.div
        variants={staggerContainer}
        className="col-span-12 grid grid-cols-1 content-start gap-x-(--gap) border-b border-[#aaaaaa] sm:grid-cols-2 sm:border-b-0 lg:col-span-7 lg:pt-[calc(1em+0.9rem)]"
      >
        {t.skills.map((skill: (typeof t.skills)[number] & { mobileOnly?: boolean; desktopOnly?: boolean }, i) => {
          const visibility = skill.mobileOnly ? "flex md:hidden" : skill.desktopOnly ? "hidden md:flex" : "flex";
          return <SkillCard key={i} skill={skill} className={visibility} />;
        })}
      </motion.div>
    </motion.section>
  );
}
