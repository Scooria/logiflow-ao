import { cn } from "@/lib/utils";

type Base = { label: string; name: string; hint?: string; className?: string };

export function Field({ label, name, hint, className, ...rest }: Base & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={className}>
      <label htmlFor={name} className="adm-label">{label}</label>
      <input id={name} name={name} className="adm-input" {...rest} />
      {hint && <p className="mt-1.5 text-xs text-ash-dark">{hint}</p>}
    </div>
  );
}

export function TextArea({ label, name, hint, className, rows = 4, ...rest }: Base & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <div className={className}>
      <label htmlFor={name} className="adm-label">{label}</label>
      <textarea id={name} name={name} rows={rows} className="adm-input resize-y leading-relaxed" {...rest} />
      {hint && <p className="mt-1.5 text-xs text-ash-dark">{hint}</p>}
    </div>
  );
}

export function Select({ label, name, hint, className, children, ...rest }: Base & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className={className}>
      <label htmlFor={name} className="adm-label">{label}</label>
      <select id={name} name={name} className="adm-input" {...rest}>{children}</select>
      {hint && <p className="mt-1.5 text-xs text-ash-dark">{hint}</p>}
    </div>
  );
}

export function Toggle({ label, name, defaultChecked, hint }: { label: string; name: string; defaultChecked?: boolean; hint?: string }) {
  return (
    <label className="flex items-start gap-3 text-sm">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="mt-0.5 h-4 w-4 accent-noir" />
      <span><span className="font-medium">{label}</span>{hint && <span className="block text-xs text-ash-dark">{hint}</span>}</span>
    </label>
  );
}

export function PageTitle({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-4xl font-light">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-ash-dark">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Flash({ ok, erro }: { ok?: string; erro?: string }) {
  if (!ok && !erro) return null;
  return (
    <p role={erro ? "alert" : "status"} className={cn("mb-6 border-l-2 px-4 py-3 text-sm", erro ? "border-red-700 bg-red-50 text-red-800" : "border-emerald-700 bg-emerald-50 text-emerald-900")}>
      {erro || ok}
    </p>
  );
}

export function Badge({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "gold" | "green" | "red" | "blue" }) {
  const tones = {
    neutral: "bg-ivory-200 text-noir", gold: "bg-gold/20 text-gold-dark", green: "bg-emerald-50 text-emerald-800",
    red: "bg-red-50 text-red-800", blue: "bg-sky-50 text-sky-800",
  };
  return <span className={cn("inline-block px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.08em]", tones[tone])}>{children}</span>;
}
