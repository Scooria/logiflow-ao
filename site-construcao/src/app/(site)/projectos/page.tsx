import type { Metadata } from "next";
import { PageHero } from "@/components/site/PageHero";
import { ProjectsGrid } from "@/components/site/ProjectsGrid";
import { CtaBand } from "@/components/site/CtaBand";
import { JsonLd } from "@/components/site/JsonLd";
import { getCategories, getProjects } from "@/lib/content";
import { breadcrumbJsonLd } from "@/lib/seo";

type Props = { searchParams: Promise<{ categoria?: string }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { categoria } = await searchParams;
  const cats = await getCategories();
  const cat = cats.find((c) => c.slug === categoria);
  return {
    title: cat ? `Projectos: ${cat.name}` : "Projectos Realizados",
    description: "Portfólio de moradias de luxo, edifícios comerciais e residenciais, remodelações, interiores e acabamentos de alto padrão em Luanda e Angola.",
    alternates: { canonical: cat ? `/projectos?categoria=${cat.slug}` : "/projectos" },
  };
}

export default async function ProjectosPage({ searchParams }: Props) {
  const { categoria } = await searchParams;
  const [cats, projects] = await Promise.all([getCategories(), getProjects()]);

  return (
    <>
      <PageHero eyebrow="Portfólio" title="Trabalhos realizados." intro="Cozinhas, casas de banho, closets, mobiliário, cortinados e obras executados pela Mais Conforto em Luanda." crumbs={[{ href: "/projectos", label: "Projectos" }]} />
      <section className="pb-20 sm:pb-28">
        <div className="container-site">
          <ProjectsGrid projects={projects} categories={cats} initial={categoria} />
        </div>
      </section>
      <CtaBand />
      <JsonLd data={breadcrumbJsonLd([{ name: "Início", path: "/" }, { name: "Projectos", path: "/projectos" }])} />
    </>
  );
}
