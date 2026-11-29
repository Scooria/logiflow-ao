import { readFile } from "@/lib/storage";

export const runtime = "nodejs";

const TYPES: Record<string, string> = { webp: "image/webp", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", mp4: "video/mp4" };

/** Serve ficheiros públicos (imagens e vídeos). Suporta pedidos parciais (Range) para vídeo. */
export async function GET(req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const key = path.join("/");
  const ext = key.split(".").pop()?.toLowerCase() ?? "";
  if (!/^[\w/.-]+$/.test(key) || key.includes("..") || !TYPES[ext]) return new Response("Não encontrado", { status: 404 });
  let data: Buffer;
  try {
    data = await readFile("public", key);
  } catch {
    return new Response("Não encontrado", { status: 404 });
  }
  const headers: Record<string, string> = { "Content-Type": TYPES[ext], "Cache-Control": "public, max-age=31536000, immutable", "Accept-Ranges": "bytes" };
  const range = req.headers.get("range")?.match(/bytes=(\d*)-(\d*)/);
  if (range) {
    const size = data.length;
    const start = range[1] ? parseInt(range[1], 10) : size - parseInt(range[2], 10);
    const end = range[1] && range[2] ? Math.min(parseInt(range[2], 10), size - 1) : size - 1;
    if (isNaN(start) || start < 0 || start > end) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
    return new Response(new Uint8Array(data.subarray(start, end + 1)), {
      status: 206,
      headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": String(end - start + 1) },
    });
  }
  return new Response(new Uint8Array(data), { headers: { ...headers, "Content-Length": String(data.length) } });
}
