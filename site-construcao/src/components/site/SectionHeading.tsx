import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";

export function SectionHeading({
  eyebrow, title, intro, tone = "light", align = "left", className,
}: { eyebrow: string; title: string; intro?: string; tone?: "light" | "dark"; align?: "left" | "center"; className?: string }) {
  const dark = tone === "dark";
  return (
    <Reveal className={cn("max-w-3xl", align === "center" && "mx-auto text-center", className)}>
      <p className={cn("label", dark ? "text-gold-light" : "text-gold-dark")}>{eyebrow}</p>
      <h2 className={cn("headline mt-4 text-4xl sm:text-5xl lg:text-6xl", dark ? "text-ivory-50" : "text-noir")}>{title}</h2>
      {intro && <p className={cn("mt-5 text-lg leading-relaxed sm:text-xl", dark ? "text-ivory/75" : "text-ash-dark")}>{intro}</p>}
    </Reveal>
  );
}
