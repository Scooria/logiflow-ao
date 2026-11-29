import Link from "next/link";
import { RequestStatus, type Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { PageTitle, Badge, Flash } from "@/components/admin/fields";
import { cn, formatDate, requestStatusLabel } from "@/lib/utils";

type SP = Promise<{ estado?: string; q?: string; ok?: string; erro?: string }>;

export default async function PedidosPage({ searchParams }: { searchParams: SP }) {
  await requireUser();
  const { estado, q, ok, erro } = await searchParams;
  const status = (Object.values(RequestStatus) as string[]).includes(estado ?? "") ? (estado as RequestStatus) : undefined;
  const where: Prisma.QuoteRequestWhereInput = {
    ...(status ? { status } : {}),
    ...(q ? { OR: ["name", "email", "reference", "location", "serviceType"].map((f) => ({ [f]: { contains: q, mode: "insensitive" } })) } : {}),
  };
  const [items, counts] = await Promise.all([
    db.quoteRequest.findMany({ where, orderBy: { createdAt: "desc" }, take: 200, include: { _count: { select: { attachments: true } } } }),
    db.quoteRequest.groupBy({ by: ["status"], _count: true }),
  ]);
  const count = (s?: RequestStatus) => s ? counts.find((c) => c.status === s)?._count ?? 0 : counts.reduce((a, c) => a + c._count, 0);

  return (
    <>
      <Flash ok={ok} erro={erro} />
      <PageTitle title="Pedidos de orçamento" subtitle="Pedidos e mensagens enviados pelos formulários do site." />
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <ul className="flex flex-wrap gap-2">
          {[undefined, ...Object.values(RequestStatus)].map((s) => (
            <li key={s ?? "todos"}>
              <Link href={s ? `/admin/pedidos?estado=${s}` : "/admin/pedidos"} className={cn("inline-block border px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.08em]", status === s ? "border-noir bg-noir text-ivory" : "border-line bg-white")}>
                {s ? requestStatusLabel[s] : "Todos"} ({count(s)})
              </Link>
            </li>
          ))}
        </ul>
        <form className="flex gap-2">
          {status && <input type="hidden" name="estado" value={status} />}
          <input name="q" defaultValue={q} placeholder="Pesquisar nome, email, referência…" className="adm-input w-72" aria-label="Pesquisar pedidos" />
          <button className="adm-btn-ghost">Pesquisar</button>
        </form>
      </div>
      <div className="adm-card overflow-x-auto !p-0">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="border-b border-line bg-ivory text-[0.68rem] uppercase tracking-[0.1em] text-ash-dark">
            <tr><th className="px-4 py-3">Referência</th><th className="px-4 py-3">Cliente</th><th className="px-4 py-3">Serviço</th><th className="px-4 py-3">Localização</th><th className="px-4 py-3">Origem</th><th className="px-4 py-3">Estado</th><th className="px-4 py-3">Data</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {items.map((r) => (
              <tr key={r.id} className="hover:bg-ivory">
                <td className="px-4 py-3 font-mono text-xs"><Link href={`/admin/pedidos/${r.id}`} className="underline">{r.reference}</Link></td>
                <td className="px-4 py-3"><Link href={`/admin/pedidos/${r.id}`} className="font-medium">{r.name}</Link><span className="block text-xs text-ash-dark">{r.email}</span></td>
                <td className="px-4 py-3">{r.serviceType}{r._count.attachments > 0 && <span className="block text-xs text-ash-dark">{r._count.attachments} anexo(s)</span>}</td>
                <td className="px-4 py-3">{r.location}</td>
                <td className="px-4 py-3 text-xs">{r.source === "ORCAMENTO" ? "Orçamento" : "Contacto"}</td>
                <td className="px-4 py-3"><Badge tone={r.status === "NOVO" ? "gold" : r.status === "RESPONDIDO" ? "green" : r.status === "EM_ANALISE" ? "blue" : "neutral"}>{requestStatusLabel[r.status]}</Badge></td>
                <td className="px-4 py-3 text-xs text-ash-dark">{formatDate(r.createdAt, true)}</td>
              </tr>
            ))}
            {items.length === 0 && <tr><td colSpan={7} className="px-4 py-10 text-center text-ash-dark">Nenhum pedido encontrado.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
