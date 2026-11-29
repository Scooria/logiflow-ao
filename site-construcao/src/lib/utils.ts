import type { ProjectStatus, RequestStatus } from "@prisma/client";

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function slugify(input: string) {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export const projectStatusLabel: Record<ProjectStatus, string> = {
  EM_PROJECTO: "Em projecto",
  EM_EXECUCAO: "Em execução",
  CONCLUIDO: "Concluído",
};

export const requestStatusLabel: Record<RequestStatus, string> = {
  NOVO: "Novo",
  EM_ANALISE: "Em análise",
  RESPONDIDO: "Respondido",
  ARQUIVADO: "Arquivado",
};

export function formatDate(d: Date, withTime = false) {
  return new Intl.DateTimeFormat("pt-PT", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
    timeZone: "Africa/Luanda",
  }).format(d);
}

export function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

export function lines(text: string) {
  return text.split("\n").map((l) => l.trim()).filter(Boolean);
}

export function paragraphs(text: string) {
  return text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
}

/** Número em formato internacional só com dígitos, para links wa.me e tel:. */
export function digits(phone: string) {
  return phone.replace(/[^\d]/g, "");
}

export function mediaUrl(key: string) {
  return `/media/${key}`;
}
