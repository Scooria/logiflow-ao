import Link from "next/link";
import { Plus } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { PageTitle, Badge, Flash } from "@/components/admin/fields";
import { mediaUrl, projectStatusLabel } from "@/lib/utils";

export default async function ProjectosAdmin({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  await requireUser();
  const { ok, erro } = await searchParams;
  const items = await db.project.findMany({ orderBy: [{ order: "asc" }, { createdAt: "desc" }], include: { cover: true, category: true, _count: { select: { images: true } } } });
  return (
    <>
      <Flash ok={ok} erro={erro} />
      <PageTitle title="Projectos" subtitle={`${items.length} projecto(s) no portfólio.`} actions={<Link href="/admin/projectos/novo" className="adm-btn"><Plus size={14} /> Novo projecto</Link>} />
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((p) => (
          <li key={p.id}>
            <Link href={`/admin/projectos/${p.id}`} className="adm-card block !p-0 transition hover:border-noir">
              <div className="aspect-[16/9] bg-ivory-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {p.cover && <img src={mediaUrl(p.cover.key)} alt="" className="h-full w-full object-cover" />}
              </div>
              <div className="p-4">
                <div className="flex flex-wrap gap-1.5">
                  <Badge tone={p.published ? "green" : "neutral"}>{p.published ? "Publicado" : "Rascunho"}</Badge>
                  <Badge>{projectStatusLabel[p.status]}</Badge>
                  {p.featured && <Badge tone="gold">Destaque</Badge>}
                  {p.isDemo && <Badge tone="red">Demonstrativo</Badge>}
                </div>
                <p className="mt-3 font-display text-xl">{p.title}</p>
                <p className="text-xs text-ash-dark">{p.category.name} · {p.location} · {p._count.images} fotografia(s)</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
