import { db } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { readFile } from "@/lib/storage";

export const runtime = "nodejs";

/** Descarga privada de anexos: exige sessão válida no painel. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await currentUser())) return new Response("Não autorizado", { status: 401 });
  const { id } = await params;
  const a = await db.quoteAttachment.findUnique({ where: { id } });
  if (!a) return new Response("Não encontrado", { status: 404 });
  const data = await readFile("private", a.key);
  const inline = new URL(req.url).searchParams.has("ver") && a.mimeType.startsWith("image/");
  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": a.mimeType,
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(a.filename)}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
