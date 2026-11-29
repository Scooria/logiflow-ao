"use client";
import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, FileText, ImageIcon, Paperclip, X } from "lucide-react";
import Link from "next/link";
import { WORK_TYPES, BUDGET_RANGES, MAX_FILES } from "@/lib/options";
import { cn, formatBytes } from "@/lib/utils";

type Errors = Partial<Record<string, string>>;
const MAX_BYTES = 10 * 1024 * 1024;
const ACCEPT = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

export function QuoteForm({ variant, services, defaultService, defaultDescription }: { variant: "ORCAMENTO" | "CONTACTO"; services: string[]; defaultService?: string; defaultDescription?: string }) {
  const full = variant === "ORCAMENTO";
  const formRef = useRef<HTMLFormElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");
  const [reference, setReference] = useState("");
  const [drag, setDrag] = useState(false);

  function addFiles(list: FileList | null) {
    if (!list) return;
    const next = [...files];
    const problems: string[] = [];
    for (const f of Array.from(list)) {
      if (!ACCEPT.includes(f.type)) { problems.push(`${f.name}: formato não aceite`); continue; }
      if (f.size > MAX_BYTES) { problems.push(`${f.name}: excede 10 MB`); continue; }
      if (next.length >= MAX_FILES) { problems.push(`Máximo de ${MAX_FILES} ficheiros`); break; }
      if (!next.some((x) => x.name === f.name && x.size === f.size)) next.push(f);
    }
    setFiles(next);
    setErrors((e) => ({ ...e, files: problems.join(" · ") || undefined }));
  }

  function validate(fd: FormData): Errors {
    const e: Errors = {};
    const v = (k: string) => String(fd.get(k) || "").trim();
    if (v("name").length < 3) e.name = "Indique o seu nome completo.";
    if (!/^[+\d\s().-]{7,30}$/.test(v("phone"))) e.phone = "Indique um número de telefone válido.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("email"))) e.email = "Indique um email válido.";
    if (!v("serviceType")) e.serviceType = "Seleccione o serviço pretendido.";
    if (full && !v("workType")) e.workType = "Seleccione o tipo de obra.";
    if (v("location").length < 2) e.location = "Indique a localização da obra.";
    if (v("description").length < 20) e.description = "Descreva o projecto com pelo menos 20 caracteres.";
    if (!fd.get("consent")) e.consent = "É necessário aceitar a política de privacidade.";
    return e;
  }

  async function onSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const fd = new FormData(ev.currentTarget);
    const e = validate(fd);
    setErrors(e);
    if (Object.keys(e).length) {
      const first = Object.keys(e)[0];
      ev.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    fd.delete("files");
    files.forEach((f) => fd.append("files", f));
    setStatus("sending");
    setMessage("");
    try {
      const res = await fetch("/api/pedidos", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setStatus("error");
        setMessage(data.error || "Não foi possível enviar o pedido.");
        if (data.fieldErrors) setErrors(Object.fromEntries(Object.entries(data.fieldErrors).map(([k, v]) => [k, (v as string[])[0]])));
        return;
      }
      setReference(data.reference);
      setStatus("done");
      window.scrollTo({ top: (formRef.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 120, behavior: "smooth" });
    } catch {
      setStatus("error");
      setMessage("Sem ligação. Verifique a internet e tente novamente.");
    }
  }

  if (status === "done") {
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} className="border border-line bg-white p-8 sm:p-12" role="status">
        <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: "spring", stiffness: 200, damping: 14 }} className="flex h-16 w-16 items-center justify-center rounded-full bg-gold text-noir">
          <Check size={30} />
        </motion.span>
        <h3 className="mt-8 font-display text-4xl font-light">Pedido recebido.</h3>
        <p className="mt-4 max-w-lg text-ash-dark">
          Obrigado. A nossa equipa vai analisar o seu {full ? "pedido de orçamento" : "contacto"} e responder brevemente pelo telefone ou email indicados.
        </p>
        <p className="mt-8 text-xs font-semibold uppercase tracking-[0.16em] text-ash-dark">Referência do pedido</p>
        <p className="mt-2 font-display text-3xl tracking-wide text-gold-dark">{reference}</p>
        <div className="mt-10 flex flex-col gap-4 sm:flex-row">
          <Link href="/projectos" className="btn-dark">Ver projectos</Link>
          <button type="button" className="btn-outline-dark" onClick={() => { setStatus("idle"); setFiles([]); formRef.current?.reset(); }}>
            Enviar outro pedido
          </button>
        </div>
      </motion.div>
    );
  }

  const field = "w-full border-0 border-b border-noir/20 bg-transparent px-0 py-3 text-base text-noir outline-none transition-colors placeholder:text-ash focus:border-gold-dark focus:ring-0";
  const lab = "text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-ash-dark";
  const err = (k: string) => errors[k] && <p id={`${k}-erro`} className="mt-2 text-sm text-red-700">{errors[k]}</p>;
  const aria = (k: string) => ({ "aria-invalid": !!errors[k] || undefined, "aria-describedby": errors[k] ? `${k}-erro` : undefined });

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="grid gap-x-10 gap-y-9 sm:grid-cols-2">
      <input type="hidden" name="source" value={variant} />
      <div className="absolute -left-[9999px]" aria-hidden>
        <label>Website<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>

      <div className="sm:col-span-2">
        <label htmlFor="name" className={lab}>Nome completo *</label>
        <input id="name" name="name" autoComplete="name" className={field} {...aria("name")} />
        {err("name")}
      </div>
      <div>
        <label htmlFor="phone" className={lab}>Telefone *</label>
        <input id="phone" name="phone" type="tel" autoComplete="tel" placeholder="+244" className={field} {...aria("phone")} />
        {err("phone")}
      </div>
      <div>
        <label htmlFor="email" className={lab}>E-mail *</label>
        <input id="email" name="email" type="email" autoComplete="email" className={field} {...aria("email")} />
        {err("email")}
      </div>
      <div>
        <label htmlFor="serviceType" className={lab}>Serviço pretendido *</label>
        <select id="serviceType" name="serviceType" defaultValue={defaultService ?? ""} className={cn(field, "cursor-pointer")} {...aria("serviceType")}>
          <option value="" disabled>Seleccione</option>
          {services.map((s) => <option key={s}>{s}</option>)}
          <option>Outro</option>
        </select>
        {err("serviceType")}
      </div>
      {full ? (
        <div>
          <label htmlFor="workType" className={lab}>Tipo de obra *</label>
          <select id="workType" name="workType" defaultValue="" className={cn(field, "cursor-pointer")} {...aria("workType")}>
            <option value="" disabled>Seleccione</option>
            {WORK_TYPES.map((s) => <option key={s}>{s}</option>)}
          </select>
          {err("workType")}
        </div>
      ) : (
        <div>
          <label htmlFor="location" className={lab}>Localização da obra *</label>
          <input id="location" name="location" placeholder="Ex.: Talatona, Luanda" className={field} {...aria("location")} />
          {err("location")}
        </div>
      )}
      {full && (
        <>
          <div>
            <label htmlFor="location" className={lab}>Localização da obra *</label>
            <input id="location" name="location" placeholder="Ex.: Talatona, Luanda" className={field} {...aria("location")} />
            {err("location")}
          </div>
          <div>
            <label htmlFor="area" className={lab}>Dimensão aproximada</label>
            <input id="area" name="area" placeholder="Ex.: 450 m² ou lote de 1 000 m²" className={field} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="budget" className={lab}>Orçamento estimado (opcional)</label>
            <select id="budget" name="budget" defaultValue="" className={cn(field, "cursor-pointer")}>
              <option value="">Prefiro não indicar</option>
              {BUDGET_RANGES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
        </>
      )}
      <div className="sm:col-span-2">
        <label htmlFor="description" className={lab}>Descrição do projecto *</label>
        <textarea id="description" name="description" rows={5} defaultValue={defaultDescription} placeholder="O que pretende construir ou renovar, prazos desejados e o que é mais importante para si." className={cn(field, "resize-y")} {...aria("description")} />
        {err("description")}
      </div>

      <div className="sm:col-span-2">
        <span className={lab}>Fotografias, plantas ou documentos</span>
        <label
          htmlFor="files"
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); addFiles(e.dataTransfer.files); }}
          className={cn("mt-3 flex cursor-pointer flex-col items-center justify-center gap-3 border border-dashed px-6 py-10 text-center transition-colors", drag ? "border-gold bg-gold/10" : "border-noir/25 hover:border-gold-dark")}
        >
          <Paperclip size={22} className="text-gold-dark" />
          <span className="text-sm">Arraste os ficheiros ou <span className="underline">escolha no dispositivo</span></span>
          <span className="text-xs text-ash-dark">JPG, PNG, WebP ou PDF · até 10 MB cada · máximo {MAX_FILES} ficheiros</span>
          <input id="files" type="file" multiple accept=".jpg,.jpeg,.png,.webp,.pdf" className="sr-only" onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
        </label>
        {err("files")}
        <AnimatePresence>
          {files.length > 0 && (
            <motion.ul initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 divide-y divide-line border border-line bg-white">
              {files.map((f, i) => (
                <li key={f.name + f.size} className="flex items-center gap-3 px-4 py-3 text-sm">
                  {f.type === "application/pdf" ? <FileText size={16} className="text-gold-dark" /> : <ImageIcon size={16} className="text-gold-dark" />}
                  <span className="flex-1 truncate">{f.name}</span>
                  <span className="text-xs text-ash-dark">{formatBytes(f.size)}</span>
                  <button type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))} className="p-1 hover:text-red-700" aria-label={`Remover ${f.name}`}><X size={16} /></button>
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>

      <div className="sm:col-span-2">
        <label className="flex items-start gap-3 text-sm text-ash-dark">
          <input type="checkbox" name="consent" className="mt-1 h-4 w-4 accent-noir" {...aria("consent")} />
          <span>Aceito que os meus dados sejam usados para responder a este pedido, de acordo com a <Link href="/privacidade" className="underline hover:text-gold-dark">política de privacidade</Link>.</span>
        </label>
        {err("consent")}
      </div>

      <div className="flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-ash-dark">* Campos obrigatórios</p>
        <button type="submit" disabled={status === "sending"} className="btn-dark min-w-[240px] disabled:opacity-60">
          {status === "sending" ? "A enviar…" : full ? "Enviar pedido de orçamento" : "Enviar mensagem"}
        </button>
      </div>
      {status === "error" && <p role="alert" className="border-l-2 border-red-700 bg-red-50 px-4 py-3 text-sm text-red-800 sm:col-span-2">{message}</p>}
    </form>
  );
}
