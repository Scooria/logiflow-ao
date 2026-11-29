import type { Stat } from "@prisma/client";
import { Reveal } from "./Reveal";
import { CountUp } from "./CountUp";

export function Stats({ stats }: { stats: Stat[] }) {
  if (!stats.length) return null;
  const anyDemo = stats.some((s) => s.isDemo);
  return (
    <section aria-label="Indicadores da empresa" className="py-20 sm:py-24">
      <div className="container-site">
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {stats.map((s, i) => (
            <Reveal as="li" key={s.id} delay={i * 0.08} className="glass rounded-4xl p-6 sm:p-8">
              <p className="headline text-gradient text-5xl sm:text-6xl"><CountUp value={s.value} /></p>
              <p className="mt-3 text-sm font-medium text-ash-dark">{s.label}</p>
            </Reveal>
          ))}
        </ul>
        {anyDemo && <p className="mt-6 text-xs text-ash-dark">Valores demonstrativos.</p>}
      </div>
    </section>
  );
}
