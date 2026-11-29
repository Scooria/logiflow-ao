import Link from "next/link";
import type { ProcessStep } from "@prisma/client";

/** Etapas em cartões que se empilham ao descer a página. */
export function ProcessSteps({ steps }: { steps: ProcessStep[]; tone?: "dark" | "light" }) {
  return (
    <ol className="relative">
      {steps.map((s, i) => (
        <li key={s.id} className="sticky mb-6" style={{ top: `${96 + i * 18}px` }}>
          <div className="glass flex flex-col gap-6 rounded-5xl p-8 sm:flex-row sm:items-center sm:gap-12 sm:p-12">
            <span className="headline text-gradient text-7xl sm:text-8xl">{String(i + 1).padStart(2, "0")}</span>
            <div className="max-w-xl">
              <h3 className="text-2xl font-semibold tracking-tight sm:text-3xl">{s.title}</h3>
              <p className="mt-3 text-lg leading-relaxed text-ash-dark">{s.description}</p>
            </div>
          </div>
        </li>
      ))}
      <li className="sticky" style={{ top: `${96 + steps.length * 18}px` }}>
        <div className="flex flex-col items-start justify-between gap-6 rounded-5xl bg-noir p-8 text-ivory-50 sm:flex-row sm:items-center sm:p-12">
          <p className="max-w-lg text-2xl font-semibold tracking-tight sm:text-3xl">Comece pela visita ao local. Medimos, avaliamos e propomos.</p>
          <Link href="/orcamento" className="btn shrink-0 bg-ivory-50 text-noir hover:bg-gold-light">Marcar visita</Link>
        </div>
      </li>
    </ol>
  );
}
