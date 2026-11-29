"use server";
import { RequestStatus } from "@prisma/client";
import { db } from "../db";
import { requireUser } from "../auth";
import { deleteFile } from "../storage";
import { str, done } from "./helpers";

export async function updateRequest(fd: FormData) {
  await requireUser();
  const id = str(fd, "id");
  const s = str(fd, "status");
  const status = (Object.values(RequestStatus) as string[]).includes(s) ? (s as RequestStatus) : undefined;
  await db.quoteRequest.update({ where: { id }, data: { status, notes: str(fd, "notes", 10000) } });
  done(`/admin/pedidos/${id}`, "Pedido actualizado.");
}

export async function deleteRequest(fd: FormData) {
  await requireUser("ADMIN");
  const id = str(fd, "id");
  const req = await db.quoteRequest.findUniqueOrThrow({ where: { id }, include: { attachments: true } });
  await Promise.all(req.attachments.map((a) => deleteFile("private", a.key)));
  await db.quoteRequest.delete({ where: { id } });
  done("/admin/pedidos", `Pedido ${req.reference} eliminado.`);
}
