import "server-only";
import { cache } from "react";
import { db } from "./db";

export const getSettings = cache(async () => {
  const s = await db.siteSettings.findUnique({
    where: { id: 1 },
    include: { heroImage: true, heroVideo: true, aboutImage: true },
  });
  if (!s) throw new Error("Configuração em falta. Execute: npm run db:seed");
  return s;
});

export const getServices = cache(() =>
  db.service.findMany({ where: { published: true }, orderBy: { order: "asc" }, include: { image: true } }),
);

export const getCategories = cache(() => db.category.findMany({ orderBy: { order: "asc" } }));

export const getStats = cache(() => db.stat.findMany({ orderBy: { order: "asc" } }));

export const getProcess = cache(() => db.processStep.findMany({ orderBy: { order: "asc" } }));

export const getMaterials = cache(() =>
  db.material.findMany({ orderBy: { order: "asc" }, include: { image: true } }),
);

export const getTestimonials = cache(() =>
  db.testimonial.findMany({ where: { published: true }, orderBy: [{ order: "asc" }, { createdAt: "desc" }] }),
);

export function getProjects(opts: { category?: string; featured?: boolean; take?: number } = {}) {
  return db.project.findMany({
    where: {
      published: true,
      ...(opts.featured ? { featured: true } : {}),
      ...(opts.category ? { category: { slug: opts.category } } : {}),
    },
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    take: opts.take,
    include: { cover: true, category: true },
  });
}
