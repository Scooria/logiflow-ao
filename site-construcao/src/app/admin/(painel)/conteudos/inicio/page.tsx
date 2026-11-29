import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { mediaOptions } from "@/lib/admin-data";
import { saveHero } from "@/lib/actions/content";
import { Field, Flash, TextArea, Toggle } from "@/components/admin/fields";
import { ImageField } from "@/components/admin/ImageField";
import { SubmitButton } from "@/components/admin/ui";

export default async function InicioContent({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  await requireUser();
  const { ok, erro } = await searchParams;
  const [s, media] = await Promise.all([db.siteSettings.findUniqueOrThrow({ where: { id: 1 }, include: { heroVideo: true } }), mediaOptions()]);
  return (
    <>
      <Flash ok={ok} erro={erro} />
      <form action={saveHero} className="grid gap-6 xl:grid-cols-2">
        <section className="adm-card space-y-5">
          <p className="font-display text-xl">Secção principal (hero)</p>
          <Field label="Título principal" name="heroTitle" defaultValue={s.heroTitle} required />
          <TextArea label="Subtítulo" name="heroSubtitle" rows={3} defaultValue={s.heroSubtitle} />
          <p className="text-xs text-ash-dark">Os botões “Solicitar Orçamento” e “Explorar Projectos” são fixos.</p>
        </section>
        <section className="adm-card space-y-6">
          <ImageField name="heroImage" label="Imagem de fundo" media={media} value={s.heroImageId} hint="Recomendado: fotografia horizontal com pelo menos 2400 px de largura. Também é usada como capa do vídeo." />
          <div>
            <p className="adm-label">Vídeo de fundo (opcional)</p>
            <input type="hidden" name="heroVideoId" value={s.heroVideoId ?? ""} />
            {s.heroVideo ? <p className="mb-2 text-sm">Actual: {s.heroVideo.filename}</p> : <p className="mb-2 text-sm text-ash-dark">Sem vídeo. É mostrada a imagem.</p>}
            <input type="file" name="heroVideoFile" accept="video/mp4" className="text-sm" aria-label="Carregar vídeo MP4" />
            <p className="mt-1.5 text-xs text-ash-dark">MP4, até 60 MB. Vídeos curtos (10 a 20 s), sem som, carregam mais depressa.</p>
            {s.heroVideo && <div className="mt-3"><Toggle name="removeVideo" label="Remover o vídeo" /></div>}
          </div>
        </section>
        <div className="xl:col-span-2"><SubmitButton>Guardar página inicial</SubmitButton></div>
      </form>
    </>
  );
}
