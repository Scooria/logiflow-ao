import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { mediaOptions } from "@/lib/admin-data";
import { deleteService } from "@/lib/actions/catalog";
import { PageTitle, Flash } from "@/components/admin/fields";
import { ConfirmButton } from "@/components/admin/ui";
import { ServiceForm } from "../ServiceForm";

export default async function EditarServico({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; erro?: string }> }) {
  await requireUser();
  const [{ id }, { ok, erro }] = await Promise.all([params, searchParams]);
  const [s, media] = await Promise.all([db.service.findUnique({ where: { id } }), mediaOptions()]);
  if (!s) notFound();
  return (
    <>
      <Link href="/admin/servicos" className="mb-4 inline-block text-xs font-semibold uppercase tracking-[0.12em] text-ash-dark hover:text-noir">← Serviços</Link>
      <Flash ok={ok} erro={erro} />
      <PageTitle title={s.title} />
      <ServiceForm s={s} media={media} />
      <form action={deleteService} className="adm-card mt-8 flex items-center justify-between gap-4">
        <input type="hidden" name="id" value={s.id} />
        <p className="text-sm text-ash-dark">Eliminar este serviço do site.</p>
        <ConfirmButton message={`Eliminar o serviço "${s.title}"?`}>Eliminar</ConfirmButton>
      </form>
    </>
  );
}
