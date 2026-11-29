"use client";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { ArrowDown } from "lucide-react";
import { mediaUrl } from "@/lib/utils";

type M = { key: string; alt: string; isDemo: boolean } | null;

export function Hero({ title, subtitle, image, video }: { title: string; subtitle: string; image: M; video: M }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "18%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, reduce ? 1 : 0]);
  const words = title.split(" ");
  const ease = [0.16, 1, 0.3, 1] as const;

  return (
    <section ref={ref} className="relative flex min-h-[640px] items-end overflow-hidden bg-noir text-ivory h-[100svh] max-h-[1100px]">
      <motion.div style={{ y }} className="absolute inset-0">
        {video ? (
          <video
            className="h-full w-full object-cover"
            autoPlay muted loop playsInline
            poster={image ? mediaUrl(image.key) : undefined}
            aria-hidden
          >
            <source src={mediaUrl(video.key)} type="video/mp4" />
          </video>
        ) : image ? (
          <Image src={mediaUrl(image.key)} alt={image.alt} fill priority sizes="100vw" className="animate-kenburns object-cover" />
        ) : null}
      </motion.div>
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-noir via-noir/45 to-noir/30" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-noir/60 via-transparent to-transparent" />

      <motion.div style={{ opacity: fade }} className="container-site relative pb-20 pt-40 sm:pb-28">
        <motion.p
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2, duration: 1.2 }}
          className="label flex items-center gap-4 text-gold"
        >
          <span className="h-px w-12 bg-gold" aria-hidden /> Construção · Reabilitação · Interiores
        </motion.p>
        <h1 className="mt-8 max-w-5xl font-display text-[3.1rem] font-light leading-[0.98] sm:text-7xl lg:text-[6.6rem]">
          {words.map((w, i) => (
            <span key={i} className="inline-block overflow-hidden pb-2 align-bottom">
              <motion.span
                className="inline-block"
                initial={reduce ? false : { y: "105%" }}
                animate={{ y: 0 }}
                transition={{ delay: 0.35 + i * 0.08, duration: 1.2, ease }}
              >
                {w}&nbsp;
              </motion.span>
            </span>
          ))}
        </h1>
        <motion.p
          initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 1.1, ease }}
          className="mt-8 max-w-xl text-base leading-relaxed text-ivory/80 sm:text-lg"
        >
          {subtitle}
        </motion.p>
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2, duration: 1.1, ease }}
          className="mt-11 flex flex-col gap-4 sm:flex-row"
        >
          <Link href="/orcamento" className="btn-gold">Solicitar Orçamento</Link>
          <Link href="/projectos" className="btn-outline-light">Explorar Projectos</Link>
        </motion.div>
      </motion.div>

      {image?.isDemo && <span className="demo-tag absolute bottom-6 right-5 z-10 hidden sm:inline-flex">Imagem demonstrativa</span>}
      <a href="#apresentacao" aria-label="Descer para a apresentação" className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 text-ivory/60 transition-colors hover:text-gold lg:flex">
        <span className="text-[0.6rem] font-semibold uppercase tracking-[0.3em]">Descobrir</span>
        <ArrowDown size={16} className="animate-bounce" />
      </a>
    </section>
  );
}
