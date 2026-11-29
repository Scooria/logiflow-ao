import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { createUser, updateUser } from "@/lib/actions/users";
import { Field, Flash, PageTitle, Select, Badge } from "@/components/admin/fields";
import { SubmitButton, ConfirmButton } from "@/components/admin/ui";
import { formatDate } from "@/lib/utils";

export default async function Utilizadores({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  const me = await requireUser("ADMIN");
  const { ok, erro } = await searchParams;
  const users = await db.user.findMany({ orderBy: { createdAt: "asc" } });
  return (
    <>
      <Flash ok={ok} erro={erro} />
      <PageTitle title="Utilizadores" subtitle="Administradores gerem tudo. Editores gerem conteúdos e consultam pedidos, mas não alteram contactos, utilizadores nem eliminam pedidos." />
      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <ul className="space-y-3">
          {users.map((u) => (
            <li key={u.id} className="adm-card !p-4">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-medium">{u.name}</p>
                <Badge tone={u.role === "ADMIN" ? "gold" : "neutral"}>{u.role === "ADMIN" ? "Administrador" : "Editor"}</Badge>
                {!u.active && <Badge tone="red">Inactivo</Badge>}
                {u.id === me.id && <Badge tone="blue">Você</Badge>}
              </div>
              <p className="text-sm text-ash-dark">{u.email} · último acesso: {u.lastLoginAt ? formatDate(u.lastLoginAt, true) : "nunca"}</p>
              {u.id !== me.id && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <form action={updateUser} className="flex gap-2">
                    <input type="hidden" name="id" value={u.id} />
                    <button name="intent" value="role" className="adm-btn-ghost !py-1.5">{u.role === "ADMIN" ? "Tornar editor" : "Tornar administrador"}</button>
                    <button name="intent" value="toggle" className="adm-btn-ghost !py-1.5">{u.active ? "Desactivar" : "Reactivar"}</button>
                  </form>
                  <form action={updateUser} className="flex gap-2">
                    <input type="hidden" name="id" value={u.id} />
                    <input type="password" name="password" placeholder="Nova palavra-passe" minLength={10} className="adm-input !w-48 !py-1.5" aria-label="Nova palavra-passe" autoComplete="new-password" />
                    <button name="intent" value="password" className="adm-btn-ghost !py-1.5">Redefinir</button>
                  </form>
                  <form action={updateUser}>
                    <input type="hidden" name="id" value={u.id} />
                    <ConfirmButton name="intent" value="delete" message={`Eliminar o utilizador ${u.email}?`} className="!py-1.5">Eliminar</ConfirmButton>
                  </form>
                </div>
              )}
            </li>
          ))}
        </ul>
        <form action={createUser} className="adm-card h-fit space-y-4">
          <p className="font-display text-xl">Novo utilizador</p>
          <Field label="Nome" name="name" required />
          <Field label="Email" name="email" type="email" required autoComplete="off" />
          <Select label="Nível de acesso" name="role" defaultValue="EDITOR"><option value="EDITOR">Editor</option><option value="ADMIN">Administrador</option></Select>
          <Field label="Palavra-passe inicial" name="password" type="password" minLength={10} required autoComplete="new-password" hint="Mínimo 10 caracteres. Peça ao utilizador para a alterar." />
          <SubmitButton>Criar utilizador</SubmitButton>
        </form>
      </div>
    </>
  );
}
