"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LayoutDashboard, Inbox, Building2, Tags, Wrench, Quote, FileText, Images, Settings, Users, UserCircle, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/admin", label: "Resumo", icon: LayoutDashboard, exact: true },
  { href: "/admin/pedidos", label: "Pedidos de orçamento", icon: Inbox },
  { href: "/admin/projectos", label: "Projectos", icon: Building2 },
  { href: "/admin/categorias", label: "Categorias", icon: Tags },
  { href: "/admin/servicos", label: "Serviços", icon: Wrench },
  { href: "/admin/testemunhos", label: "Testemunhos", icon: Quote },
  { href: "/admin/conteudos", label: "Conteúdos do site", icon: FileText },
  { href: "/admin/media", label: "Imagens e vídeos", icon: Images },
  { href: "/admin/empresa", label: "Empresa e contactos", icon: Settings, admin: true },
  { href: "/admin/utilizadores", label: "Utilizadores", icon: Users, admin: true },
  { href: "/admin/conta", label: "A minha conta", icon: UserCircle },
];

export function AdminNav({ isAdmin, newRequests }: { isAdmin: boolean; newRequests: number }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const list = (
    <ul className="space-y-0.5">
      {ITEMS.filter((i) => !i.admin || isAdmin).map((i) => {
        const active = i.exact ? pathname === i.href : pathname.startsWith(i.href);
        const Icon = i.icon;
        return (
          <li key={i.href}>
            <Link href={i.href} onClick={() => setOpen(false)}
              className={cn("flex items-center gap-3 px-3 py-2.5 text-sm transition-colors", active ? "bg-noir-700 text-gold" : "text-ivory/70 hover:bg-noir-800 hover:text-ivory")}>
              <Icon size={16} />
              <span className="flex-1">{i.label}</span>
              {i.href === "/admin/pedidos" && newRequests > 0 && <span className="bg-gold px-1.5 text-[0.65rem] font-bold text-noir">{newRequests}</span>}
            </Link>
          </li>
        );
      })}
    </ul>
  );
  return (
    <>
      <button type="button" className="flex items-center gap-2 px-4 py-3 text-ivory lg:hidden" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        {open ? <X size={18} /> : <Menu size={18} />} Menu
      </button>
      <nav aria-label="Painel" className={cn("px-3 pb-4 lg:block", open ? "block" : "hidden")}>{list}</nav>
    </>
  );
}
