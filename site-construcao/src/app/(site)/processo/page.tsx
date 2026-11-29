import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { CtaBand } from "@/components/site/CtaBand";
import { JsonLd } from "@/components/site/JsonLd";
import { getProcess } from "@/lib/content";
import { breadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Processo de Trabalho",
  description: "Da consulta inicial à entrega final: as sete etapas com que planeamos, executamos e controlamos cada obra de construção e remodelação.",
  alternates: { canonical: "/processo" },
};

export default async function ProcessoPage() {
  const steps = await getProcess();
  return (
    <>
      <PageHero eyebrow="Processo de trabalho" title="Um método claro, do primeiro contacto à entrega." intro="Sabe sempre em que fase está a sua obra, quem é o responsável e qual é o passo seguinte." crumbs={[{ href: "/processo", label: "Processo" }]} />
      <section className="py-20 sm:py-28">
        <div className="container-site">
          <ol className="relative">
            <span className="absolute bottom-0 left-[1.6rem] top-0 hidden w-px bg-line sm:block lg:left-1/2" aria-hidden />
            {steps.map((s, i) => (
              <Reveal as="li" key={s.id} className="relative grid gap-6 pb-16 sm:grid-cols-[3.2rem_1fr] sm:gap-10 lg:grid-cols-2 lg:gap-24">
                <span className="relative z-10 flex h-[3.2rem] w-[3.2rem] items-center justify-center rounded-full border border-gold bg-ivory font-display text-xl text-gold-dark lg:absolute lg:left-1/2 lg:-translate-x-1/2">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className={i % 2 === 0 ? "lg:pr-16 lg:text-right" : "lg:col-start-2 lg:pl-16"}>
                  <h2 className="font-display text-3xl font-light sm:text-4xl">{s.title}</h2>
                  <p className="mt-4 text-lg leading-relaxed text-ash-dark">{s.description}</p>
                </div>
              </Reveal>
            ))}
          </ol>
          <Reveal className="mt-4 text-center">
            <Link href="/orcamento" className="btn-dark">Começar pela consulta inicial</Link>
          </Reveal>
        </div>
      </section>
      <CtaBand />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "HowTo", name: "Processo de execução de obras",
        step: steps.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.title, text: s.description })),
      }} />
      <JsonLd data={breadcrumbJsonLd([{ name: "Início", path: "/" }, { name: "Processo", path: "/processo" }])} />
    </>
  );
}
