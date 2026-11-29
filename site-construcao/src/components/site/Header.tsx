"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";

const NAV = [
  { href: "/sobre", label: "Sobre" },
  { href: "/servicos", label: "Serviços" },
  { href: "/projectos", label: "Projectos" },
  { href: "/configurador", label: "Configurador 3D" },
  { href: "/materiais", label: "Materiais" },
  { href: "/contactos", label: "Contactos" },
];

export function Header({ companyName }: { companyName: string; tagline: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(y > 400 && y > prev + 4 && !open);
    if (y < prev - 4) setHidden(false);
  });
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => { document.body.style.overflow = open ? "hidden" : ""; }, [open]);

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-3 z-50 px-3 sm:top-4"
        animate={{ y: hidden ? -110 : 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="glass glass-refract mx-auto flex h-[60px] max-w-[1100px] items-center justify-between gap-4 rounded-full pl-2 pr-2 sm:pl-3">
          <Link href="/" className="flex items-center gap-2.5 rounded-full py-1 pr-3" aria-label={`${companyName}, página inicial`}>
            <Logo className="h-11 w-11" />
            <span className="hidden text-[0.95rem] font-semibold tracking-tight sm:block">{companyName}</span>
          </Link>
          <nav aria-label="Principal" className="hidden items-center gap-1 lg:flex">
            {NAV.map((n) => {
              const active = pathname.startsWith(n.href);
              return (
                <Link key={n.href} href={n.href}
                  className={cn("relative rounded-full px-4 py-2 text-[0.88rem] font-medium transition-colors", active ? "text-noir" : "text-noir/65 hover:text-noir")}>
                  {active && <motion.span layoutId="nav-pill" className="absolute inset-0 -z-10 rounded-full bg-white/70 shadow-[inset_0_1px_0_#fff,0_4px_14px_-6px_rgba(60,45,20,0.3)]" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                  {n.label}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/orcamento" className="hidden rounded-full bg-noir px-5 py-2.5 text-[0.85rem] font-medium text-ivory-50 transition-colors hover:bg-gold-dark sm:inline-flex">
              Pedir orçamento
            </Link>
            <button type="button" className="glass inline-flex h-11 w-11 items-center justify-center rounded-full lg:hidden"
              aria-label={open ? "Fechar menu" : "Abrir menu"} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-40 bg-ivory/60 backdrop-blur-2xl lg:hidden"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
            <nav aria-label="Menu móvel" className="flex h-full flex-col justify-center px-8 pt-20">
              {[{ href: "/", label: "Início" }, ...NAV].map((n, i) => (
                <motion.div key={n.href} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04 * i, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>
                  <Link href={n.href} className="block py-2.5 text-4xl font-semibold tracking-tight text-noir">{n.label}</Link>
                </motion.div>
              ))}
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}>
                <Link href="/orcamento" className="btn-dark mt-8 w-full">Pedir orçamento</Link>
              </motion.div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
