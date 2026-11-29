"use client";
import { motion, useReducedMotion } from "framer-motion";

/** Transição entre páginas: entrada suave. (Sem filtros, para não afectar elementos fixos como a galeria ampliada.) */
export default function Template({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  if (reduce) return <>{children}</>;
  return (
    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}>
      {children}
    </motion.div>
  );
}
