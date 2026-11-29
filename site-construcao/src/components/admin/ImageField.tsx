"use client";
import { useState } from "react";
import { ImageIcon, X } from "lucide-react";
import { cn, mediaUrl } from "@/lib/utils";

type M = { id: string; key: string; alt: string; filename: string; mimeType: string };

/** Escolher imagem da biblioteca ou carregar uma nova. Envia `${name}Id` e `${name}File`. */
export function ImageField({ name, label, media, value, hint }: { name: string; label: string; media: M[]; value: string | null; hint?: string }) {
  const images = media.filter((m) => m.mimeType.startsWith("image/"));
  const [selected, setSelected] = useState<string>(value ?? "");
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const current = images.find((m) => m.id === selected);

  return (
    <div>
      <span className="adm-label">{label}</span>
      <input type="hidden" name={`${name}Id`} value={selected} />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="relative aspect-[4/3] w-full max-w-[240px] overflow-hidden border border-line bg-ivory-200">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="" className="h-full w-full object-cover" />
          ) : current ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={mediaUrl(current.key)} alt={current.alt} className="h-full w-full object-cover" />
          ) : (
            <span className="flex h-full items-center justify-center text-ash"><ImageIcon /></span>
          )}
        </div>
        <div className="flex flex-col gap-2 text-sm">
          <button type="button" className="adm-btn-ghost" onClick={() => setOpen((v) => !v)}>Escolher da biblioteca</button>
          <label className="adm-btn-ghost cursor-pointer">
            Carregar nova imagem
            <input type="file" name={`${name}File`} accept="image/jpeg,image/png,image/webp" className="sr-only"
              onChange={(e) => { const f = e.target.files?.[0]; setPreview(f ? URL.createObjectURL(f) : null); }} />
          </label>
          {(selected || preview) && (
            <button type="button" className="text-left text-xs text-red-700 hover:underline" onClick={() => { setSelected(""); setPreview(null); }}>
              Remover imagem
            </button>
          )}
          {hint && <p className="max-w-xs text-xs text-ash-dark">{hint}</p>}
        </div>
      </div>
      {open && (
        <div className="mt-4 border border-line bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-[0.12em]">Biblioteca ({images.length})</p>
            <button type="button" onClick={() => setOpen(false)} aria-label="Fechar"><X size={16} /></button>
          </div>
          <ul className="grid max-h-72 grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-5 lg:grid-cols-6">
            {images.map((m) => (
              <li key={m.id}>
                <button type="button" onClick={() => { setSelected(m.id); setPreview(null); setOpen(false); }}
                  className={cn("block aspect-square w-full overflow-hidden border-2", selected === m.id ? "border-gold" : "border-transparent hover:border-noir/30")}
                  title={m.alt || m.filename}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={mediaUrl(m.key)} alt={m.alt} loading="lazy" className="h-full w-full object-cover" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
