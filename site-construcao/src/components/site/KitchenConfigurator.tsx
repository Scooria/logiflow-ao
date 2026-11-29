"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Move3d, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import type { KitchenOptions } from "./kitchen-scene";

const FRONTS = [
  { id: "azul", label: "Azul alto-brilho", swatch: "linear-gradient(135deg,#6a83a3,#3c5170)" },
  { id: "branco", label: "Branco alto-brilho", swatch: "linear-gradient(135deg,#ffffff,#e5e1da)" },
  { id: "cinza", label: "Cinza mate", swatch: "linear-gradient(135deg,#a3a19d,#7c7a76)" },
  { id: "madeira", label: "Folha de madeira", swatch: "repeating-linear-gradient(100deg,#9c6d45 0 6px,#7a5232 6px 9px)" },
  { id: "preto", label: "Preto mate", swatch: "linear-gradient(135deg,#3a3a3c,#1d1d1f)" },
] as const;
const TOPS = [
  { id: "marmore", label: "Mármore branco", swatch: "linear-gradient(120deg,#f4f1ec 40%,#9a958f 44%,#f4f1ec 48%)" },
  { id: "granito", label: "Granito preto", swatch: "radial-gradient(circle at 30% 40%,#5a5a5a 1px,transparent 2px),#1c1c1e" },
  { id: "quartzo", label: "Quartzo cinza", swatch: "linear-gradient(135deg,#a9a8a5,#8f8e8b)" },
] as const;
const FLOORS = [
  { id: "marmore", label: "Porcelânico efeito mármore", swatch: "linear-gradient(120deg,#ece9e4 40%,#a8a39d 44%,#ece9e4 48%)" },
  { id: "madeira", label: "Madeira", swatch: "repeating-linear-gradient(90deg,#b07c52 0 8px,#8d5f3a 8px 10px)" },
] as const;

const LABEL = {
  fronts: Object.fromEntries(FRONTS.map((f) => [f.id, f.label])),
  top: Object.fromEntries(TOPS.map((f) => [f.id, f.label])),
  floor: Object.fromEntries(FLOORS.map((f) => [f.id, f.label])),
};

export function describe(o: KitchenOptions) {
  return `Configuração escolhida no configurador 3D: frentes em ${LABEL.fronts[o.fronts].toLowerCase()}, bancada em ${LABEL.top[o.top].toLowerCase()}, pavimento em ${LABEL.floor[o.floor].toLowerCase()}, ${o.led ? "com" : "sem"} iluminação LED sob os armários e ${o.island ? "com" : "sem"} ilha central.`;
}

function Swatches<T extends string>({ title, items, value, onChange }: { title: string; items: ReadonlyArray<{ id: T; label: string; swatch: string }>; value: T; onChange: (v: T) => void }) {
  const current = items.find((i) => i.id === value);
  return (
    <fieldset>
      <legend className="flex w-full items-baseline justify-between text-sm">
        <span className="font-semibold">{title}</span>
        <span className="text-ash-dark">{current?.label}</span>
      </legend>
      <div className="mt-3 flex flex-wrap gap-2.5">
        {items.map((i) => (
          <button key={i.id} type="button" onClick={() => onChange(i.id)} aria-pressed={i.id === value} title={i.label} aria-label={i.label}
            className={cn("h-10 w-10 rounded-full shadow-[inset_0_1px_2px_rgba(0,0,0,0.25)] ring-offset-2 ring-offset-white/0 transition-all duration-300",
              i.id === value ? "scale-110 ring-2 ring-noir" : "ring-1 ring-black/10 hover:scale-105")}
            style={{ background: i.swatch }} />
        ))}
      </div>
    </fieldset>
  );
}

function Switch({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} className="flex w-full items-center justify-between py-1 text-sm font-semibold">
      {label}
      <span className={cn("relative h-7 w-12 rounded-full transition-colors duration-300", on ? "bg-noir" : "bg-noir/15")}>
        <motion.span layout transition={{ type: "spring", stiffness: 500, damping: 32 }} className={cn("absolute top-1 h-5 w-5 rounded-full bg-white shadow", on ? "right-1" : "left-1")} />
      </span>
    </button>
  );
}

/** Configurador 3D de cozinha: escolhas à direita, cena interactiva à esquerda. */
export function KitchenConfigurator() {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<{ update: (o: KitchenOptions) => void; view: (p: "frente" | "ilha" | "topo") => void; dispose: () => void } | null>(null);
  const [opts, setOpts] = useState<KitchenOptions>({ fronts: "azul", top: "marmore", floor: "marmore", led: true, island: true });
  const [state, setState] = useState<"loading" | "ready" | "fallback">("loading");

  useEffect(() => {
    let cancelled = false;
    import("./kitchen-scene").then(({ createKitchen }) => {
      if (cancelled || !host.current) return;
      try {
        const c = document.createElement("canvas");
        if (!(c.getContext("webgl2") || c.getContext("webgl"))) throw new Error("sem WebGL");
        api.current = createKitchen(host.current, opts, () => setState("ready"));
      } catch {
        setState("fallback");
      }
    });
    return () => { cancelled = true; api.current?.dispose(); api.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { api.current?.update(opts); }, [opts]);
  const set = <K extends keyof KitchenOptions>(k: K) => (v: KitchenOptions[K]) => setOpts((o) => ({ ...o, [k]: v }));
  const quote = `/orcamento?servico=${encodeURIComponent("Cozinhas")}&descricao=${encodeURIComponent(describe(opts))}`;

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_380px]">
      <div className="relative h-[62vh] min-h-[420px] overflow-hidden rounded-5xl bg-[#EAE2D6] lg:h-[78vh]">
        <div ref={host} className="absolute inset-0 cursor-grab active:cursor-grabbing" />
        {state === "loading" && <div className="absolute inset-0 flex items-center justify-center text-sm text-ash-dark">A preparar a cozinha em 3D…</div>}
        {state === "fallback" && <div className="absolute inset-0 flex items-center justify-center p-8 text-center text-ash-dark">O seu navegador não permite visualização 3D. Escolha as opções ao lado e peça o orçamento na mesma.</div>}
        {state === "ready" && (
          <>
            <div className="glass pointer-events-none absolute left-4 top-4 flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium">
              <Move3d size={14} /> Arraste para rodar · role para aproximar
            </div>
            <div className="glass absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-1 rounded-full p-1.5">
              {(["frente", "ilha", "topo"] as const).map((v) => (
                <button key={v} type="button" onClick={() => api.current?.view(v)} className="rounded-full px-4 py-2 text-sm font-medium transition-colors hover:bg-white/70">{v === "topo" ? "Vista de cima" : `Vista ${v === "ilha" ? "da ilha" : "de frente"}`}</button>
              ))}
            </div>
          </>
        )}
      </div>

      <aside className="glass flex flex-col gap-6 rounded-5xl p-6 sm:p-8" aria-label="Opções da cozinha">
        <div>
          <p className="label text-gold-dark">Configurador 3D</p>
          <h2 className="headline mt-2 text-3xl">Desenhe a sua cozinha.</h2>
          <p className="mt-2 text-sm text-ash-dark">Ilustração das opções de acabamento. O projecto final é feito à medida do seu espaço.</p>
        </div>
        <Swatches title="Frentes" items={FRONTS} value={opts.fronts} onChange={set("fronts")} />
        <Swatches title="Bancada" items={TOPS} value={opts.top} onChange={set("top")} />
        <Swatches title="Pavimento" items={FLOORS} value={opts.floor} onChange={set("floor")} />
        <div className="space-y-2 border-t border-white/70 pt-4">
          <Switch label="Iluminação LED sob os armários" on={opts.led} onChange={set("led")} />
          <Switch label="Ilha central com bancos" on={opts.island} onChange={set("island")} />
        </div>
        <div className="mt-auto flex flex-col gap-2">
          <Link href={quote} className="btn-dark w-full">Pedir orçamento desta cozinha</Link>
          <button type="button" onClick={() => setOpts({ fronts: "azul", top: "marmore", floor: "marmore", led: true, island: true })} className="btn-glass w-full"><RotateCcw size={15} /> Repor</button>
        </div>
      </aside>
    </div>
  );
}
