"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const TABS = [
  ["/admin/conteudos/inicio", "Página inicial"],
  ["/admin/conteudos/sobre", "Sobre nós"],
  ["/admin/conteudos/indicadores", "Indicadores"],
  ["/admin/conteudos/processo", "Processo"],
  ["/admin/conteudos/materiais", "Materiais"],
];

export function ContentTabs() {
  const p = usePathname();
  return (
    <nav aria-label="Secções" className="mb-6 flex flex-wrap gap-1 border-b border-line">
      {TABS.map(([href, label]) => (
        <Link key={href} href={href} className={cn("-mb-px border-b-2 px-4 py-2.5 text-sm", p === href ? "border-noir font-semibold" : "border-transparent text-ash-dark hover:text-noir")}>{label}</Link>
      ))}
    </nav>
  );
}
