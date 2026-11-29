import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { deleteTestimonial } from "@/lib/actions/catalog";
import { PageTitle, Flash } from "@/components/admin/fields";
import { ConfirmButton } from "@/components/admin/ui";
import { TestimonialForm } from "../TestimonialForm";

export default async function EditarTestemunho({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; erro?: string }> }) {
  await requireUser();
  const [{ id }, { ok, erro }] = await Promise.all([params, searchParams]);
  const t = await db.testimonial.findUnique({ where: { id } });
  if (!t) notFound();
  return (
    <>
      <Link href="/admin/testemunhos" className="mb-4 inline-block text-xs font-semibold uppercase tracking-[0.12em] text-ash-dark hover:text-noir">← Testemunhos</Link>
      <Flash ok={ok} erro={erro} />
      <PageTitle title={t.author} />
      <TestimonialForm t={t} />
      <form action={deleteTestimonial} className="adm-card mt-8 flex items-center justify-between gap-4">
        <input type="hidden" name="id" value={t.id} />
        <p className="text-sm text-ash-dark">Eliminar este testemunho.</p>
        <ConfirmButton message="Eliminar este testemunho?">Eliminar</ConfirmButton>
      </form>
    </>
  );
}
