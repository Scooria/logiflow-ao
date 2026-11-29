import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { MediaImage } from "@/components/site/MediaImage";
import { CtaBand } from "@/components/site/CtaBand";
import { JsonLd } from "@/components/site/JsonLd";
import { getServices } from "@/lib/content";
import { breadcrumbJsonLd } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Serviços de Construção, Remodelação e Interiores",
  description: "Construção civil, obras de raiz, remodelação e reabilitação, acabamentos de alto padrão, design de interiores, carpintaria por medida e instalações técnicas em Luanda e em Angola.",
  alternates: { canonical: "/servicos" },
};

export default async function ServicosPage() {
  const services = await getServices();
  return (
    <>
      <PageHero eyebrow="Serviços" title="Soluções completas de construção e interiores." intro="Da preparação do terreno à entrega das chaves, coordenamos todas as especialidades com uma única equipa responsável." crumbs={[{ href: "/servicos", label: "Serviços" }]} />
      <section className="py-20 sm:py-28">
        <div className="container-site space-y-24 sm:space-y-32">
          {services.map((s, i) => (
            <article key={s.id} id={s.slug} className="grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
              <Reveal className={cn(i % 2 === 1 && "lg:order-2")}>
                <Link href={`/servicos/${s.slug}`} className="group block overflow-hidden">
                  <MediaImage media={s.image} alt={s.image?.alt || s.title} sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[4/3]" imgClassName="transition-transform duration-[1400ms] ease-cinematic group-hover:scale-105" priority={i === 0} />
                </Link>
              </Reveal>
              <Reveal delay={0.1}>
                <h2 className="font-display text-4xl font-light leading-tight sm:text-5xl">{s.title}</h2>
                <p className="mt-6 text-lg leading-relaxed text-ash-dark">{s.summary}</p>
                <ul className="mt-8 space-y-3">
                  {s.highlights.split("\n").filter(Boolean).slice(0, 4).map((h) => (
                    <li key={h} className="flex items-start gap-3 text-sm"><span className="mt-2 h-1.5 w-1.5 shrink-0 bg-gold" aria-hidden />{h}</li>
                  ))}
                </ul>
                <Link href={`/servicos/${s.slug}`} className="link-line mt-10 text-noir">Saber mais <ArrowUpRight size={14} /></Link>
              </Reveal>
            </article>
          ))}
        </div>
      </section>
      <CtaBand />
      <JsonLd data={breadcrumbJsonLd([{ name: "Início", path: "/" }, { name: "Serviços", path: "/servicos" }])} />
    </>
  );
}
