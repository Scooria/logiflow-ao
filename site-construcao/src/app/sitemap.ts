import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { absolute } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, services, cats] = await Promise.all([
    db.project.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
    db.service.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
    db.category.findMany({ select: { slug: true } }),
  ]);
  const fixed = ["", "/sobre", "/servicos", "/projectos", "/processo", "/materiais", "/testemunhos", "/contactos", "/orcamento", "/configurador"];
  return [
    ...fixed.map((p) => ({ url: absolute(p || "/"), changeFrequency: "monthly" as const, priority: p === "" ? 1 : 0.8 })),
    ...cats.map((c) => ({ url: absolute(`/projectos?categoria=${c.slug}`), changeFrequency: "monthly" as const, priority: 0.6 })),
    ...services.map((s) => ({ url: absolute(`/servicos/${s.slug}`), lastModified: s.updatedAt, priority: 0.7 })),
    ...projects.map((p) => ({ url: absolute(`/projectos/${p.slug}`), lastModified: p.updatedAt, priority: 0.7 })),
  ];
}
