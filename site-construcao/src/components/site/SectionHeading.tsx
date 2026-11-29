import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";

export function SectionHeading({
  eyebrow, title, intro, tone = "light", align = "left", className,
}: { eyebrow: string; title: string; intro?: string; tone?: "light" | "dark"; align?: "left" | "center"; className?: string }) {
  const dark = tone === "dark";
  return (
    <Reveal className={cn("max-w-3xl", align === "center" && "mx-auto text-center", className)}>
      <p className={cn("label flex items-center gap-4", dark ? "text-gold" : "text-gold-dark", align === "center" && "justify-center")}>
        <span className={cn("h-px w-10", dark ? "bg-gold" : "bg-gold-dark")} aria-hidden />
        {eyebrow}
      </p>
      <h2 className={cn("mt-6 font-display text-4xl font-light leading-[1.05] sm:text-5xl lg:text-[3.6rem]", dark ? "text-ivory" : "text-noir")}>
        {title}
      </h2>
      {intro && (
        <p className={cn("mt-6 text-base leading-relaxed sm:text-lg", dark ? "text-ivory/70" : "text-ash-dark")}>{intro}</p>
      )}
    </Reveal>
  );
}
