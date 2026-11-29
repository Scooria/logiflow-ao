import { z } from "zod";

export { WORK_TYPES, BUDGET_RANGES, MAX_FILES } from "./options";

const text = (min: number, max: number, msg: string) => z.string().trim().min(min, msg).max(max, "Texto demasiado longo.");

export const requestSchema = z.object({
  source: z.enum(["ORCAMENTO", "CONTACTO"]),
  name: text(3, 120, "Indique o seu nome completo."),
  phone: z.string().trim().min(7, "Indique um número de telefone válido.").max(30).regex(/^[+\d\s().-]+$/, "Indique um número de telefone válido."),
  email: z.string().trim().email("Indique um email válido.").max(160),
  serviceType: text(2, 120, "Seleccione o serviço pretendido."),
  workType: z.string().trim().max(120).default(""),
  location: text(2, 160, "Indique a localização da obra."),
  area: z.string().trim().max(40).default(""),
  budget: z.string().trim().max(80).default(""),
  description: text(20, 5000, "Descreva o projecto com pelo menos 20 caracteres."),
  consent: z.literal("on", { errorMap: () => ({ message: "É necessário aceitar a política de privacidade." }) }),
});
