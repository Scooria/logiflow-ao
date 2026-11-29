import Link from "next/link";
import { Reveal } from "./Reveal";

export function CtaBand() {
  return (
    <section className="relative overflow-hidden bg-noir py-24 text-ivory sm:py-32">
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.07]" style={{ backgroundImage: "linear-gradient(#B89B62 1px, transparent 1px), linear-gradient(90deg, #B89B62 1px, transparent 1px)", backgroundSize: "80px 80px" }} />
      <div className="container-site relative grid items-end gap-10 lg:grid-cols-[1.4fr_1fr]">
        <Reveal>
          <p className="label text-gold">Próximo projecto</p>
          <h2 className="mt-6 font-display text-4xl font-light leading-[1.05] sm:text-6xl">
            Tem um projecto em mente? <em className="text-gold">Vamos construí-lo</em> com rigor.
          </h2>
        </Reveal>
        <Reveal delay={0.15} className="flex flex-col gap-4 sm:flex-row lg:justify-end">
          <Link href="/orcamento" className="btn-gold">Solicitar Orçamento</Link>
          <Link href="/contactos" className="btn-outline-light">Falar connosco</Link>
        </Reveal>
      </div>
    </section>
  );
}
