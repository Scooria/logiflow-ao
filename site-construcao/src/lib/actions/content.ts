"use server";
import { db } from "../db";
import { requireUser } from "../auth";
import { isFile, storePublicVideo, UploadError } from "../uploads";
import { str, bool, done, fail, resolveImage } from "./helpers";

export async function saveHero(fd: FormData) {
  await requireUser();
  const back = "/admin/conteudos/inicio";
  const heroTitle = str(fd, "heroTitle", 160);
  const heroSubtitle = str(fd, "heroSubtitle", 300);
  if (!heroTitle) fail(back, "O título principal é obrigatório.");
  const heroImageId = await resolveImage(fd, "heroImage", heroTitle, back);
  let heroVideoId: string | null = str(fd, "heroVideoId") || null;
  const video = fd.get("heroVideoFile");
  if (isFile(video)) {
    try { heroVideoId = (await storePublicVideo(video, heroTitle)).id; }
    catch (e) { fail(back, e instanceof UploadError ? e.message : "Falha ao carregar o vídeo."); }
  }
  if (bool(fd, "removeVideo")) heroVideoId = null;
  await db.siteSettings.update({ where: { id: 1 }, data: { heroTitle, heroSubtitle, heroImageId, heroVideoId } });
  done(back, "Página inicial actualizada.");
}

export async function saveAbout(fd: FormData) {
  await requireUser();
  const back = "/admin/conteudos/sobre";
  const aboutTitle = str(fd, "aboutTitle", 160);
  const aboutImageId = await resolveImage(fd, "aboutImage", aboutTitle, back);
  await db.siteSettings.update({
    where: { id: 1 },
    data: {
      aboutTitle, aboutIntro: str(fd, "aboutIntro", 2000), philosophy: str(fd, "philosophy", 6000),
      mission: str(fd, "mission", 1000), vision: str(fd, "vision", 1000), values: str(fd, "values", 2000), aboutImageId,
    },
  });
  done(back, "Conteúdos de Sobre Nós actualizados.");
}

/** Guarda uma lista editável (indicadores ou etapas): linhas existentes, novas e removidas. */
export async function saveStats(fd: FormData) {
  await requireUser();
  const ids = fd.getAll("id").map(String);
  const ops = ids.map((id, i) => {
    const label = String(fd.getAll("label")[i] ?? "").trim();
    const value = String(fd.getAll("value")[i] ?? "").trim();
    const isDemo = fd.getAll("isDemo").map(String).includes(id || `new-${i}`);
    const remove = fd.getAll("remove").map(String).includes(id);
    if (id && (remove || !label)) return db.stat.delete({ where: { id } });
    if (!label || !value) return null;
    return id ? db.stat.update({ where: { id }, data: { label, value, isDemo, order: i } }) : db.stat.create({ data: { label, value, isDemo, order: i } });
  }).filter((x) => x !== null);
  await db.$transaction(ops);
  done("/admin/conteudos/indicadores", "Indicadores actualizados.");
}

export async function saveProcess(fd: FormData) {
  await requireUser();
  const ids = fd.getAll("id").map(String);
  const removes = fd.getAll("remove").map(String);
  const ops = ids.map((id, i) => {
    const title = String(fd.getAll("title")[i] ?? "").trim();
    const description = String(fd.getAll("description")[i] ?? "").trim();
    if (id && (removes.includes(id) || !title)) return db.processStep.delete({ where: { id } });
    if (!title) return null;
    return id ? db.processStep.update({ where: { id }, data: { title, description, order: i } }) : db.processStep.create({ data: { title, description, order: i } });
  }).filter((x) => x !== null);
  await db.$transaction(ops);
  done("/admin/conteudos/processo", "Processo de trabalho actualizado.");
}

export async function saveMaterial(fd: FormData) {
  await requireUser();
  const id = str(fd, "id");
  const back = "/admin/conteudos/materiais";
  const title = str(fd, "title", 120);
  if (!title) fail(back, "Indique o nome da categoria de material.");
  const imageId = await resolveImage(fd, "image", title, back);
  const data = { title, description: str(fd, "description", 1000), imageId, order: Number(str(fd, "order")) || 0 };
  if (id) await db.material.update({ where: { id }, data });
  else await db.material.create({ data });
  done(back, "Material guardado.");
}

export async function deleteMaterial(fd: FormData) {
  await requireUser();
  await db.material.delete({ where: { id: str(fd, "id") } });
  done("/admin/conteudos/materiais", "Material eliminado.");
}
