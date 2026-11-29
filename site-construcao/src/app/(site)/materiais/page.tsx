import type { Metadata } from "next";
import { PageHero } from "@/components/site/PageHero";
import { MaterialsGrid } from "@/components/site/MaterialsGrid";
import { Reveal } from "@/components/site/Reveal";
import { CtaBand } from "@/components/site/CtaBand";
import { JsonLd } from "@/components/site/JsonLd";
import { getMaterials } from "@/lib/content";
import { breadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Materiais e Qualidade",
  description: "Mármores e pedras naturais, porcelanatos premium, madeiras nobres, vidros e alumínios, iluminação arquitectónica e metais de luxo para acabamentos de alto padrão.",
  alternates: { canonical: "/materiais" },
};

const PRINCIPLES = [
  ["Selecção na origem", "Visitamos fornecedores e escolhemos lotes e chapas antes de chegarem à obra."],
  ["Amostras aprovadas", "Nenhum material é aplicado sem amostra aprovada pelo cliente ou pelo arquitecto."],
  ["Aplicação certificada", "Seguimos as especificações técnicas de cada fabricante para garantir a durabilidade."],
];

export default async function MateriaisPage() {
  const items = await getMaterials();
  return (
    <>
      <PageHero eyebrow="Materiais e qualidade" title="A qualidade começa na escolha do material." intro="Trabalhamos apenas com materiais de qualidade superior e fornecedores certificados, seleccionados para cada projecto." crumbs={[{ href: "/materiais", label: "Materiais" }]} />
      <section className="py-20 sm:py-28">
        <div className="container-site"><MaterialsGrid items={items} /></div>
      </section>
      <section className="bg-noir py-20 text-ivory sm:py-28">
        <div className="container-site grid gap-12 md:grid-cols-3">
          {PRINCIPLES.map(([t, d], i) => (
            <Reveal key={t} delay={i * 0.1} className="border-t border-gold/50 pt-8">
              <h2 className="font-display text-3xl font-light">{t}</h2>
              <p className="mt-4 leading-relaxed text-ivory/65">{d}</p>
            </Reveal>
          ))}
        </div>
      </section>
      <CtaBand />
      <JsonLd data={breadcrumbJsonLd([{ name: "Início", path: "/" }, { name: "Materiais", path: "/materiais" }])} />
    </>
  );
}
