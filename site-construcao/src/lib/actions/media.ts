"use server";
import { db } from "../db";
import { requireUser } from "../auth";
import { deleteFile } from "../storage";
import { storePublicImage, storePublicVideo, isFile, UploadError, sniff } from "../uploads";
import { str, bool, done, fail } from "./helpers";

export async function uploadMedia(fd: FormData) {
  await requireUser();
  const files = fd.getAll("files").filter(isFile);
  if (!files.length) fail("/admin/media", "Escolha pelo menos um ficheiro.");
  try {
    for (const f of files) {
      const head = Buffer.from(await f.slice(0, 16).arrayBuffer());
      if (sniff(head) === "mp4") await storePublicVideo(f);
      else await storePublicImage(f);
    }
  } catch (e) {
    fail("/admin/media", e instanceof UploadError ? e.message : "Falha ao processar o ficheiro.");
  }
  done("/admin/media", `${files.length} ficheiro(s) carregado(s).`);
}

export async function updateMedia(fd: FormData) {
  await requireUser();
  await db.media.update({ where: { id: str(fd, "id") }, data: { alt: str(fd, "alt", 300), isDemo: bool(fd, "isDemo") } });
  done("/admin/media", "Imagem actualizada.");
}

export async function deleteMedia(fd: FormData) {
  await requireUser();
  const id = str(fd, "id");
  const m = await db.media.findUniqueOrThrow({
    where: { id },
    include: { _count: { select: { projectCovers: true, projectImages: true, services: true, materials: true, settingsHero: true, settingsHeroVid: true, settingsAbout: true } } },
  });
  const uses = Object.values(m._count).reduce((a, b) => a + b, 0);
  if (uses > 0) fail("/admin/media", `Esta imagem está a ser usada em ${uses} local(is). Substitua-a antes de eliminar.`);
  await db.media.delete({ where: { id } });
  await deleteFile("public", m.key);
  done("/admin/media", "Ficheiro eliminado.");
}
