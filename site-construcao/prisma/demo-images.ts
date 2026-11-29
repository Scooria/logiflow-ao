/**
 * Gera ilustrações arquitectónicas e texturas de materiais para a versão demonstrativa.
 * Todas levam a marca "IMAGEM DEMONSTRATIVA" e são substituídas pelas fotografias reais no painel.
 */
import sharp from "sharp";

const W = 1800;
const H = 1200;

function rng(seed: number) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

const mark = (w: number, h: number) =>
  `<text x="${w - 36}" y="${h - 34}" text-anchor="end" font-family="DejaVu Sans, Arial, sans-serif" font-size="${Math.round(w / 90)}" letter-spacing="5" fill="#F8F6F2" fill-opacity="0.55">IMAGEM DEMONSTRATIVA</text>`;

type Sky = { top: string; mid: string; low: string };
const SKIES: Sky[] = [
  { top: "#1B2433", mid: "#6E5A55", low: "#E2A86A" },
  { top: "#14202E", mid: "#3D4D63", low: "#C9A27A" },
  { top: "#233247", mid: "#8C7A73", low: "#EBC08E" },
  { top: "#101418", mid: "#2E3846", low: "#9A8670" },
];

function sky(id: string, s: Sky) {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s.top}"/><stop offset="0.6" stop-color="${s.mid}"/><stop offset="1" stop-color="${s.low}"/></linearGradient>`;
}

/** Moradia contemporânea ao entardecer, com piscina. */
export function villaSvg(seed: number, w = W, h = H) {
  const r = rng(seed);
  const s = SKIES[seed % SKIES.length];
  const ground = h * 0.7;
  const x0 = w * (0.12 + r() * 0.08);
  const gw = w * (0.62 + r() * 0.12);
  const gh = h * 0.19;
  const ux = x0 + gw * (0.18 + r() * 0.2);
  const uw = gw * (0.68 + r() * 0.15);
  const uh = h * 0.16;
  const uy = ground - gh - uh;
  const slats = Array.from({ length: Math.floor(uw / 22) }, (_, i) => `<rect x="${ux + 30 + i * 22}" y="${uy + 18}" width="7" height="${uh - 36}" fill="#3B2C22"/>`).join("");
  const mullions = Array.from({ length: 7 }, (_, i) => `<rect x="${x0 + 40 + i * ((gw - 80) / 6)}" y="${ground - gh + 24}" width="4" height="${gh - 24}" fill="#1A1A1A"/>`).join("");
  const stars = Array.from({ length: 40 }, () => `<circle cx="${r() * w}" cy="${r() * h * 0.35}" r="${r() * 1.4 + 0.3}" fill="#fff" fill-opacity="${0.2 + r() * 0.5}"/>`).join("");
  const palms = Array.from({ length: 3 }, (_, i) => {
    const px = i === 0 ? x0 - 60 : x0 + gw + 50 + i * 60;
    const ph = h * (0.28 + r() * 0.12);
    return `<path d="M${px} ${ground} q 10 ${-ph / 2} ${-6 + r() * 12} ${-ph}" stroke="#141414" stroke-width="9" fill="none"/>` +
      Array.from({ length: 7 }, (_, k) => {
        const a = (k / 7) * Math.PI * 2;
        return `<path d="M${px} ${ground - ph} q ${Math.cos(a) * 60} ${-30 + Math.sin(a) * 20} ${Math.cos(a) * 130} ${50 + Math.sin(a) * 30}" stroke="#141414" stroke-width="6" fill="none"/>`;
      }).join("");
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>${sky("sky", s)}
    <linearGradient id="glow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6D7A0"/><stop offset="1" stop-color="#C98B48"/></linearGradient>
    <linearGradient id="pool" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2E5F6E"/><stop offset="1" stop-color="#112A33"/></linearGradient>
    <linearGradient id="lawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1F2419"/><stop offset="1" stop-color="#0E100C"/></linearGradient>
    <radialGradient id="halo" cx="0.5" cy="1" r="0.8"><stop offset="0" stop-color="#F3C98A" stop-opacity="0.35"/><stop offset="1" stop-color="#F3C98A" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#sky)"/>${stars}
  <path d="M0 ${ground - 60} C ${w * 0.25} ${ground - 140}, ${w * 0.5} ${ground - 50}, ${w * 0.75} ${ground - 110} S ${w} ${ground - 70}, ${w} ${ground - 70} V ${ground} H 0 Z" fill="#1E2430" fill-opacity="0.85"/>
  <rect x="0" y="${ground}" width="${w}" height="${h - ground}" fill="url(#lawn)"/>
  <ellipse cx="${x0 + gw / 2}" cy="${ground}" rx="${gw * 0.75}" ry="${h * 0.22}" fill="url(#halo)"/>
  ${palms}
  <rect x="${x0}" y="${ground - gh}" width="${gw}" height="${gh}" fill="url(#glow)"/>
  <rect x="${x0}" y="${ground - gh}" width="${gw}" height="24" fill="#E9E4DA"/>
  ${mullions}
  <rect x="${x0 + gw * 0.08}" y="${ground - gh * 0.55}" width="${gw * 0.18}" height="${gh * 0.55}" fill="#2B211A" fill-opacity="0.55"/>
  <rect x="${x0 + gw * 0.55}" y="${ground - gh * 0.45}" width="${gw * 0.12}" height="${gh * 0.45}" fill="#2B211A" fill-opacity="0.45"/>
  <rect x="${ux - 30}" y="${uy - 18}" width="${uw + 60}" height="18" fill="#EFEBE3"/>
  <rect x="${ux}" y="${uy}" width="${uw}" height="${uh}" fill="#D9D3C7"/>
  <rect x="${ux + 20}" y="${uy + 14}" width="${uw - 40}" height="${uh - 28}" fill="#5A3E2C"/>
  ${slats}
  <rect x="${ux + uw * 0.62}" y="${uy + 14}" width="${uw * 0.3}" height="${uh - 28}" fill="url(#glow)" fill-opacity="0.9"/>
  <rect x="${x0 - 20}" y="${ground}" width="${gw + 40}" height="16" fill="#CFC8BB"/>
  <rect x="${x0 + gw * 0.05}" y="${ground + 16}" width="${gw * 0.9}" height="${h * 0.1}" fill="url(#pool)"/>
  <rect x="${x0 + gw * 0.05}" y="${ground + 16}" width="${gw * 0.9}" height="${h * 0.1}" fill="url(#glow)" fill-opacity="0.12"/>
  <rect x="${x0}" y="${ground + 16 + h * 0.1}" width="${gw}" height="10" fill="#CFC8BB"/>
  ${mark(w, h)}
</svg>`;
}

/** Edifício de escritórios ou residencial em altura. */
export function buildingSvg(seed: number, residential = false, w = W, h = H) {
  const r = rng(seed);
  const s = SKIES[(seed + 1) % SKIES.length];
  const bx = w * (0.28 + r() * 0.08);
  const bw = w * (0.34 + r() * 0.1);
  const top = h * (0.08 + r() * 0.08);
  const ground = h * 0.86;
  const floors = residential ? 12 : 16;
  const fh = (ground - top) / floors;
  const cols = residential ? 6 : 10;
  const cw = bw / cols;
  let windows = "";
  for (let f = 0; f < floors; f++) {
    for (let c = 0; c < cols; c++) {
      const lit = r() > (residential ? 0.45 : 0.3);
      windows += `<rect x="${bx + c * cw + 5}" y="${top + f * fh + 6}" width="${cw - 10}" height="${fh - 14}" fill="${lit ? "#E8C48C" : "#2A3240"}" fill-opacity="${lit ? 0.55 + r() * 0.4 : 0.9}"/>`;
    }
    windows += `<rect x="${bx - (residential ? 18 : 0)}" y="${top + (f + 1) * fh - 8}" width="${bw + (residential ? 36 : 0)}" height="${residential ? 8 : 4}" fill="#D8D2C6"/>`;
  }
  const side = `<polygon points="${bx + bw},${top} ${bx + bw + w * 0.07},${top + 40} ${bx + bw + w * 0.07},${ground} ${bx + bw},${ground}" fill="#1B2028"/>`;
  const neighbours = Array.from({ length: 6 }, (_, i) => {
    const nx = i < 3 ? i * w * 0.09 : w * 0.72 + (i - 3) * w * 0.09;
    const nh = h * (0.25 + r() * 0.3);
    return `<rect x="${nx}" y="${ground - nh}" width="${w * 0.085}" height="${nh}" fill="#151A22" fill-opacity="0.9"/>`;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>${sky("sky", s)}<linearGradient id="fac" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3A4250"/><stop offset="1" stop-color="#262C36"/></linearGradient></defs>
  <rect width="${w}" height="${h}" fill="url(#sky)"/>${neighbours}
  <rect x="${bx}" y="${top}" width="${bw}" height="${ground - top}" fill="url(#fac)"/>${side}${windows}
  <rect x="${bx - 30}" y="${ground - fh * 1.2}" width="${bw + 60}" height="${fh * 1.2}" fill="#E2B57A" fill-opacity="0.75"/>
  <rect x="0" y="${ground}" width="${w}" height="${h - ground}" fill="#0C0E12"/>
  <rect x="0" y="${ground}" width="${w}" height="6" fill="#B89B62" fill-opacity="0.6"/>
  ${mark(w, h)}
</svg>`;
}

type Room = { wall: string; floor: string; accent: string; kind: "living" | "kitchen" | "bath" | "office" };

/** Interior em perspectiva central: sala, cozinha, casa de banho ou escritório. */
export function interiorSvg(seed: number, room: Room, w = W, h = H) {
  const r = rng(seed);
  const vx = w * (0.45 + r() * 0.1);
  const vy = h * 0.47;
  const bw = w * 0.46;
  const bh = h * 0.42;
  const bl = vx - bw / 2;
  const bt = vy - bh / 2;
  const br = bl + bw;
  const bb = bt + bh;
  const floorLines = Array.from({ length: 13 }, (_, i) => {
    const x = (i / 12) * w * 1.6 - w * 0.3;
    return `<line x1="${bl + (i / 12) * bw}" y1="${bb}" x2="${x}" y2="${h}" stroke="#000" stroke-opacity="0.12" stroke-width="2"/>`;
  }).join("");
  const cross = Array.from({ length: 5 }, (_, i) => {
    const t = (i + 1) / 6;
    const y = bb + (h - bb) * t * t;
    return `<line x1="0" y1="${y}" x2="${w}" y2="${y}" stroke="#000" stroke-opacity="0.08" stroke-width="2"/>`;
  }).join("");
  const win = `<rect x="${bl + bw * 0.12}" y="${bt + bh * 0.1}" width="${bw * 0.76}" height="${bh * 0.72}" fill="url(#view)"/>` +
    Array.from({ length: 4 }, (_, i) => `<rect x="${bl + bw * 0.12 + (i * bw * 0.76) / 3 - 3}" y="${bt + bh * 0.1}" width="6" height="${bh * 0.72}" fill="#1A1A1A"/>`).join("");
  let furniture = "";
  if (room.kind === "living") {
    furniture = `<rect x="${vx - bw * 0.42}" y="${bb - 10}" width="${bw * 0.84}" height="${h * 0.12}" fill="${room.accent}"/>
      <rect x="${vx - bw * 0.42}" y="${bb - 70}" width="${bw * 0.84}" height="70" fill="${room.accent}" fill-opacity="0.85"/>
      <rect x="${vx - bw * 0.2}" y="${bb + h * 0.16}" width="${bw * 0.4}" height="${h * 0.05}" fill="#1C1C1C"/>
      <line x1="${vx}" y1="0" x2="${vx}" y2="${bt + 40}" stroke="#1C1C1C" stroke-width="3"/><circle cx="${vx}" cy="${bt + 52}" r="22" fill="#F2D29A"/>`;
  } else if (room.kind === "kitchen") {
    const doors = Array.from({ length: 6 }, (_, i) => `<rect x="${bl + 8 + i * (bw / 6)}" y="${bt + bh * 0.52}" width="${bw / 6 - 14}" height="${bh * 0.46}" fill="${room.accent}" stroke="#000" stroke-opacity="0.15"/>`).join("");
    furniture = `${doors}<rect x="${bl}" y="${bt + bh * 0.47}" width="${bw}" height="${bh * 0.05}" fill="#EDE8E0"/>
      <polygon points="${vx - bw * 0.35},${bb + h * 0.08} ${vx + bw * 0.35},${bb + h * 0.08} ${vx + bw * 0.45},${bb + h * 0.22} ${vx - bw * 0.45},${bb + h * 0.22}" fill="#F1EDE6"/>
      <rect x="${vx - bw * 0.45}" y="${bb + h * 0.22}" width="${bw * 0.9}" height="${h * 0.12}" fill="#2A2420"/>
      ${[-0.2, 0, 0.2].map((d) => `<line x1="${vx + d * bw}" y1="0" x2="${vx + d * bw}" y2="${bt + 30}" stroke="#1C1C1C" stroke-width="2"/><rect x="${vx + d * bw - 16}" y="${bt + 30}" width="32" height="22" fill="#B89B62"/>`).join("")}`;
  } else if (room.kind === "bath") {
    furniture = `<rect x="${bl + bw * 0.15}" y="${bt + bh * 0.55}" width="${bw * 0.7}" height="${bh * 0.12}" fill="#F3EFE8"/>
      <rect x="${bl + bw * 0.15}" y="${bt + bh * 0.67}" width="${bw * 0.7}" height="${bh * 0.33}" fill="${room.accent}"/>
      <rect x="${bl + bw * 0.25}" y="${bt + bh * 0.08}" width="${bw * 0.5}" height="${bh * 0.4}" fill="#9FB3BC" fill-opacity="0.55" stroke="#B89B62" stroke-width="5"/>`;
  } else {
    furniture = `<rect x="${vx - bw * 0.3}" y="${bb + h * 0.06}" width="${bw * 0.6}" height="16" fill="${room.accent}"/>
      <rect x="${vx - bw * 0.28}" y="${bb + h * 0.06 + 16}" width="12" height="${h * 0.14}" fill="#1C1C1C"/><rect x="${vx + bw * 0.28 - 12}" y="${bb + h * 0.06 + 16}" width="12" height="${h * 0.14}" fill="#1C1C1C"/>
      ${Array.from({ length: 5 }, (_, i) => `<rect x="${br - 30 - i * 3}" y="${bt + 30 + i * (bh / 5)}" width="${w - br}" height="10" fill="#6B4A33"/>`).join("")}`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>${sky("view", SKIES[seed % SKIES.length])}
    <linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${room.floor}"/><stop offset="1" stop-color="#000" stop-opacity="0.35"/></linearGradient>
    <linearGradient id="cove" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F5D8A4" stop-opacity="0.9"/><stop offset="1" stop-color="#F5D8A4" stop-opacity="0"/></linearGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="${room.wall}"/>
  <polygon points="0,0 ${w},0 ${br},${bt} ${bl},${bt}" fill="#F4F1EC"/>
  <polygon points="0,0 ${bl},${bt} ${bl},${bb} 0,${h}" fill="${room.wall}" />
  <polygon points="0,0 ${bl},${bt} ${bl},${bb} 0,${h}" fill="#000" fill-opacity="0.12"/>
  <polygon points="${w},0 ${br},${bt} ${br},${bb} ${w},${h}" fill="#000" fill-opacity="0.2"/>
  <polygon points="0,${h} ${bl},${bb} ${br},${bb} ${w},${h}" fill="${room.floor}"/>
  <polygon points="0,${h} ${bl},${bb} ${br},${bb} ${w},${h}" fill="url(#fl)"/>
  ${floorLines}${cross}
  <rect x="${bl}" y="${bt}" width="${bw}" height="${bh}" fill="${room.wall}"/>
  ${win}
  <polygon points="0,0 ${w},0 ${br},${bt} ${bl},${bt}" fill="url(#cove)" fill-opacity="0.35"/>
  <line x1="${bl}" y1="${bt + 4}" x2="${br}" y2="${bt + 4}" stroke="#F5D8A4" stroke-width="5"/>
  ${furniture}
  ${mark(w, h)}
</svg>`;
}

/** Desenho técnico (planta/alçado) sobre fundo escuro, para fiscalização e planeamento. */
export function blueprintSvg(seed: number, w = W, h = H) {
  const r = rng(seed);
  let lines = "";
  for (let i = 0; i < 18; i++) {
    const x = 160 + r() * (w - 320);
    const y = 160 + r() * (h - 320);
    lines += r() > 0.5
      ? `<line x1="${x}" y1="${y}" x2="${x + 200 + r() * 400}" y2="${y}" stroke="#B89B62" stroke-width="3"/>`
      : `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + 150 + r() * 300}" stroke="#B89B62" stroke-width="3"/>`;
  }
  const grid = Array.from({ length: 30 }, (_, i) => `<line x1="${i * 60}" y1="0" x2="${i * 60}" y2="${h}" stroke="#F8F6F2" stroke-opacity="0.05"/><line x1="0" y1="${i * 60}" x2="${w}" y2="${i * 60}" stroke="#F8F6F2" stroke-opacity="0.05"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect width="${w}" height="${h}" fill="#141414"/>${grid}
  <rect x="160" y="160" width="${w - 320}" height="${h - 320}" fill="none" stroke="#F8F6F2" stroke-opacity="0.7" stroke-width="6"/>
  ${lines}
  <line x1="160" y1="110" x2="${w - 160}" y2="110" stroke="#F8F6F2" stroke-opacity="0.5" stroke-width="2"/>
  <line x1="160" y1="96" x2="160" y2="124" stroke="#F8F6F2" stroke-opacity="0.5" stroke-width="2"/><line x1="${w - 160}" y1="96" x2="${w - 160}" y2="124" stroke="#F8F6F2" stroke-opacity="0.5" stroke-width="2"/>
  <circle cx="${w * 0.7}" cy="${h * 0.62}" r="120" fill="none" stroke="#B89B62" stroke-opacity="0.6" stroke-width="2" stroke-dasharray="10 10"/>
  ${mark(w, h)}
</svg>`;
}

/* ---------- Texturas de materiais (ruído procedimental) ---------- */

function makeNoise(seed: number) {
  const r = rng(seed);
  const perm = new Uint16Array(512);
  const vals = new Float32Array(256);
  const p = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
  for (let i = 0; i < 256; i++) vals[i] = r();
  const n = (x: number, y: number) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, X = xi & 255, Y = yi & 255;
    const a = vals[perm[perm[X] + Y]], b = vals[perm[perm[X + 1] + Y]], c = vals[perm[perm[X] + Y + 1]], d = vals[perm[perm[X + 1] + Y + 1]];
    const u = xf * xf * (3 - 2 * xf), w = yf * yf * (3 - 2 * yf);
    return a + (b - a) * u + (c - a) * w + (a - b - c + d) * u * w;
  };
  const fbm = (x: number, y: number, o: number) => {
    let s = 0, amp = 0.5, f = 1, norm = 0;
    for (let i = 0; i < o; i++) { s += amp * n(x * f, y * f); norm += amp; amp *= 0.5; f *= 2.03; }
    return s / norm;
  };
  return { n, fbm };
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

type Texture =
  | { kind: "marble"; base: number[]; vein: number[]; seed: number; angle: number; sharp: number }
  | { kind: "wood"; base: number[]; dark: number[]; seed: number }
  | { kind: "porcelain"; base: number[]; dark: number[]; seed: number }
  | { kind: "brushed"; base: number[]; seed: number };

export async function textureJpeg(t: Texture, w = 1500, h = 1200) {
  const { n, fbm } = makeNoise(t.seed);
  const buf = Buffer.alloc(w * h * 3);
  let i = 0;
  for (let y = 0; y < h; y++) {
    const ny = (y / w) * 3;
    for (let x = 0; x < w; x++, i += 3) {
      const nx = (x / w) * 3;
      let r = 0, g = 0, b = 0;
      if (t.kind === "marble") {
        const f = fbm(nx, ny, 5);
        const u = (nx * Math.cos(t.angle) + ny * Math.sin(t.angle)) * 2.4 + f * 6;
        const v = Math.pow(1 - Math.abs(Math.sin(u)), t.sharp);
        const f2 = fbm(nx * 2.3 + 7, ny * 2.3 + 3, 4);
        const v2 = Math.pow(1 - Math.abs(Math.sin((nx * Math.cos(t.angle + 1.1) + ny * Math.sin(t.angle + 1.1)) * 5 + f2 * 8)), t.sharp * 2.2) * 0.5;
        const sh = 1 + (fbm(nx * 0.7 + 19, ny * 0.7 + 5, 3) - 0.5) * 0.12;
        r = mix(t.base[0] * sh, t.vein[0], v * 0.9 + v2 * 0.4); g = mix(t.base[1] * sh, t.vein[1], v * 0.9 + v2 * 0.4); b = mix(t.base[2] * sh, t.vein[2], v * 0.9 + v2 * 0.4);
      } else if (t.kind === "wood") {
        const f = fbm(nx * 0.6, ny * 3, 4);
        const ring = 0.5 + 0.5 * Math.sin(ny * 16 + f * 4 + n(nx * 0.8, ny * 0.8) * 2);
        const grain = n(nx * 1.5, ny * 130) * 0.6 + n(nx * 4, ny * 40) * 0.4;
        const k = clamp(Math.pow(ring, 1.7) * 0.6 + grain * 0.4);
        const plank = Math.floor(ny * 3.2) % 2 ? 0.94 : 1;
        r = mix(t.base[0], t.dark[0], k) * plank; g = mix(t.base[1], t.dark[1], k) * plank; b = mix(t.base[2], t.dark[2], k) * plank;
        if ((ny * 3.2) % 1 < 0.012) { r *= 0.5; g *= 0.5; b *= 0.5; }
      } else if (t.kind === "porcelain") {
        const f = fbm(nx * 1.2, ny * 1.2, 5);
        const k = clamp((f - 0.35) * 0.6);
        r = mix(t.base[0], t.dark[0], k); g = mix(t.base[1], t.dark[1], k); b = mix(t.base[2], t.dark[2], k);
        const gx = (x % 500) < 3 || (y % 500) < 3;
        if (gx) { r *= 0.8; g *= 0.8; b *= 0.8; }
      } else {
        const streak = n(nx * 0.7, ny * 240) * 0.6 + n(nx * 3, ny * 55) * 0.4;
        const sheen = 0.82 + 0.3 * Math.sin(nx * 1.3 + 0.7);
        const f = sheen * (0.9 + streak * 0.2);
        r = t.base[0] * f; g = t.base[1] * f; b = t.base[2] * f;
      }
      buf[i] = Math.max(0, Math.min(255, r)); buf[i + 1] = Math.max(0, Math.min(255, g)); buf[i + 2] = Math.max(0, Math.min(255, b));
    }
  }
  const overlay = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${mark(w, h).replace('fill="#F8F6F2"', 'fill="#111111"').replace('fill-opacity="0.55"', 'fill-opacity="0.45"')}</svg>`);
  return sharp(buf, { raw: { width: w, height: h, channels: 3 } }).composite([{ input: overlay }]).jpeg({ quality: 88 }).toBuffer();
}

/** Composição de vidro e alumínio, ou de iluminação arquitectónica. */
export function glassSvg(seed: number, lighting = false, w = W, h = H) {
  const r = rng(seed);
  if (lighting) {
    const spots = Array.from({ length: 7 }, (_, i) => {
      const x = 180 + i * ((w - 360) / 6);
      return `<rect x="${x - 14}" y="0" width="28" height="18" fill="#2A2A2A"/><polygon points="${x - 10},18 ${x + 10},18 ${x + 140},${h} ${x - 140},${h}" fill="url(#beam)"/>`;
    }).join("");
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7DBA8" stop-opacity="0.55"/><stop offset="1" stop-color="#F7DBA8" stop-opacity="0"/></linearGradient></defs>
    <rect width="${w}" height="${h}" fill="#3A3430"/><rect y="${h * 0.8}" width="${w}" height="${h * 0.2}" fill="#2A2522"/>${spots}
    <rect x="0" y="${h * 0.8 - 6}" width="${w}" height="6" fill="#F7DBA8" fill-opacity="0.7"/>${mark(w, h)}</svg>`;
  }
  const panes = Array.from({ length: 6 }, (_, i) => {
    const x = i * (w / 6);
    const tint = 0.25 + r() * 0.25;
    return `<rect x="${x + 10}" y="40" width="${w / 6 - 20}" height="${h - 80}" fill="#7FA0AE" fill-opacity="${tint}"/><rect x="${x}" y="0" width="10" height="${h}" fill="#2B2B2B"/><polygon points="${x + 30},60 ${x + 90},60 ${x + 20},${h - 60} ${x + 10},${h - 60}" fill="#fff" fill-opacity="0.08"/>`;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs>${sky("sk", SKIES[seed % SKIES.length])}</defs>
  <rect width="${w}" height="${h}" fill="url(#sk)"/>${panes}<rect y="0" width="${w}" height="40" fill="#2B2B2B"/><rect y="${h - 40}" width="${w}" height="40" fill="#2B2B2B"/>${mark(w, h)}</svg>`;
}

export async function svgToJpeg(svg: string) {
  return sharp(Buffer.from(svg)).jpeg({ quality: 88 }).toBuffer();
}
