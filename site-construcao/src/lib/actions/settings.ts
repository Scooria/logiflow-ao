"use server";
import { db } from "../db";
import { requireUser } from "../auth";
import { str, bool, done, fail } from "./helpers";

export async function saveCompany(fd: FormData) {
  await requireUser("ADMIN");
  const companyName = str(fd, "companyName", 120);
  if (!companyName) fail("/admin/empresa", "O nome da empresa é obrigatório.");
  const url = (k: string) => {
    const v = str(fd, k, 300);
    return v && !/^https:\/\//.test(v) ? fail("/admin/empresa", `O endereço de ${k} deve começar por https://`) : v;
  };
  await db.siteSettings.update({
    where: { id: 1 },
    data: {
      companyName, legalName: str(fd, "legalName", 160), tagline: str(fd, "tagline", 120),
      phone: str(fd, "phone", 40), whatsapp: str(fd, "whatsapp", 40), email: str(fd, "email", 160),
      address: str(fd, "address", 240), city: str(fd, "city", 80), country: str(fd, "country", 80),
      mapsQuery: str(fd, "mapsQuery", 240), openingHours: str(fd, "openingHours", 160), contactPeople: str(fd, "contactPeople", 1000),
      instagram: url("instagram"), linkedin: url("linkedin"), facebook: url("facebook"),
      seoTitle: str(fd, "seoTitle", 160), seoDescription: str(fd, "seoDescription", 300), seoKeywords: str(fd, "seoKeywords", 600),
      demoMode: bool(fd, "demoMode"),
    },
  });
  done("/admin/empresa", "Informações da empresa guardadas.");
}
