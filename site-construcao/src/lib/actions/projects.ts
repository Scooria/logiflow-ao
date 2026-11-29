"use server";
import { ProjectStatus } from "@prisma/client";
import { db } from "../db";
import { requireUser } from "../auth";
import { storePublicImage, isFile, UploadError } from "../uploads";
import { slugify } from "../utils";
import { str, bool, int, done, fail, resolveImage } from "./helpers";

export async function saveProject(fd: FormData) {
  await requireUser();
  const id = str(fd, "id");
  const back = id ? `/admin/projectos/${id}` : "/admin/projectos/novo";
  const title = str(fd, "title", 160);
  const location = str(fd, "location", 160);
  const categoryId = str(fd, "categoryId");
  const summary = str(fd, "summary", 400);
  const description = str(fd, "description", 20000);
  const statusRaw = str(fd, "status");
  if (!title || !location || !categoryId || !summary) fail(back, "Preencha o nome, localização, categoria e resumo.");
  const status = (Object.values(ProjectStatus) as string[]).includes(statusRaw) ? (statusRaw as ProjectStatus) : "CONCLUIDO";
  const slug = slugify(str(fd, "slug") || title);
  const clash = await db.project.findFirst({ where: { slug, NOT: id ? { id } : undefined } });
  if (clash) fail(back, `Já existe um projecto com o endereço "${slug}".`);
  const coverId = await resolveImage(fd, "cover", title, back);

  const data = {
    title, slug, location, categoryId, summary, description, status,
    year: int(fd, "year"), area: str(fd, "area", 60), scope: str(fd, "scope", 200),
    featured: bool(fd, "featured"), published: bool(fd, "published"), isDemo: bool(fd, "isDemo"),
    order: int(fd, "order") ?? 0, seoTitle: str(fd, "seoTitle", 160), seoDescription: str(fd, "seoDescription", 300), coverId,
  };
  const saved = id ? await db.project.update({ where: { id }, data }) : await db.project.create({ data });
  done(`/admin/projectos/${saved.id}`, id ? "Projecto guardado." : "Projecto criado. Pode agora adicionar a galeria.");
}

export async function deleteProject(fd: FormData) {
  await requireUser();
  const id = str(fd, "id");
  await db.project.delete({ where: { id } });
  done("/admin/projectos", "Projecto eliminado.");
}

export async function uploadProjectImages(fd: FormData) {
  await requireUser();
  const projectId = str(fd, "projectId");
  const back = `/admin/projectos/${projectId}#galeria`;
  const project = await db.project.findUniqueOrThrow({ where: { id: projectId }, include: { _count: { select: { images: true } } } });
  const files = fd.getAll("files").filter(isFile);
  if (!files.length) fail(back, "Escolha pelo menos uma imagem.");
  let order = project._count.images;
  try {
    for (const f of files) {
      const media = await storePublicImage(f, project.title);
      await db.projectImage.create({ data: { projectId, mediaId: media.id, order: order++ } });
      if (!project.coverId && order === 1) await db.project.update({ where: { id: projectId }, data: { coverId: media.id } });
    }
  } catch (e) {
    fail(back, e instanceof UploadError ? e.message : "Falha ao processar uma das imagens.");
  }
  done(back, `${files.length} imagem(ns) adicionada(s).`);
}

export async function updateProjectImage(fd: FormData) {
  await requireUser();
  const id = str(fd, "id");
  const img = await db.projectImage.findUniqueOrThrow({ where: { id } });
  const back = `/admin/projectos/${img.projectId}#galeria`;
  const intent = str(fd, "intent");

  if (intent === "delete") {
    await db.projectImage.delete({ where: { id } });
    done(back, "Imagem removida da galeria.");
  }
  if (intent === "cover") {
    await db.project.update({ where: { id: img.projectId }, data: { coverId: img.mediaId } });
    done(back, "Fotografia de capa actualizada.");
  }
  if (intent === "up" || intent === "down") {
    const all = await db.projectImage.findMany({ where: { projectId: img.projectId }, orderBy: { order: "asc" } });
    const i = all.findIndex((x) => x.id === id);
    const j = intent === "up" ? i - 1 : i + 1;
    if (j >= 0 && j < all.length) {
      [all[i], all[j]] = [all[j], all[i]];
      await db.$transaction(all.map((x, k) => db.projectImage.update({ where: { id: x.id }, data: { order: k } })));
    }
    done(back, "Ordem actualizada.");
  }
  await db.projectImage.update({ where: { id }, data: { caption: str(fd, "caption", 200) } });
  done(back, "Legenda guardada.");
}
