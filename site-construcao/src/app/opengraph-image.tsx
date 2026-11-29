import { ImageResponse } from "next/og";

export const alt = "Mais Conforto: interiores e construção em Luanda";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#EFE8DD", padding: 80, color: "#1E1B17" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, color: "#8A6A2C", fontSize: 22, letterSpacing: 6, textTransform: "uppercase" }}>
          <div style={{ width: 60, height: 2, background: "#C2A15A" }} /> Mais Conforto · Interiores e Construção
        </div>
        <div style={{ display: "flex", fontSize: 88, lineHeight: 1.02, fontWeight: 700, letterSpacing: -3, maxWidth: 950 }}>Transformamos espaços. Criamos ambientes.</div>
        <div style={{ display: "flex", fontSize: 24, color: "#5C544A" }}>Kilamba, Luanda · Angola</div>
      </div>
    ),
    size,
  );
}
