import type { Metadata } from "next";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { SectionHeading } from "@/components/site/SectionHeading";
import { Stats } from "@/components/site/Stats";
import { MediaImage } from "@/components/site/MediaImage";
import { CtaBand } from "@/components/site/CtaBand";
import { JsonLd } from "@/components/site/JsonLd";
import { getSettings, getStats } from "@/lib/content";
import { breadcrumbJsonLd } from "@/lib/seo";
import { lines, paragraphs } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Sobre Nós",
  description: "Empresa de construção civil, reabilitação e acabamentos de interiores de alto padrão em Angola. Conheça a nossa filosofia, missão e visão.",
  alternates: { canonical: "/sobre" },
};

const COMMITMENTS: Record<string, string> = {
  "Compromisso com a qualidade": "Cada fase é verificada antes de avançar para a seguinte.",
  "Rigor na execução": "Executamos o projecto tal como foi desenhado e aprovado.",
  "Cumprimento de prazos": "Planeamento detalhado e acompanhamento semanal da obra.",
  "Excelência nos materiais": "Fornecedores certificados e materiais seleccionados.",
  "Atenção aos detalhes": "Os pormenores definem o resultado final de um espaço.",
  "Soluções personalizadas": "Cada projecto é desenhado à medida de quem o vai viver.",
};

export default async function SobrePage() {
  const [s, stats] = await Promise.all([getSettings(), getStats()]);
  const values = lines(s.values);
  return (
    <>
      <PageHero eyebrow="Sobre nós" title={s.aboutTitle} intro={s.aboutIntro} crumbs={[{ href: "/sobre", label: "Sobre Nós" }]} />

      <section className="py-24 sm:py-32">
        <div className="container-site grid gap-16 lg:grid-cols-[1.05fr_1fr]">
          <Reveal>
            <MediaImage media={s.aboutImage} sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[4/5]" priority />
          </Reveal>
          <div className="flex flex-col justify-center">
            <SectionHeading eyebrow="A nossa filosofia" title="Construir é um compromisso de longo prazo." />
            <Reveal delay={0.1} className="prose-site mt-8 text-lg leading-relaxed text-ash-dark">
              {paragraphs(s.philosophy).map((p) => <p key={p}>{p}</p>)}
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-ivory-200 py-24 sm:py-28">
        <div className="container-site grid gap-12 md:grid-cols-2">
          {[["Missão", s.mission], ["Visão", s.vision]].map(([t, body], i) => (
            <Reveal key={t} delay={i * 0.1} className="border-t border-noir pt-8">
              <p className="label text-gold-dark">{t}</p>
              <p className="mt-6 font-display text-3xl font-light leading-snug sm:text-[2.1rem]">{body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="py-24 sm:py-32">
        <div className="container-site">
          <SectionHeading eyebrow="O que nos distingue" title="Seis compromissos em cada obra." />
          <ul className="mt-16 grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-3">
            {values.map((v, i) => (
              <Reveal as="li" key={v} delay={(i % 3) * 0.08} className="bg-ivory p-8 sm:p-10">
                <span className="block h-px w-10 bg-gold" aria-hidden />
                <h3 className="mt-6 font-display text-2xl">{v}</h3>
                {COMMITMENTS[v] && <p className="mt-3 text-sm leading-relaxed text-ash-dark">{COMMITMENTS[v]}</p>}
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <Stats stats={stats} />
      <CtaBand />
      <JsonLd data={breadcrumbJsonLd([{ name: "Início", path: "/" }, { name: "Sobre Nós", path: "/sobre" }])} />
    </>
  );
}
