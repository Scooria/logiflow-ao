import type { Testimonial } from "@prisma/client";
import { saveTestimonial } from "@/lib/actions/catalog";
import { Field, TextArea, Toggle } from "@/components/admin/fields";
import { SubmitButton } from "@/components/admin/ui";

export function TestimonialForm({ t }: { t?: Testimonial }) {
  return (
    <form action={saveTestimonial} className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
      {t && <input type="hidden" name="id" value={t.id} />}
      <section className="adm-card space-y-5">
        <TextArea label="Testemunho *" name="quote" rows={6} defaultValue={t?.quote} required hint="Transcreva as palavras do cliente, sem alterar o sentido." />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Nome do cliente *" name="author" defaultValue={t?.author} required />
          <Field label="Função" name="role" defaultValue={t?.role} placeholder="Ex.: Proprietário, Director-geral" />
          <Field label="Empresa" name="company" defaultValue={t?.company} />
          <Field label="Projecto" name="project" defaultValue={t?.project} />
        </div>
      </section>
      <aside className="space-y-6">
        <section className="adm-card space-y-4">
          <Toggle name="authorized" label="O cliente autorizou a publicação" defaultChecked={t?.published} hint="Obrigatório para publicar. Guarde a autorização escrita." />
          <Toggle name="published" label="Publicado no site" defaultChecked={t?.published} />
          <Field label="Ordem" name="order" type="number" defaultValue={t?.order ?? 0} />
        </section>
        <SubmitButton className="w-full !py-3">Guardar</SubmitButton>
      </aside>
    </form>
  );
}
