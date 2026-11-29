import type { Metadata } from "next";
import { PageHero } from "@/components/site/PageHero";
import { QuoteForm } from "@/components/site/QuoteForm";
import { Reveal } from "@/components/site/Reveal";
import { getServices } from "@/lib/content";

export const metadata: Metadata = {
  title: "Solicitar Orçamento",
  description: "Peça um orçamento para construção de moradias, obras de raiz, remodelação de apartamentos, acabamentos de luxo ou design de interiores em Angola.",
  alternates: { canonical: "/orcamento" },
};

const NEXT = [
  ["Visita e levantamento", "Deslocamo-nos ao local para medição rigorosa e avaliação do espaço."],
  ["Proposta personalizada", "Recebe uma proposta com especificações, valores e prazo definido."],
  ["Aprovação", "Com a sua confirmação, damos início à produção por medida."],
];

export default async function OrcamentoPage({ searchParams }: { searchParams: Promise<{ servico?: string; descricao?: string }> }) {
  const [{ servico, descricao }, services] = await Promise.all([searchParams, getServices()]);
  const titles = services.map((s) => s.title);
  const preset = titles.find((t) => t === servico);
  return (
    <>
      <PageHero eyebrow="Pedido de orçamento" title="Conte-nos o que pretende construir." intro="Quanto mais detalhe nos der, mais rigoroso será o orçamento. O pedido demora cerca de três minutos." crumbs={[{ href: "/orcamento", label: "Orçamento" }]} />
      <section className="py-20 sm:py-28">
        <div className="container-site grid gap-16 lg:grid-cols-[1.6fr_1fr] lg:gap-24">
          <Reveal><QuoteForm variant="ORCAMENTO" services={titles} defaultService={preset} defaultDescription={descricao?.slice(0, 1500)} /></Reveal>
          <Reveal delay={0.1}>
            <aside className="rounded-4xl bg-noir p-8 text-ivory-50 sm:p-10 lg:sticky lg:top-28">
              <p className="label text-gold-light">O que acontece a seguir</p>
              <ol className="mt-8 space-y-8">
                {NEXT.map(([t, d], i) => (
                  <li key={t} className="flex gap-5">
                    <span className="text-3xl font-semibold text-gold-light">{String(i + 1).padStart(2, "0")}</span>
                    <div><p className="text-xl font-semibold">{t}</p><p className="mt-1 text-sm leading-relaxed text-ivory/65">{d}</p></div>
                  </li>
                ))}
              </ol>
              <p className="mt-10 border-t border-ivory/15 pt-6 text-xs leading-relaxed text-ivory/55">Os seus documentos são tratados com confidencialidade e usados apenas para preparar a proposta.</p>
            </aside>
          </Reveal>
        </div>
      </section>
    </>
  );
}
