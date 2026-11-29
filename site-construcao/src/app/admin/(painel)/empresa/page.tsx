import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { saveCompany } from "@/lib/actions/settings";
import { Field, Flash, PageTitle, TextArea, Toggle } from "@/components/admin/fields";
import { SubmitButton } from "@/components/admin/ui";

export default async function EmpresaPage({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  await requireUser("ADMIN");
  const { ok, erro } = await searchParams;
  const s = await db.siteSettings.findUniqueOrThrow({ where: { id: 1 } });
  return (
    <>
      <Flash ok={ok} erro={erro} />
      <PageTitle title="Empresa e contactos" subtitle="Dados apresentados no cabeçalho, rodapé, página de contactos e motores de busca." />
      <form action={saveCompany} className="grid gap-6 xl:grid-cols-2">
        <section className="adm-card space-y-5">
          <p className="font-display text-xl">Identificação</p>
          <Field label="Nome da marca *" name="companyName" defaultValue={s.companyName} required />
          <Field label="Designação legal" name="legalName" defaultValue={s.legalName} placeholder="Ex.: Empresa de Construção, Lda." />
          <Field label="Assinatura (abaixo do logótipo)" name="tagline" defaultValue={s.tagline} />
          <div className="border-t border-line pt-5">
            <Toggle name="demoMode" label="Modo demonstrativo" defaultChecked={s.demoMode} hint="Mostra a faixa “Versão demonstrativa” no topo do site. Desactive quando todos os conteúdos forem oficiais." />
          </div>
        </section>
        <section className="adm-card space-y-5">
          <p className="font-display text-xl">Contactos</p>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Telefone" name="phone" defaultValue={s.phone} placeholder="+244 …" />
            <Field label="WhatsApp" name="whatsapp" defaultValue={s.whatsapp} placeholder="+244 …" hint="Activa o botão flutuante." />
          </div>
          <Field label="E-mail corporativo" name="email" type="email" defaultValue={s.email} />
          <Field label="Morada" name="address" defaultValue={s.address} />
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Cidade" name="city" defaultValue={s.city} />
            <Field label="País" name="country" defaultValue={s.country} />
          </div>
          <Field label="Localização no Google Maps" name="mapsQuery" defaultValue={s.mapsQuery} hint="Morada ou coordenadas (ex.: -8.9145, 13.1872)." />
          <Field label="Horário" name="openingHours" defaultValue={s.openingHours} placeholder="Seg. a Sex., 8h00 às 17h30" />
          <TextArea label="Pessoas de contacto" name="contactPeople" rows={3} defaultValue={s.contactPeople} hint="Uma por linha: Função | Nome | Telefone" />
        </section>
        <section className="adm-card space-y-5">
          <p className="font-display text-xl">Redes sociais</p>
          <Field label="Instagram" name="instagram" defaultValue={s.instagram} placeholder="https://instagram.com/…" />
          <Field label="LinkedIn" name="linkedin" defaultValue={s.linkedin} placeholder="https://linkedin.com/company/…" />
          <Field label="Facebook" name="facebook" defaultValue={s.facebook} placeholder="https://facebook.com/…" />
        </section>
        <section className="adm-card space-y-5">
          <p className="font-display text-xl">SEO</p>
          <Field label="Título do site" name="seoTitle" defaultValue={s.seoTitle} />
          <TextArea label="Descrição" name="seoDescription" rows={3} defaultValue={s.seoDescription} hint="Até 160 caracteres." />
          <TextArea label="Palavras-chave" name="seoKeywords" rows={3} defaultValue={s.seoKeywords} hint="Separadas por vírgulas." />
        </section>
        <div className="xl:col-span-2"><SubmitButton>Guardar informações</SubmitButton></div>
      </form>
    </>
  );
}
