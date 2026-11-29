"use server";
import { db } from "../db";
import { requireUser } from "../auth";
import { slugify } from "../utils";
import { str, bool, int, done, fail, resolveImage } from "./helpers";

/* ---------- Serviços ---------- */
export async function saveService(fd: FormData) {
  await requireUser();
  const id = str(fd, "id");
  const back = id ? `/admin/servicos/${id}` : "/admin/servicos/novo";
  const title = str(fd, "title", 120);
  const summary = str(fd, "summary", 400);
  if (!title || !summary) fail(back, "Preencha o nome e o resumo do serviço.");
  const slug = slugify(str(fd, "slug") || title);
  if (await db.service.findFirst({ where: { slug, NOT: id ? { id } : undefined } })) fail(back, `Já existe um serviço com o endereço "${slug}".`);
  const imageId = await resolveImage(fd, "image", title, back);
  const data = {
    title, slug, summary, description: str(fd, "description", 20000), highlights: str(fd, "highlights", 4000),
    order: int(fd, "order") ?? 0, published: bool(fd, "published"), imageId,
  };
  const saved = id ? await db.service.update({ where: { id }, data }) : await db.service.create({ data });
  done(`/admin/servicos/${saved.id}`, "Serviço guardado.");
}

export async function deleteService(fd: FormData) {
  await requireUser();
  await db.service.delete({ where: { id: str(fd, "id") } });
  done("/admin/servicos", "Serviço eliminado.");
}

/* ---------- Categorias de projectos ---------- */
export async function saveCategory(fd: FormData) {
  await requireUser();
  const id = str(fd, "id");
  const name = str(fd, "name", 80);
  if (!name) fail("/admin/categorias", "Indique o nome da categoria.");
  const slug = slugify(str(fd, "slug") || name);
  if (await db.category.findFirst({ where: { slug, NOT: id ? { id } : undefined } })) fail("/admin/categorias", "Já existe uma categoria com esse endereço.");
  const data = { name, slug, order: int(fd, "order") ?? 0 };
  if (id) await db.category.update({ where: { id }, data });
  else await db.category.create({ data });
  done("/admin/categorias", "Categoria guardada.");
}

export async function deleteCategory(fd: FormData) {
  await requireUser();
  const id = str(fd, "id");
  const count = await db.project.count({ where: { categoryId: id } });
  if (count) fail("/admin/categorias", `Não é possível eliminar: ${count} projecto(s) usam esta categoria.`);
  await db.category.delete({ where: { id } });
  done("/admin/categorias", "Categoria eliminada.");
}

/* ---------- Testemunhos ---------- */
export async function saveTestimonial(fd: FormData) {
  await requireUser();
  const id = str(fd, "id");
  const back = id ? `/admin/testemunhos/${id}` : "/admin/testemunhos/novo";
  const author = str(fd, "author", 120);
  const quote = str(fd, "quote", 1500);
  if (!author || !quote) fail(back, "Preencha o autor e o testemunho.");
  if (bool(fd, "published") && !bool(fd, "authorized")) fail(back, "Para publicar, confirme que o cliente autorizou a publicação.");
  const data = {
    author, quote, role: str(fd, "role", 120), company: str(fd, "company", 120), project: str(fd, "project", 160),
    published: bool(fd, "published"), order: int(fd, "order") ?? 0,
  };
  const saved = id ? await db.testimonial.update({ where: { id }, data }) : await db.testimonial.create({ data });
  done(`/admin/testemunhos/${saved.id}`, "Testemunho guardado.");
}

export async function deleteTestimonial(fd: FormData) {
  await requireUser();
  await db.testimonial.delete({ where: { id: str(fd, "id") } });
  done("/admin/testemunhos", "Testemunho eliminado.");
}
