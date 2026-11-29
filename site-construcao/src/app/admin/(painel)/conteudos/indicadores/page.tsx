import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { saveStats } from "@/lib/actions/content";
import { Flash } from "@/components/admin/fields";
import { SubmitButton } from "@/components/admin/ui";

export default async function Indicadores({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  await requireUser();
  const { ok, erro } = await searchParams;
  const stats = await db.stat.findMany({ orderBy: { order: "asc" } });
  const rows = [...stats, ...Array.from({ length: 2 }, () => null)];
  return (
    <>
      <Flash ok={ok} erro={erro} />
      <form action={saveStats} className="adm-card">
        <p className="mb-1 font-display text-xl">Indicadores da empresa</p>
        <p className="mb-5 text-sm text-ash-dark">Use apenas valores verificáveis. Enquanto um valor estiver marcado como demonstrativo, o site mostra essa indicação.</p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="text-left text-[0.68rem] uppercase tracking-[0.1em] text-ash-dark">
              <tr><th className="pb-2 pr-3">Valor</th><th className="pb-2 pr-3">Descrição</th><th className="pb-2 pr-3">Demonstrativo</th><th className="pb-2">Remover</th></tr>
            </thead>
            <tbody>
              {rows.map((s, i) => (
                <tr key={s?.id ?? `n${i}`}>
                  <td className="py-1.5 pr-3"><input type="hidden" name="id" value={s?.id ?? ""} /><input name="value" defaultValue={s?.value} placeholder="Ex.: 25+" className="adm-input" aria-label="Valor" /></td>
                  <td className="py-1.5 pr-3"><input name="label" defaultValue={s?.label} placeholder={s ? "" : "Novo indicador"} className="adm-input" aria-label="Descrição" /></td>
                  <td className="py-1.5 pr-3 text-center"><input type="checkbox" name="isDemo" value={s?.id || `new-${i}`} defaultChecked={s ? s.isDemo : false} className="h-4 w-4 accent-noir" aria-label="Demonstrativo" /></td>
                  <td className="py-1.5 text-center">{s && <input type="checkbox" name="remove" value={s.id} className="h-4 w-4 accent-red-700" aria-label="Remover" />}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-5"><SubmitButton>Guardar indicadores</SubmitButton></div>
      </form>
    </>
  );
}
