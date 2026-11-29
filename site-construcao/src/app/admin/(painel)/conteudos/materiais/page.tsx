import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { mediaOptions } from "@/lib/admin-data";
import { saveMaterial, deleteMaterial } from "@/lib/actions/content";
import { Field, Flash, TextArea } from "@/components/admin/fields";
import { ImageField } from "@/components/admin/ImageField";
import { SubmitButton, ConfirmButton } from "@/components/admin/ui";

export default async function Materiais({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  await requireUser();
  const { ok, erro } = await searchParams;
  const [items, media] = await Promise.all([db.material.findMany({ orderBy: { order: "asc" } }), mediaOptions()]);
  return (
    <>
      <Flash ok={ok} erro={erro} />
      <div className="space-y-4">
        {[...items, null].map((m) => (
          <div key={m?.id ?? "novo"} className="adm-card">
            <form action={saveMaterial} className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
              {m && <input type="hidden" name="id" value={m.id} />}
              <div className="space-y-4">
                <p className="font-display text-xl">{m ? m.title : "Nova categoria de material"}</p>
                <div className="grid gap-4 sm:grid-cols-[1fr_6rem]">
                  <Field label="Nome" name="title" defaultValue={m?.title} />
                  <Field label="Ordem" name="order" type="number" defaultValue={m?.order ?? items.length} />
                </div>
                <TextArea label="Descrição" name="description" rows={3} defaultValue={m?.description} />
                <SubmitButton>{m ? "Guardar" : "Adicionar"}</SubmitButton>
              </div>
              <ImageField name="image" label="Imagem" media={media} value={m?.imageId ?? null} />
            </form>
            {m && (
              <form action={deleteMaterial} className="mt-4 border-t border-line pt-4">
                <input type="hidden" name="id" value={m.id} />
                <ConfirmButton message={`Eliminar "${m.title}"?`}>Eliminar</ConfirmButton>
              </form>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
