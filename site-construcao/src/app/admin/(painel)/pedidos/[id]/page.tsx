import Link from "next/link";
import { notFound } from "next/navigation";
import { FileText, ImageIcon, Download } from "lucide-react";
import { RequestStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { updateRequest, deleteRequest } from "@/lib/actions/requests";
import { PageTitle, Flash, Select, TextArea } from "@/components/admin/fields";
import { SubmitButton, ConfirmButton } from "@/components/admin/ui";
import { digits, formatBytes, formatDate, requestStatusLabel } from "@/lib/utils";

export default async function PedidoPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; erro?: string }> }) {
  const user = await requireUser();
  const [{ id }, { ok, erro }] = await Promise.all([params, searchParams]);
  const r = await db.quoteRequest.findUnique({ where: { id }, include: { attachments: true } });
  if (!r) notFound();
  const rows = [
    ["Nome", r.name], ["Telefone", r.phone], ["Email", r.email], ["Serviço", r.serviceType], ["Tipo de obra", r.workType],
    ["Localização", r.location], ["Dimensão", r.area], ["Orçamento estimado", r.budget],
    ["Origem", r.source === "ORCAMENTO" ? "Pedido de orçamento" : "Formulário de contacto"], ["Recebido", formatDate(r.createdAt, true)],
  ].filter(([, v]) => v);

  return (
    <>
      <Link href="/admin/pedidos" className="mb-4 inline-block text-xs font-semibold uppercase tracking-[0.12em] text-ash-dark hover:text-noir">← Pedidos</Link>
      <Flash ok={ok} erro={erro} />
      <PageTitle title={r.name} subtitle={`${r.reference} · ${requestStatusLabel[r.status]}`} actions={
        <>
          <a href={`mailto:${r.email}?subject=${encodeURIComponent(`Pedido ${r.reference}`)}`} className="adm-btn-ghost">Responder por email</a>
          <a href={`https://wa.me/${digits(r.phone)}`} target="_blank" rel="noopener noreferrer" className="adm-btn-ghost">WhatsApp</a>
        </>
      } />
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <section className="adm-card">
            <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
              {rows.map(([k, v]) => (
                <div key={k}><dt className="adm-label !mb-0.5">{k}</dt><dd className="text-sm">{v}</dd></div>
              ))}
            </dl>
            <div className="mt-6 border-t border-line pt-5">
              <p className="adm-label">Descrição do projecto</p>
              <p className="whitespace-pre-wrap text-sm leading-relaxed">{r.description}</p>
            </div>
          </section>
          <section className="adm-card">
            <h2 className="mb-4 font-display text-2xl">Anexos ({r.attachments.length})</h2>
            {r.attachments.length === 0 ? <p className="text-sm text-ash-dark">Sem anexos.</p> : (
              <ul className="grid gap-3 sm:grid-cols-2">
                {r.attachments.map((a) => (
                  <li key={a.id} className="border border-line">
                    {a.mimeType.startsWith("image/") && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={`/api/admin/anexos/${a.id}?ver=1`} alt={a.filename} className="aspect-[4/3] w-full object-cover" />
                    )}
                    <a href={`/api/admin/anexos/${a.id}`} className="flex items-center gap-2 p-3 text-sm hover:bg-ivory">
                      {a.mimeType === "application/pdf" ? <FileText size={16} /> : <ImageIcon size={16} />}
                      <span className="flex-1 truncate">{a.filename}</span>
                      <span className="text-xs text-ash-dark">{formatBytes(a.size)}</span>
                      <Download size={14} />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
        <aside className="space-y-6">
          <form action={updateRequest} className="adm-card space-y-4">
            <input type="hidden" name="id" value={r.id} />
            <Select label="Estado" name="status" defaultValue={r.status}>
              {Object.values(RequestStatus).map((s) => <option key={s} value={s}>{requestStatusLabel[s]}</option>)}
            </Select>
            <TextArea label="Notas internas" name="notes" rows={8} defaultValue={r.notes} hint="Visíveis apenas no painel." />
            <SubmitButton>Guardar</SubmitButton>
          </form>
          {user.role === "ADMIN" && (
            <form action={deleteRequest} className="adm-card">
              <input type="hidden" name="id" value={r.id} />
              <p className="mb-3 text-sm text-ash-dark">Eliminar o pedido e os respectivos anexos de forma permanente.</p>
              <ConfirmButton message={`Eliminar o pedido ${r.reference} e os anexos? Esta acção não pode ser anulada.`}>Eliminar pedido</ConfirmButton>
            </form>
          )}
        </aside>
      </div>
    </>
  );
}
