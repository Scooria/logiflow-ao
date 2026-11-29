import "server-only";
import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import { db } from "./db";

/**
 * Armazenamento de ficheiros. "public" serve imagens e vídeos do site em /media;
 * "private" guarda anexos dos pedidos, acessíveis apenas no painel.
 *
 * STORAGE_DRIVER=disk (predefinido): ficheiros em UPLOAD_DIR.
 * STORAGE_DRIVER=db: ficheiros na própria base de dados, para alojamentos sem disco persistente.
 */
export type Area = "public" | "private";

const useDb = process.env.STORAGE_DRIVER === "db";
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
  if (useDb) {
    await db.storedFile.upsert({ where: { key: `${area}/${key}` }, create: { key: `${area}/${key}`, area, data: new Uint8Array(data) }, update: { data: new Uint8Array(data) } });
    return;
  }
  const full = resolveKey(area, key);
  await fs.mkdir(path.dirname(full), { recursive: true });
  await fs.writeFile(full, data);
}

export async function readFile(area: Area, key: string): Promise<Buffer> {
  if (useDb) {
    const f = await db.storedFile.findUnique({ where: { key: `${area}/${key}` } });
    if (!f) throw new Error("Ficheiro não encontrado");
    return Buffer.from(f.data);
  }
  return fs.readFile(resolveKey(area, key));
}

export async function deleteFile(area: Area, key: string) {
  if (useDb) {
    await db.storedFile.deleteMany({ where: { key: `${area}/${key}` } });
    return;
  }
  await fs.rm(resolveKey(area, key), { force: true });
}
