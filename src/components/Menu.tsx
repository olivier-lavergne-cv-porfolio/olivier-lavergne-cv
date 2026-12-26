import { useLanguage } from "../context/LanguageContext";
import { galleryItems, miniUrl } from "../media";
import { LangToggle, useLinks, useSections } from "./navigation";

/**
 * Menu plein écran, sous 1024px : la salle s'éteint sur une coupe en pixels
 * (cf. App) et la pellicule des vidéos défile en bas.
 */
export function Menu({ active, onNavigate }: { active: string; onNavigate: () => void }) {
  const { t, ui } = useLanguage();
  const sections = useSections();
  const links = [{ label: t.contact.email, href: `mailto:${t.contact.email}` }, ...useLinks()];

  return (
    <nav
      id="menu"
      aria-label={ui.menu}
      data-lenis-prevent
      className="font-editorial fixed inset-0 z-[100] flex flex-col overflow-y-auto overscroll-contain bg-black pb-[21px] text-[#fffef7] lg:hidden"
    >
      <div className="page-x flex h-(--header) shrink-0 items-center justify-between">
        <span className="text-caption uppercase">{t.name}</span>
        <LangToggle inverted />
      </div>

      <ul className="page-x flex flex-1 flex-col justify-center py-1">
        {sections.map((s, i) => (
          <li key={s.id} className="cut cut-in" style={{ animationDelay: `${i * 50}ms` }}>
            <a
              href={`#${s.id}`}
              aria-current={active === s.id || undefined}
              // Le lien va lui-même à la section, sous la coupe, et le retour arrière
              // garde la bonne place. Lenis ne doit pas voir ce clic : il ferait défiler
              onClick={(e) => {
                e.stopPropagation();
                onNavigate();
              }}
              className="flex w-fit items-start gap-[0.14em] text-[min(14.4vw,11.5svh,8.5rem)] font-light leading-[1.07] tracking-[-0.045em] active:text-[#ff209a]"
            >
              {s.label}
              <i className="pixel mt-[0.24em] size-[0.17em]!" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>

      <div aria-hidden="true" className="shrink-0 overflow-hidden py-4 [@media(max-height:648px)]:hidden">
        <div className="film flex w-max">
          {[...galleryItems, ...galleryItems].map((item, i) => (
            <img
              key={i}
              src={miniUrl(item, import.meta.env.BASE_URL)}
              alt=""
              className="mr-1.5 aspect-[9/16] h-[clamp(5.5rem,19svh,15rem)] object-cover"
            />
          ))}
        </div>
      </div>

      <ul className="page-x text-body-sm flex shrink-0 flex-wrap gap-x-5">
        {links.map(({ label, ...link }) => (
          <li key={label}>
            <a {...link} rel="noopener noreferrer" className="flex min-h-11 items-center">
              {label}
            </a>
          </li>
        ))}
        {/* Place du bouton Fermer : sur la même ligne s'il y a de quoi, sinon dessous */}
        <li aria-hidden="true" className="h-11 w-28" />
      </ul>
    </nav>
  );
}
