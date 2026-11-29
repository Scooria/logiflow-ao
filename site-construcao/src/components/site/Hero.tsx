"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { mediaUrl } from "@/lib/utils";

type M = { key: string; alt: string; isDemo: boolean } | null;

/**
 * Abertura ao estilo de página de produto: título grande, botões em vidro e um palco
 * com a fotografia principal e o vídeo vertical, que reagem ao scroll e ao cursor.
 */
export function Hero({ title, subtitle, image, video, badges }: { title: string; subtitle: string; image: M; video: M; badges: string[] }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 0.6], [0.92, reduce ? 0.92 : 1.04]);
  const radius = useTransform(scrollYProgress, [0, 0.6], [44, 28]);
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "12%"]);
  const titleY = useTransform(scrollYProgress, [0, 0.5], [0, reduce ? 0 : -60]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.45], [1, reduce ? 1 : 0]);

  // Inclinação 3D do vídeo a seguir o cursor
  const mx = useMotionValue(0), my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [8, -8]), { stiffness: 120, damping: 14 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-10, 10]), { stiffness: 120, damping: 14 });
  const onMove = (e: React.PointerEvent) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };

  const [l1, ...rest] = title.split(". ");
  const l2 = rest.join(". ");
  const ease = [0.16, 1, 0.3, 1] as const;

  return (
    <section ref={ref} className="relative overflow-hidden pt-32 sm:pt-40">
      <motion.div style={{ y: titleY, opacity: titleOpacity }} className="container-site relative z-10 text-center">
        <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease }}
          className="label inline-flex items-center gap-2 rounded-full glass px-4 py-2 text-gold-dark">
          <span className="h-1.5 w-1.5 rounded-full bg-gold" /> Interiores · Construção<span className="hidden sm:inline"> · Remodelação</span>
        </motion.p>
        <h1 className="headline mx-auto mt-7 max-w-5xl text-[2.9rem] sm:text-7xl lg:text-[6.2rem]">
          <motion.span className="block" initial={{ opacity: 0, y: 40, filter: "blur(12px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 1.2, delay: 0.1, ease }}>
            {l1}{l2 ? "." : ""}
          </motion.span>
          {l2 && (
            <motion.span className="text-gradient block animate-shimmer" initial={{ opacity: 0, y: 40, filter: "blur(12px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 1.2, delay: 0.3, ease }}>
              {l2}
            </motion.span>
          )}
        </h1>
        <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.55, ease }}
          className="mx-auto mt-7 max-w-2xl text-lg leading-relaxed text-ash-dark sm:text-xl">
          {subtitle}
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.7, ease }}
          className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/orcamento" className="btn-dark min-w-[210px]">Solicitar Orçamento</Link>
          <Link href="/projectos" className="btn-glass min-w-[210px]">Explorar Projectos</Link>
        </motion.div>
      </motion.div>

      <div className="container-site relative mt-14 pb-10 sm:mt-20" onPointerMove={onMove} onPointerLeave={() => { mx.set(0); my.set(0); }}>
        <motion.div style={{ scale, borderRadius: radius }} className="relative mx-auto overflow-hidden shadow-[0_60px_120px_-50px_rgba(60,45,20,0.55)]">
          <div className="relative hidden aspect-[16/8.5] sm:block">
            {image && (
              <motion.div style={{ y: imgY }} className="absolute inset-[-8%]">
                <Image src={mediaUrl(image.key)} alt={image.alt} fill priority sizes="(min-width: 1320px) 1320px, 100vw" className="object-cover" />
              </motion.div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-noir/35 via-transparent to-transparent" aria-hidden />
          </div>
          {/* No telemóvel, o vídeo vertical ocupa o palco */}
          <div className="relative aspect-[4/5] sm:hidden">
            {video ? (
              <video className="h-full w-full object-cover" autoPlay muted loop playsInline poster={image ? mediaUrl(image.key) : undefined} aria-label={video.alt}>
                <source src={mediaUrl(video.key)} type="video/mp4" />
              </video>
            ) : image && <Image src={mediaUrl(image.key)} alt={image.alt} fill priority sizes="100vw" className="object-cover" />}
          </div>
        </motion.div>

        {video && (
          <motion.div style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
            initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.3, delay: 0.6, ease }}
            className="absolute bottom-0 right-[6%] hidden w-[210px] lg:block xl:w-[240px]">
            <div className="glass rounded-[2.4rem] p-2.5">
              <div className="overflow-hidden rounded-[1.9rem] bg-noir">
                <video className="aspect-[9/16] w-full object-cover" autoPlay muted loop playsInline aria-label={video.alt}>
                  <source src={mediaUrl(video.key)} type="video/mp4" />
                </video>
              </div>
            </div>
          </motion.div>
        )}

        <div className="pointer-events-none absolute bottom-16 left-[8%] hidden flex-col gap-3 sm:flex">
          {badges.map((b, i) => (
            <motion.span key={b} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1 + i * 0.15, duration: 1, ease }}
              className="glass animate-floaty self-start rounded-full px-5 py-3 text-sm font-medium" style={{ animationDelay: `${i * 1.2}s` }}>
              {b}
            </motion.span>
          ))}
        </div>
      </div>
    </section>
  );
}
