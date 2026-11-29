import type { Material, Media } from "@prisma/client";
import { MediaImage } from "./MediaImage";
import { Reveal } from "./Reveal";
import { Tilt } from "./Tilt";

export function MaterialsGrid({ items }: { items: Array<Material & { image: Media | null }> }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((m, i) => (
        <Reveal as="li" key={m.id} delay={(i % 3) * 0.08}>
          <Tilt className="h-full rounded-4xl" max={4}>
            <div className="glass h-full rounded-4xl p-3">
              <MediaImage media={m.image} alt={m.image?.alt || m.title} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="aspect-[5/4] !rounded-3xl" />
              <div className="px-3 pb-3 pt-5">
                <h3 className="text-xl font-semibold tracking-tight">{m.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ash-dark">{m.description}</p>
              </div>
            </div>
          </Tilt>
        </Reveal>
      ))}
    </ul>
  );
}
