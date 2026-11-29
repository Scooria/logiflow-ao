import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowUp, ExternalLink, Star } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { mediaOptions } from "@/lib/admin-data";
import { deleteProject, uploadProjectImages, updateProjectImage } from "@/lib/actions/projects";
import { PageTitle, Flash, Badge } from "@/components/admin/fields";
import { SubmitButton, ConfirmButton } from "@/components/admin/ui";
import { mediaUrl } from "@/lib/utils";
import { ProjectForm } from "../ProjectForm";

export default async function EditarProjecto({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; erro?: string }> }) {
  await requireUser();
  const [{ id }, { ok, erro }] = await Promise.all([params, searchParams]);
  const [p, categories, media] = await Promise.all([
    db.project.findUnique({ where: { id }, include: { images: { orderBy: { order: "asc" }, include: { media: true } } } }),
    db.category.findMany({ orderBy: { order: "asc" } }),
    mediaOptions(),
  ]);
  if (!p) notFound();

  return (
    <>
      <Link href="/admin/projectos" className="mb-4 inline-block text-xs font-semibold uppercase tracking-[0.12em] text-ash-dark hover:text-noir">← Projectos</Link>
      <Flash ok={ok} erro={erro} />
      <PageTitle title={p.title} actions={p.published ? <Link href={`/projectos/${p.slug}`} target="_blank" className="adm-btn-ghost"><ExternalLink size={14} /> Ver no site</Link> : undefined} />
      <ProjectForm p={p} categories={categories} media={media} />

      <section id="galeria" className="adm-card mt-8">
        <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="font-display text-2xl">Galeria ({p.images.length})</h2>
            <p className="text-sm text-ash-dark">As imagens são convertidas para WebP e redimensionadas automaticamente.</p>
          </div>
          <form action={uploadProjectImages} className="flex flex-wrap items-center gap-2">
            <input type="hidden" name="projectId" value={p.id} />
            <input type="file" name="files" multiple accept="image/jpeg,image/png,image/webp" className="text-sm" aria-label="Escolher fotografias" required />
            <SubmitButton pendingText="A carregar…">Adicionar fotografias</SubmitButton>
          </form>
        </div>
        {p.images.length === 0 ? <p className="text-sm text-ash-dark">Ainda não há fotografias na galeria.</p> : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {p.images.map((im, i) => (
              <li key={im.id} className="border border-line">
                <div className="relative aspect-[4/3] bg-ivory-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={mediaUrl(im.media.key)} alt={im.media.alt} className="h-full w-full object-cover" />
                  {p.coverId === im.mediaId && <span className="absolute left-2 top-2"><Badge tone="gold">Capa</Badge></span>}
                </div>
                <form action={updateProjectImage} className="space-y-2 p-3">
                  <input type="hidden" name="id" value={im.id} />
                  <input name="caption" defaultValue={im.caption} placeholder="Legenda (opcional)" className="adm-input !py-1.5" aria-label="Legenda" />
                  <div className="flex flex-wrap gap-1.5">
                    <button name="intent" value="caption" className="adm-btn-ghost !px-2.5 !py-1.5">Guardar</button>
                    <button name="intent" value="up" disabled={i === 0} className="adm-btn-ghost !px-2 !py-1.5 disabled:opacity-30" aria-label="Mover para trás"><ArrowUp size={13} /></button>
                    <button name="intent" value="down" disabled={i === p.images.length - 1} className="adm-btn-ghost !px-2 !py-1.5 disabled:opacity-30" aria-label="Mover para a frente"><ArrowDown size={13} /></button>
                    {p.coverId !== im.mediaId && <button name="intent" value="cover" className="adm-btn-ghost !px-2 !py-1.5" aria-label="Usar como capa" title="Usar como capa"><Star size={13} /></button>}
                    <ConfirmButton name="intent" value="delete" message="Remover esta fotografia da galeria?" className="!px-2.5 !py-1.5">Remover</ConfirmButton>
                  </div>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>

      <form action={deleteProject} className="adm-card mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input type="hidden" name="id" value={p.id} />
        <p className="text-sm text-ash-dark">Eliminar o projecto e a respectiva galeria. As imagens continuam na biblioteca.</p>
        <ConfirmButton message={`Eliminar o projecto "${p.title}"?`}>Eliminar projecto</ConfirmButton>
      </form>
    </>
  );
}
