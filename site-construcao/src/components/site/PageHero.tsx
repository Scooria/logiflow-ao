import Link from "next/link";
import { Reveal } from "./Reveal";

export function PageHero({
  eyebrow, title, intro, crumbs,
}: { eyebrow: string; title: string; intro?: string; crumbs: Array<{ href: string; label: string }> }) {
  return (
    <section className="border-b border-line pb-16 pt-14 sm:pb-20 sm:pt-20">
      <div className="container-site">
        <nav aria-label="Navegação estrutural" className="mb-10 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-ash-dark">
          <ol className="flex flex-wrap items-center gap-2">
            <li><Link href="/" className="hover:text-gold-dark">Início</Link></li>
            {crumbs.map((c) => (
              <li key={c.href} className="flex items-center gap-2">
                <span aria-hidden>/</span>
                <Link href={c.href} className="hover:text-gold-dark">{c.label}</Link>
              </li>
            ))}
          </ol>
        </nav>
        <Reveal>
          <p className="label flex items-center gap-4 text-gold-dark"><span className="h-px w-10 bg-gold-dark" aria-hidden />{eyebrow}</p>
          <h1 className="mt-6 max-w-4xl font-display text-5xl font-light leading-[1.02] sm:text-6xl lg:text-7xl">{title}</h1>
          {intro && <p className="mt-8 max-w-2xl text-lg leading-relaxed text-ash-dark">{intro}</p>}
        </Reveal>
      </div>
    </section>
  );
}
