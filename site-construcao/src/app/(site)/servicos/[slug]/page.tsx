import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { MediaImage } from "@/components/site/MediaImage";
import { ProjectCard } from "@/components/site/ProjectCard";
import { CtaBand } from "@/components/site/CtaBand";
import { JsonLd } from "@/components/site/JsonLd";
import { getServices, getSettings, getProjects } from "@/lib/content";
import { absolute, breadcrumbJsonLd } from "@/lib/seo";
import { lines, mediaUrl, paragraphs } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

async function load(slug: string) {
  return db.service.findFirst({ where: { slug, published: true }, include: { image: true } });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = await load((await params).slug);
  if (!s) return {};
  return {
    title: s.title,
    description: s.summary,
    alternates: { canonical: `/servicos/${s.slug}` },
    openGraph: { title: s.title, description: s.summary, images: s.image ? [{ url: mediaUrl(s.image.key) }] : undefined },
  };
}

export default async function ServicoPage({ params }: Props) {
  const service = await load((await params).slug);
  if (!service) notFound();
  const [all, settings, projects] = await Promise.all([getServices(), getSettings(), getProjects({ take: 3 })]);
  const others = all.filter((s) => s.id !== service.id).slice(0, 6);

  return (
    <>
      <PageHero eyebrow="Serviço" title={service.title} intro={service.summary} crumbs={[{ href: "/servicos", label: "Serviços" }, { href: `/servicos/${service.slug}`, label: service.title }]} />
      <section className="py-20 sm:py-28">
        <div className="container-site grid gap-16 lg:grid-cols-[1.2fr_1fr]">
          <Reveal>
            <MediaImage media={service.image} alt={service.image?.alt || service.title} sizes="(min-width: 1024px) 60vw, 100vw" className="aspect-[4/3]" priority />
          </Reveal>
          <div>
            <Reveal className="prose-site text-lg leading-relaxed text-ash-dark">
              {paragraphs(service.description).map((p) => <p key={p}>{p}</p>)}
            </Reveal>
            {service.highlights && (
              <Reveal delay={0.1} className="mt-10 border-t border-noir pt-8">
                <p className="label text-gold-dark">O que inclui</p>
                <ul className="mt-6 space-y-4">
                  {lines(service.highlights).map((h) => (
                    <li key={h} className="flex items-start gap-3"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 bg-gold" aria-hidden />{h}</li>
                  ))}
                </ul>
              </Reveal>
            )}
            <Reveal delay={0.15} className="mt-12 flex flex-col gap-4 sm:flex-row">
              <Link href={`/orcamento?servico=${encodeURIComponent(service.title)}`} className="btn-dark">Pedir orçamento</Link>
              <Link href="/projectos" className="btn-outline-dark">Ver projectos</Link>
            </Reveal>
          </div>
        </div>
      </section>

      {projects.length > 0 && (
        <section className="bg-ivory-200 py-20 sm:py-28">
          <div className="container-site">
            <h2 className="font-display text-4xl font-light">Projectos recentes</h2>
            <ul className="mt-12 grid gap-8 md:grid-cols-3">
              {projects.map((p) => <li key={p.id}><ProjectCard p={p} /></li>)}
            </ul>
          </div>
        </section>
      )}

      <section className="py-20 sm:py-24">
        <div className="container-site">
          <p className="label text-gold-dark">Outros serviços</p>
          <ul className="mt-8 grid gap-x-10 border-t border-line sm:grid-cols-2 lg:grid-cols-3">
            {others.map((o) => (
              <li key={o.id} className="border-b border-line">
                <Link href={`/servicos/${o.slug}`} className="flex items-center justify-between py-5 font-display text-2xl transition-colors hover:text-gold-dark">{o.title}<span aria-hidden>→</span></Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <CtaBand />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "Service", name: service.title, description: service.summary,
        provider: { "@id": absolute("/#empresa"), name: settings.companyName }, areaServed: { "@type": "Country", name: "Angola" },
        url: absolute(`/servicos/${service.slug}`),
      }} />
      <JsonLd data={breadcrumbJsonLd([{ name: "Início", path: "/" }, { name: "Serviços", path: "/servicos" }, { name: service.title, path: `/servicos/${service.slug}` }])} />
    </>
  );
}
