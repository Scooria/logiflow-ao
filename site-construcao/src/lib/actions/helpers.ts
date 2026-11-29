import "server-only";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { storePublicImage, isFile, UploadError } from "../uploads";

export function str(fd: FormData, k: string, max = 10000) {
  return String(fd.get(k) ?? "").trim().slice(0, max);
}
export function bool(fd: FormData, k: string) {
  return fd.get(k) === "on" || fd.get(k) === "true";
}
export function int(fd: FormData, k: string) {
  const n = parseInt(String(fd.get(k) ?? ""), 10);
  return Number.isFinite(n) ? n : null;
}

/** Redirecciona com mensagem de sucesso ou erro, mostrada pelo componente Flash. */
export function done(path: string, ok: string): never {
  revalidatePath("/", "layout");
  redirect(`${path}${path.includes("?") ? "&" : "?"}ok=${encodeURIComponent(ok)}`);
}
export function fail(path: string, erro: string): never {
  redirect(`${path}${path.includes("?") ? "&" : "?"}erro=${encodeURIComponent(erro)}`);
}

/**
 * Campo de imagem do painel: um ficheiro novo em `${field}File` tem prioridade;
 * caso contrário usa o id escolhido na biblioteca em `${field}Id` ("" = sem imagem).
 */
export async function resolveImage(fd: FormData, field: string, alt: string, back: string) {
  const file = fd.get(`${field}File`);
  if (isFile(file)) {
    try {
      return (await storePublicImage(file, alt)).id;
    } catch (e) {
      fail(back, e instanceof UploadError ? e.message : "Não foi possível processar a imagem.");
    }
  }
  const id = str(fd, `${field}Id`);
  return id || null;
}
