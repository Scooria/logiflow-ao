import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/site/PageHero";
import { ProcessSteps } from "@/components/site/ProcessSteps";
import { Construction3D } from "@/components/site/Construction3D";
import { Reveal } from "@/components/site/Reveal";
import { CtaBand } from "@/components/site/CtaBand";
import { JsonLd } from "@/components/site/JsonLd";
import { getProcess } from "@/lib/content";
import { db } from "@/lib/db";
import { breadcrumbJsonLd } from "@/lib/seo";
import { mediaUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Como Trabalhamos",
  description: "Visita e levantamento, proposta personalizada, aprovação, produção por medida, montagem e entrega com verificação final de qualidade.",
  alternates: { canonical: "/processo" },
};

export default async function ProcessoPage() {
  const [steps, renders] = await Promise.all([
    getProcess(),
    db.project.findFirst({ where: { slug: "sala-reunioes-visualizacao-3d", published: true }, include: { images: { orderBy: { order: "asc" }, take: 3, include: { media: true } } } }),
  ]);
  return (
    <>
      <PageHero eyebrow="Como trabalhamos" title="Seis passos, do primeiro contacto à entrega." intro="Um método claro, para que saiba sempre em que fase está o seu projecto e o que acontece a seguir." crumbs={[{ href: "/processo", label: "Processo" }]} />
      <section className="pb-24">
        <div className="container-site"><ProcessSteps steps={steps} /></div>
      </section>

      {renders && renders.images.length > 0 && (
        <section className="py-20 sm:py-28">
          <div className="container-site grid items-center gap-12 lg:grid-cols-[1fr_1.3fr]">
            <Reveal>
              <p className="label text-gold-dark">Visualização prévia</p>
              <h2 className="headline mt-4 text-4xl sm:text-5xl">Veja o resultado antes da obra começar.</h2>
              <p className="mt-5 text-lg leading-relaxed text-ash-dark">Apresentamos renders 3D para validar o conceito e aprovar os acabamentos antes da execução.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/configurador" className="btn-dark">Experimentar o configurador 3D</Link>
                <Link href={`/projectos/${renders.slug}`} className="btn-glass">Ver o projecto</Link>
              </div>
            </Reveal>
            <div className="grid grid-cols-2 gap-3">
              {renders.images.map((im, i) => (
                <Reveal key={im.id} delay={i * 0.1} className={i === 0 ? "col-span-2" : ""}>
                  <div className="relative aspect-[16/9] overflow-hidden rounded-4xl">
                    <Image src={mediaUrl(im.media.key)} alt={im.media.alt} fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <Construction3D />
      <CtaBand />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "HowTo", name: "Como trabalhamos",
        step: steps.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.title, text: s.description })),
      }} />
      <JsonLd data={breadcrumbJsonLd([{ name: "Início", path: "/" }, { name: "Processo", path: "/processo" }])} />
    </>
  );
}
