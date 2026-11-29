import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { saveProcess } from "@/lib/actions/content";
import { Flash } from "@/components/admin/fields";
import { SubmitButton } from "@/components/admin/ui";

export default async function Processo({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  await requireUser();
  const { ok, erro } = await searchParams;
  const steps = await db.processStep.findMany({ orderBy: { order: "asc" } });
  const rows = [...steps, null];
  return (
    <>
      <Flash ok={ok} erro={erro} />
      <form action={saveProcess} className="adm-card space-y-4">
        <p className="font-display text-xl">Etapas do processo de trabalho</p>
        <p className="text-sm text-ash-dark">A numeração (01, 02…) é gerada automaticamente pela ordem. Use a última linha para adicionar uma etapa.</p>
        <ol className="space-y-3">
          {rows.map((s, i) => (
            <li key={s?.id ?? "nova"} className="grid gap-3 border border-line p-3 md:grid-cols-[3rem_1fr_2fr_auto] md:items-start">
              <span className="font-display text-2xl text-gold-dark">{String(i + 1).padStart(2, "0")}</span>
              <input type="hidden" name="id" value={s?.id ?? ""} />
              <input name="title" defaultValue={s?.title} placeholder={s ? "" : "Nova etapa"} className="adm-input" aria-label="Título da etapa" />
              <textarea name="description" defaultValue={s?.description} rows={2} className="adm-input" aria-label="Descrição da etapa" />
              {s ? <label className="flex items-center gap-2 text-xs text-red-700"><input type="checkbox" name="remove" value={s.id} className="accent-red-700" /> Remover</label> : <span />}
            </li>
          ))}
        </ol>
        <SubmitButton>Guardar processo</SubmitButton>
      </form>
    </>
  );
}
