import { Hero } from "@/components/site/Hero";
import { Reveal } from "@/components/site/Reveal";
import { SectionHeading } from "@/components/site/SectionHeading";
import { Stats } from "@/components/site/Stats";
import { ServiceCard } from "@/components/site/ServiceCard";
import { ProcessSteps } from "@/components/site/ProcessSteps";
import { MaterialsGrid } from "@/components/site/MaterialsGrid";
import { Testimonials } from "@/components/site/Testimonials";
import { CtaBand } from "@/components/site/CtaBand";
import { ScrollWords } from "@/components/site/ScrollWords";
import { HorizontalGallery } from "@/components/site/HorizontalGallery";
import { Construction3D } from "@/components/site/Construction3D";
import { MediaImage } from "@/components/site/MediaImage";
import { getMaterials, getProcess, getProjects, getServices, getSettings, getStats, getTestimonials } from "@/lib/content";
import { cn, lines } from "@/lib/utils";
import Link from "next/link";

/** Ordem do mosaico de serviços: os com fotografias de maior resolução primeiro. */
const BENTO = ["cozinhas", "wc-e-casas-de-banho", "moveis-e-tv-racks", "closets-e-walk-in-closets", "cortinas-e-texteis", "construcao-e-remodelacao"];
const SPANS = ["lg:col-span-7", "lg:col-span-5", "lg:col-span-4", "lg:col-span-4", "lg:col-span-4", "lg:col-span-12"];

export default async function HomePage() {
  const [s, stats, services, projects, steps, materials, testimonials] = await Promise.all([
    getSettings(), getStats(), getServices(), getProjects({ featured: true, take: 10 }), getProcess(), getMaterials(), getTestimonials(),
  ]);
  const bento = [...services].sort((a, b) => (BENTO.indexOf(a.slug) + 99) % 99 - (BENTO.indexOf(b.slug) + 99) % 99);
  const projectsStat = stats.find((x) => /projet|projec/i.test(x.label));
  const badges = [projectsStat && `${projectsStat.value} ${projectsStat.label.toLowerCase()}`, `${s.address ? s.address.split(",")[0] + ", " : ""}${s.city}`].filter(Boolean) as string[];

  return (
    <>
      <Hero
        title={s.heroTitle}
        subtitle={s.heroSubtitle}
        image={s.heroImage && { key: s.heroImage.key, alt: s.heroImage.alt, isDemo: s.heroImage.isDemo }}
        video={s.heroVideo && { key: s.heroVideo.key, alt: s.heroVideo.alt, isDemo: s.heroVideo.isDemo }}
        badges={badges}
      />

      <section id="apresentacao" className="py-28 sm:py-40">
        <div className="container-site">
          <p className="label text-gold-dark">Quem somos</p>
          <ScrollWords text={s.aboutIntro} className="headline mt-6 max-w-6xl text-3xl leading-[1.15] sm:text-5xl lg:text-[3.6rem]" />
          <Reveal className="mt-12 flex flex-wrap gap-2">
            {lines(s.values).map((v) => <span key={v} className="glass rounded-full px-4 py-2 text-sm font-medium">{v}</span>)}
          </Reveal>
          <Reveal className="mt-10"><Link href="/sobre" className="link-line">Conhecer a empresa</Link></Reveal>
        </div>
      </section>

      {projects.length > 0 && (
        <HorizontalGallery
          title="Feito à medida, peça a peça."
          intro="Cozinhas, casas de banho, closets e mobiliário executados pela nossa equipa em Luanda."
          items={projects.map((p) => ({ slug: p.slug, title: p.title, category: p.category.name, image: p.cover && { key: p.cover.key, alt: p.cover.alt } }))}
        />
      )}

      <section className="py-24 sm:py-32">
        <div className="container-site">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <SectionHeading eyebrow="Serviços" title="Tudo o que o seu espaço precisa." intro="Seis especialidades, uma só equipa: da medição à montagem final." />
            <Reveal><Link href="/servicos" className="link-line">Todos os serviços</Link></Reveal>
          </div>
          <ul className="mt-14 grid gap-4 lg:grid-cols-12">
            {bento.map((sv, i) => (
              <Reveal as="li" key={sv.id} delay={(i % 3) * 0.08} className={cn(SPANS[i] ?? "lg:col-span-4")}>
                <ServiceCard s={sv} tall={i < 2} />
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="px-3 py-10 sm:px-5">
        <Reveal className="relative mx-auto max-w-[1400px] overflow-hidden rounded-5xl">
          {s.heroImage && <MediaImage media={s.heroImage} sizes="100vw" className="absolute inset-0 !rounded-none" imgClassName="scale-105 blur-[2px]" showDemo={false} />}
          <div className="absolute inset-0 bg-gradient-to-r from-noir/75 via-noir/45 to-transparent" aria-hidden />
          <div className="relative px-6 py-20 text-ivory-50 sm:px-14 sm:py-28">
            <p className="label text-gold-light">Novo · Configurador 3D</p>
            <h2 className="headline mt-4 max-w-2xl text-4xl sm:text-6xl">Desenhe a sua cozinha em 3D.</h2>
            <p className="mt-5 max-w-lg text-lg text-ivory/80">Escolha frentes, bancada, pavimento e iluminação, rode a cozinha à sua volta e peça o orçamento com a sua configuração.</p>
            <Link href="/configurador" className="btn mt-9 bg-ivory-50 text-noir hover:bg-gold-light">Abrir o configurador</Link>
          </div>
        </Reveal>
      </section>

      <Construction3D />

      <Stats stats={stats} />

      <section className="py-24 sm:py-32">
        <div className="container-site">
          <SectionHeading eyebrow="Como trabalhamos" title="Seis passos, do primeiro contacto à entrega." intro="Um método claro, para que saiba sempre o que acontece a seguir." />
          <div className="mt-14"><ProcessSteps steps={steps} /></div>
        </div>
      </section>

      <section className="py-24 sm:py-32">
        <div className="container-site">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <SectionHeading eyebrow="Materiais e acabamentos" title="A qualidade vê-se de perto." intro="Pedra, lacados, madeiras, vidro, iluminação e têxteis seleccionados para cada projecto." />
            <Reveal><Link href="/materiais" className="link-line">Ver materiais</Link></Reveal>
          </div>
          <div className="mt-14"><MaterialsGrid items={materials} /></div>
        </div>
      </section>

      <section className="py-24 sm:py-32">
        <div className="container-site">
          <SectionHeading eyebrow="Testemunhos" title="A palavra de quem confiou em nós." />
          <div className="mt-12"><Testimonials items={testimonials.slice(0, 4)} /></div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
