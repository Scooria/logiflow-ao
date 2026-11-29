import type { Project, Category } from "@prisma/client";
import { saveProject } from "@/lib/actions/projects";
import { Field, Select, TextArea, Toggle } from "@/components/admin/fields";
import { ImageField } from "@/components/admin/ImageField";
import { SubmitButton } from "@/components/admin/ui";
import { projectStatusLabel } from "@/lib/utils";

type M = { id: string; key: string; alt: string; filename: string; mimeType: string };

export function ProjectForm({ p, categories, media }: { p?: Project; categories: Category[]; media: M[] }) {
  return (
    <form action={saveProject} className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
      {p && <input type="hidden" name="id" value={p.id} />}
      <section className="adm-card space-y-5">
        <Field label="Nome do projecto *" name="title" defaultValue={p?.title} required />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Localização *" name="location" defaultValue={p?.location} placeholder="Ex.: Talatona, Luanda" required />
          <Select label="Categoria *" name="categoryId" defaultValue={p?.categoryId} required>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
        </div>
        <TextArea label="Resumo *" name="summary" rows={3} defaultValue={p?.summary} hint="Uma ou duas frases. Aparece no topo da página e nos motores de busca." required />
        <TextArea label="Descrição" name="description" rows={10} defaultValue={p?.description} hint="Separe os parágrafos com uma linha em branco." />
        <div className="grid gap-5 sm:grid-cols-3">
          <Select label="Estado" name="status" defaultValue={p?.status ?? "CONCLUIDO"}>
            {Object.entries(projectStatusLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </Select>
          <Field label="Ano" name="year" type="number" defaultValue={p?.year ?? ""} min={1990} max={2100} />
          <Field label="Área" name="area" defaultValue={p?.area} placeholder="Ex.: 650 m²" />
        </div>
        <Field label="Âmbito da intervenção" name="scope" defaultValue={p?.scope} placeholder="Ex.: Construção integral e acabamentos" />
      </section>
      <aside className="space-y-6">
        <section className="adm-card space-y-4">
          <Toggle name="published" label="Publicado no site" defaultChecked={p?.published ?? true} />
          <Toggle name="featured" label="Destacar na página inicial" defaultChecked={p?.featured} />
          <Toggle name="isDemo" label="Conteúdo demonstrativo" hint="Mostra a etiqueta “Projecto demonstrativo”." defaultChecked={p?.isDemo} />
          <Field label="Ordem" name="order" type="number" defaultValue={p?.order ?? 0} hint="Números menores aparecem primeiro." />
        </section>
        <section className="adm-card">
          <ImageField name="cover" label="Fotografia de capa" media={media} value={p?.coverId ?? null} hint="Também pode escolher a capa entre as fotografias da galeria." />
        </section>
        <section className="adm-card space-y-4">
          <p className="font-display text-xl">SEO</p>
          <Field label="Endereço (URL)" name="slug" defaultValue={p?.slug} hint="Gerado a partir do nome se ficar vazio." />
          <Field label="Título para motores de busca" name="seoTitle" defaultValue={p?.seoTitle} />
          <TextArea label="Descrição para motores de busca" name="seoDescription" rows={3} defaultValue={p?.seoDescription} />
        </section>
        <SubmitButton className="w-full !py-3">{p ? "Guardar alterações" : "Criar projecto"}</SubmitButton>
      </aside>
    </form>
  );
}
