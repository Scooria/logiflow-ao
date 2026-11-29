import type { Metadata } from "next";
import { PageHero } from "@/components/site/PageHero";
import { getSettings } from "@/lib/content";

export const metadata: Metadata = { title: "Política de Privacidade", alternates: { canonical: "/privacidade" } };

export default async function PrivacidadePage() {
  const s = await getSettings();
  return (
    <>
      <PageHero eyebrow="Informação legal" title="Política de Privacidade" crumbs={[{ href: "/privacidade", label: "Privacidade" }]} />
      <section className="py-16 sm:py-24">
        <div className="container-site max-w-3xl space-y-8 leading-relaxed text-ash-dark">
          <p className="border-l-2 border-gold bg-white p-4 text-sm">Texto-base demonstrativo. Deve ser revisto por um jurista à luz da Lei n.º 22/11 de Protecção de Dados Pessoais de Angola antes da publicação.</p>
          <div><h2 className="font-display text-3xl text-noir">Responsável pelo tratamento</h2><p className="mt-3">{s.legalName || s.companyName}{s.address && `, ${s.address}, ${s.city}`}. Contacto: {s.email || "a definir"}.</p></div>
          <div><h2 className="font-display text-3xl text-noir">Dados recolhidos</h2><p className="mt-3">Nos formulários de contacto e de orçamento recolhemos o nome, telefone, email, localização e descrição da obra, bem como os ficheiros que decidir anexar.</p></div>
          <div><h2 className="font-display text-3xl text-noir">Finalidade</h2><p className="mt-3">Os dados são usados exclusivamente para responder ao pedido e preparar propostas. Não são vendidos nem cedidos a terceiros para fins comerciais.</p></div>
          <div><h2 className="font-display text-3xl text-noir">Conservação e segurança</h2><p className="mt-3">Os anexos são guardados numa área privada, acessível apenas a utilizadores autorizados. Os pedidos sem seguimento são eliminados após 24 meses.</p></div>
          <div><h2 className="font-display text-3xl text-noir">Os seus direitos</h2><p className="mt-3">Pode pedir o acesso, rectificação ou eliminação dos seus dados através do email indicado acima.</p></div>
        </div>
      </section>
    </>
  );
}
