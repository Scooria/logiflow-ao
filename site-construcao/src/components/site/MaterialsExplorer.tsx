"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search } from "lucide-react";
import { cn, mediaUrl } from "@/lib/utils";

type M = { id: string; title: string; description: string; image: { key: string; alt: string; width: number | null; height: number | null } | null };

/** Explorador de materiais: escolha à esquerda, imagem grande com lupa que segue o cursor. */
export function MaterialsExplorer({ items }: { items: M[] }) {
  const [active, setActive] = useState(0);
  const [lens, setLens] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const frame = useRef<HTMLDivElement>(null);
  const cur = items[active];
  if (!cur) return null;

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      <ul className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0" role="tablist" aria-label="Materiais">
        {items.map((m, i) => (
          <li key={m.id} className="shrink-0 lg:shrink">
            <button type="button" role="tab" aria-selected={i === active} onClick={() => setActive(i)} onMouseEnter={() => setActive(i)}
              className={cn("relative w-full rounded-3xl px-5 py-4 text-left transition-colors duration-300", i === active ? "text-noir" : "text-noir/55 hover:text-noir")}>
              {i === active && <motion.span layoutId="mat-active" className="glass absolute inset-0 -z-10 rounded-3xl" transition={{ type: "spring", stiffness: 380, damping: 34 }} />}
              <span className="block whitespace-nowrap text-lg font-semibold tracking-tight lg:whitespace-normal">{m.title}</span>
              <span className={cn("mt-1 hidden text-sm leading-relaxed text-ash-dark lg:block", i === active ? "lg:block" : "lg:hidden")}>{m.description}</span>
            </button>
          </li>
        ))}
      </ul>

      <div>
        <div ref={frame}
          className="relative aspect-[4/3] cursor-zoom-in overflow-hidden rounded-5xl bg-sand-light shadow-[0_50px_100px_-50px_rgba(60,45,20,0.5)] lg:aspect-[16/11]"
          onPointerMove={(e) => {
            if (e.pointerType !== "mouse") return;
            const r = frame.current!.getBoundingClientRect();
            setLens({ x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height });
          }}
          onPointerLeave={() => setLens(null)}>
          <AnimatePresence mode="popLayout">
            {cur.image && (
              <motion.div key={cur.id} className="absolute inset-0" initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}>
                <Image src={mediaUrl(cur.image.key)} alt={cur.image.alt || cur.title} fill sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" />
              </motion.div>
            )}
          </AnimatePresence>
          {lens && cur.image && (
            <div aria-hidden className="pointer-events-none absolute h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/80 shadow-[0_20px_50px_-10px_rgba(0,0,0,0.45),inset_0_0_0_1px_rgba(0,0,0,0.08)]"
              style={{ left: lens.x, top: lens.y, backgroundImage: `url(${mediaUrl(cur.image.key)})`, backgroundRepeat: "no-repeat",
                backgroundSize: `${lens.w * 2.4}px ${lens.h * 2.4}px`, backgroundPosition: `${-lens.x * 2.4 + 88}px ${-lens.y * 2.4 + 88}px` }} />
          )}
          {!lens && (
            <span className="glass pointer-events-none absolute right-4 top-4 hidden items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium lg:inline-flex">
              <Search size={13} /> Passe o cursor para ver de perto
            </span>
          )}
        </div>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ash-dark lg:hidden">{cur.description}</p>
      </div>
    </div>
  );
}
