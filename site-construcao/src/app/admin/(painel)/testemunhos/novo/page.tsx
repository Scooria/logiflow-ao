import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { PageTitle, Flash } from "@/components/admin/fields";
import { TestimonialForm } from "../TestimonialForm";

export default async function NovoTestemunho({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  await requireUser();
  const { erro } = await searchParams;
  return (
    <>
      <Link href="/admin/testemunhos" className="mb-4 inline-block text-xs font-semibold uppercase tracking-[0.12em] text-ash-dark hover:text-noir">← Testemunhos</Link>
      <Flash erro={erro} />
      <PageTitle title="Novo testemunho" />
      <TestimonialForm />
    </>
  );
}
