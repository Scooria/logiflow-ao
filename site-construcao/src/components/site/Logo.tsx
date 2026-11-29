/** Logótipo Mais Conforto (círculo dourado com as duas palavras), em SVG. */
export function Logo({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  const ink = tone === "dark" ? "#1E1B17" : "#FFFFFF";
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label="Mais Conforto">
      <circle cx="60" cy="60" r="55" fill="none" stroke="#C2A15A" strokeWidth="2.5" />
      <text x="60" y="52" textAnchor="middle" fontFamily="var(--font-sans), Arial, sans-serif" fontWeight="700" fontSize="19" letterSpacing="1.5" fill="#C2A15A">MAIS</text>
      <line x1="24" y1="60" x2="96" y2="60" stroke="#C2A15A" strokeWidth="1.5" />
      <text x="60" y="80" textAnchor="middle" fontFamily="var(--font-sans), Arial, sans-serif" fontWeight="700" fontSize="15.5" letterSpacing="0.8" fill={ink}>CONFORTO</text>
      <line x1="24" y1="88" x2="96" y2="88" stroke="#C2A15A" strokeWidth="1.5" />
    </svg>
  );
}
