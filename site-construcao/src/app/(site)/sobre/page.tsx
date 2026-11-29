import type { Metadata } from "next";
import Image from "next/image";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { SectionHeading } from "@/components/site/SectionHeading";
import { Stats } from "@/components/site/Stats";
import { MediaImage } from "@/components/site/MediaImage";
import { ScrollWords } from "@/components/site/ScrollWords";
import { CtaBand } from "@/components/site/CtaBand";
import { JsonLd } from "@/components/site/JsonLd";
import { getSettings, getStats } from "@/lib/content";
import { db } from "@/lib/db";
import { breadcrumbJsonLd } from "@/lib/seo";
import { lines, mediaUrl, paragraphs } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Sobre Nós",
  description: "Mais Conforto Eng. e Construção, Lda.: empresa angolana de interiores e construção com sede em Luanda. Missão, visão, valores e a nossa equipa.",
  alternates: { canonical: "/sobre" },
};

const VALUE_TEXT: Record<string, string> = {
  Qualidade: "Materiais seleccionados e acabamentos verificados em cada fase.",
  Rigor: "Medição rigorosa no local e execução fiel ao que foi aprovado.",
  Pontualidade: "Prazo definido na proposta e cumprido na entrega.",
  "Transparência": "Proposta detalhada com especificações, valores e prazos.",
  "Inovação": "Renders 3D antes da obra e soluções de iluminação integrada.",
  "Acompanhamento após a entrega": "Verificação final de qualidade e apoio depois da montagem.",
};

export default async function SobrePage() {
  const [s, stats, team] = await Promise.all([
    getSettings(), getStats(),
    db.project.findFirst({ where: { slug: "obras-em-curso", published: true }, include: { images: { orderBy: { order: "asc" }, take: 4, include: { media: true } } } }),
  ]);
  return (
    <>
      <PageHero eyebrow="Sobre nós" title={s.aboutTitle} crumbs={[{ href: "/sobre", label: "Sobre Nós" }]} />

      <section className="pb-16">
        <div className="container-site">
          <Reveal><MediaImage media={s.aboutImage} sizes="100vw" className="aspect-[16/9] !rounded-5xl sm:aspect-[21/9]" priority /></Reveal>
        </div>
      </section>

      <section className="py-20 sm:py-28">
        <div className="container-site">
          <ScrollWords text={s.aboutIntro} className="headline max-w-6xl text-3xl leading-[1.15] sm:text-5xl" />
          <Reveal className="prose-site mt-12 grid gap-6 text-lg leading-relaxed text-ash-dark md:grid-cols-2">
            {paragraphs(s.philosophy).map((p) => <p key={p} className="!mt-0">{p}</p>)}
          </Reveal>
        </div>
      </section>

      <section className="py-12">
        <div className="container-site grid gap-4 md:grid-cols-2">
          {[["Missão", s.mission], ["Visão", s.vision]].map(([t, body], i) => (
            <Reveal key={t} delay={i * 0.1} className="glass rounded-5xl p-8 sm:p-12">
              <p className="label text-gold-dark">{t}</p>
              <p className="mt-5 text-2xl font-semibold leading-snug tracking-tight sm:text-3xl">{body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="py-20 sm:py-28">
        <div className="container-site">
          <SectionHeading eyebrow="Valores" title="O que levamos para cada obra." />
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {lines(s.values).map((v, i) => (
              <Reveal as="li" key={v} delay={(i % 3) * 0.08} className="glass rounded-4xl p-8">
                <span className="text-gradient text-5xl font-semibold tracking-tight">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-4 text-2xl font-semibold tracking-tight">{v}</h3>
                {VALUE_TEXT[v] && <p className="mt-2 leading-relaxed text-ash-dark">{VALUE_TEXT[v]}</p>}
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <Stats stats={stats} />

      {team && team.images.length > 0 && (
        <section className="py-20 sm:py-28">
          <div className="container-site">
            <SectionHeading eyebrow="A nossa equipa" title="Em obra, todos os dias." intro="Técnicos e montadores próprios, da medição à verificação final." />
            <div className="mt-12 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {team.images.map((im, i) => (
                <Reveal key={im.id} delay={i * 0.08}>
                  <div className="relative aspect-[3/4] overflow-hidden rounded-4xl">
                    <Image src={mediaUrl(im.media.key)} alt={im.media.alt} fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover transition-transform duration-[1400ms] ease-cinematic hover:scale-105" />
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <CtaBand />
      <JsonLd data={breadcrumbJsonLd([{ name: "Início", path: "/" }, { name: "Sobre Nós", path: "/sobre" }])} />
    </>
  );
}
