import Link from "next/link";
import { Plus } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { PageTitle, Badge, Flash } from "@/components/admin/fields";

export default async function TestemunhosAdmin({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  await requireUser();
  const { ok, erro } = await searchParams;
  const items = await db.testimonial.findMany({ orderBy: [{ order: "asc" }, { createdAt: "desc" }] });
  return (
    <>
      <Flash ok={ok} erro={erro} />
      <PageTitle title="Testemunhos" subtitle="Publique apenas testemunhos reais, com autorização do cliente." actions={<Link href="/admin/testemunhos/novo" className="adm-btn"><Plus size={14} /> Novo testemunho</Link>} />
      {items.length === 0 ? (
        <p className="adm-card text-sm text-ash-dark">Ainda não há testemunhos. Enquanto não houver nenhum publicado, o site mostra uma mensagem neutra nesta secção.</p>
      ) : (
        <ul className="adm-card divide-y divide-line !p-0">
          {items.map((t) => (
            <li key={t.id}>
              <Link href={`/admin/testemunhos/${t.id}`} className="flex items-start gap-4 p-4 hover:bg-ivory">
                <span className="flex-1"><span className="font-medium">{t.author}</span><span className="mt-1 line-clamp-2 block text-sm text-ash-dark">“{t.quote}”</span></span>
                <Badge tone={t.published ? "green" : "neutral"}>{t.published ? "Publicado" : "Rascunho"}</Badge>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
