import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export default async function LoginPage() {
  if (await currentUser()) redirect("/admin");
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-noir p-12 text-ivory lg:flex">
        <p className="label text-gold">Área reservada</p>
        <p className="max-w-md font-display text-5xl font-light leading-tight">Gestão de conteúdos, projectos e pedidos de orçamento.</p>
        <p className="text-xs text-ivory/40">Acesso exclusivo a utilizadores autorizados.</p>
      </div>
      <div className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm">
          <h1 className="font-display text-4xl font-light">Entrar no painel</h1>
          <p className="mb-8 mt-2 text-sm text-ash-dark">Use as credenciais fornecidas pelo administrador.</p>
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
