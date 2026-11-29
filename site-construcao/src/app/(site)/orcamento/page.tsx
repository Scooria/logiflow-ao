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
  ["Análise", "Um responsável técnico analisa o pedido e os documentos enviados."],
  ["Contacto", "Ligamos para esclarecer dúvidas e, se necessário, marcar uma visita ao local."],
  ["Proposta", "Recebe um orçamento detalhado por capítulos, com prazos de execução."],
];

export default async function OrcamentoPage({ searchParams }: { searchParams: Promise<{ servico?: string }> }) {
  const [{ servico }, services] = await Promise.all([searchParams, getServices()]);
  const titles = services.map((s) => s.title);
  const preset = titles.find((t) => t === servico);
  return (
    <>
      <PageHero eyebrow="Pedido de orçamento" title="Conte-nos o que pretende construir." intro="Quanto mais detalhe nos der, mais rigoroso será o orçamento. O pedido demora cerca de três minutos." crumbs={[{ href: "/orcamento", label: "Orçamento" }]} />
      <section className="py-20 sm:py-28">
        <div className="container-site grid gap-16 lg:grid-cols-[1.6fr_1fr] lg:gap-24">
          <Reveal><QuoteForm variant="ORCAMENTO" services={titles} defaultService={preset} /></Reveal>
          <Reveal delay={0.1}>
            <aside className="bg-noir p-8 text-ivory sm:p-10 lg:sticky lg:top-28">
              <p className="label text-gold">O que acontece a seguir</p>
              <ol className="mt-8 space-y-8">
                {NEXT.map(([t, d], i) => (
                  <li key={t} className="flex gap-5">
                    <span className="font-display text-3xl text-gold">{String(i + 1).padStart(2, "0")}</span>
                    <div><p className="font-display text-2xl">{t}</p><p className="mt-1 text-sm leading-relaxed text-ivory/65">{d}</p></div>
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
