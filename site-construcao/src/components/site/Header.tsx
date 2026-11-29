"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/sobre", label: "Sobre Nós" },
  { href: "/servicos", label: "Serviços" },
  { href: "/projectos", label: "Projectos" },
  { href: "/processo", label: "Processo" },
  { href: "/materiais", label: "Materiais" },
  { href: "/contactos", label: "Contactos" },
];

export function Header({ companyName, tagline }: { companyName: string; tagline: string }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const overHero = pathname === "/" && !scrolled;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 transition-colors duration-700 ease-cinematic",
        overHero ? "-mb-[84px] bg-transparent text-ivory" : "border-b border-line bg-ivory/95 text-noir backdrop-blur",
      )}
    >
      <div className="container-site flex h-[84px] items-center justify-between gap-6">
        <Link href="/" className="group flex flex-col leading-none" aria-label={`${companyName}, página inicial`}>
          <span className="font-display text-[1.7rem] font-medium uppercase tracking-[0.28em]">{companyName}</span>
          <span className={cn("mt-1.5 text-[0.55rem] font-semibold uppercase tracking-[0.3em]", overHero ? "text-ivory/70" : "text-ash-dark")}>
            {tagline}
          </span>
        </Link>
        <nav aria-label="Principal" className="hidden items-center gap-8 lg:flex">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={cn(
                "text-[0.74rem] font-semibold uppercase tracking-[0.16em] transition-colors hover:text-gold",
                pathname.startsWith(n.href) && "text-gold",
              )}
            >
              {n.label}
            </Link>
          ))}
          <Link href="/orcamento" className={overHero ? "btn-outline-light !px-5 !py-3" : "btn-dark !px-5 !py-3"}>
            Solicitar Orçamento
          </Link>
        </nav>
        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center lg:hidden"
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="fixed inset-x-0 bottom-0 top-[84px] z-40 overflow-y-auto bg-noir text-ivory lg:hidden"
          >
            <nav aria-label="Menu móvel" className="container-site flex flex-col py-8">
              {[{ href: "/", label: "Início" }, ...NAV].map((n, i) => (
                <motion.div key={n.href} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i, duration: 0.5 }}>
                  <Link href={n.href} className="block border-b border-ivory/10 py-4 font-display text-3xl font-light">
                    {n.label}
                  </Link>
                </motion.div>
              ))}
              <Link href="/orcamento" className="btn-gold mt-8">Solicitar Orçamento</Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
