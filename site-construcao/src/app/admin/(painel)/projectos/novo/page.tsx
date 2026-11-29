import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { mediaOptions } from "@/lib/admin-data";
import { PageTitle, Flash } from "@/components/admin/fields";
import { ProjectForm } from "../ProjectForm";

export default async function NovoProjecto({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  await requireUser();
  const { erro } = await searchParams;
  const [categories, media] = await Promise.all([db.category.findMany({ orderBy: { order: "asc" } }), mediaOptions()]);
  return (
    <>
      <Link href="/admin/projectos" className="mb-4 inline-block text-xs font-semibold uppercase tracking-[0.12em] text-ash-dark hover:text-noir">← Projectos</Link>
      <Flash erro={erro} />
      <PageTitle title="Novo projecto" subtitle="Depois de criar, poderá adicionar a galeria de fotografias." />
      <ProjectForm categories={categories} media={media} />
    </>
  );
}
