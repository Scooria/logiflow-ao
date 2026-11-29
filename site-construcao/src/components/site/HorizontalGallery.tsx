"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { mediaUrl } from "@/lib/utils";

type Item = { slug: string; title: string; category: string; image: { key: string; alt: string } | null };

/** Galeria horizontal guiada pelo scroll vertical (secção fixa enquanto desliza). */
export function HorizontalGallery({ items, title, intro }: { items: Item[]; title: string; intro: string }) {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [distance, setDistance] = useState(0);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -distance]);
  const bar = useTransform(scrollYProgress, [0, 1], [0.04, 1]);

  useEffect(() => {
    const measure = () => setDistance(Math.max(0, (track.current?.scrollWidth ?? 0) - window.innerWidth + 48));
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [items.length]);

  const cards = items.map((it, i) => (
    <Link key={it.slug} href={`/projectos/${it.slug}`} className="group relative block w-[78vw] shrink-0 overflow-hidden rounded-4xl bg-sand-light sm:w-[46vw] lg:w-[34vw]">
      <div className="relative aspect-[4/5]">
        {it.image && <Image src={mediaUrl(it.image.key)} alt={it.image.alt || it.title} fill sizes="(min-width: 1024px) 34vw, 78vw" className="object-cover transition-transform duration-[1400ms] ease-cinematic group-hover:scale-[1.06]" priority={i < 2} />}
        <div className="absolute inset-0 bg-gradient-to-t from-noir/60 via-transparent to-transparent" aria-hidden />
      </div>
      <div className="glass absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 rounded-3xl px-5 py-4">
        <div>
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-gold-dark">{it.category}</p>
          <p className="mt-0.5 text-lg font-semibold leading-snug tracking-tight">{it.title}</p>
        </div>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-noir text-ivory-50 transition-transform duration-500 group-hover:rotate-45"><ArrowUpRight size={18} /></span>
      </div>
    </Link>
  ));

  if (reduce) {
    return (
      <section className="py-24">
        <div className="container-site"><h2 className="headline text-5xl">{title}</h2><p className="mt-4 max-w-xl text-lg text-ash-dark">{intro}</p></div>
        <div className="mt-12 flex gap-5 overflow-x-auto px-5 pb-4 sm:px-8">{cards}</div>
      </section>
    );
  }

  return (
    <section ref={section} style={{ height: `calc(100vh + ${distance}px)` }} aria-label={title}>
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
        <div className="container-site flex items-end justify-between gap-6">
          <div>
            <p className="label text-gold-dark">Trabalhos realizados</p>
            <h2 className="headline mt-4 text-4xl sm:text-6xl">{title}</h2>
            <p className="mt-4 max-w-xl text-lg text-ash-dark">{intro}</p>
          </div>
          <Link href="/projectos" className="link-line hidden shrink-0 sm:inline-flex">Ver todos</Link>
        </div>
        <motion.div ref={track} style={{ x }} className="mt-10 flex gap-5 pl-5 sm:pl-8 lg:pl-[max(3rem,calc((100vw-1320px)/2+3rem))]">
          {cards}
        </motion.div>
        <div className="container-site mt-8">
          <div className="h-[3px] overflow-hidden rounded-full bg-noir/10"><motion.div style={{ scaleX: bar }} className="h-full origin-left rounded-full bg-gold" /></div>
        </div>
      </div>
    </section>
  );
}
