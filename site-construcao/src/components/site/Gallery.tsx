"use client";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X, Expand } from "lucide-react";
import { cn, mediaUrl } from "@/lib/utils";

type Img = { id: string; key: string; alt: string; caption: string; width: number | null; height: number | null; isDemo: boolean };

export function Gallery({ images, title }: { images: Img[]; title: string }) {
  const [index, setIndex] = useState<number | null>(null);
  const close = useCallback(() => setIndex(null), []);
  const go = useCallback((d: number) => setIndex((i) => (i === null ? i : (i + d + images.length) % images.length)), [images.length]);

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [index, close, go]);

  if (!images.length) return null;
  const current = index !== null ? images[index] : null;

  return (
    <>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {images.map((img, i) => (
          <li key={img.id} className={cn(i % 5 === 0 && "sm:col-span-2 lg:col-span-2 lg:row-span-2")}>
            <button
              type="button"
              onClick={() => setIndex(i)}
              className="group relative block h-full w-full overflow-hidden rounded-3xl bg-sand-light"
              aria-label={`Ampliar imagem ${i + 1} de ${images.length}${img.caption ? `: ${img.caption}` : ""}`}
            >
              <div className={cn("relative w-full", i % 5 === 0 ? "aspect-[4/3] lg:h-full lg:aspect-auto lg:min-h-[520px]" : "aspect-[4/3]")}>
                <Image src={mediaUrl(img.key)} alt={img.alt || `${title}, imagem ${i + 1}`} fill sizes="(min-width: 1024px) 66vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-[1400ms] ease-cinematic group-hover:scale-105" />
              </div>
              <span className="glass absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full text-noir opacity-0 transition-opacity group-hover:opacity-100" aria-hidden>
                <Expand size={16} />
              </span>
              {img.isDemo && <span className="demo-tag absolute bottom-3 left-3">Imagem demonstrativa</span>}
            </button>
          </li>
        ))}
      </ul>

      <AnimatePresence>
        {current && index !== null && (
          <motion.div
            role="dialog" aria-modal="true" aria-label={`Galeria de ${title}`}
            className="fixed inset-0 z-[60] flex flex-col bg-noir/80 text-ivory-50 backdrop-blur-2xl"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}
          >
            <div className="flex items-center justify-between px-5 py-4">
              <p className="text-xs uppercase tracking-[0.16em] text-ivory/60">{index + 1} / {images.length}</p>
              <button type="button" onClick={close} className="flex h-11 w-11 items-center justify-center hover:text-gold" aria-label="Fechar galeria" autoFocus>
                <X size={24} />
              </button>
            </div>
            <div className="relative flex-1">
              <AnimatePresence mode="wait">
                <motion.div key={current.id} className="absolute inset-0 mx-4 cursor-grab active:cursor-grabbing sm:mx-20"
                  drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.35}
                  onDragEnd={(_, info) => { if (info.offset.x < -80) go(1); else if (info.offset.x > 80) go(-1); }}
                  initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
                  <Image src={mediaUrl(current.key)} alt={current.alt || title} fill sizes="100vw" className="rounded-2xl object-contain" />
                </motion.div>
              </AnimatePresence>
              <button type="button" onClick={() => go(-1)} className="glass-dark absolute left-2 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full hover:text-gold-light sm:left-5" aria-label="Imagem anterior"><ChevronLeft /></button>
              <button type="button" onClick={() => go(1)} className="glass-dark absolute right-2 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full hover:text-gold-light sm:right-5" aria-label="Imagem seguinte"><ChevronRight /></button>
            </div>
            <p className="px-5 pt-3 text-center text-sm text-ivory/75">
              {current.caption}{current.isDemo && " · Imagem demonstrativa"}
            </p>
            <div className="flex justify-center gap-2 overflow-x-auto px-5 py-4">
              {images.map((img, i) => (
                <button key={img.id} type="button" onClick={() => setIndex(i)} aria-label={`Ver imagem ${i + 1}`}
                  className={cn("relative h-14 w-20 shrink-0 overflow-hidden rounded-xl transition-all", i === index ? "ring-2 ring-white" : "opacity-50 hover:opacity-90")}>
                  <Image src={mediaUrl(img.key)} alt="" fill sizes="80px" className="object-cover" />
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
