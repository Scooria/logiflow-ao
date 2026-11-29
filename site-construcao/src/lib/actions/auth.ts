"use server";
import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "../db";
import { createSession, destroySession, requireUser } from "../auth";
import { rateLimit, clientIp } from "../rate-limit";
import { str, done, fail } from "./helpers";

export async function login(_prev: { error?: string; email?: string } | undefined, fd: FormData) {
  const ip = clientIp(await headers());
  const email = str(fd, "email", 160).toLowerCase();
  const password = String(fd.get("password") ?? "");
  const rl = rateLimit(`login:${ip}`, 8, 15 * 60 * 1000);
  if (!rl.ok) return { error: `Demasiadas tentativas. Aguarde ${Math.ceil(rl.retryAfter / 60)} minutos.`, email };

  const user = await db.user.findUnique({ where: { email } });
  // Compara sempre, para não revelar se o email existe.
  const ok = await bcrypt.compare(password, user?.passwordHash ?? "$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinv");
  if (!user || !ok || !user.active) return { error: "Email ou palavra-passe incorrectos.", email };

  await db.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await createSession(user);
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

export async function changeOwnPassword(fd: FormData) {
  const me = await requireUser();
  const current = String(fd.get("current") ?? "");
  const next = String(fd.get("next") ?? "");
  const confirm = String(fd.get("confirm") ?? "");
  const user = await db.user.findUniqueOrThrow({ where: { id: me.id } });
  if (!(await bcrypt.compare(current, user.passwordHash))) fail("/admin/conta", "A palavra-passe actual está incorrecta.");
  if (next.length < 10) fail("/admin/conta", "A nova palavra-passe deve ter pelo menos 10 caracteres.");
  if (next !== confirm) fail("/admin/conta", "As palavras-passe não coincidem.");
  await db.user.update({ where: { id: me.id }, data: { passwordHash: await bcrypt.hash(next, 12) } });
  done("/admin/conta", "Palavra-passe alterada.");
}
