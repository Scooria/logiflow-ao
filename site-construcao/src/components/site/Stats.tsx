import type { Stat } from "@prisma/client";
import { Reveal } from "./Reveal";

export function Stats({ stats }: { stats: Stat[] }) {
  if (!stats.length) return null;
  const anyDemo = stats.some((s) => s.isDemo);
  return (
    <section aria-label="Indicadores da empresa" className="bg-noir text-ivory">
      <div className="container-site py-16 sm:py-20">
        <ul className="grid grid-cols-2 gap-y-12 lg:grid-cols-4">
          {stats.map((s, i) => (
            <Reveal as="li" key={s.id} delay={i * 0.08} className="border-l border-ivory/15 pl-6 sm:pl-8">
              <p className="font-display text-5xl font-light text-gold sm:text-6xl">{s.value}</p>
              <p className="mt-3 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-ivory/70">{s.label}</p>
            </Reveal>
          ))}
        </ul>
        {anyDemo && (
          <p className="mt-10 text-xs text-ivory/50">
            Valores demonstrativos. Os indicadores reais serão publicados pela administração.
          </p>
        )}
      </div>
    </section>
  );
}
