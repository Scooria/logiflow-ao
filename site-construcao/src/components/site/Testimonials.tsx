import type { Testimonial } from "@prisma/client";
import { Reveal } from "./Reveal";

export function Testimonials({ items }: { items: Testimonial[] }) {
  if (!items.length) {
    return (
      <Reveal className="glass rounded-4xl p-10 text-center">
        <p className="text-xl text-ash-dark">Os testemunhos dos nossos clientes serão publicados aqui, sempre com a sua autorização.</p>
      </Reveal>
    );
  }
  return (
    <ul className="grid gap-5 md:grid-cols-2">
      {items.map((t, i) => (
        <Reveal as="li" key={t.id} delay={(i % 2) * 0.1}>
          <figure className="glass h-full rounded-4xl p-8 sm:p-10">
            <blockquote className="text-xl font-medium leading-relaxed tracking-tight sm:text-2xl">“{t.quote}”</blockquote>
            <figcaption className="mt-6 text-sm text-ash-dark">
              <span className="font-semibold text-noir">{t.author}</span>
              {(t.role || t.company) && <> · {[t.role, t.company].filter(Boolean).join(", ")}</>}
              {t.project && <span className="block pt-1 text-gold-dark">{t.project}</span>}
            </figcaption>
          </figure>
        </Reveal>
      ))}
    </ul>
  );
}
