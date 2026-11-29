import type { Testimonial } from "@prisma/client";
import { Reveal } from "./Reveal";

export function Testimonials({ items }: { items: Testimonial[] }) {
  if (!items.length) {
    return (
      <Reveal className="border border-dashed border-gold/50 p-10 text-center">
        <p className="font-display text-2xl italic text-ash-dark">
          Os testemunhos dos nossos clientes serão publicados aqui, sempre com a sua autorização.
        </p>
      </Reveal>
    );
  }
  return (
    <ul className="grid gap-10 md:grid-cols-2">
      {items.map((t, i) => (
        <Reveal as="li" key={t.id} delay={(i % 2) * 0.1}>
          <figure className="h-full border-t border-noir pt-8">
            <span aria-hidden className="font-display text-7xl leading-none text-gold">“</span>
            <blockquote className="-mt-6 font-display text-2xl font-light italic leading-snug sm:text-[1.7rem]">{t.quote}</blockquote>
            <figcaption className="mt-6 text-xs font-semibold uppercase tracking-[0.16em] text-ash-dark">
              {t.author}
              {(t.role || t.company) && <span className="font-normal normal-case tracking-normal"> · {[t.role, t.company].filter(Boolean).join(", ")}</span>}
              {t.project && <span className="block pt-1 font-normal normal-case tracking-normal text-gold-dark">{t.project}</span>}
            </figcaption>
          </figure>
        </Reveal>
      ))}
    </ul>
  );
}
