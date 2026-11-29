/**
 * Cena 3D controlada pelo scroll: uma moradia construída do terreno à entrega.
 * Carregada apenas no navegador (import dinâmico), para não pesar no resto do site.
 */
import * as THREE from "three";

type Mode = "grow" | "drop" | "scale";
type Anim = { obj: THREE.Object3D; t0: number; t1: number; mode: Mode; base: THREE.Vector3 };

const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t);
const local = (p: number, t0: number, t1: number) => clamp01((p - t0) / (t1 - t0));

/** Posições da câmara ao longo do percurso: [progresso, raio, altura, azimute, alvo Y]. */
const CAMERA: Array<[number, number, number, number, number]> = [
  [0.0, 52, 34, -0.75, 0],
  [0.22, 42, 22, -0.35, 0.5],
  [0.45, 36, 15, 0.15, 2.5],
  [0.7, 36, 10, 0.75, 3],
  [0.88, 38, 6, 0.45, 3.4],
  [1.0, 39, 4.6, 0.3, 3.6],
];

function cameraAt(p: number) {
  let i = 0;
  while (i < CAMERA.length - 2 && p > CAMERA[i + 1][0]) i++;
  const a = CAMERA[i], b = CAMERA[i + 1];
  const t = smooth(clamp01((p - a[0]) / (b[0] - a[0])));
  const l = (k: number) => a[k] + (b[k] - a[k]) * t;
  return { r: l(1), h: l(2), az: l(3), ty: l(4) };
}

export function createScene(host: HTMLElement, getProgress: () => number) {
  const small = window.innerWidth < 768;
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = !small;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.display = "block";
  renderer.domElement.setAttribute("aria-hidden", "true");
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const bgNight = new THREE.Color("#111111");
  const bgDusk = new THREE.Color("#1d2026");
  scene.background = bgNight.clone();
  scene.fog = new THREE.Fog(bgNight.clone(), 55, 140);

  const camera = new THREE.PerspectiveCamera(small ? 42 : 34, 1, 0.1, 400);

  const hemi = new THREE.HemisphereLight("#d9dde4", "#2a2420", 0.55);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight("#fff1dc", 2.4);
  sun.position.set(26, 38, 20);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -32; sun.shadow.camera.right = 32;
  sun.shadow.camera.top = 32; sun.shadow.camera.bottom = -32;
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  const disposables: Array<{ dispose(): void }> = [];
  const mat = <T extends THREE.Material>(m: T) => (disposables.push(m), m);
  const geo = <T extends THREE.BufferGeometry>(g: T) => (disposables.push(g), g);

  const M = {
    ground: mat(new THREE.MeshStandardMaterial({ color: "#151515", roughness: 1 })),
    plot: mat(new THREE.MeshStandardMaterial({ color: "#25221e", roughness: 1 })),
    footing: mat(new THREE.MeshStandardMaterial({ color: "#8d887f", roughness: 0.95 })),
    concrete: mat(new THREE.MeshStandardMaterial({ color: "#d9d3c7", roughness: 0.85 })),
    white: mat(new THREE.MeshStandardMaterial({ color: "#eeeae2", roughness: 0.7 })),
    dark: mat(new THREE.MeshStandardMaterial({ color: "#1b1b1b", roughness: 0.5, metalness: 0.4 })),
    wood: mat(new THREE.MeshStandardMaterial({ color: "#6b4a33", roughness: 0.75 })),
    floor: mat(new THREE.MeshStandardMaterial({ color: "#a8845f", roughness: 0.6 })),
    stone: mat(new THREE.MeshStandardMaterial({ color: "#cfc6b6", roughness: 0.8 })),
    glass: mat(new THREE.MeshPhysicalMaterial({ color: "#8fb0bd", roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.32 })),
    glow: mat(new THREE.MeshStandardMaterial({ color: "#0a0908", roughness: 1, emissive: new THREE.Color("#f1c27f"), emissiveIntensity: 0 })),
    pool: mat(new THREE.MeshStandardMaterial({ color: "#1e5363", emissive: new THREE.Color("#2b7c8f"), emissiveIntensity: 0.25, roughness: 0.1 })),
    green: mat(new THREE.MeshStandardMaterial({ color: "#263021", roughness: 1 })),
    gold: mat(new THREE.LineBasicMaterial({ color: "#B89B62", transparent: true, opacity: 0.9 })),
  };

  const anims: Anim[] = [];
  /** Caixa com a base apoiada em y (cresce para cima quando animada em "grow"). */
  function box(w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, t0: number, t1: number, mode: Mode = "grow") {
    const g = geo(new THREE.BoxGeometry(w, h, d));
    g.translate(0, h / 2, 0);
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(x, y, z);
    mesh.castShadow = !(m instanceof THREE.MeshPhysicalMaterial);
    mesh.receiveShadow = true;
    scene.add(mesh);
    anims.push({ obj: mesh, t0, t1, mode, base: mesh.position.clone() });
    return mesh;
  }

  /* ---------- Terreno ---------- */
  const ground = new THREE.Mesh(geo(new THREE.PlaneGeometry(400, 400)), M.ground);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  const plot = new THREE.Mesh(geo(new THREE.PlaneGeometry(46, 34)), M.plot);
  plot.rotation.x = -Math.PI / 2;
  plot.position.set(0, 0.01, 2);
  plot.receiveShadow = true;
  scene.add(plot);

  // Marcação da obra a dourado (desaparece quando a laje cobre o terreno).
  const markGroup = new THREE.Group();
  const outline = (w: number, d: number, x: number, z: number) => {
    const pts = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2], [-w / 2, -d / 2]].map(([a, b]) => new THREE.Vector3(x + a, 0.03, z + b));
    markGroup.add(new THREE.Line(geo(new THREE.BufferGeometry().setFromPoints(pts)), M.gold));
  };
  outline(46, 34, 0, 2);
  outline(22, 11, 0, 0);
  outline(13, 4.4, 0, 8.4);
  for (let x = -9; x <= 9; x += 6) {
    markGroup.add(new THREE.Line(geo(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, 0.03, -7), new THREE.Vector3(x, 0.03, 7)])), M.gold));
  }
  scene.add(markGroup);
  const grid = new THREE.GridHelper(46, 23, "#B89B62", "#3a3329");
  (grid.material as THREE.Material).transparent = true;
  (grid.material as THREE.Material).opacity = 0.35;
  disposables.push(grid.geometry, grid.material as THREE.Material);
  grid.position.set(0, 0.02, 2);
  scene.add(grid);

  /* ---------- Fundações ---------- */
  for (const x of [-9, -3, 3, 9]) for (const z of [-4.2, 4.2]) box(1.6, 0.6, 1.6, M.footing, x, 0, z, 0.12, 0.2);
  box(22, 0.5, 11, M.footing, 0, 0, 0, 0.18, 0.27);

  /* ---------- Estrutura ---------- */
  const cols: Array<[number, number]> = [];
  for (const x of [-9, -3, 3, 9]) for (const z of [-4.2, 4.2]) cols.push([x, z]);
  cols.forEach(([x, z], i) => box(0.38, 3.4, 0.38, M.concrete, x, 0.5, z, 0.28 + i * 0.008, 0.36 + i * 0.008));
  box(21, 0.4, 10.4, M.concrete, 0, 3.9, 0, 0.37, 0.43, "drop");
  for (const x of [-3, 3, 9, 14]) for (const z of [-3.8, 3.8]) box(0.34, 3, 0.34, M.concrete, x, 4.3, z, 0.43, 0.49);
  box(19, 0.45, 9.6, M.white, 5.5, 7.3, 0, 0.49, 0.55, "drop");
  box(19.6, 0.12, 10.2, M.white, 5.5, 7.75, 0, 0.53, 0.56, "drop");

  /* ---------- Envolvente: paredes, vidro e ripado ---------- */
  box(21, 3.4, 0.3, M.white, 0, 0.5, -5, 0.56, 0.61);
  box(0.3, 3.4, 10, M.white, -10.4, 0.5, 0, 0.57, 0.62);
  box(17.6, 2.9, 0.3, M.white, 5.5, 4.3, -4.5, 0.58, 0.63);
  box(0.3, 2.9, 9, M.white, 14.9, 4.3, 0, 0.59, 0.64);
  // Volume superior revestido a madeira, com ripado vertical.
  box(10, 2.9, 0.25, M.wood, 0.5, 4.3, 4.6, 0.61, 0.66);
  for (let i = 0; i < 24; i++) box(0.12, 2.7, 0.18, M.dark, -4.2 + i * 0.4, 4.4, 4.85, 0.63 + i * 0.002, 0.68 + i * 0.002, "drop");
  // Envidraçados e caixilharia.
  box(20.2, 3.1, 0.06, M.glow, 0, 0.6, 4.95, 0.62, 0.66);
  box(20.4, 3.2, 0.08, M.glass, 0, 0.55, 5.25, 0.63, 0.68);
  for (let i = 0; i <= 8; i++) box(0.1, 3.2, 0.14, M.dark, -10.1 + i * 2.525, 0.55, 5.3, 0.65, 0.69);
  box(8, 2.6, 0.06, M.glow, 10.4, 4.45, 4.3, 0.64, 0.68);
  box(8.2, 2.8, 0.08, M.glass, 10.4, 4.35, 4.6, 0.65, 0.7);
  for (let i = 0; i <= 4; i++) box(0.1, 2.8, 0.14, M.dark, 6.3 + i * 2.05, 4.35, 4.65, 0.66, 0.7);

  /* ---------- Acabamentos ---------- */
  box(20, 0.06, 9.4, M.floor, 0, 0.5, 0, 0.7, 0.74);
  box(26, 0.2, 7, M.stone, 0, 0, 9.2, 0.72, 0.77);
  box(13, 0.12, 4.2, M.pool, 0, 0.12, 9.6, 0.76, 0.82, "scale");
  box(20.4, 0.15, 0.6, M.stone, 0, 0.5, 5.6, 0.74, 0.78);
  // Jardim
  box(46, 0.08, 6, M.green, 0, 0, -12, 0.8, 0.86, "scale");
  const treeGeo = geo(new THREE.ConeGeometry(1.2, 5, 7));
  treeGeo.translate(0, 2.5, 0);
  for (const [x, z, s] of [[-16, -6, 1], [-18, 2, 0.8], [17, -6, 1.1], [19, 3, 0.9], [-14, 12, 0.75]] as const) {
    const t = new THREE.Mesh(treeGeo, M.green);
    t.position.set(x, 0, z);
    t.scale.setScalar(s);
    t.castShadow = true;
    scene.add(t);
    anims.push({ obj: t, t0: 0.8, t1: 0.88, mode: "scale", base: t.position.clone() });
  }
  const warm = new THREE.PointLight("#f3c27e", 0, 30, 1.6);
  warm.position.set(0, 2.6, 2);
  scene.add(warm);
  const warm2 = new THREE.PointLight("#f3c27e", 0, 22, 1.6);
  warm2.position.set(10, 6, 1.5);
  scene.add(warm2);

  for (const a of anims) a.obj.visible = false;

  /* ---------- Ciclo de animação ---------- */
  let current = getProgress();
  let raf = 0;
  let running = false;
  const target = new THREE.Vector3();

  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    camera.aspect = w / h;
    // Em ecrãs largos, desloca a moradia para a direita, deixando o texto livre à esquerda.
    if (w >= 1024) camera.setViewOffset(w, h, -w * 0.2, 0, w, h);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }

  function apply(p: number) {
    for (const a of anims) {
      const t = smooth(local(p, a.t0, a.t1));
      a.obj.visible = t > 0.001;
      if (!a.obj.visible) continue;
      if (a.mode === "grow") {
        a.obj.scale.set(1, Math.max(t, 0.001), 1);
      } else if (a.mode === "drop") {
        a.obj.position.y = a.base.y + (1 - t) * 6;
        a.obj.scale.setScalar(0.85 + 0.15 * t);
      } else {
        a.obj.scale.setScalar(Math.max(t, 0.001));
      }
    }
    const marks = 1 - local(p, 0.2, 0.3);
    markGroup.visible = marks > 0.01;
    M.gold.opacity = 0.9 * marks;
    (grid.material as THREE.Material).opacity = 0.35 * (1 - local(p, 0.15, 0.3));
    grid.visible = p < 0.3;

    const lights = smooth(local(p, 0.72, 0.9));
    M.glow.emissiveIntensity = 1.6 * lights;
    warm.intensity = 60 * lights;
    warm2.intensity = 35 * lights;
    M.pool.emissiveIntensity = 0.25 + 0.9 * smooth(local(p, 0.82, 0.95));

    const dusk = smooth(local(p, 0.75, 1));
    (scene.background as THREE.Color).copy(bgNight).lerp(bgDusk, dusk);
    scene.fog!.color.copy(scene.background as THREE.Color);
    sun.intensity = 2.4 - 1.5 * dusk;
    sun.color.set("#fff1dc").lerp(new THREE.Color("#ffb070"), dusk);
    sun.position.set(26, 38 - 26 * dusk, 20);
    hemi.intensity = 0.55 - 0.25 * dusk;
    renderer.toneMappingExposure = 1 + 0.15 * dusk;

    const c = cameraAt(p);
    const zoom = camera.aspect < 0.8 ? 1.55 : 1;
    camera.position.set(Math.sin(c.az) * c.r * zoom, c.h * zoom, Math.cos(c.az) * c.r * zoom + 2);
    target.set(2, c.ty, 1);
    camera.lookAt(target);
  }

  function frame() {
    const goal = getProgress();
    current += (goal - current) * 0.09;
    if (Math.abs(goal - current) < 0.0004) current = goal;
    apply(current);
    renderer.render(scene, camera);
    raf = running ? requestAnimationFrame(frame) : 0;
  }

  const io = new IntersectionObserver(([e]) => {
    running = e.isIntersecting;
    if (running && !raf) raf = requestAnimationFrame(frame);
  });
  io.observe(host);
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();
  apply(current);
  renderer.render(scene, camera);

  return () => {
    running = false;
    cancelAnimationFrame(raf);
    io.disconnect();
    ro.disconnect();
    disposables.forEach((d) => d.dispose());
    renderer.dispose();
    renderer.domElement.remove();
  };
}

export function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch {
    return false;
  }
}
