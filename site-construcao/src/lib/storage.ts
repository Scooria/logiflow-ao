import "server-only";
import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";

/**
 * Armazenamento em disco. "public" serve imagens e vídeos do site em /media;
 * "private" guarda anexos dos pedidos, acessíveis apenas no painel.
 * Para usar S3 ou outro serviço, substituir estas quatro funções.
 */
export type Area = "public" | "private";

const ROOT = path.resolve(process.env.UPLOAD_DIR || "./storage");

function resolveKey(area: Area, key: string) {
  const base = path.join(ROOT, area);
  const full = path.resolve(base, key);
  if (!full.startsWith(base + path.sep)) throw new Error("Caminho inválido");
  return full;
}

export function newKey(ext: string) {
  const d = new Date();
  const folder = `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}`;
  return `${folder}/${crypto.randomBytes(12).toString("hex")}.${ext}`;
}

export async function saveFile(area: Area, key: string, data: Buffer) {
  const full = resolveKey(area, key);
  await fs.mkdir(path.dirname(full), { recursive: true });
  await fs.writeFile(full, data);
}

export async function readFile(area: Area, key: string) {
  return fs.readFile(resolveKey(area, key));
}

export async function deleteFile(area: Area, key: string) {
  await fs.rm(resolveKey(area, key), { force: true });
}
