import "server-only";
import sharp from "sharp";
import { db } from "./db";
import { newKey, saveFile } from "./storage";

export const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 60 * 1024 * 1024;
export const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;

type Kind = "jpeg" | "png" | "webp" | "pdf" | "mp4" | null;

/** Identifica o tipo real do ficheiro pelos primeiros bytes (não confia na extensão). */
export function sniff(buf: Buffer): Kind {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpeg";
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") return "webp";
  if (buf.toString("ascii", 0, 5) === "%PDF-") return "pdf";
  if (buf.toString("ascii", 4, 8) === "ftyp") return "mp4";
  return null;
}

export class UploadError extends Error {}

/** Converte a imagem para WebP optimizado (máx. 2400 px), remove metadados e regista-a. */
export async function storePublicImage(file: File, alt = "", isDemo = false) {
  if (file.size > MAX_IMAGE_BYTES) throw new UploadError(`"${file.name}" excede 15 MB.`);
  const buf = Buffer.from(await file.arrayBuffer());
  const kind = sniff(buf);
  if (kind !== "jpeg" && kind !== "png" && kind !== "webp") {
    throw new UploadError(`"${file.name}" não é uma imagem JPG, PNG ou WebP.`);
  }
  return storeImageBuffer(buf, file.name, alt, isDemo);
}

export async function storeImageBuffer(buf: Buffer, filename: string, alt = "", isDemo = false) {
  const out = await sharp(buf)
    .rotate()
    .resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true });
  const key = newKey("webp");
  await saveFile("public", key, out.data);
  return db.media.create({
    data: {
      key,
      filename: filename.replace(/\.[^.]+$/, "") + ".webp",
      mimeType: "image/webp",
      size: out.info.size,
      width: out.info.width,
      height: out.info.height,
      alt,
      isDemo,
    },
  });
}

export async function storePublicVideo(file: File, alt = "") {
  if (file.size > MAX_VIDEO_BYTES) throw new UploadError(`"${file.name}" excede 60 MB.`);
  const buf = Buffer.from(await file.arrayBuffer());
  if (sniff(buf) !== "mp4") throw new UploadError(`"${file.name}" não é um vídeo MP4.`);
  const key = newKey("mp4");
  await saveFile("public", key, buf);
  return db.media.create({
    data: { key, filename: file.name, mimeType: "video/mp4", size: buf.length, alt },
  });
}

/** Guarda um anexo de pedido (imagem ou PDF) na área privada. Imagens são normalizadas. */
export async function storeAttachment(file: File) {
  if (file.size > MAX_ATTACHMENT_BYTES) throw new UploadError(`"${file.name}" excede 10 MB.`);
  const buf = Buffer.from(await file.arrayBuffer());
  const kind = sniff(buf);
  const base = file.name.replace(/[^\w.\- ]+/g, "_").slice(0, 120) || "anexo";
  if (kind === "pdf") {
    const key = newKey("pdf");
    await saveFile("private", key, buf);
    return { key, filename: base, mimeType: "application/pdf", size: buf.length };
  }
  if (kind === "jpeg" || kind === "png" || kind === "webp") {
    const out = await sharp(buf).rotate().resize({ width: 3000, height: 3000, fit: "inside", withoutEnlargement: true }).jpeg({ quality: 88 }).toBuffer();
    const key = newKey("jpg");
    await saveFile("private", key, out);
    return { key, filename: base.replace(/\.[^.]+$/, "") + ".jpg", mimeType: "image/jpeg", size: out.length };
  }
  throw new UploadError(`"${file.name}" não é um formato aceite (JPG, PNG, WebP ou PDF).`);
}

/** Ficheiro não vazio vindo de um formulário. */
export function isFile(v: FormDataEntryValue | null): v is File {
  return typeof v === "object" && v !== null && "arrayBuffer" in v && (v as File).size > 0;
}
