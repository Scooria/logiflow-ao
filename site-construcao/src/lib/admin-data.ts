import "server-only";
import { db } from "./db";

/** Lista leve da biblioteca para os campos de imagem do painel. */
export function mediaOptions() {
  return db.media.findMany({ orderBy: { createdAt: "desc" }, select: { id: true, key: true, alt: true, filename: true, mimeType: true }, take: 500 });
}
