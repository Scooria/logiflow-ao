import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { uploadMedia, updateMedia, deleteMedia } from "@/lib/actions/media";
import { Flash, PageTitle, Badge } from "@/components/admin/fields";
import { SubmitButton, ConfirmButton } from "@/components/admin/ui";
import { formatBytes, mediaUrl } from "@/lib/utils";

export default async function MediaPage({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  await requireUser();
  const { ok, erro } = await searchParams;
  const items = await db.media.findMany({ orderBy: { createdAt: "desc" }, take: 300 });
  return (
    <>
      <Flash ok={ok} erro={erro} />
      <PageTitle title="Imagens e vídeos" subtitle={`${items.length} ficheiro(s). As imagens são optimizadas automaticamente.`} />
      <form action={uploadMedia} className="adm-card mb-6 flex flex-wrap items-center gap-3">
        <input type="file" name="files" multiple accept="image/jpeg,image/png,image/webp,video/mp4" className="text-sm" aria-label="Escolher ficheiros" required />
        <SubmitButton pendingText="A carregar…">Carregar</SubmitButton>
        <p className="text-xs text-ash-dark">JPG, PNG, WebP até 15 MB · MP4 até 60 MB</p>
      </form>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {items.map((m) => (
          <li key={m.id} className="adm-card !p-0">
            <div className="relative aspect-[4/3] bg-ivory-200">
              {m.mimeType.startsWith("video/") ? (
                <video src={mediaUrl(m.key)} className="h-full w-full object-cover" muted preload="metadata" />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={mediaUrl(m.key)} alt={m.alt} loading="lazy" className="h-full w-full object-cover" />
              )}
              {m.isDemo && <span className="absolute left-2 top-2"><Badge tone="red">Demonstrativa</Badge></span>}
            </div>
            <div className="space-y-2 p-3">
              <p className="truncate text-xs text-ash-dark" title={m.filename}>{m.filename} · {m.width ? `${m.width}×${m.height} · ` : ""}{formatBytes(m.size)}</p>
              <form action={updateMedia} className="space-y-2">
                <input type="hidden" name="id" value={m.id} />
                <input name="alt" defaultValue={m.alt} placeholder="Texto alternativo (acessibilidade e SEO)" className="adm-input !py-1.5" aria-label="Texto alternativo" />
                <label className="flex items-center gap-2 text-xs"><input type="checkbox" name="isDemo" defaultChecked={m.isDemo} className="accent-noir" /> Imagem demonstrativa</label>
                <button className="adm-btn-ghost !px-2.5 !py-1.5">Guardar</button>
              </form>
              <form action={deleteMedia}>
                <input type="hidden" name="id" value={m.id} />
                <ConfirmButton message="Eliminar este ficheiro de forma permanente?" className="!px-2.5 !py-1.5">Eliminar</ConfirmButton>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
