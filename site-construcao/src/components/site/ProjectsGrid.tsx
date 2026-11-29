"use client";
import { useMemo, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import type { Project, Category, Media } from "@prisma/client";
import { cn } from "@/lib/utils";
import { ProjectCard } from "./ProjectCard";

type P = Project & { cover: Media | null; category: Category };

/** Portfólio com filtros instantâneos e animados (o endereço acompanha o filtro). */
export function ProjectsGrid({ projects, categories, initial }: { projects: P[]; categories: Category[]; initial?: string }) {
  const [active, setActive] = useState<string | undefined>(categories.some((c) => c.slug === initial) ? initial : undefined);
  const counts = useMemo(() => Object.fromEntries(categories.map((c) => [c.slug, projects.filter((p) => p.category.slug === c.slug).length])), [projects, categories]);
  const shown = active ? projects.filter((p) => p.category.slug === active) : projects;

  function choose(slug?: string) {
    setActive(slug);
    const url = slug ? `/projectos?categoria=${slug}` : "/projectos";
    window.history.replaceState(null, "", url);
  }

  return (
    <>
      <nav aria-label="Filtrar por categoria" className="-mx-5 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0">
        <LayoutGroup>
          <ul className="glass inline-flex min-w-max gap-1 rounded-full p-1.5">
            {[{ slug: undefined as string | undefined, name: "Todos" }, ...categories].map((c) => {
              const on = c.slug === active;
              const n = c.slug ? counts[c.slug] : projects.length;
              if (c.slug && !n) return null;
              return (
                <li key={c.name}>
                  <button type="button" onClick={() => choose(c.slug)} aria-pressed={on}
                    className={cn("relative rounded-full px-4 py-2 text-sm font-medium transition-colors", on ? "text-ivory-50" : "text-noir/70 hover:text-noir")}>
                    {on && <motion.span layoutId="filter-pill" className="absolute inset-0 -z-10 rounded-full bg-noir" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
                    {c.name} <span className={cn("ml-1 text-xs", on ? "text-ivory/60" : "text-ash")}>{n}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </LayoutGroup>
      </nav>

      <motion.ul layout className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {shown.map((p, i) => (
            <motion.li key={p.id} layout
              initial={{ opacity: 0, scale: 0.94, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.55, delay: Math.min(i, 8) * 0.03, ease: [0.16, 1, 0.3, 1] }}>
              <ProjectCard p={p} priority={i < 3} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </>
  );
}
