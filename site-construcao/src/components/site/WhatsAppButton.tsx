"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { digits } from "@/lib/utils";

type Person = { role: string; name: string; phone: string };

const Icon = ({ size = 28 }: { size?: number }) => (
  <svg viewBox="0 0 32 32" width={size} height={size} fill="currentColor" aria-hidden>
    <path d="M16.04 3C9.13 3 3.5 8.6 3.5 15.5c0 2.2.58 4.35 1.69 6.25L3.4 28.5l6.94-1.8a12.6 12.6 0 0 0 5.7 1.38h.01c6.91 0 12.54-5.6 12.54-12.5C28.6 8.6 22.96 3 16.04 3Zm0 22.9h-.01a10.5 10.5 0 0 1-5.33-1.46l-.38-.23-4.12 1.07 1.1-4-.25-.41a10.3 10.3 0 0 1-1.6-5.48c0-5.75 4.7-10.43 10.5-10.43 5.78 0 10.48 4.68 10.48 10.43 0 5.76-4.7 10.5-10.39 10.5Zm5.75-7.8c-.31-.16-1.86-.92-2.15-1.02-.29-.1-.5-.16-.71.16-.21.31-.82 1.02-1 1.23-.19.2-.37.23-.68.08-.31-.16-1.33-.49-2.53-1.56-.93-.83-1.56-1.86-1.75-2.17-.18-.31-.02-.48.14-.64.14-.14.31-.36.47-.55.15-.18.2-.31.31-.52.1-.2.05-.39-.03-.55-.08-.15-.7-1.69-.96-2.31-.26-.61-.51-.52-.7-.53h-.6c-.2 0-.54.08-.82.39-.29.31-1.08 1.05-1.08 2.56s1.1 2.97 1.26 3.18c.15.2 2.17 3.3 5.25 4.63.73.31 1.3.5 1.75.64.73.23 1.4.2 1.93.12.59-.09 1.86-.76 2.12-1.49.26-.73.26-1.36.18-1.49-.08-.13-.28-.2-.6-.36Z" />
  </svg>
);

/** Botão flutuante de WhatsApp: abre uma escolha de interlocutor quando há várias pessoas de contacto. */
export function WhatsAppButton({ number, company, people = [] }: { number: string; company: string; people?: Person[] }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const main = digits(number);
  const text = (name?: string) => encodeURIComponent(`Olá${name ? ` ${name.split(" ")[0]}` : ""}, vi o site da ${company} e gostaria de falar sobre um projecto.`);
  const withPhone = people.filter((p) => digits(p.phone));
  // O número geral só aparece à parte se não pertencer já a uma das pessoas de contacto.
  const contacts = [...(main && !withPhone.some((p) => digits(p.phone) === main) ? [{ role: "Atendimento geral", name: company, phone: number }] : []), ...withPhone];

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onClick = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("mousedown", onClick); };
  }, [open]);

  if (!contacts.length) return null;
  const btn = "group fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#1F8F55] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_14px_34px_-10px_rgba(31,143,85,0.7)] ring-4 ring-white/50 transition-transform duration-500 hover:scale-110 sm:bottom-8 sm:right-8";

  if (contacts.length === 1) {
    return (
      <a href={`https://wa.me/${digits(contacts[0].phone)}?text=${text()}`} target="_blank" rel="noopener noreferrer" aria-label="Falar connosco pelo WhatsApp" className={btn}>
        <Icon />
      </a>
    );
  }

  return (
    <div ref={box}>
      <AnimatePresence>
        {open && (
          <motion.div role="dialog" aria-label="Escolha com quem falar"
            initial={{ opacity: 0, y: 16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.97 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="glass fixed bottom-24 right-5 z-50 w-[min(340px,calc(100vw-2.5rem))] origin-bottom-right rounded-4xl p-3 sm:bottom-28 sm:right-8">
            <p className="px-3 pb-2 pt-1 text-sm font-semibold">Com quem quer falar?</p>
            <ul className="space-y-1">
              {contacts.map((c) => (
                <li key={c.phone + c.name}>
                  <a href={`https://wa.me/${digits(c.phone)}?text=${text(c.name === company ? undefined : c.name)}`} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-3 rounded-3xl p-3 transition-colors hover:bg-white/70">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1F8F55] text-white"><Icon size={20} /></span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">{c.name}</span>
                      <span className="block truncate text-xs text-ash-dark">{c.role} · {c.phone}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <Link href="/orcamento" onClick={() => setOpen(false)} className="btn-dark mt-2 w-full !py-3 text-sm">Pedir orçamento online</Link>
          </motion.div>
        )}
      </AnimatePresence>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label={open ? "Fechar contactos" : "Falar connosco pelo WhatsApp"} className={btn}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={open ? "x" : "wa"} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.25 }}>
            {open ? <X size={24} /> : <Icon />}
          </motion.span>
        </AnimatePresence>
        {!open && <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-gold text-[0.65rem] font-bold text-noir">{contacts.length}</span>}
      </button>
    </div>
  );
}
