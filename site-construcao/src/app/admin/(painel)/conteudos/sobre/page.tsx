import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { mediaOptions } from "@/lib/admin-data";
import { saveAbout } from "@/lib/actions/content";
import { Field, Flash, TextArea } from "@/components/admin/fields";
import { ImageField } from "@/components/admin/ImageField";
import { SubmitButton } from "@/components/admin/ui";

export default async function SobreContent({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  await requireUser();
  const { ok, erro } = await searchParams;
  const [s, media] = await Promise.all([db.siteSettings.findUniqueOrThrow({ where: { id: 1 } }), mediaOptions()]);
  return (
    <>
      <Flash ok={ok} erro={erro} />
      <form action={saveAbout} className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <section className="adm-card space-y-5">
          <Field label="Título" name="aboutTitle" defaultValue={s.aboutTitle} />
          <TextArea label="Apresentação" name="aboutIntro" rows={4} defaultValue={s.aboutIntro} hint="Usada na página inicial e no topo de Sobre Nós." />
          <TextArea label="Filosofia" name="philosophy" rows={7} defaultValue={s.philosophy} hint="Separe os parágrafos com uma linha em branco." />
          <div className="grid gap-5 sm:grid-cols-2">
            <TextArea label="Missão" name="mission" rows={4} defaultValue={s.mission} />
            <TextArea label="Visão" name="vision" rows={4} defaultValue={s.vision} />
          </div>
          <TextArea label="Compromissos" name="values" rows={7} defaultValue={s.values} hint="Um por linha. Ex.: Cumprimento de prazos" />
        </section>
        <aside className="space-y-6">
          <section className="adm-card"><ImageField name="aboutImage" label="Imagem da empresa" media={media} value={s.aboutImageId} /></section>
          <SubmitButton className="w-full !py-3">Guardar</SubmitButton>
        </aside>
      </form>
    </>
  );
}
