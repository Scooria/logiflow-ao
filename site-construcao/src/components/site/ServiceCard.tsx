import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Service, Media } from "@prisma/client";
import { MediaImage } from "./MediaImage";

export function ServiceCard({ s }: { s: Service & { image: Media | null } }) {
  return (
    <Link href={`/servicos/${s.slug}`} className="group relative block overflow-hidden bg-noir text-ivory">
      <MediaImage
        media={s.image}
        alt={s.image?.alt || s.title}
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        className="aspect-[4/5]"
        imgClassName="opacity-80 transition-all duration-[1400ms] ease-cinematic group-hover:scale-105 group-hover:opacity-60"
        showDemo={false}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-noir via-noir/30 to-transparent" aria-hidden />
      <div className="absolute inset-x-0 bottom-0 p-7">
        <h3 className="font-display text-3xl leading-tight">{s.title}</h3>
        <p className="mt-3 max-h-0 overflow-hidden text-sm leading-relaxed text-ivory/75 opacity-0 transition-all duration-700 ease-cinematic group-hover:max-h-40 group-hover:opacity-100 group-focus-visible:max-h-40 group-focus-visible:opacity-100">
          {s.summary}
        </p>
        <span className="mt-5 inline-flex items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-gold">
          Saber mais <ArrowUpRight size={14} />
        </span>
      </div>
      {s.image?.isDemo && <span className="demo-tag absolute left-4 top-4">Imagem demonstrativa</span>}
    </Link>
  );
}
