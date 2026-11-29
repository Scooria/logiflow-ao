"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { cn, mediaUrl } from "@/lib/utils";

type S = { id: string; slug: string; title: string; summary: string; highlights: string; image: { key: string; alt: string } | null };

/** Narrativa ao estilo de página de produto: imagem fixa que muda à medida que cada serviço passa. */
export function ServicesStory({ services }: { services: S[] }) {
  const [active, setActive] = useState(0);
  const refs = useRef<Array<HTMLElement | null>>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i)); }),
      { rootMargin: "-45% 0px -45% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [services.length]);

  const current = services[active];
  return (
    <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
      <div className="relative hidden lg:block">
        <div className="sticky top-28 h-[calc(100vh-9rem)] overflow-hidden rounded-5xl bg-sand-light shadow-[0_50px_100px_-50px_rgba(60,45,20,0.5)]">
          <AnimatePresence mode="popLayout">
            {current?.image && (
              <motion.div key={current.id} className="absolute inset-0"
                initial={{ opacity: 0, scale: 1.08, filter: "blur(10px)" }} animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }} exit={{ opacity: 0 }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
                <Image src={mediaUrl(current.image.key)} alt={current.image.alt} fill sizes="55vw" className="object-cover" />
              </motion.div>
            )}
          </AnimatePresence>
          <div className="absolute inset-0 bg-gradient-to-t from-noir/40 to-transparent" aria-hidden />
          <div className="glass absolute bottom-5 left-5 flex items-center gap-3 rounded-full py-2 pl-2 pr-5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-noir text-sm font-semibold text-ivory-50">{String(active + 1).padStart(2, "0")}</span>
            <span className="text-sm font-semibold">{current?.title}</span>
          </div>
          <div className="absolute right-5 top-5 flex flex-col gap-1.5">
            {services.map((s, i) => (
              <span key={s.id} className={cn("h-1.5 rounded-full transition-all duration-500", i === active ? "w-8 bg-white" : "w-1.5 bg-white/55")} />
            ))}
          </div>
        </div>
      </div>

      <ol className="space-y-6 lg:space-y-0">
        {services.map((s, i) => (
          <li key={s.id} ref={(el) => { refs.current[i] = el; }} data-i={i} className="flex min-h-0 flex-col justify-center lg:min-h-[82vh]">
            {s.image && (
              <div className="relative mb-6 aspect-[4/3] overflow-hidden rounded-4xl lg:hidden">
                <Image src={mediaUrl(s.image.key)} alt={s.image.alt} fill sizes="100vw" className="object-cover" />
              </div>
            )}
            <p className={cn("text-sm font-semibold transition-colors duration-500", i === active ? "text-gold-dark" : "text-ash")}>{String(i + 1).padStart(2, "0")}</p>
            <h2 className={cn("headline mt-3 text-4xl transition-opacity duration-500 sm:text-5xl", i === active ? "opacity-100" : "lg:opacity-30")}>{s.title}</h2>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-ash-dark">{s.summary}</p>
            <ul className="mt-6 flex max-w-lg flex-wrap gap-2">
              {s.highlights.split("\n").filter(Boolean).map((h) => (
                <li key={h} className="glass rounded-full px-3.5 py-1.5 text-sm font-medium">{h}</li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={`/servicos/${s.slug}`} className="btn-dark">Saber mais <ArrowUpRight size={16} /></Link>
              <Link href={`/orcamento?servico=${encodeURIComponent(s.title)}`} className="btn-glass">Pedir orçamento</Link>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
