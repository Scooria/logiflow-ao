import Link from "next/link";
import { Reveal } from "./Reveal";

export function PageHero({
  eyebrow, title, intro, crumbs,
}: { eyebrow: string; title: string; intro?: string; crumbs: Array<{ href: string; label: string }> }) {
  return (
    <section className="pb-14 pt-32 sm:pb-20 sm:pt-40">
      <div className="container-site">
        <nav aria-label="Navegação estrutural" className="mb-8 text-sm text-ash-dark">
          <ol className="flex flex-wrap items-center gap-2">
            <li><Link href="/" className="hover:text-noir">Início</Link></li>
            {crumbs.map((c) => (
              <li key={c.href} className="flex items-center gap-2"><span aria-hidden>›</span><Link href={c.href} className="hover:text-noir">{c.label}</Link></li>
            ))}
          </ol>
        </nav>
        <Reveal>
          <p className="label text-gold-dark">{eyebrow}</p>
          <h1 className="headline mt-4 max-w-5xl text-5xl sm:text-6xl lg:text-[5.4rem]">{title}</h1>
          {intro && <p className="mt-7 max-w-2xl text-lg leading-relaxed text-ash-dark sm:text-xl">{intro}</p>}
        </Reveal>
      </div>
    </section>
  );
}
