import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project, Category, Media } from "@prisma/client";
import { projectStatusLabel } from "@/lib/utils";
import { MediaImage } from "./MediaImage";
import { Tilt } from "./Tilt";

type P = Project & { cover: Media | null; category: Category };

export function ProjectCard({ p, priority, tall }: { p: P; priority?: boolean; tall?: boolean }) {
  return (
    <Tilt className="rounded-4xl" max={5}>
      <Link href={`/projectos/${p.slug}`} className="group block">
        <div className="relative">
          <MediaImage media={p.cover} alt={p.cover?.alt || p.title} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" priority={priority}
            className={tall ? "aspect-[4/5]" : "aspect-[4/3]"} imgClassName="transition-transform duration-[1400ms] ease-cinematic group-hover:scale-[1.06]" showDemo={false} />
          <span className="glass absolute left-3 top-3 rounded-full px-3 py-1.5 text-[0.7rem] font-semibold">{projectStatusLabel[p.status]}</span>
          {p.isDemo && <span className="demo-tag absolute bottom-3 left-3">Projecto demonstrativo</span>}
          <span className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-noir text-ivory-50 opacity-0 transition-all duration-500 group-hover:rotate-45 group-hover:opacity-100" aria-hidden><ArrowUpRight size={17} /></span>
        </div>
        <div className="px-1 pt-4">
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-gold-dark">{p.category.name}</p>
          <h3 className="mt-1 text-xl font-semibold leading-snug tracking-tight sm:text-[1.35rem]">{p.title}</h3>
          <p className="mt-1 text-sm text-ash-dark">{p.location}</p>
        </div>
      </Link>
    </Tilt>
  );
}
