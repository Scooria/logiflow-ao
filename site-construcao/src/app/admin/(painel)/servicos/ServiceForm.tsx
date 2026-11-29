import type { Service } from "@prisma/client";
import { saveService } from "@/lib/actions/catalog";
import { Field, TextArea, Toggle } from "@/components/admin/fields";
import { ImageField } from "@/components/admin/ImageField";
import { SubmitButton } from "@/components/admin/ui";

type M = { id: string; key: string; alt: string; filename: string; mimeType: string };

export function ServiceForm({ s, media }: { s?: Service; media: M[] }) {
  return (
    <form action={saveService} className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
      {s && <input type="hidden" name="id" value={s.id} />}
      <section className="adm-card space-y-5">
        <Field label="Nome do serviço *" name="title" defaultValue={s?.title} required />
        <TextArea label="Resumo *" name="summary" rows={3} defaultValue={s?.summary} required hint="Aparece nos cartões e nos motores de busca." />
        <TextArea label="Descrição completa" name="description" rows={9} defaultValue={s?.description} hint="Separe os parágrafos com uma linha em branco." />
        <TextArea label="O que inclui" name="highlights" rows={6} defaultValue={s?.highlights} hint="Um ponto por linha." />
      </section>
      <aside className="space-y-6">
        <section className="adm-card space-y-4">
          <Toggle name="published" label="Publicado no site" defaultChecked={s?.published ?? true} />
          <Field label="Ordem" name="order" type="number" defaultValue={s?.order ?? 0} />
          <Field label="Endereço (URL)" name="slug" defaultValue={s?.slug} hint="Gerado a partir do nome se ficar vazio." />
        </section>
        <section className="adm-card"><ImageField name="image" label="Fotografia do serviço" media={media} value={s?.imageId ?? null} /></section>
        <SubmitButton className="w-full !py-3">{s ? "Guardar alterações" : "Criar serviço"}</SubmitButton>
      </aside>
    </form>
  );
}
