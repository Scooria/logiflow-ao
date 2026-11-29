import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { logout } from "@/lib/actions/auth";
import { AdminNav } from "@/components/admin/AdminNav";

export default async function PainelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const newRequests = await db.quoteRequest.count({ where: { status: "NOVO" } });
  return (
    <div className="lg:grid lg:min-h-screen lg:grid-cols-[260px_1fr]">
      <aside className="bg-noir text-ivory lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-5 lg:block">
          <Link href="/admin" className="font-display text-2xl uppercase tracking-[0.24em]">Painel</Link>
          <p className="hidden text-[0.6rem] uppercase tracking-[0.2em] text-ivory/40 lg:block">Gestão do website</p>
        </div>
        <AdminNav isAdmin={user.role === "ADMIN"} newRequests={newRequests} />
      </aside>
      <div className="min-w-0">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-white px-5 py-3 sm:px-8">
          <p className="text-sm">
            {user.name} <span className="ml-1 text-xs text-ash-dark">· {user.role === "ADMIN" ? "Administrador" : "Editor"}</span>
          </p>
          <div className="flex items-center gap-2">
            <Link href="/" target="_blank" className="adm-btn-ghost !py-2"><ExternalLink size={14} /> Ver site</Link>
            <form action={logout}><button className="adm-btn-ghost !py-2"><LogOut size={14} /> Sair</button></form>
          </div>
        </header>
        <div className="px-5 py-8 sm:px-8 lg:py-10">{children}</div>
      </div>
    </div>
  );
}
