import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { saveCategory, deleteCategory } from "@/lib/actions/catalog";
import { PageTitle, Flash, Field } from "@/components/admin/fields";
import { SubmitButton, ConfirmButton } from "@/components/admin/ui";

export default async function CategoriasPage({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  await requireUser();
  const { ok, erro } = await searchParams;
  const cats = await db.category.findMany({ orderBy: { order: "asc" }, include: { _count: { select: { projects: true } } } });
  return (
    <>
      <Flash ok={ok} erro={erro} />
      <PageTitle title="Categorias de projectos" subtitle="Usadas nos filtros do portfólio." />
      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <ul className="space-y-3">
          {cats.map((c) => (
            <li key={c.id} className="adm-card flex flex-col gap-3 !p-4 md:flex-row md:items-end">
              <form action={saveCategory} className="grid flex-1 gap-3 sm:grid-cols-[2fr_1.5fr_5rem_auto] sm:items-end">
                <input type="hidden" name="id" value={c.id} />
                <Field label="Nome" name="name" defaultValue={c.name} />
                <Field label="Endereço" name="slug" defaultValue={c.slug} />
                <Field label="Ordem" name="order" type="number" defaultValue={c.order} />
                <SubmitButton>Guardar</SubmitButton>
              </form>
              <form action={deleteCategory} className="flex items-center gap-3">
                <input type="hidden" name="id" value={c.id} />
                <span className="text-xs text-ash-dark">{c._count.projects} projecto(s)</span>
                <ConfirmButton message={`Eliminar a categoria "${c.name}"?`}>Eliminar</ConfirmButton>
              </form>
            </li>
          ))}
        </ul>
        <form action={saveCategory} className="adm-card h-fit space-y-4">
          <p className="font-display text-xl">Nova categoria</p>
          <Field label="Nome" name="name" required />
          <Field label="Ordem" name="order" type="number" defaultValue={cats.length} />
          <SubmitButton>Adicionar</SubmitButton>
        </form>
      </div>
    </>
  );
}
