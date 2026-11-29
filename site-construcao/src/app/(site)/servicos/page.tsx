import type { Metadata } from "next";
import { PageHero } from "@/components/site/PageHero";
import { ServicesStory } from "@/components/site/ServicesStory";
import { CtaBand } from "@/components/site/CtaBand";
import { JsonLd } from "@/components/site/JsonLd";
import { getServices } from "@/lib/content";
import { breadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Serviços: cozinhas, closets, casas de banho, cortinados e remodelação",
  description: "Cortinas e têxteis, móveis e TV racks, cozinhas, closets, casas de banho e construção e remodelação em Luanda, com medição, produção e montagem pela mesma equipa.",
  alternates: { canonical: "/servicos" },
};

export default async function ServicosPage() {
  const services = await getServices();
  return (
    <>
      <PageHero eyebrow="Serviços" title="Seis especialidades. Uma só equipa." intro="Da visita ao local à montagem final, tratamos de tudo com materiais seleccionados e acabamentos à medida." crumbs={[{ href: "/servicos", label: "Serviços" }]} />
      <section className="pb-24">
        <div className="container-site">
          <ServicesStory services={services.map((s) => ({ id: s.id, slug: s.slug, title: s.title, summary: s.summary, highlights: s.highlights, image: s.image && { key: s.image.key, alt: s.image.alt } }))} />
        </div>
      </section>
      <CtaBand />
      <JsonLd data={breadcrumbJsonLd([{ name: "Início", path: "/" }, { name: "Serviços", path: "/servicos" }])} />
    </>
  );
}
