import Link from "next/link";
import { Reveal } from "./Reveal";

export function CtaBand() {
  return (
    <section className="px-3 py-16 sm:px-5 sm:py-24">
      <div className="relative mx-auto max-w-[1400px] overflow-hidden rounded-5xl bg-noir px-6 py-20 text-center text-ivory-50 sm:py-28">
        <div aria-hidden className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-gold/30 blur-[120px]" />
        <div aria-hidden className="pointer-events-none absolute -bottom-40 right-0 h-[28rem] w-[28rem] rounded-full bg-gold-light/20 blur-[140px]" />
        <Reveal className="relative">
          <p className="label text-gold-light">Próximo projecto</p>
          <h2 className="headline mx-auto mt-5 max-w-4xl text-4xl sm:text-6xl lg:text-7xl">
            Estamos prontos para <span className="text-gradient-light">transformar o seu espaço.</span>
          </h2>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/orcamento" className="btn min-w-[220px] bg-ivory-50 text-noir hover:bg-gold-light">Solicitar Orçamento</Link>
            <Link href="/contactos" className="btn-outline-light min-w-[220px]">Falar connosco</Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
