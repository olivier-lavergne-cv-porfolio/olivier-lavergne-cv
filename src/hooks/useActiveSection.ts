import { useEffect, useState } from "react";

/** Identifiant de la section qui occupe le milieu de l'écran, "" en haut de page. */
export function useActiveSection(ids: string[]) {
  const [active, setActive] = useState("");
  const key = ids.join();

  useEffect(() => {
    const seen = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? seen.add(e.target.id) : seen.delete(e.target.id)));
        setActive(key.split(",").find((id) => seen.has(id)) ?? "");
      },
      { rootMargin: "-49% 0px -50% 0px" },
    );
    key.split(",").forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [key]);

  return active;
}
