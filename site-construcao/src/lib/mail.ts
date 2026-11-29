import "server-only";

/** Envia email apenas se o SMTP estiver configurado. Nunca falha o pedido do cliente. */
export async function notifyAdmin(subject: string, text: string) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, SMTP_FROM, NOTIFY_EMAIL } = process.env;
  if (!SMTP_HOST || !NOTIFY_EMAIL) return false;
  try {
    const nodemailer = await import("nodemailer");
    const transport = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT || 587),
      secure: Number(SMTP_PORT) === 465,
      auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASSWORD } : undefined,
    });
    await transport.sendMail({ from: SMTP_FROM || SMTP_USER, to: NOTIFY_EMAIL, subject, text });
    return true;
  } catch (err) {
    console.error("Falha ao enviar notificação por email:", err);
    return false;
  }
}
