"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

const STAGES = [
  { t: 0, title: "Terreno", text: "Levantamento topográfico, implantação e marcação da obra no terreno." },
  { t: 0.12, title: "Fundações", text: "Sapatas e laje térrea dimensionadas a partir do estudo geotécnico." },
  { t: 0.28, title: "Estrutura", text: "Pilares, vigas e lajes em betão armado, piso a piso, com consolas." },
  { t: 0.56, title: "Envolvente", text: "Paredes, caixilharia de alto desempenho, vidro e ripado em madeira." },
  { t: 0.7, title: "Acabamentos", text: "Pavimentos, pedra natural, iluminação, piscina e arranjos exteriores." },
  { t: 0.88, title: "Entrega", text: "Inspecção final, dossier técnico e entrega das chaves." },
];

/**
 * Secção "scroll 3D": ao descer a página, a moradia é construída etapa a etapa.
 * Sem WebGL, ou com movimento reduzido, mostra as etapas sem a cena.
 */
export function Construction3D() {
  const section = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState(0);
  const [mode, setMode] = useState<"loading" | "3d" | "fallback">("loading");

  useEffect(() => {
    const el = section.current;
    if (!el || !host.current) return;
    let dispose: (() => void) | undefined;
    let cancelled = false;

    const progress = () => {
      const r = el.getBoundingClientRect();
      const total = el.offsetHeight - window.innerHeight;
      return total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
    };
    const onScroll = () => {
      const p = progress();
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      let i = 0;
      while (i < STAGES.length - 1 && p >= STAGES[i + 1].t) i++;
      setStage(i);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    import("./construction-scene").then(({ createScene, webglAvailable }) => {
      if (cancelled || !host.current) return;
      if (!webglAvailable()) { setMode("fallback"); return; }
      try {
        dispose = createScene(host.current, progress);
        setMode("3d");
      } catch {
        setMode("fallback");
      }
    });
    return () => { cancelled = true; window.removeEventListener("scroll", onScroll); dispose?.(); };
  }, []);

  return (
    <section ref={section} aria-labelledby="obra-3d-titulo" className={cn("relative text-noir", mode === "fallback" ? "" : "h-[480vh]")}>
      <div className={cn("overflow-hidden", mode === "fallback" ? "py-24" : "sticky top-0 h-[100svh]")}>
        <div ref={host} className={cn("absolute inset-0", mode === "fallback" && "hidden")} />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-2/5 bg-gradient-to-b from-ivory/90 to-transparent lg:inset-y-0 lg:left-0 lg:h-auto lg:w-1/2 lg:bg-gradient-to-r lg:from-ivory/85 lg:via-ivory/30" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-ivory to-transparent" />

        <div className="container-site relative flex h-full flex-col justify-between py-24 lg:py-28">
          <div className="max-w-md">
            <p className="label text-gold-dark">Do terreno à entrega</p>
            <h2 id="obra-3d-titulo" className="headline mt-4 text-4xl sm:text-6xl">
              Veja a obra ganhar forma.
            </h2>
            <p className="mt-4 hidden text-base leading-relaxed text-ash-dark sm:block">
              {mode === "fallback" ? "As seis grandes fases de uma construção de raiz." : "Continue a descer a página para acompanhar a construção de uma moradia, fase a fase."}
            </p>
          </div>

          <div className="glass max-w-md rounded-4xl p-5 sm:p-6">
            <ol className="space-y-1" aria-live="polite">
              {STAGES.map((s, i) => {
                const active = mode === "fallback" || i === stage;
                return (
                  <li key={s.title} className={cn("border-l py-2 pl-5 transition-all duration-700 ease-cinematic", active ? "border-gold-dark" : "hidden border-noir/10 sm:block")}>
                    <p className={cn("flex items-baseline gap-3 font-semibold tracking-tight transition-all duration-700", active ? "text-2xl text-noir sm:text-[1.7rem]" : "text-base text-noir/40")}>
                      <span className="text-sm text-gold-dark">{String(i + 1).padStart(2, "0")}</span>{s.title}
                    </p>
                    <p className={cn("overflow-hidden text-sm leading-relaxed text-ash-dark transition-all duration-700", active ? "mt-1 max-h-24 opacity-100" : "max-h-0 opacity-0")}>{s.text}</p>
                  </li>
                );
              })}
            </ol>
            {mode !== "fallback" && (
              <div className="mt-5 h-[3px] w-full overflow-hidden rounded-full bg-noir/10" aria-hidden>
                <div ref={bar} className="h-full origin-left rounded-full bg-gold" style={{ transform: "scaleX(0)" }} />
              </div>
            )}
            <Link href="/processo" className="link-line mt-5">Conhecer o processo completo</Link>
          </div>
        </div>
        {mode === "3d" && (
          <span className="glass absolute bottom-6 right-5 hidden rounded-full px-3 py-1.5 text-xs font-medium sm:inline-flex">Modelo 3D ilustrativo</span>
        )}
      </div>
    </section>
  );
}
