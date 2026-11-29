import type { Metadata } from "next";
import { PageHero } from "@/components/site/PageHero";
import { Testimonials } from "@/components/site/Testimonials";
import { CtaBand } from "@/components/site/CtaBand";
import { getTestimonials } from "@/lib/content";

export const metadata: Metadata = {
  title: "Testemunhos de Clientes",
  description: "O que dizem os clientes que construíram, remodelaram ou decoraram connosco.",
  alternates: { canonical: "/testemunhos" },
};

export default async function TestemunhosPage() {
  const items = await getTestimonials();
  return (
    <>
      <PageHero eyebrow="Testemunhos" title="A palavra de quem confiou em nós." intro="Publicamos apenas testemunhos reais, com autorização dos clientes." crumbs={[{ href: "/testemunhos", label: "Testemunhos" }]} />
      <section className="py-20 sm:py-28"><div className="container-site"><Testimonials items={items} /></div></section>
      <CtaBand />
    </>
  );
}
