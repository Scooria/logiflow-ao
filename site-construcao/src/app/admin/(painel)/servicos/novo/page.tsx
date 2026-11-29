import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { mediaOptions } from "@/lib/admin-data";
import { PageTitle, Flash } from "@/components/admin/fields";
import { ServiceForm } from "../ServiceForm";

export default async function NovoServico({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  await requireUser();
  const { erro } = await searchParams;
  return (
    <>
      <Link href="/admin/servicos" className="mb-4 inline-block text-xs font-semibold uppercase tracking-[0.12em] text-ash-dark hover:text-noir">← Serviços</Link>
      <Flash erro={erro} />
      <PageTitle title="Novo serviço" />
      <ServiceForm media={await mediaOptions()} />
    </>
  );
}
