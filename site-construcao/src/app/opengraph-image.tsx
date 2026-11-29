import { ImageResponse } from "next/og";

export const alt = "Construção civil e acabamentos de interiores de alto padrão";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#111111", padding: 80, color: "#F8F6F2" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, color: "#B89B62", fontSize: 22, letterSpacing: 6, textTransform: "uppercase" }}>
          <div style={{ width: 60, height: 2, background: "#B89B62" }} /> Construção · Reabilitação · Interiores
        </div>
        <div style={{ display: "flex", fontSize: 84, lineHeight: 1.05, fontWeight: 300, maxWidth: 950 }}>Construímos espaços. Criamos experiências.</div>
        <div style={{ display: "flex", fontSize: 24, color: "#D8CBB8" }}>Obras de alto padrão em Angola</div>
      </div>
    ),
    size,
  );
}
