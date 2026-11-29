"use server";
import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";
import { db } from "../db";
import { requireUser } from "../auth";
import { str, done, fail } from "./helpers";

const BACK = "/admin/utilizadores";

export async function createUser(fd: FormData) {
  await requireUser("ADMIN");
  const name = str(fd, "name", 120);
  const email = str(fd, "email", 160).toLowerCase();
  const password = String(fd.get("password") ?? "");
  const role = str(fd, "role") === "ADMIN" ? Role.ADMIN : Role.EDITOR;
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail(BACK, "Indique um nome e um email válidos.");
  if (password.length < 10) fail(BACK, "A palavra-passe deve ter pelo menos 10 caracteres.");
  if (await db.user.findUnique({ where: { email } })) fail(BACK, "Já existe um utilizador com esse email.");
  await db.user.create({ data: { name, email, role, passwordHash: await bcrypt.hash(password, 12) } });
  done(BACK, `Utilizador ${email} criado.`);
}

export async function updateUser(fd: FormData) {
  const me = await requireUser("ADMIN");
  const id = str(fd, "id");
  const intent = str(fd, "intent");
  const target = await db.user.findUniqueOrThrow({ where: { id } });
  const admins = await db.user.count({ where: { role: "ADMIN", active: true } });
  const lastAdmin = target.role === "ADMIN" && target.active && admins <= 1;

  if (intent === "toggle") {
    if (id === me.id) fail(BACK, "Não pode desactivar a sua própria conta.");
    if (lastAdmin) fail(BACK, "Tem de existir pelo menos um administrador activo.");
    await db.user.update({ where: { id }, data: { active: !target.active } });
    done(BACK, target.active ? "Utilizador desactivado." : "Utilizador reactivado.");
  }
  if (intent === "role") {
    const role = target.role === "ADMIN" ? Role.EDITOR : Role.ADMIN;
    if (role === "EDITOR" && lastAdmin) fail(BACK, "Tem de existir pelo menos um administrador activo.");
    await db.user.update({ where: { id }, data: { role } });
    done(BACK, `Nível de acesso alterado para ${role === "ADMIN" ? "Administrador" : "Editor"}.`);
  }
  if (intent === "password") {
    const password = String(fd.get("password") ?? "");
    if (password.length < 10) fail(BACK, "A palavra-passe deve ter pelo menos 10 caracteres.");
    await db.user.update({ where: { id }, data: { passwordHash: await bcrypt.hash(password, 12) } });
    done(BACK, "Palavra-passe redefinida.");
  }
  if (intent === "delete") {
    if (id === me.id) fail(BACK, "Não pode eliminar a sua própria conta.");
    if (lastAdmin) fail(BACK, "Tem de existir pelo menos um administrador activo.");
    await db.user.delete({ where: { id } });
    done(BACK, "Utilizador eliminado.");
  }
  fail(BACK, "Acção desconhecida.");
}
