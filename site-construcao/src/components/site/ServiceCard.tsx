import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Service, Media } from "@prisma/client";
import { cn } from "@/lib/utils";
import { MediaImage } from "./MediaImage";
import { Tilt } from "./Tilt";

export function ServiceCard({ s, className, tall }: { s: Service & { image: Media | null }; className?: string; tall?: boolean }) {
  return (
    <Tilt className={cn("h-full rounded-4xl", className)} max={5}>
      <Link href={`/servicos/${s.slug}`} className="group relative block h-full overflow-hidden rounded-4xl">
        <MediaImage media={s.image} alt={s.image?.alt || s.title} sizes="(min-width: 1024px) 50vw, 100vw" showDemo={false}
          className={cn("h-full w-full !rounded-none", tall ? "min-h-[420px] lg:min-h-[560px]" : "min-h-[320px]")}
          imgClassName="transition-transform duration-[1600ms] ease-cinematic group-hover:scale-[1.07]" />
        <div className="absolute inset-0 bg-gradient-to-t from-noir/55 via-noir/5 to-transparent" aria-hidden />
        <div className="glass absolute inset-x-3 bottom-3 rounded-3xl p-5">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-xl font-semibold tracking-tight sm:text-2xl">{s.title}</h3>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-noir text-ivory-50 transition-transform duration-500 group-hover:rotate-45"><ArrowUpRight size={16} /></span>
          </div>
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-noir/75">{s.summary}</p>
        </div>
      </Link>
    </Tilt>
  );
}
