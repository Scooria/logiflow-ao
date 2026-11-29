import { requireUser } from "@/lib/auth";
import { changeOwnPassword } from "@/lib/actions/auth";
import { Field, Flash, PageTitle } from "@/components/admin/fields";
import { SubmitButton } from "@/components/admin/ui";

export default async function Conta({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  const me = await requireUser();
  const { ok, erro } = await searchParams;
  return (
    <>
      <Flash ok={ok} erro={erro} />
      <PageTitle title="A minha conta" subtitle={`${me.name} · ${me.email}`} />
      <form action={changeOwnPassword} className="adm-card max-w-md space-y-4">
        <p className="font-display text-xl">Alterar palavra-passe</p>
        <Field label="Palavra-passe actual" name="current" type="password" required autoComplete="current-password" />
        <Field label="Nova palavra-passe" name="next" type="password" minLength={10} required autoComplete="new-password" />
        <Field label="Confirmar nova palavra-passe" name="confirm" type="password" minLength={10} required autoComplete="new-password" />
        <SubmitButton>Alterar</SubmitButton>
      </form>
    </>
  );
}
