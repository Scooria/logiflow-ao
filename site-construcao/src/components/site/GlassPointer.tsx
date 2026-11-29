"use client";
import { useEffect } from "react";

/** Faz o reflexo de todos os elementos .glass seguir o cursor (um único ouvinte para a página). */
export function GlassPointer() {
  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    let last: HTMLElement | null = null;
    const onMove = (e: PointerEvent) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>(".glass");
      if (last && last !== el) { last.style.removeProperty("--gx"); last.style.removeProperty("--gy"); }
      last = el ?? null;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--gx", `${((e.clientX - r.left) / r.width) * 100}%`);
      el.style.setProperty("--gy", `${((e.clientY - r.top) / r.height) * 100}%`);
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => document.removeEventListener("pointermove", onMove);
  }, []);
  return null;
}
