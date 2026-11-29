import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/site/PageHero";
import { ProjectCard } from "@/components/site/ProjectCard";
import { Reveal } from "@/components/site/Reveal";
import { CtaBand } from "@/components/site/CtaBand";
import { JsonLd } from "@/components/site/JsonLd";
import { getCategories, getProjects } from "@/lib/content";
import { breadcrumbJsonLd } from "@/lib/seo";
import { cn } from "@/lib/utils";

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
  const [cats, projects] = await Promise.all([getCategories(), getProjects({ category: categoria })]);
  const active = cats.find((c) => c.slug === categoria)?.slug;

  return (
    <>
      <PageHero eyebrow="Portfólio" title="Projectos realizados." intro="Uma selecção de obras de construção, reabilitação e interiores. Cada projecto apresenta o âmbito, a localização e a galeria completa." crumbs={[{ href: "/projectos", label: "Projectos" }]} />
      <section className="py-16 sm:py-24">
        <div className="container-site">
          <nav aria-label="Filtrar por categoria" className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
            <ul className="flex min-w-max gap-2 border-b border-line pb-6 sm:flex-wrap">
              {[{ slug: undefined, name: "Todos" }, ...cats].map((c) => {
                const on = c.slug === active;
                return (
                  <li key={c.name}>
                    <Link
                      href={c.slug ? `/projectos?categoria=${c.slug}` : "/projectos"}
                      scroll={false}
                      aria-current={on ? "page" : undefined}
                      className={cn("inline-block border px-5 py-2.5 text-[0.7rem] font-semibold uppercase tracking-[0.16em] transition-colors",
                        on ? "border-noir bg-noir text-ivory" : "border-line text-ash-dark hover:border-noir hover:text-noir")}
                    >
                      {c.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {projects.length === 0 ? (
            <p className="py-24 text-center font-display text-2xl italic text-ash-dark">Ainda não há projectos publicados nesta categoria.</p>
          ) : (
            <ul key={active ?? "todos"} className="mt-14 grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((p, i) => (
                <Reveal as="li" key={p.id} delay={(i % 3) * 0.08}><ProjectCard p={p} priority={i < 3} /></Reveal>
              ))}
            </ul>
          )}
        </div>
      </section>
      <CtaBand />
      <JsonLd data={breadcrumbJsonLd([{ name: "Início", path: "/" }, { name: "Projectos", path: "/projectos" }])} />
    </>
  );
}
