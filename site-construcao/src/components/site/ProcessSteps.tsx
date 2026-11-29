import Link from "next/link";
import type { ProcessStep } from "@prisma/client";
import { Reveal } from "./Reveal";

export function ProcessSteps({ steps, tone = "dark" }: { steps: ProcessStep[]; tone?: "dark" | "light" }) {
  const dark = tone === "dark";
  return (
    <ol className="grid gap-px sm:grid-cols-2 lg:grid-cols-4">
      {steps.map((s, i) => (
        <Reveal as="li" key={s.id} delay={(i % 4) * 0.08} className={dark ? "bg-noir-800 p-8" : "border border-line bg-white p-8"}>
          <p className="font-display text-5xl font-light text-gold">{String(i + 1).padStart(2, "0")}</p>
          <h3 className={`mt-6 font-display text-2xl ${dark ? "text-ivory" : "text-noir"}`}>{s.title}</h3>
          <p className={`mt-3 text-sm leading-relaxed ${dark ? "text-ivory/65" : "text-ash-dark"}`}>{s.description}</p>
        </Reveal>
      ))}
      {dark && steps.length % 4 !== 0 && (
        <Reveal as="li" delay={0.2} className="flex flex-col justify-between bg-gold p-8 text-noir">
          <p className="font-display text-3xl leading-tight">Pronto para começar pela consulta inicial?</p>
          <Link href="/orcamento" className="link-line mt-8 self-start">Solicitar Orçamento</Link>
        </Reveal>
      )}
    </ol>
  );
}
