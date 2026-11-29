import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { db } from "@/lib/db";
import { Reveal } from "@/components/site/Reveal";
import { MediaImage } from "@/components/site/MediaImage";
import { Gallery } from "@/components/site/Gallery";
import { ProjectCard } from "@/components/site/ProjectCard";
import { CtaBand } from "@/components/site/CtaBand";
import { JsonLd } from "@/components/site/JsonLd";
import { absolute, breadcrumbJsonLd } from "@/lib/seo";
import { mediaUrl, paragraphs, projectStatusLabel } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

function load(slug: string) {
  return db.project.findFirst({
    where: { slug, published: true },
    include: { cover: true, category: true, images: { orderBy: { order: "asc" }, include: { media: true } } },
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await load((await params).slug);
  if (!p) return {};
  const title = p.seoTitle || `${p.title}, ${p.location}`;
  const description = p.seoDescription || p.summary;
  return {
    title, description,
    alternates: { canonical: `/projectos/${p.slug}` },
    openGraph: { type: "article", title, description, images: p.cover ? [{ url: mediaUrl(p.cover.key), width: p.cover.width ?? undefined, height: p.cover.height ?? undefined }] : undefined },
  };
}

export default async function ProjectoPage({ params }: Props) {
  const p = await load((await params).slug);
  if (!p) notFound();
  const [related, siblings] = await Promise.all([
    db.project.findMany({ where: { published: true, categoryId: p.categoryId, NOT: { id: p.id } }, take: 3, include: { cover: true, category: true }, orderBy: { order: "asc" } }),
    db.project.findMany({ where: { published: true }, select: { slug: true, title: true }, orderBy: [{ order: "asc" }, { createdAt: "desc" }] }),
  ]);
  const idx = siblings.findIndex((s) => s.slug === p.slug);
  const prev = siblings[(idx - 1 + siblings.length) % siblings.length];
  const next = siblings[(idx + 1) % siblings.length];
  const facts = [
    ["Localização", p.location], ["Categoria", p.category.name], ["Estado", projectStatusLabel[p.status]],
    ["Ano", p.year ? String(p.year) : ""], ["Área", p.area], ["Âmbito", p.scope],
  ].filter(([, v]) => v);

  return (
    <>
      <section className="relative">
        <MediaImage media={p.cover} alt={p.cover?.alt || p.title} sizes="100vw" priority className="h-[62vh] min-h-[420px] w-full" imgClassName="animate-kenburns" showDemo={false} />
        <div className="absolute inset-0 bg-gradient-to-t from-noir/85 via-noir/20 to-noir/10" aria-hidden />
        <div className="container-site absolute inset-x-0 bottom-0 pb-12 text-ivory">
          <nav aria-label="Navegação estrutural" className="mb-6 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-ivory/70">
            <Link href="/" className="hover:text-gold">Início</Link> / <Link href="/projectos" className="hover:text-gold">Projectos</Link> / <Link href={`/projectos?categoria=${p.category.slug}`} className="hover:text-gold">{p.category.name}</Link>
          </nav>
          <Reveal>
            <h1 className="max-w-4xl font-display text-5xl font-light leading-[1.02] sm:text-7xl">{p.title}</h1>
            <p className="mt-4 text-sm uppercase tracking-[0.18em] text-ivory/75">{p.location}</p>
          </Reveal>
          {p.isDemo && <span className="demo-tag mt-6">Projecto e imagens demonstrativos</span>}
        </div>
      </section>

      <section className="py-20 sm:py-28">
        <div className="container-site grid gap-16 lg:grid-cols-[1fr_1.6fr]">
          <Reveal>
            <dl className="divide-y divide-line border-y border-line">
              {facts.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[8rem_1fr] gap-4 py-4">
                  <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-ash-dark">{k}</dt>
                  <dd className="text-sm">{v}</dd>
                </div>
              ))}
            </dl>
            <Link href={`/orcamento?servico=${encodeURIComponent(p.category.name)}`} className="btn-dark mt-10 w-full">Pedir orçamento semelhante</Link>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="font-display text-3xl font-light leading-snug sm:text-[2.2rem]">{p.summary}</p>
            <div className="prose-site mt-10 text-lg leading-relaxed text-ash-dark">
              {paragraphs(p.description).map((t) => <p key={t}>{t}</p>)}
            </div>
          </Reveal>
        </div>
      </section>

      {p.images.length > 0 && (
        <section className="pb-24 sm:pb-32" aria-label="Galeria de fotografias">
          <div className="container-site">
            <p className="label mb-8 text-gold-dark">Galeria · {p.images.length} fotografias</p>
            <Gallery title={p.title} images={p.images.map((im) => ({ id: im.id, key: im.media.key, alt: im.media.alt, caption: im.caption, width: im.media.width, height: im.media.height, isDemo: im.media.isDemo }))} />
          </div>
        </section>
      )}

      {siblings.length > 1 && (
        <nav aria-label="Outros projectos" className="border-y border-line">
          <div className="container-site grid sm:grid-cols-2">
            <Link href={`/projectos/${prev.slug}`} className="group flex items-center gap-4 py-8 sm:border-r sm:border-line sm:pr-8">
              <ArrowLeft className="shrink-0 text-gold-dark transition-transform group-hover:-translate-x-1" />
              <span><span className="label block text-ash-dark">Anterior</span><span className="mt-1 block font-display text-2xl">{prev.title}</span></span>
            </Link>
            <Link href={`/projectos/${next.slug}`} className="group flex items-center justify-end gap-4 border-t border-line py-8 text-right sm:border-t-0 sm:pl-8">
              <span><span className="label block text-ash-dark">Seguinte</span><span className="mt-1 block font-display text-2xl">{next.title}</span></span>
              <ArrowRight className="shrink-0 text-gold-dark transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </nav>
      )}

      {related.length > 0 && (
        <section className="py-20 sm:py-28">
          <div className="container-site">
            <h2 className="font-display text-4xl font-light">Projectos relacionados</h2>
            <ul className="mt-12 grid gap-8 md:grid-cols-3">{related.map((r) => <li key={r.id}><ProjectCard p={r} /></li>)}</ul>
          </div>
        </section>
      )}

      <CtaBand />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "CreativeWork", name: p.title, description: p.summary,
        url: absolute(`/projectos/${p.slug}`), locationCreated: { "@type": "Place", name: p.location },
        image: [p.cover, ...p.images.map((i) => i.media)].filter(Boolean).map((m) => absolute(mediaUrl(m!.key))),
        creator: { "@id": absolute("/#empresa") }, genre: p.category.name,
      }} />
      <JsonLd data={breadcrumbJsonLd([{ name: "Início", path: "/" }, { name: "Projectos", path: "/projectos" }, { name: p.title, path: `/projectos/${p.slug}` }])} />
    </>
  );
}
