import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/site/PageHero";
import { MaterialsExplorer } from "@/components/site/MaterialsExplorer";
import { Reveal } from "@/components/site/Reveal";
import { CtaBand } from "@/components/site/CtaBand";
import { JsonLd } from "@/components/site/JsonLd";
import { getMaterials } from "@/lib/content";
import { breadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Materiais e Acabamentos",
  description: "Pedra e porcelânico, lacados alto-brilho, madeiras e folheados, vidro e espelhos, iluminação LED e têxteis para interiores em Luanda.",
  alternates: { canonical: "/materiais" },
};

const PRINCIPLES = [
  ["Medição rigorosa", "Cada peça é produzida à medida, a partir do levantamento feito no local."],
  ["Visualização 3D", "Mostramos o resultado em 3D antes da execução, para aprovar os acabamentos."],
  ["Verificação final", "A obra é entregue com verificação de qualidade, peça a peça."],
];

export default async function MateriaisPage() {
  const items = await getMaterials();
  return (
    <>
      <PageHero eyebrow="Materiais e acabamentos" title="A qualidade vê-se de perto." intro="Explore os materiais com que trabalhamos. Passe o cursor sobre a imagem para ver o detalhe." crumbs={[{ href: "/materiais", label: "Materiais" }]} />
      <section className="pb-20">
        <div className="container-site">
          <Reveal><MaterialsExplorer items={items.map((m) => ({ id: m.id, title: m.title, description: m.description, image: m.image && { key: m.image.key, alt: m.image.alt, width: m.image.width, height: m.image.height } }))} /></Reveal>
        </div>
      </section>
      <section className="py-16 sm:py-24">
        <div className="container-site grid gap-4 md:grid-cols-3">
          {PRINCIPLES.map(([t, d], i) => (
            <Reveal key={t} delay={i * 0.1} className="glass rounded-4xl p-8">
              <h2 className="text-2xl font-semibold tracking-tight">{t}</h2>
              <p className="mt-3 leading-relaxed text-ash-dark">{d}</p>
            </Reveal>
          ))}
        </div>
        <Reveal className="container-site mt-8"><Link href="/configurador" className="link-line">Experimentar acabamentos no configurador 3D</Link></Reveal>
      </section>
      <CtaBand />
      <JsonLd data={breadcrumbJsonLd([{ name: "Início", path: "/" }, { name: "Materiais", path: "/materiais" }])} />
    </>
  );
}
