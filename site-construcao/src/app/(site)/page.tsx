import Link from "next/link";
import { Hero } from "@/components/site/Hero";
import { Reveal } from "@/components/site/Reveal";
import { SectionHeading } from "@/components/site/SectionHeading";
import { Stats } from "@/components/site/Stats";
import { ServiceCard } from "@/components/site/ServiceCard";
import { ProjectCard } from "@/components/site/ProjectCard";
import { ProcessSteps } from "@/components/site/ProcessSteps";
import { MaterialsGrid } from "@/components/site/MaterialsGrid";
import { Testimonials } from "@/components/site/Testimonials";
import { CtaBand } from "@/components/site/CtaBand";
import { MediaImage } from "@/components/site/MediaImage";
import { Construction3D } from "@/components/site/Construction3D";
import { getMaterials, getProcess, getProjects, getServices, getSettings, getStats, getTestimonials } from "@/lib/content";
import { lines, cn } from "@/lib/utils";

export default async function HomePage() {
  const [s, stats, services, projects, steps, materials, testimonials] = await Promise.all([
    getSettings(), getStats(), getServices(), getProjects({ featured: true, take: 5 }), getProcess(), getMaterials(), getTestimonials(),
  ]);
  const values = lines(s.values);

  return (
    <>
      <Hero
        title={s.heroTitle}
        subtitle={s.heroSubtitle}
        image={s.heroImage && { key: s.heroImage.key, alt: s.heroImage.alt, isDemo: s.heroImage.isDemo }}
        video={s.heroVideo && { key: s.heroVideo.key, alt: s.heroVideo.alt, isDemo: s.heroVideo.isDemo }}
      />

      <section id="apresentacao" className="py-24 sm:py-32">
        <div className="container-site grid items-center gap-16 lg:grid-cols-[1fr_1.05fr]">
          <div>
            <SectionHeading eyebrow="A empresa" title={s.aboutTitle} />
            <Reveal delay={0.1}>
              <p className="mt-8 max-w-xl text-lg leading-relaxed text-ash-dark">{s.aboutIntro}</p>
              <ul className="mt-10 grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
                {values.map((v) => (
                  <li key={v} className="flex items-center gap-3 border-b border-line pb-4 text-sm font-medium">
                    <span className="h-1.5 w-1.5 shrink-0 bg-gold" aria-hidden />{v}
                  </li>
                ))}
              </ul>
              <Link href="/sobre" className="link-line mt-10 text-noir">Conhecer a empresa</Link>
            </Reveal>
          </div>
          <Reveal delay={0.15} className="relative">
            <MediaImage media={s.aboutImage} sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[4/5] lg:aspect-[5/6]" />
            <div className="absolute -bottom-6 -left-6 hidden h-40 w-40 border border-gold lg:block" aria-hidden />
          </Reveal>
        </div>
      </section>

      <Construction3D />

      <Stats stats={stats} />

      <section className="py-24 sm:py-32">
        <div className="container-site">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <SectionHeading eyebrow="Serviços" title="Da fundação ao último acabamento." intro="Uma única equipa responsável por todas as fases da obra, com especialistas em cada área." />
            <Reveal><Link href="/servicos" className="link-line text-noir">Todos os serviços</Link></Reveal>
          </div>
          <ul className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.slice(0, 6).map((sv, i) => (
              <Reveal as="li" key={sv.id} delay={(i % 3) * 0.08}><ServiceCard s={sv} /></Reveal>
            ))}
          </ul>
        </div>
      </section>

      {projects.length > 0 && (
        <section className="bg-ivory-200 py-24 sm:py-32">
          <div className="container-site">
            <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
              <SectionHeading eyebrow="Projectos" title="Obras que falam por nós." intro="Moradias, edifícios e interiores executados com rigor técnico e atenção a cada pormenor." />
              <Reveal><Link href="/projectos" className="link-line text-noir">Ver portfólio completo</Link></Reveal>
            </div>
            <ul className="mt-16 grid gap-x-6 gap-y-14 md:grid-cols-2 lg:grid-cols-12">
              {projects.map((p, i) => (
                <Reveal as="li" key={p.id} delay={(i % 2) * 0.1}
                  className={cn(i === 0 && "lg:col-span-7", i === 1 && "lg:col-span-5 lg:mt-24", i >= 2 && "lg:col-span-4")}>
                  <ProjectCard p={p} priority={i < 2} tall={i === 1} />
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="bg-noir py-24 text-ivory sm:py-32">
        <div className="container-site">
          <SectionHeading tone="dark" eyebrow="Processo de trabalho" title="Sete etapas. Um único responsável." intro="Um método claro, do primeiro contacto à entrega das chaves, para que saiba sempre em que fase está a sua obra." />
          <div className="mt-16">
            <ProcessSteps steps={steps} />
          </div>
          <Reveal className="mt-10"><Link href="/processo" className="link-line text-gold">Conhecer o processo</Link></Reveal>
        </div>
      </section>

      <section className="py-24 sm:py-32">
        <div className="container-site">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <SectionHeading eyebrow="Materiais e qualidade" title="Materiais seleccionados, sem concessões." intro="Trabalhamos com fornecedores certificados e materiais de qualidade superior, escolhidos para durar." />
            <Reveal><Link href="/materiais" className="link-line text-noir">Materiais e qualidade</Link></Reveal>
          </div>
          <div className="mt-16"><MaterialsGrid items={materials} /></div>
        </div>
      </section>

      <section className="border-t border-line py-24 sm:py-32">
        <div className="container-site">
          <SectionHeading eyebrow="Testemunhos" title="A palavra de quem confiou em nós." />
          <div className="mt-14"><Testimonials items={testimonials.slice(0, 4)} /></div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
