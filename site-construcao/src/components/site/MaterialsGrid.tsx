import type { Material, Media } from "@prisma/client";
import { MediaImage } from "./MediaImage";
import { Reveal } from "./Reveal";

export function MaterialsGrid({ items }: { items: Array<Material & { image: Media | null }> }) {
  return (
    <ul className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((m, i) => (
        <Reveal as="li" key={m.id} delay={(i % 3) * 0.08}>
          <MediaImage media={m.image} alt={m.image?.alt || m.title} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="aspect-[5/4]" />
          <h3 className="mt-6 font-display text-[1.75rem] leading-tight">{m.title}</h3>
          <p className="mt-3 text-sm leading-relaxed text-ash-dark">{m.description}</p>
        </Reveal>
      ))}
    </ul>
  );
}
