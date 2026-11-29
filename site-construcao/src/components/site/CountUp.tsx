"use client";
import { useEffect, useRef, useState } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";

/** Anima números como "+50" ou "100%"; texto sem números fica como está. */
export function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduce = useReducedMotion();
  const m = value.match(/^(\D*)([\d\s.]+)(.*)$/);
  const target = m ? Number(m[2].replace(/[\s.]/g, "")) : NaN;
  const [shown, setShown] = useState(m && !reduce ? `${m[1]}0${m[3]}` : value);

  useEffect(() => {
    if (!m || !inView || reduce || !Number.isFinite(target)) return;
    const controls = animate(0, target, {
      duration: 1.8, ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setShown(`${m[1]}${Math.round(v).toLocaleString("pt-PT")}${m[3]}`),
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);

  return <span ref={ref} className="tabular-nums">{shown}</span>;
}
