import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project, Category, Media } from "@prisma/client";
import { projectStatusLabel } from "@/lib/utils";
import { MediaImage } from "./MediaImage";

type P = Project & { cover: Media | null; category: Category };

export function ProjectCard({ p, priority, tall }: { p: P; priority?: boolean; tall?: boolean }) {
  return (
    <Link href={`/projectos/${p.slug}`} className="group block">
      <div className="relative overflow-hidden">
        <MediaImage
          media={p.cover}
          alt={p.cover?.alt || p.title}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          priority={priority}
          className={tall ? "aspect-[4/5]" : "aspect-[4/3]"}
          imgClassName="transition-transform duration-[1400ms] ease-cinematic group-hover:scale-[1.06]"
          showDemo={false}
        />
        <div className="absolute inset-0 bg-noir/0 transition-colors duration-700 group-hover:bg-noir/25" aria-hidden />
        <span className="absolute left-4 top-4 bg-noir/80 px-3 py-1.5 text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-ivory">
          {projectStatusLabel[p.status]}
        </span>
        {p.isDemo && <span className="demo-tag absolute bottom-4 left-4">Projecto demonstrativo</span>}
        <span className="absolute right-4 top-4 flex h-11 w-11 translate-y-2 items-center justify-center bg-gold text-noir opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100" aria-hidden>
          <ArrowUpRight size={18} />
        </span>
      </div>
      <div className="mt-5 flex items-start justify-between gap-4">
        <div>
          <p className="label text-gold-dark">{p.category.name}</p>
          <h3 className="mt-2 font-display text-2xl leading-tight sm:text-[1.7rem]">{p.title}</h3>
        </div>
        <p className="shrink-0 pt-1 text-right text-xs uppercase tracking-[0.12em] text-ash-dark">{p.location}</p>
      </div>
    </Link>
  );
}
