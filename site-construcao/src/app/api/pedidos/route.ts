import { NextResponse } from "next/server";
import crypto from "crypto";
import { db } from "@/lib/db";
import { requestSchema, MAX_FILES } from "@/lib/validation";
import { storeAttachment, isFile, UploadError } from "@/lib/uploads";
import { deleteFile } from "@/lib/storage";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { notifyAdmin } from "@/lib/mail";
import { siteUrl } from "@/lib/seo";

export const runtime = "nodejs";

function reference() {
  return `PED-${new Date().getFullYear()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}

export async function POST(req: Request) {
  const ip = clientIp(req.headers);
  const limit = rateLimit(`pedido:${ip}`, 5, 10 * 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json({ ok: false, error: "Recebemos vários pedidos seguidos. Tente novamente dentro de alguns minutos." }, { status: 429 });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ ok: false, error: "Pedido inválido." }, { status: 400 });
  }

  // Campo-armadilha para robots: invisível para pessoas.
  if (String(form.get("website") || "").length > 0) {
    return NextResponse.json({ ok: true, reference: reference() });
  }

  const raw = Object.fromEntries(["source", "name", "phone", "email", "serviceType", "workType", "location", "area", "budget", "description", "consent"].map((k) => [k, form.get(k) ?? undefined]));
  const parsed = requestSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;
    return NextResponse.json({ ok: false, error: "Verifique os campos assinalados.", fieldErrors }, { status: 422 });
  }

  const files = form.getAll("files").filter(isFile);
  if (files.length > MAX_FILES) {
    return NextResponse.json({ ok: false, error: `Pode anexar no máximo ${MAX_FILES} ficheiros.` }, { status: 422 });
  }

  const stored: Awaited<ReturnType<typeof storeAttachment>>[] = [];
  try {
    for (const f of files) stored.push(await storeAttachment(f));
  } catch (err) {
    await Promise.all(stored.map((s) => deleteFile("private", s.key)));
    const msg = err instanceof UploadError ? err.message : "Não foi possível processar os anexos.";
    return NextResponse.json({ ok: false, error: msg }, { status: 422 });
  }

  const { consent: _consent, ...data } = parsed.data;
  let ref = reference();
  for (let i = 0; i < 3 && (await db.quoteRequest.findUnique({ where: { reference: ref } })); i++) ref = reference();

  const created = await db.quoteRequest.create({
    data: { ...data, reference: ref, ip, attachments: { create: stored } },
  });

  void notifyAdmin(
    `Novo pedido ${created.reference}: ${data.serviceType}`,
    [
      `Referência: ${created.reference}`,
      `Origem: ${data.source === "ORCAMENTO" ? "Pedido de orçamento" : "Formulário de contacto"}`,
      `Nome: ${data.name}`, `Telefone: ${data.phone}`, `Email: ${data.email}`,
      `Serviço: ${data.serviceType}`, data.workType ? `Tipo de obra: ${data.workType}` : null,
      `Localização: ${data.location}`, data.area ? `Dimensão: ${data.area}` : null, data.budget ? `Orçamento: ${data.budget}` : null,
      "", data.description, "",
      `Anexos: ${stored.length}`, `Ver no painel: ${siteUrl}/admin/pedidos/${created.id}`,
    ].filter((l) => l !== null).join("\n"),
  );

  return NextResponse.json({ ok: true, reference: created.reference });
}
