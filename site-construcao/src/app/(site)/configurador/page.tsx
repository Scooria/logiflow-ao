import type { Metadata } from "next";
import { PageHero } from "@/components/site/PageHero";
import { KitchenConfigurator } from "@/components/site/KitchenConfigurator";
import { Reveal } from "@/components/site/Reveal";

export const metadata: Metadata = {
  title: "Configurador 3D de Cozinhas",
  description: "Experimente frentes, bancadas, pavimentos e iluminação numa cozinha em 3D e peça o orçamento da sua cozinha por medida em Luanda.",
  alternates: { canonical: "/configurador" },
};

export default function ConfiguradorPage() {
  return (
    <>
      <PageHero eyebrow="Configurador 3D" title="A sua cozinha, antes de existir." intro="Rode, aproxime e experimente acabamentos. Quando gostar do resultado, peça o orçamento com a configuração escolhida." crumbs={[{ href: "/configurador", label: "Configurador 3D" }]} />
      <section className="pb-24">
        <div className="container-site"><Reveal><KitchenConfigurator /></Reveal></div>
      </section>
    </>
  );
}
