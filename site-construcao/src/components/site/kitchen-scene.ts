/**
 * Configurador 3D de cozinha: cena three.js com frentes, bancada, pavimento,
 * iluminação e ilha configuráveis. Carregada só no navegador.
 */
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export type KitchenOptions = {
  fronts: "azul" | "branco" | "cinza" | "madeira" | "preto";
  top: "marmore" | "granito" | "quartzo";
  floor: "marmore" | "madeira";
  led: boolean;
  island: boolean;
};

/* ---------- Texturas procedimentais ---------- */
function rng(seed: number) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
function noise(seed: number) {
  const r = rng(seed), perm = new Uint16Array(512), v = new Float32Array(256), p = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
  for (let i = 0; i < 256; i++) v[i] = r();
  const n = (x: number, y: number) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, X = xi & 255, Y = yi & 255;
    const a = v[perm[perm[X] + Y]], b = v[perm[perm[X + 1] + Y]], c = v[perm[perm[X] + Y + 1]], d = v[perm[perm[X + 1] + Y + 1]];
    const u = xf * xf * (3 - 2 * xf), w = yf * yf * (3 - 2 * yf);
    return a + (b - a) * u + (c - a) * w + (a - b - c + d) * u * w;
  };
  const fbm = (x: number, y: number, o: number) => { let s = 0, a = 0.5, f = 1, t = 0; for (let i = 0; i < o; i++) { s += a * n(x * f, y * f); t += a; a *= 0.5; f *= 2.03; } return s / t; };
  return { n, fbm };
}

type Paint = (nx: number, ny: number, N: ReturnType<typeof noise>) => [number, number, number];
function canvasTexture(size: number, seed: number, paint: Paint, repeat = 1) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(size, size);
  const N = noise(seed);
  for (let y = 0, i = 0; y < size; y++) for (let x = 0; x < size; x++, i += 4) {
    const [r, g, b] = paint((x / size) * 3, (y / size) * 3, N);
    img.data[i] = r; img.data[i + 1] = g; img.data[i + 2] = b; img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.anisotropy = 4;
  return t;
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const marblePaint = (base: number[], vein: number[], sharp: number, angle: number): Paint => (nx, ny, { fbm }) => {
  const u = (nx * Math.cos(angle) + ny * Math.sin(angle)) * 2.2 + fbm(nx, ny, 5) * 6;
  const v = Math.pow(1 - Math.abs(Math.sin(u)), sharp);
  const v2 = Math.pow(1 - Math.abs(Math.sin((nx * 0.4 - ny) * 4.6 + fbm(nx * 2 + 9, ny * 2, 4) * 8)), sharp * 2) * 0.45;
  const sh = 1 + (fbm(nx * 0.7 + 19, ny * 0.7, 3) - 0.5) * 0.08;
  const k = Math.min(1, v * 0.85 + v2);
  return [mix(base[0] * sh, vein[0], k), mix(base[1] * sh, vein[1], k), mix(base[2] * sh, vein[2], k)];
};
const woodPaint = (base: number[], dark: number[]): Paint => (nx, ny, { n, fbm }) => {
  const ring = 0.5 + 0.5 * Math.sin(ny * 18 + fbm(nx * 0.6, ny * 3, 4) * 4);
  const grain = n(nx * 1.5, ny * 130) * 0.6 + n(nx * 4, ny * 40) * 0.4;
  const k = Math.min(1, Math.pow(ring, 1.7) * 0.55 + grain * 0.45);
  const plank = Math.floor(ny * 4) % 2 ? 0.95 : 1;
  return [mix(base[0], dark[0], k) * plank, mix(base[1], dark[1], k) * plank, mix(base[2], dark[2], k) * plank];
};
const granitePaint: Paint = (nx, ny, { n }) => {
  const s = n(nx * 60, ny * 60), s2 = n(nx * 140 + 3, ny * 140);
  const k = s > 0.72 ? 0.55 : s2 > 0.85 ? 0.35 : 0;
  return [mix(22, 160, k), mix(22, 156, k), mix(24, 150, k)];
};
const quartzPaint: Paint = (nx, ny, { n, fbm }) => {
  const f = 0.92 + fbm(nx, ny, 4) * 0.12, s = n(nx * 90, ny * 90) > 0.8 ? 0.85 : 1;
  return [150 * f * s, 150 * f * s, 148 * f * s];
};

/* ---------- Cena ---------- */
export function createKitchen(host: HTMLElement, initial: KitchenOptions, onReady?: () => void) {
  const small = window.innerWidth < 768;
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.display = "block";
  renderer.domElement.style.touchAction = "none";
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#EAE2D6");
  const camera = new THREE.PerspectiveCamera(small ? 50 : 38, 1, 0.1, 100);
  camera.position.set(4.6, 2.6, 5.4);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 1, -0.4);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.minDistance = 3;
  controls.maxDistance = 9.5;
  controls.minPolarAngle = 0.35;
  controls.maxPolarAngle = Math.PI / 2.05;
  controls.minAzimuthAngle = -1.2;
  controls.maxAzimuthAngle = 1.35;
  controls.enablePan = false;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.55;
  const stopAuto = () => { controls.autoRotate = false; };
  controls.addEventListener("start", stopAuto);

  scene.add(new THREE.HemisphereLight("#fffaf2", "#bfae96", 0.9));
  const sun = new THREE.DirectionalLight("#fff3e0", 1.6);
  sun.position.set(4, 7, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 });
  sun.shadow.bias = -0.0004;
  scene.add(sun);

  const disposables: Array<{ dispose(): void }> = [];
  const track = <T extends { dispose(): void }>(x: T) => (disposables.push(x), x);

  // Texturas (geradas uma vez)
  const tex = {
    marble: track(canvasTexture(512, 11, marblePaint([240, 237, 232], [120, 116, 112], 10, 0.8))),
    marbleFloor: track(canvasTexture(512, 5, marblePaint([232, 230, 226], [150, 146, 142], 14, 0.5), 3)),
    granite: track(canvasTexture(512, 7, granitePaint)),
    quartz: track(canvasTexture(512, 9, quartzPaint)),
    wood: track(canvasTexture(512, 3, woodPaint([150, 108, 72], [88, 58, 36]))),
    woodFloor: track(canvasTexture(512, 4, woodPaint([170, 128, 90], [110, 78, 50]), 2)),
    splash: track(canvasTexture(512, 21, marblePaint([228, 226, 224], [40, 38, 40], 7, 1.1))),
  };

  const FRONTS: Record<KitchenOptions["fronts"], THREE.MeshPhysicalMaterialParameters> = {
    azul: { color: "#4a6180", roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 },
    branco: { color: "#f3f1ec", roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 },
    cinza: { color: "#8c8a86", roughness: 0.65, clearcoat: 0 },
    madeira: { color: "#ffffff", map: tex.wood, roughness: 0.55, clearcoat: 0.2 },
    preto: { color: "#2a2a2c", roughness: 0.6, clearcoat: 0.1 },
  };
  const TOPS: Record<KitchenOptions["top"], THREE.Texture> = { marmore: tex.marble, granito: tex.granite, quartzo: tex.quartz };

  const M = {
    wall: track(new THREE.MeshStandardMaterial({ color: "#efe9df", roughness: 0.95 })),
    floor: track(new THREE.MeshStandardMaterial({ map: tex.marbleFloor, roughness: 0.25, metalness: 0.05 })),
    front: track(new THREE.MeshPhysicalMaterial(FRONTS[initial.fronts])),
    carcass: track(new THREE.MeshStandardMaterial({ color: "#e9e4db", roughness: 0.7 })),
    top: track(new THREE.MeshPhysicalMaterial({ map: TOPS[initial.top], roughness: 0.18, clearcoat: 0.6 })),
    splash: track(new THREE.MeshPhysicalMaterial({ map: tex.splash, roughness: 0.1, clearcoat: 0.8 })),
    steel: track(new THREE.MeshStandardMaterial({ color: "#c9c9c9", metalness: 0.9, roughness: 0.28 })),
    black: track(new THREE.MeshStandardMaterial({ color: "#151515", metalness: 0.3, roughness: 0.35 })),
    glass: track(new THREE.MeshPhysicalMaterial({ color: "#1b1b1b", roughness: 0.05, clearcoat: 1 })),
    led: track(new THREE.MeshStandardMaterial({ color: "#fff2d6", emissive: new THREE.Color("#ffd99a"), emissiveIntensity: 2.2 })),
    pendant: track(new THREE.MeshStandardMaterial({ color: "#2a2622", metalness: 0.6, roughness: 0.35 })),
    bulb: track(new THREE.MeshStandardMaterial({ color: "#fff", emissive: new THREE.Color("#ffd28a"), emissiveIntensity: 3 })),
  };

  function box(w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, parent: THREE.Object3D = scene) {
    const g = track(new THREE.BoxGeometry(w, h, d));
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  /* Sala */
  const floor = new THREE.Mesh(track(new THREE.PlaneGeometry(14, 12)), M.floor);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  box(9, 3.2, 0.12, M.wall, 0, 1.6, -2.2);
  box(0.12, 3.2, 6, M.wall, -4.5, 1.6, 0.8);

  /* Bancada de parede: módulos inferiores, bancada, frente em pedra e armários superiores */
  const runX0 = -3.2, runW = 5.4, depth = 0.62, zBack = -2.14 + depth / 2;
  const doors = Math.round(runW / 0.6);
  for (let i = 0; i < doors; i++) {
    const w = runW / doors;
    const x = runX0 + w * (i + 0.5);
    box(w - 0.012, 0.74, 0.02, M.front, x, 0.47, zBack + depth / 2 + 0.01);
  }
  box(runW, 0.78, depth - 0.02, M.carcass, runX0 + runW / 2, 0.47, zBack);
  box(runW, 0.08, depth - 0.04, M.black, runX0 + runW / 2, 0.04, zBack - 0.02);
  box(runW + 0.04, 0.04, depth + 0.04, M.top, runX0 + runW / 2, 0.88, zBack + 0.02);
  box(runW, 0.62, 0.02, M.splash, runX0 + runW / 2, 1.21, -2.13);
  // Placa e torneira
  box(0.6, 0.012, 0.5, M.glass, runX0 + 1.2, 0.906, zBack + 0.02);
  const sinkX = runX0 + 3.3;
  box(0.7, 0.012, 0.42, M.steel, sinkX, 0.902, zBack + 0.02);
  const tap = new THREE.Mesh(track(new THREE.TorusGeometry(0.14, 0.012, 8, 24, Math.PI)), M.black);
  tap.position.set(sinkX, 1.04, zBack - 0.16);
  tap.rotation.y = Math.PI / 2;
  tap.castShadow = true;
  scene.add(tap);
  box(0.025, 0.14, 0.025, M.black, sinkX, 0.97, zBack - 0.16 - 0.14);
  // Armários superiores
  for (let i = 0; i < doors; i++) {
    const w = runW / doors;
    const x = runX0 + w * (i + 0.5);
    box(w - 0.012, 0.74, 0.02, M.front, x, 1.95, -2.14 + 0.36);
  }
  box(runW, 0.76, 0.34, M.carcass, runX0 + runW / 2, 1.95, -2.14 + 0.17);
  const ledStrip = box(runW - 0.1, 0.012, 0.03, M.led, runX0 + runW / 2, 1.565, -2.14 + 0.3);
  // Luzes pontuais suaves sobre a bancada, ligadas com a fita LED.
  const ledPoints = [0.2, 0.5, 0.8].map((f) => {
    const l = new THREE.PointLight("#ffd79a", 0, 2.4, 1.8);
    l.position.set(runX0 + runW * f, 1.45, -1.7);
    scene.add(l);
    return l;
  });

  /* Coluna alta com fornos */
  const colX = runX0 + runW + 0.5;
  box(0.98, 2.36, 0.02, M.front, colX, 1.18, zBack + depth / 2 + 0.01);
  box(1, 2.4, depth, M.carcass, colX, 1.2, zBack);
  box(0.6, 0.48, 0.022, M.glass, colX, 0.95, zBack + depth / 2 + 0.024);
  box(0.6, 0.38, 0.022, M.glass, colX, 1.5, zBack + depth / 2 + 0.024);

  /* Ilha */
  const island = new THREE.Group();
  scene.add(island);
  box(2.6, 0.84, 0.95, M.front, 0, 0.46, 0, island);
  box(2.66, 0.05, 1.05, M.top, 0, 0.905, 0.02, island);
  box(0.05, 0.9, 1.05, M.top, 1.305, 0.45, 0.02, island);
  box(2.4, 0.06, 0.9, M.black, -0.05, 0.03, 0, island);
  // Bancos
  const stoolMat = M.pendant;
  [-0.7, 0, 0.7].forEach((x) => {
    box(0.36, 0.05, 0.36, stoolMat, x, 0.66, 0.85, island);
    box(0.03, 0.64, 0.03, stoolMat, x, 0.33, 0.85, island);
    const ring = new THREE.Mesh(track(new THREE.TorusGeometry(0.17, 0.01, 6, 24)), stoolMat);
    ring.rotation.x = Math.PI / 2; ring.position.set(x, 0.25, 0.85); island.add(ring);
  });
  island.position.set(-0.4, 0, 0.75);

  /* Candeeiros suspensos */
  const pendants = new THREE.Group();
  scene.add(pendants);
  [-0.8, 0, 0.8].forEach((x) => {
    box(0.006, 1.2, 0.006, M.black, x, 2.6, 0, pendants);
    const shade = new THREE.Mesh(track(new THREE.ConeGeometry(0.16, 0.22, 24, 1, true)), M.pendant);
    shade.position.set(x, 1.95, 0);
    (shade.material as THREE.Material).side = THREE.DoubleSide;
    pendants.add(shade);
    const bulb = new THREE.Mesh(track(new THREE.SphereGeometry(0.045, 12, 12)), M.bulb);
    bulb.position.set(x, 1.86, 0);
    pendants.add(bulb);
    const l = new THREE.PointLight("#ffd28a", 3, 3.5, 1.6);
    l.position.set(x, 1.8, 0);
    pendants.add(l);
  });
  pendants.position.copy(island.position);

  /* Aplicar opções com transição suave */
  let opts = { ...initial };
  const targetFront = new THREE.Color(), fromFront = new THREE.Color();
  let blend = 1;

  function apply(next: KitchenOptions, instant = false) {
    if (next.fronts !== opts.fronts || instant) {
      const p = FRONTS[next.fronts];
      fromFront.copy(M.front.color);
      targetFront.set(p.color as THREE.ColorRepresentation);
      M.front.map = (p.map as THREE.Texture) ?? null;
      M.front.roughness = p.roughness ?? 0.5;
      M.front.clearcoat = p.clearcoat ?? 0;
      M.front.clearcoatRoughness = p.clearcoatRoughness ?? 0.1;
      M.front.needsUpdate = true;
      blend = instant ? 1 : 0;
      if (instant) M.front.color.copy(targetFront);
    }
    M.top.map = TOPS[next.top];
    M.top.roughness = next.top === "quartzo" ? 0.35 : 0.18;
    M.top.needsUpdate = true;
    M.floor.map = next.floor === "marmore" ? tex.marbleFloor : tex.woodFloor;
    M.floor.roughness = next.floor === "marmore" ? 0.22 : 0.55;
    M.floor.needsUpdate = true;
    ledStrip.visible = next.led;
    ledPoints.forEach((l) => (l.intensity = next.led ? 2.2 : 0));
    island.visible = pendants.visible = next.island;
    opts = { ...next };
  }
  apply(initial, true);

  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();

  let raf = 0, running = true;
  const io = new IntersectionObserver(([e]) => {
    running = e.isIntersecting;
    if (running && !raf) raf = requestAnimationFrame(loop);
  });
  io.observe(host);

  function loop() {
    if (blend < 1) {
      blend = Math.min(1, blend + 0.06);
      M.front.color.copy(fromFront).lerp(targetFront, blend);
    }
    controls.update();
    renderer.render(scene, camera);
    raf = running ? requestAnimationFrame(loop) : 0;
  }
  raf = requestAnimationFrame(loop);
  onReady?.();

  return {
    update: (next: KitchenOptions) => apply(next),
    view: (preset: "frente" | "ilha" | "topo") => {
      stopAuto();
      const P = { frente: [0.2, 1.7, 5.2], ilha: [3.4, 2.2, 3.2], topo: [0.5, 6.5, 3.2] }[preset];
      const start = camera.position.clone(), end = new THREE.Vector3(...P);
      let t = 0;
      const step = () => { t = Math.min(1, t + 0.035); camera.position.lerpVectors(start, end, 1 - Math.pow(1 - t, 3)); if (t < 1) requestAnimationFrame(step); };
      step();
    },
    dispose: () => {
      running = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
