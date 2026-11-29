import Link from "next/link";
import { Plus } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { PageTitle, Badge, Flash } from "@/components/admin/fields";
import { mediaUrl } from "@/lib/utils";

export default async function ServicosAdmin({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  await requireUser();
  const { ok, erro } = await searchParams;
  const items = await db.service.findMany({ orderBy: { order: "asc" }, include: { image: true } });
  return (
    <>
      <Flash ok={ok} erro={erro} />
      <PageTitle title="Serviços" subtitle="Categorias de serviços apresentadas no site." actions={<Link href="/admin/servicos/novo" className="adm-btn"><Plus size={14} /> Novo serviço</Link>} />
      <ul className="adm-card divide-y divide-line !p-0">
        {items.map((s) => (
          <li key={s.id}>
            <Link href={`/admin/servicos/${s.id}`} className="flex items-center gap-4 p-4 hover:bg-ivory">
              <span className="h-14 w-20 shrink-0 overflow-hidden bg-ivory-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {s.image && <img src={mediaUrl(s.image.key)} alt="" className="h-full w-full object-cover" />}
              </span>
              <span className="flex-1"><span className="font-display text-xl">{s.title}</span><span className="block text-xs text-ash-dark">/servicos/{s.slug} · ordem {s.order}</span></span>
              <Badge tone={s.published ? "green" : "neutral"}>{s.published ? "Publicado" : "Oculto"}</Badge>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
