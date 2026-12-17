/* ==========================================================
   ESTUDIO 3D — Javier Andree
   Todo el estudio está modelado aquí con geometría de three.js.
   ========================================================== */
import * as THREE from "three";
import { OrbitControls } from "three/addons/OrbitControls.js";
import { RoundedBoxGeometry } from "three/addons/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/RoomEnvironment.js";

const C = window.CONTENIDO;
const reducir = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------------- Render ---------------- */
const lienzo = document.getElementById("lienzo");
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: false, powerPreference: "high-performance" });
} catch (e) {
  document.body.classList.add("sin-3d");
  throw e;
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
const ANISO = Math.min(8, renderer.capabilities.getMaxAnisotropy());

const FONDO_DIA = new THREE.Color(0xf3f3f1), FONDO_NOCHE = new THREE.Color(0x121315);
const escena = new THREE.Scene();
escena.background = FONDO_DIA.clone();
const pmrem = new THREE.PMREMGenerator(renderer);
escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
escena.environmentIntensity = 0.5;

const camara = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
const controles = new OrbitControls(camara, lienzo);
controles.enableDamping = true;
controles.dampingFactor = 0.07;
controles.enablePan = false;
controles.rotateSpeed = 0.55;
controles.zoomSpeed = 0.7;
controles.minPolarAngle = 0.35;
controles.maxPolarAngle = 1.25;

/* ---------------- Luz: día claro y neutro ---------------- */
const cielo = new THREE.HemisphereLight(0xf4f7fb, 0xa9a9a7, 0.75);
escena.add(cielo);
const sol = new THREE.DirectionalLight(0xffffff, 3.3);
sol.position.set(-11, 9.5, 1.2);
sol.target.position.set(0, 0, -0.6);
sol.castShadow = true;
sol.shadow.mapSize.set(2048, 2048);
Object.assign(sol.shadow.camera, { left: -9, right: 9, top: 8, bottom: -8, near: 1, far: 30 });
sol.shadow.bias = -0.0005;
sol.shadow.normalBias = 0.025;
sol.shadow.radius = 4;
escena.add(sol, sol.target);
const relleno = new THREE.DirectionalLight(0xeef3f8, 0.7);
relleno.position.set(8, 6, 9);
escena.add(relleno);

/* ---------------- Texturas hechas a mano ---------------- */
const rnd = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
function lienzoTex(w, h, dibujar, rep = [1, 1], color = true) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  dibujar(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...rep);
  t.anisotropy = ANISO;
  return t;
}
function manchas(x, w, h, n, tonos, rmin, rmax, alfa) {
  for (let i = 0; i < n; i++) {
    const cx = rnd() * w, cy = rnd() * h, r = rmin + rnd() * (rmax - rmin);
    const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
    const t = tonos[Math.floor(rnd() * tonos.length)];
    g.addColorStop(0, `rgba(${t},${alfa})`); g.addColorStop(1, `rgba(${t},0)`);
    x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
}
function grano(x, w, h, n, alfa, tam = 1.4) {
  for (let i = 0; i < n; i++) {
    const v = rnd() < 0.5 ? 0 : 255;
    x.fillStyle = `rgba(${v},${v},${v},${alfa * rnd()})`;
    x.fillRect(rnd() * w, rnd() * h, 0.6 + rnd() * tam, 0.6 + rnd() * tam);
  }
}
/* Hormigón pulido: árido fino, llana y manchas suaves */
function dibujarHormigon(x, w, h, base) {
  x.fillStyle = base; x.fillRect(0, 0, w, h);
  manchas(x, w, h, 90, ["150,150,148", "214,214,211", "170,169,166"], 90, 380, 0.2);
  // Marcas de llana
  x.lineWidth = 1.2;
  for (let i = 0; i < 220; i++) {
    const cx = rnd() * w, cy = rnd() * h, r = 40 + rnd() * 160, a = rnd() * 6;
    x.strokeStyle = `rgba(${rnd() < 0.5 ? "255,255,255" : "110,110,108"},${0.04 + rnd() * 0.05})`;
    x.beginPath(); x.arc(cx, cy, r, a, a + 0.6 + rnd()); x.stroke();
  }
  // Árido
  for (let i = 0; i < 9000; i++) {
    const v = 95 + Math.floor(rnd() * 120);
    x.fillStyle = `rgba(${v},${v},${v - 2},${0.25 + rnd() * 0.45})`;
    x.beginPath(); x.arc(rnd() * w, rnd() * h, 0.6 + rnd() * 2.2, 0, Math.PI * 2); x.fill();
  }
  grano(x, w, h, 70000, 0.16, 1.1);
  manchas(x, w, h, 14, ["120,118,114"], 30, 120, 0.12);
}
const texHormigon = (base = "#b9b8b4", rep = [1, 1]) => lienzoTex(1024, 1024, (x, w, h) => dibujarHormigon(x, w, h, base), rep);
const texYeso = rep => lienzoTex(1024, 512, (x, w, h) => {
  x.fillStyle = "#f4f4f2"; x.fillRect(0, 0, w, h);
  manchas(x, w, h, 40, ["232,232,229", "250,250,249"], 60, 240, 0.5);
  grano(x, w, h, 12000, 0.06);
}, rep);
const texLadrillo = rep => lienzoTex(1024, 1024, (x, w, h) => {
  x.fillStyle = "#e6e6e3"; x.fillRect(0, 0, w, h);
  const bh = 32, bw = 96;
  for (let f = 0; f < h / bh; f++) for (let c = -1; c < w / bw + 1; c++) {
    const ox = (f % 2) * bw / 2, v = 244 + Math.floor((rnd() - 0.5) * 10);
    x.fillStyle = `rgb(${v},${v},${v - 2})`;
    x.fillRect(c * bw + ox + 2, f * bh + 2, bw - 4, bh - 4);
  }
  manchas(x, w, h, 30, ["225,225,222"], 30, 160, 0.3);
  grano(x, w, h, 12000, 0.07);
}, rep);
const texPersa = () => lienzoTex(1024, 760, (x, w, h) => {
  const fondo = "#45423f", medio = "#6f6b66", claro = "#b9b2a6", oscuro = "#2b2927";
  x.fillStyle = fondo; x.fillRect(0, 0, w, h);
  const flor = (cx, cy, r, c1, c2, puntas = 8) => {
    x.fillStyle = c1; x.beginPath();
    for (let i = 0; i < puntas * 2; i++) { const a = i / (puntas * 2) * Math.PI * 2, rr = i % 2 ? r * 0.5 : r; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
    x.fill(); x.fillStyle = c2; x.beginPath(); x.arc(cx, cy, r * 0.3, 0, Math.PI * 2); x.fill();
  };
  x.strokeStyle = medio; x.lineWidth = 2; x.globalAlpha = 0.7;
  for (let i = 0; i < 160; i++) { const cx = rnd() * w, cy = rnd() * h; x.beginPath(); x.arc(cx, cy, 8 + rnd() * 16, rnd() * 6, rnd() * 6 + 2.5); x.stroke(); }
  x.globalAlpha = 1;
  for (let i = 0; i < 420; i++) flor(rnd() * w, rnd() * h, 3 + rnd() * 5, rnd() < 0.55 ? medio : claro, oscuro, 6);
  x.save(); x.translate(w / 2, h / 2);
  x.fillStyle = oscuro; x.beginPath();
  for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2, r = i % 2 ? 1 : 0.82; x.lineTo(Math.cos(a) * 190 * r, Math.sin(a) * 130 * r); }
  x.fill();
  x.fillStyle = medio; x.beginPath(); x.ellipse(0, 0, 120, 82, 0, 0, Math.PI * 2); x.fill();
  x.fillStyle = fondo; x.beginPath(); x.ellipse(0, 0, 86, 58, 0, 0, Math.PI * 2); x.fill();
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; flor(Math.cos(a) * 150, Math.sin(a) * 104, 10, claro, oscuro); flor(Math.cos(a) * 62, Math.sin(a) * 42, 7, claro, medio); }
  flor(0, 0, 22, claro, oscuro, 12);
  x.restore();
  x.fillStyle = oscuro; x.fillRect(0, 0, w, 70); x.fillRect(0, h - 70, w, 70); x.fillRect(0, 0, 70, h); x.fillRect(w - 70, 0, 70, h);
  x.strokeStyle = claro; x.lineWidth = 3; x.strokeRect(20, 20, w - 40, h - 40); x.strokeRect(74, 74, w - 148, h - 148);
  for (let i = 45; i < w - 30; i += 30) { flor(i, 45, 9, medio, claro); flor(i, h - 45, 9, medio, claro); }
  for (let j = 75; j < h - 60; j += 30) { flor(45, j, 9, medio, claro); flor(w - 45, j, 9, medio, claro); }
  grano(x, w, h, 40000, 0.3);
});
const texMetal = () => lienzoTex(512, 512, (x, w, h) => {
  x.fillStyle = "#b8bbbd"; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 1400; i++) { const v = 150 + Math.floor(rnd() * 90); x.fillStyle = `rgba(${v},${v},${v + 3},.35)`; x.fillRect(0, rnd() * h, w, 1); }
  manchas(x, w, h, 12, ["255,255,255"], 60, 200, 0.25);
});
const texCuero = () => lienzoTex(512, 512, (x, w, h) => {
  x.fillStyle = "#1b1a19"; x.fillRect(0, 0, w, h);
  manchas(x, w, h, 40, ["60,58,55", "8,8,8"], 20, 90, 0.35);
  for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(0,0,0,${rnd() * 0.5})`; x.fillRect(rnd() * w, rnd() * h, 1, 1); }
}, [2, 2]);
/* Hoja con nervaduras */
const texHoja = (base, nervio, varieg = false) => lienzoTex(256, 512, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0, base[0]); g.addColorStop(0.5, base[1]); g.addColorStop(1, base[0]);
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  if (varieg) for (let y = 0; y < h; y += 14 + rnd() * 18) { x.fillStyle = `rgba(20,40,20,${0.25 + rnd() * 0.3})`; x.fillRect(0, y, w, 3 + rnd() * 6); }
  x.strokeStyle = nervio; x.lineWidth = 5; x.beginPath(); x.moveTo(w / 2, h); x.lineTo(w / 2, 0); x.stroke();
  x.lineWidth = 2;
  for (let y = h - 30; y > 20; y -= 34) { x.beginPath(); x.moveTo(w / 2, y); x.quadraticCurveTo(w * 0.25, y - 20, 0, y - 60); x.moveTo(w / 2, y); x.quadraticCurveTo(w * 0.75, y - 20, w, y - 60); x.stroke(); }
  if (varieg) { x.strokeStyle = "#c9c27a"; x.lineWidth = 8; x.strokeRect(0, 0, w, h); }
  grano(x, w, h, 6000, 0.12);
});
const texPunto = () => lienzoTex(64, 64, (x, w, h) => {
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g; x.fillRect(0, 0, w, h);
});

/* ---------------- Materiales ---------------- */
const B = 0xffffff, HUESO = 0xf1f1f1, CLARO = 0xdcdcdc, GRIS = 0xa8a8a8, OSCURO = 0x3c3c3c, N = 0x161616;
const CROMO = 0xd0d0d1, ACRILICO = 0xfafafb, LINO = 0xd9d0bf, CUERO = 0x1a1918, CREMA = 0xdcd5c8, TAUPE = 0x6d675f, NARANJA = 0xff7a1a;
const MAQUINA = 0xece7da, PIEL = 0xd2a587, POLERA = 0xf6f6f4;
const PALETA = {
  [B]: { color: 0xf2f2f0, roughness: 0.9 },
  [HUESO]: { color: 0xe6e3dd, roughness: 0.85 },
  [CLARO]: { color: 0xc8c8c6, roughness: 0.55, metalness: 0.1 },
  [GRIS]: { color: 0xa9adb1, roughness: 0.32, metalness: 0.85 },
  [OSCURO]: { color: 0x3b3a38, roughness: 0.9 },
  [N]: { color: 0x151515, roughness: 0.5, metalness: 0.15 },
  [CROMO]: { color: 0xe2e3e5, roughness: 0.12, metalness: 1 },
  [ACRILICO]: { color: 0xf4f6f7, roughness: 0.05, metalness: 0, opacity: 0.2, depthWrite: false },
  [LINO]: { color: LINO, roughness: 0.95 },
  [CUERO]: { color: 0xffffff, map: texCuero(), roughness: 0.36, metalness: 0.05 },
  [MAQUINA]: { color: MAQUINA, roughness: 0.38, metalness: 0.05 },
  [PIEL]: { color: PIEL, roughness: 0.7 },
  [POLERA]: { color: POLERA, roughness: 0.95 },
  [NARANJA]: { color: 0xffb070, emissive: NARANJA, emissiveIntensity: 0.25, roughness: 0.2 }
};

class Taller {
  constructor(id) {
    this.id = id;
    this.grupo = new THREE.Group();
    this.grupo.userData.zona = id;
    this.mats = new Map();
    this.lineas = new THREE.LineBasicMaterial({ color: 0xb4b4b2, transparent: true });
    this.texturados = [];
  }
  mat(color, extra = {}) {
    const k = color + JSON.stringify(Object.keys(extra));
    if (!extra.map && this.mats.has(k)) return this.mats.get(k);
    const base = PALETA[color] || { color, roughness: 0.95 };
    if (extra.map && extra.color === undefined) extra = { ...extra, color: 0xffffff };
    const m = new THREE.MeshStandardMaterial({ transparent: true, ...base, ...extra });
    m.userData.op0 = m.opacity;
    if (extra.map) this.texturados.push(m); else this.mats.set(k, m);
    return m;
  }
  pieza(geo, color, pos = [0, 0, 0], rot = [0, 0, 0], o = {}) {
    const m = new THREE.Mesh(geo, o.material || this.mat(color, o.matExtra || {}));
    m.position.set(...pos);
    m.rotation.set(...rot);
    if (o.escala) m.scale.set(...o.escala);
    m.castShadow = o.sombra !== false && color !== ACRILICO;
    m.receiveShadow = true;
    if (color === ACRILICO) {
      const l = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 28), this.lineas);
      l.raycast = () => {};
      m.add(l);
    }
    (o.padre || this.grupo).add(m);
    return m;
  }
  opacidad(v) {
    const todos = new Set([...this.mats.values(), ...this.texturados, this.lineas]);
    this.grupo.traverse(o => { if (o.material) [].concat(o.material).forEach(m => todos.add(m)); });
    for (const m of todos) { if (m.userData.op0 === undefined) m.userData.op0 = m.opacity; m.transparent = true; m.opacity = v * m.userData.op0; }
  }
}

const caja = (x, y, z) => new THREE.BoxGeometry(x, y, z);
const redonda = (x, y, z, r = 0.04, s = 4) => new RoundedBoxGeometry(x, y, z, s, r);
const cil = (rt, rb, h, seg = 28) => new THREE.CylinderGeometry(rt, rb, h, seg);
const tubo = (puntos, r = 0.015, seg = 48) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntos.map(p => new THREE.Vector3(...p))), seg, r, 8, false);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const capsulaZ = (r, largo) => { const g = new THREE.CapsuleGeometry(r, largo, 8, 20); g.rotateX(Math.PI / 2); return g; };
const capsulaX = (r, largo) => { const g = new THREE.CapsuleGeometry(r, largo, 8, 20); g.rotateZ(Math.PI / 2); return g; };

/* Textura en escala de grises / color desde una imagen */
const cargadas = [];
function texturaGris(src, w = 512, h = 512) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const ctx = c.getContext("2d"); ctx.fillStyle = "#ddd"; ctx.fillRect(0, 0, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const img = new Image();
  cargadas.push(new Promise(r => {
    img.onload = () => { const s = Math.max(w / img.width, h / img.height); ctx.filter = "grayscale(1) contrast(1.08)"; ctx.drawImage(img, (w - img.width * s) / 2, (h - img.height * s) / 2, img.width * s, img.height * s); t.needsUpdate = true; r(); };
    img.onerror = r;
  }));
  img.src = src;
  return t;
}
const cargador = new THREE.TextureLoader();
function texturaColor(src) {
  const t = cargador.load(src);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO;
  return t;
}
function texturaTexto(dibujar, w = 512, h = 512) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  dibujar(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
function pantallaViva(w, h) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return { c, x: c.getContext("2d"), t, w, h };
}
const imagen = src => { const i = new Image(); i.src = src; cargadas.push(new Promise(r => { i.onload = r; i.onerror = r; })); return i; };
function cubrir(x, img, dx, dy, dw, dh, filtro = "none") {
  if (!img.complete || !img.naturalWidth) return;
  const s = Math.max(dw / img.naturalWidth, dh / img.naturalHeight);
  x.save(); x.beginPath(); x.rect(dx, dy, dw, dh); x.clip(); x.filter = filtro;
  x.drawImage(img, dx + (dw - img.naturalWidth * s) / 2, dy + (dh - img.naturalHeight * s) / 2, img.naturalWidth * s, img.naturalHeight * s);
  x.restore();
}

/* Cinta (perfil 2D barrido): papel del sinfín */
function cinta(perfil, z0, z1, ejeX = false) {
  const g = new THREE.BufferGeometry();
  const pos = [], idx = [];
  perfil.forEach(([x, y]) => { if (ejeX) pos.push(z0, y, x, z1, y, x); else pos.push(x, y, z0, x, y, z1); });
  for (let i = 0; i < perfil.length - 1; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

const talleres = new Map();
const nuevo = id => { const t = new Taller(id); talleres.set(id, t); escena.add(t.grupo); return t; };

/* ---------------- Lámparas encendibles ---------------- */
const lamparas = [];
function lampara(id, nombre, mallas, luz, padre, emisivo = 0xfff3e0) {
  luz.intensity = 0; luz.userData.max = luz.userData.max || 3;
  padre.add(luz);
  const l = { id, nombre, mallas, luz, on: false, nivel: 0, emisivo };
  mallas.forEach(m => { m.userData.lampara = id; m.material = m.material.clone(); m.material.emissive = new THREE.Color(emisivo); m.material.emissiveIntensity = 0.05; });
  lamparas.push(l);
  return l;
}

/* Plantas */
const plantas = [];
function hojaMonstera() {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(0.18, 0.02, 0.34, 0.2, 0.3, 0.42);
  s.bezierCurveTo(0.26, 0.6, 0.1, 0.68, 0, 0.66);
  s.bezierCurveTo(-0.1, 0.68, -0.26, 0.6, -0.3, 0.42);
  s.bezierCurveTo(-0.34, 0.2, -0.18, 0.02, 0, 0);
  // Perforaciones características
  for (const [x, y, rx, ry] of [[0.14, 0.32, 0.035, 0.07], [-0.14, 0.32, 0.035, 0.07], [0.17, 0.48, 0.03, 0.06], [-0.17, 0.48, 0.03, 0.06], [0.1, 0.18, 0.025, 0.05], [-0.1, 0.18, 0.025, 0.05]]) {
    const h = new THREE.Path(); h.absellipse(x, y, rx, ry, 0, Math.PI * 2, false, x > 0 ? -0.5 : 0.5); s.holes.push(h);
  }
  const g = new THREE.ShapeGeometry(s, 16);
  arquear(g, 0.18, 0.12);
  return g;
}
function hojaOval(ancho, largo, violin = false) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  if (violin) { s.bezierCurveTo(ancho * 0.6, 0.05 * largo, ancho * 0.35, 0.45 * largo, ancho * 0.55, 0.75 * largo); s.bezierCurveTo(ancho * 0.6, 0.95 * largo, 0.1 * ancho, largo, 0, largo); s.bezierCurveTo(-0.1 * ancho, largo, -ancho * 0.6, 0.95 * largo, -ancho * 0.55, 0.75 * largo); s.bezierCurveTo(-ancho * 0.35, 0.45 * largo, -ancho * 0.6, 0.05 * largo, 0, 0); }
  else { s.bezierCurveTo(ancho * 0.7, 0.2 * largo, ancho * 0.5, 0.8 * largo, 0, largo); s.bezierCurveTo(-ancho * 0.5, 0.8 * largo, -ancho * 0.7, 0.2 * largo, 0, 0); }
  const g = new THREE.ShapeGeometry(s, 12);
  arquear(g, 0.2, 0.12);
  return g;
}
function hojaEspada(ancho, largo) {
  const s = new THREE.Shape();
  s.moveTo(-ancho / 2, 0); s.quadraticCurveTo(-ancho * 0.6, largo * 0.6, 0, largo); s.quadraticCurveTo(ancho * 0.6, largo * 0.6, ancho / 2, 0);
  const g = new THREE.ShapeGeometry(s, 10);
  arquear(g, 0.15, 0.4);
  return g;
}
/* Curva una hoja plana: se dobla en el eje central y se arquea hacia atrás */
function arquear(g, cuenco, caida) {
  const p = g.attributes.position;
  const uv = g.attributes.uv;
  g.computeBoundingBox();
  const bb = g.boundingBox, an = bb.max.x - bb.min.x || 1, la = bb.max.y - bb.min.y || 1;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i);
    const u = (x - bb.min.x) / an, v = (y - bb.min.y) / la;
    p.setZ(i, Math.pow(Math.abs(x) / (an / 2), 2) * cuenco * an * 0.3 - v * v * caida * la);
    uv.setXY(i, u, v);
  }
  g.computeVertexNormals();
}
function planta(tipo, padre, pos, escala = 1, t = sala) {
  const p = new THREE.Group(); p.position.set(...pos); p.scale.setScalar(escala); padre.add(p);
  const maceta = tipo === "ficus" ? 0xe9e6e0 : tipo === "espada" ? 0x2a2826 : 0x1c1b1a;
  t.pieza(new THREE.LatheGeometry([[0.001, 0], [0.2, 0], [0.24, 0.05], [0.27, 0.48], [0.25, 0.48], [0.001, 0.47]].map(([a, b]) => new THREE.Vector2(a, b)), 40), maceta, [0, 0, 0], [0, 0, 0], { padre: p, matExtra: { roughness: 0.75 } });
  t.pieza(cil(0.245, 0.245, 0.02, 32), 0x3b2f25, [0, 0.46, 0], [0, 0, 0], { padre: p });
  const hojas = new THREE.Group(); p.add(hojas);
  if (tipo === "monstera") {
    const mat = t.mat(0x3f6b3a, { map: texHoja(["#2f5a2b", "#4a7d40"], "#7fa96e"), side: THREE.DoubleSide, roughness: 0.55 });
    const g = hojaMonstera();
    for (let i = 0; i < 11; i++) {
      const a = i / 11 * Math.PI * 2 + rnd() * 0.4, alto = 0.7 + rnd() * 0.6, r = 0.25 + rnd() * 0.3;
      const tip = [Math.cos(a) * r, alto, Math.sin(a) * r];
      t.pieza(tubo([[0, 0.46, 0], [Math.cos(a) * r * 0.35, alto * 0.75, Math.sin(a) * r * 0.35], tip], 0.009, 14), 0x557a45, [0, 0, 0], [0, 0, 0], { padre: hojas });
      const h = new THREE.Mesh(g, mat); h.castShadow = true; h.receiveShadow = true;
      h.position.set(...tip); h.rotation.order = "YXZ"; h.rotation.set(-1.0 - rnd() * 0.45, -a - Math.PI / 2, (rnd() - 0.5) * 0.4);
      h.scale.setScalar(0.85 + rnd() * 0.45);
      hojas.add(h);
    }
  } else if (tipo === "ficus") {
    t.pieza(tubo([[0, 0.45, 0], [0.03, 1.0, 0.02], [-0.02, 1.5, 0.0], [0.02, 1.95, 0.03]], 0.03, 20), 0x6b5a48, [0, 0, 0], [0, 0, 0], { padre: p, matExtra: { roughness: 0.9 } });
    const mat = t.mat(0x37592f, { map: texHoja(["#2b4c26", "#40693a"], "#7c9c6b"), side: THREE.DoubleSide, roughness: 0.45 });
    const g = hojaOval(0.26, 0.36, true);
    for (let i = 0; i < 30; i++) {
      const y = 1.0 + rnd() * 1.1, a = rnd() * Math.PI * 2, r = 0.1 + rnd() * 0.18;
      const h = new THREE.Mesh(g, mat); h.castShadow = true; h.receiveShadow = true;
      h.position.set(Math.cos(a) * r, y, Math.sin(a) * r); h.rotation.order = "YXZ";
      h.rotation.set(-0.7 - rnd() * 0.7, -a - Math.PI / 2, (rnd() - 0.5) * 0.6);
      h.scale.setScalar(0.7 + rnd() * 0.5);
      hojas.add(h);
    }
  } else {
    const mat = t.mat(0x3d5a33, { map: texHoja(["#2d4a26", "#41633a"], "#5d7d50", true), side: THREE.DoubleSide, roughness: 0.4 });
    for (let i = 0; i < 13; i++) {
      const a = rnd() * Math.PI * 2, r = rnd() * 0.12;
      const h = new THREE.Mesh(hojaEspada(0.07 + rnd() * 0.03, 0.55 + rnd() * 0.45), mat); h.castShadow = true;
      h.position.set(Math.cos(a) * r, 0.46, Math.sin(a) * r); h.rotation.order = "YXZ";
      h.rotation.set(-0.05 - rnd() * 0.2, rnd() * Math.PI, 0);
      hojas.add(h);
    }
  }
  plantas.push({ g: hojas, fase: rnd() * 10 });
  return p;
}

/* =====================================================
   SALA
   ===================================================== */
let globo, motas;
const sala = new Taller("sala");
escena.add(sala.grupo);
{
  const s = sala;
  // Piso de hormigón pulido, con relieve y juntas cortadas
  const piso = texHormigon("#bcbbb7", [2.4, 2]);
  const relieve = lienzoTex(1024, 1024, (x, w, h) => dibujarHormigon(x, w, h, "#808080"), [2.4, 2], false);
  s.pieza(caja(12, 0.25, 10), B, [0, -0.125, 0], [0, 0, 0], { sombra: false, matExtra: { map: piso, bumpMap: relieve, bumpScale: 0.8, roughness: 0.48, metalness: 0.02 } });
  for (const x of [-3, 0, 3]) s.pieza(caja(0.012, 0.004, 10), 0x7d7c79, [x, 0.0005, 0], [0, 0, 0], { sombra: false });
  for (const z of [-2, 1, 4]) s.pieza(caja(12, 0.004, 0.012), 0x7d7c79, [0, 0.0005, z], [0, 0, 0], { sombra: false });
  // Muros blancos
  s.pieza(caja(12.2, 3.4, 0.2), B, [-0.1, 1.7, -5.1], [0, 0, 0], { sombra: false, matExtra: { map: texLadrillo([3, 1]), roughness: 0.92 } });
  s.pieza(caja(12.0, 0.1, 0.03), B, [0, 0.05, -4.985]);
  s.pieza(cil(0.2, 0.2, 11.6, 28), GRIS, [-0.1, 3.05, -4.7], [0, 0, Math.PI / 2]);
  for (let x = -5; x <= 5; x += 1.4) s.pieza(cil(0.205, 0.205, 0.03, 28), CROMO, [x, 3.05, -4.7], [0, 0, Math.PI / 2]);
  const X = -6.1, w0 = -4.3, w1 = -0.1, y0 = 0.8, y1 = 3.1;
  const yeso = { map: texYeso([2, 1]) };
  s.pieza(caja(0.2, y0, 10.2), B, [X, y0 / 2, -0.1], [0, 0, 0], { sombra: false, matExtra: yeso });
  s.pieza(caja(0.2, 3.4 - y1, 10.2), B, [X, (3.4 + y1) / 2, -0.1], [0, 0, 0], { sombra: false, matExtra: yeso });
  s.pieza(caja(0.2, y1 - y0, w0 + 5.2), B, [X, (y0 + y1) / 2, (-5.2 + w0) / 2], [0, 0, 0], { matExtra: yeso });
  s.pieza(caja(0.2, y1 - y0, 5.0 - w1), B, [X, (y0 + y1) / 2, (w1 + 5.0) / 2], [0, 0, 0], { matExtra: yeso });
  s.pieza(caja(0.03, 0.1, 10.0), B, [-5.985, 0.05, 0]);
  const vm = 0.03;
  for (let i = 0; i <= 8; i++) { const z = w0 + (w1 - w0) * i / 8; s.pieza(caja(0.07, y1 - y0, vm), N, [X, (y0 + y1) / 2, z]); }
  for (let k = 0; k <= 6; k++) s.pieza(caja(0.07, vm, w1 - w0), N, [X, y0 + (y1 - y0) * k / 6, (w0 + w1) / 2]);
  s.pieza(caja(0.3, 0.05, w1 - w0 + 0.1), B, [X + 0.12, y0 - 0.02, (w0 + w1) / 2], [0, 0, 0], { matExtra: { map: texHormigon("#d6d5d2") } });
  // Columna con la lámpara de globo
  const col = new THREE.Group(); col.position.set(0.95, 0, -1.25); s.grupo.add(col);
  s.pieza(caja(0.5, 3.4, 0.5), B, [0, 1.7, 0], [0, 0, 0], { padre: col, matExtra: { map: texHormigon("#d3d2ce", [0.5, 2]) } });
  s.pieza(caja(0.39, 0.19, 0.19), B, [0.12, 0.095, 0.38], [0, 0, 0], { padre: col, matExtra: { map: texHormigon("#a9a8a4") } });
  for (const dx of [-0.12, 0, 0.12]) s.pieza(caja(0.09, 0.192, 0.11), 0x3a3835, [0.12 + dx, 0.095, 0.38], [0, 0, 0], { padre: col, sombra: false });
  s.pieza(new THREE.LatheGeometry([[0, 0], [0.07, 0], [0.04, 0.05], [0.06, 0.09], [0.1, 0.12], [0.001, 0.12]].map(([a, b]) => new THREE.Vector2(a, b)), 32), CROMO, [0.12, 0.19, 0.38], [0, 0, 0], { padre: col });
  globo = s.pieza(new THREE.SphereGeometry(0.13, 32, 20), NARANJA, [0.12, 0.42, 0.38], [0, 0, 0], { padre: col, sombra: false });
  const luzGlobo = new THREE.PointLight(0xff8a3a, 0, 5, 1.6); luzGlobo.userData.max = 5; luzGlobo.position.set(0.12, 0.5, 0.5);
  lampara("globo", "Lámpara de globo", [globo], luzGlobo, col, NARANJA);
  s.grupo.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(1.07, 0.3, -0.87), V(1.0, 0.6, -0.99), V(1.0, 1.6, -0.99)]), new THREE.LineBasicMaterial({ color: 0x111111, transparent: true })));
  // Revistas amarradas
  const pila = (x, z, n, giro) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = giro; s.grupo.add(g);
    for (let i = 0; i < n; i++) s.pieza(caja(0.24, 0.012, 0.32), i % 5 ? 0x2f2f30 : 0x8a8a8b, [(rnd() - 0.5) * 0.015, 0.006 + i * 0.012, (rnd() - 0.5) * 0.015], [0, (rnd() - 0.5) * 0.06, 0], { padre: g, sombra: i === n - 1 });
    const h = n * 0.012;
    s.pieza(caja(0.004, h + 0.004, 0.33), 0xb59e78, [0, h / 2, 0], [0, 0, 0], { padre: g, sombra: false });
    s.pieza(caja(0.25, h + 0.004, 0.004), 0xb59e78, [0, h / 2, 0.06], [0, 0, 0], { padre: g, sombra: false });
  };
  pila(1.6, -1.35, 34, 0.1); pila(1.62, -0.9, 14, -0.15); pila(1.92, -1.15, 20, 0.3);
  // Lámparas de papel
  [[-2.1, 2.85, -0.6, 0.3], [0.2, 2.45, 1.25, 0.27]].forEach(([x, y, z, r], i) => {
    const m = s.pieza(new THREE.SphereGeometry(r, 32, 20), 0xfbfaf7, [x, y, z], [0, 0, 0], { sombra: false, matExtra: { roughness: 1 } });
    s.grupo.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(x, y + r, z), V(x, 3.4, z)]), new THREE.LineBasicMaterial({ color: 0x111111, transparent: true })));
    const luz = new THREE.PointLight(0xfff0d8, 0, 7, 1.4); luz.userData.max = 7; luz.position.set(x, y - 0.05, z);
    lampara("papel" + i, "Lámpara de papel", [m], luz, s.grupo, 0xfff3df);
  });
  // Alfombra persa
  const RX = 0.6, RZ = 1.15;
  s.pieza(caja(3.3, 0.02, 2.45), B, [RX, 0.011, RZ], [0, 0, 0], { sombra: false, matExtra: { map: texPersa(), roughness: 1 } });
  for (let i = 0; i < 30; i++) {
    const z = RZ - 1.18 + i * 0.081;
    for (const x of [RX - 1.65, RX + 1.65]) s.pieza(caja(0.09, 0.006, 0.012), CREMA, [x + (x < RX ? -0.04 : 0.04), 0.004, z], [0, 0, 0], { sombra: false });
  }
  // Plantas
  planta("monstera", s.grupo, [-5.5, 0, -4.5], 1.15);
  planta("ficus", s.grupo, [5.45, 0, 4.45], 1.05);
  planta("espada", s.grupo, [-5.55, 0, 2.55], 1.0);
  planta("monstera", s.grupo, [5.35, 0, -1.6], 0.8);
  planta("espada", s.grupo, [2.85, 0, 0.6], 0.75);
  // Polvo flotando en la luz de la ventana
  const n = 260, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { pos[i * 3] = -5.6 + rnd() * 4.5; pos[i * 3 + 1] = 0.2 + rnd() * 2.8; pos[i * 3 + 2] = -4.2 + rnd() * 4.6; }
  const gp = new THREE.BufferGeometry(); gp.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  motas = new THREE.Points(gp, new THREE.PointsMaterial({ size: 0.035, map: texPunto(), transparent: true, opacity: 0.55, depthWrite: false, color: 0xffffff }));
  motas.raycast = () => {};
  escena.add(motas);
}

/* =====================================================
   01 CONFECCIÓN — máquina industrial y Javier cosiendo
   ===================================================== */
let aguja, volante, telaCostura;
const cuerpo = {};
{
  const t = nuevo("confeccion");
  const g = t.grupo; g.position.set(-5.2, 0, -2.85);
  // Mesa industrial: cubierta gris y patas de acero en K
  t.pieza(redonda(0.6, 0.04, 1.25, 0.01), 0xa7a49f, [0, 0.76, 0], [0, 0, 0], { matExtra: { roughness: 0.6 } });
  const acero = 0x9fa3a6;
  for (const z of [-0.52, 0.52]) {
    for (const s of [-1, 1]) t.pieza(caja(0.05, 0.74, 0.04), acero, [s * 0.18, 0.37, z], [0, 0, s * 0.18], { matExtra: { metalness: 0.7, roughness: 0.4 } });
    t.pieza(caja(0.56, 0.03, 0.06), acero, [0, 0.015, z], [0, 0, 0], { matExtra: { metalness: 0.7, roughness: 0.4 } });
    t.pieza(caja(0.42, 0.05, 0.05), acero, [0, 0.72, z], [0, 0, 0], { matExtra: { metalness: 0.7, roughness: 0.4 } });
  }
  t.pieza(caja(0.05, 0.05, 1.04), acero, [0, 0.26, 0], [0, 0, 0], { matExtra: { metalness: 0.7, roughness: 0.4 } });
  // Pedal y varilla
  t.pieza(caja(0.3, 0.025, 0.26), 0x8f9396, [0.08, 0.06, 0.05], [0, 0, -0.18], { matExtra: { metalness: 0.5, roughness: 0.5 } });
  t.pieza(caja(0.2, 0.01, 0.18), N, [0.08, 0.077, 0.05], [0, 0, -0.18]);
  t.pieza(cil(0.006, 0.006, 0.56, 6), CROMO, [0.0, 0.38, -0.18]);
  // Motor bajo la mesa y cajón
  t.pieza(redonda(0.2, 0.16, 0.26, 0.02), 0xc9c3b5, [-0.02, 0.62, -0.3], [0, 0, 0], { matExtra: { roughness: 0.5 } });
  t.pieza(cil(0.07, 0.07, 0.04, 24), 0x7d7a74, [-0.02, 0.62, -0.45], [Math.PI / 2, 0, 0]);
  t.pieza(redonda(0.4, 0.1, 0.3, 0.01), 0xb8b4ac, [0, 0.69, 0.42]);
  // Máquina: bancada, columna, brazo, cabezal y volante
  const m = new THREE.Group(); m.position.set(-0.02, 0.78, 0.02); g.add(m);
  t.pieza(redonda(0.2, 0.03, 0.5, 0.008), MAQUINA, [0, 0.015, 0], [0, 0, 0], { padre: m });
  t.pieza(caja(0.08, 0.004, 0.08), CROMO, [0.02, 0.032, 0.2], [0, 0, 0], { padre: m });
  t.pieza(redonda(0.14, 0.3, 0.14, 0.03), MAQUINA, [-0.01, 0.17, -0.18], [0, 0, 0], { padre: m });
  t.pieza(redonda(0.12, 0.12, 0.46, 0.035), MAQUINA, [-0.01, 0.31, 0.02], [0, 0, 0], { padre: m });
  t.pieza(redonda(0.12, 0.25, 0.1, 0.03), MAQUINA, [-0.01, 0.22, 0.22], [0, 0, 0], { padre: m });
  t.pieza(caja(0.02, 0.06, 0.012), 0x2a5bd7, [0.052, 0.31, 0.02], [0, 0, 0], { padre: m }); // franja azul
  t.pieza(cil(0.022, 0.022, 0.025, 24), 0xc0bcb2, [0.065, 0.2, -0.16], [0, 0, Math.PI / 2], { padre: m }); // perilla de puntada
  t.pieza(caja(0.006, 0.04, 0.04), 0xe7c64a, [0.052, 0.24, -0.11], [0, 0, 0], { padre: m }); // etiqueta de seguridad
  t.pieza(cil(0.012, 0.012, 0.03, 12), CROMO, [0.0, 0.36, 0.26], [0, 0, 0], { padre: m }); // tensor
  t.pieza(cil(0.007, 0.007, 0.12, 8), CROMO, [0.02, 0.06, 0.24], [0, 0, 0], { padre: m }); // barra de aguja
  aguja = t.pieza(cil(0.002, 0.002, 0.05, 6), CROMO, [0.02, 0.0, 0.24], [0, 0, 0], { padre: m });
  t.pieza(caja(0.04, 0.006, 0.03), CROMO, [0.02, 0.036, 0.24], [0, 0, 0], { padre: m }); // prensatelas
  volante = t.pieza(cil(0.07, 0.07, 0.035, 36), 0xc8c4bb, [-0.01, 0.26, -0.27], [Math.PI / 2, 0, 0], { padre: m });
  t.pieza(cil(0.03, 0.03, 0.04, 20), 0x7d7a74, [-0.01, 0.26, -0.3], [Math.PI / 2, 0, 0], { padre: m });
  t.pieza(redonda(0.09, 0.3, 0.05, 0.015), 0xc9c3b5, [-0.01, 0.1, -0.27], [0, 0, 0], { padre: m }); // tapa de correa
  // Portaconos alto
  t.pieza(cil(0.012, 0.012, 1.05, 10), 0xece8df, [-0.22, 1.28, -0.5]);
  t.pieza(cil(0.008, 0.008, 0.42, 8), 0xece8df, [-0.1, 1.79, -0.5], [0, 0, Math.PI / 2]);
  t.pieza(caja(0.16, 0.01, 0.3), 0xece8df, [-0.2, 0.785, -0.5]);
  t.pieza(cil(0.03, 0.05, 0.14, 20), 0xf3f0e8, [-0.2, 0.86, -0.57]);
  t.pieza(cil(0.03, 0.05, 0.14, 20), 0x1f2530, [-0.2, 0.86, -0.43]);
  // Lámpara de cuello de cisne
  t.pieza(tubo([[-0.06, 1.12, 0.08], [0.0, 1.3, 0.16], [0.08, 1.22, 0.24], [0.06, 1.05, 0.26]], 0.006, 24), 0x8a8a8a, [0, 0, 0], [0, 0, 0], { matExtra: { metalness: 0.6, roughness: 0.4 } });
  const led = t.pieza(redonda(0.03, 0.02, 0.09, 0.008), 0xe9e4d6, [0.06, 1.04, 0.26], [0, 0, 0.2]);
  const luzLed = new THREE.SpotLight(0xf5f8ff, 0, 2.5, 0.7, 0.6, 1.2); luzLed.userData.max = 6;
  luzLed.position.set(0.06, 1.03, 0.26); luzLed.target.position.set(0.05, 0.76, 0.24); g.add(luzLed.target);
  lampara("maquina", "Luz de la máquina", [led], luzLed, g, 0xf5f8ff);
  // Tela negra bajo la aguja
  telaCostura = t.pieza(redonda(0.34, 0.01, 0.5, 0.004), N, [0.1, 0.795, 0.22], [0, 0.05, 0]);
  t.pieza(redonda(0.012, 0.36, 0.46, 0.004), N, [0.3, 0.62, 0.2], [0, 0.05, -0.1]);
  t.pieza(caja(0.16, 0.006, 0.018), CROMO, [0.18, 0.783, -0.35], [0, 0.4, 0]);
  t.pieza(caja(0.16, 0.006, 0.018), CROMO, [0.18, 0.783, -0.35], [0, -0.1, 0]);
  // Taburete
  const tb = new THREE.Group(); tb.position.set(0.68, 0, 0.12); g.add(tb);
  t.pieza(cil(0.17, 0.16, 0.06, 32), N, [0, 0.6, 0], [0, 0, 0], { padre: tb });
  t.pieza(cil(0.022, 0.022, 0.56, 10), CROMO, [0, 0.31, 0], [0, 0, 0], { padre: tb });
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; t.pieza(tubo([[0, 0.25, 0], [Math.cos(a) * 0.2, 0.08, Math.sin(a) * 0.2], [Math.cos(a) * 0.24, 0, Math.sin(a) * 0.24]], 0.01, 10), CROMO, [0, 0, 0], [0, 0, 0], { padre: tb }); }
  t.pieza(new THREE.TorusGeometry(0.17, 0.008, 6, 32), CROMO, [0, 0.22, 0], [Math.PI / 2, 0, 0], { padre: tb });

  // Javier cosiendo: boina negra, polera blanca y pantalón negro ancho
  const f = new THREE.Group(); f.position.set(0.68, 0, 0.14); g.add(f);
  const hueso = (r, color) => { const ms = new THREE.Mesh(new THREE.CapsuleGeometry(r, 1, 6, 14), t.mat(color)); ms.castShadow = ms.receiveShadow = true; f.add(ms); return ms; };
  const colocar = (ms, a, b) => {
    const d = new THREE.Vector3().subVectors(b, a), l = d.length();
    ms.position.copy(a).addScaledVector(d, 0.5);
    ms.scale.set(1, l / (1 + 2 * ms.geometry.parameters.radius), 1);
    ms.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  };
  t.pieza(redonda(0.26, 0.16, 0.34, 0.07), 0x1a1a1a, [0.0, 0.7, 0], [0, 0, 0], { padre: f });
  const torso = new THREE.Group(); torso.position.set(0.0, 0.76, 0); torso.rotation.z = 0.28; f.add(torso);
  t.pieza(redonda(0.24, 0.5, 0.4, 0.1), POLERA, [0, 0.25, 0], [0, 0, 0], { padre: torso });
  t.pieza(cil(0.045, 0.05, 0.08, 16), PIEL, [0, 0.53, 0], [0, 0, 0], { padre: torso });
  const cabeza = new THREE.Group(); cabeza.position.set(-0.02, 0.66, 0); torso.add(cabeza);
  t.pieza(new THREE.SphereGeometry(0.1, 24, 18), PIEL, [0, 0, 0], [0, 0, 0], { padre: cabeza, escala: [1.05, 1.1, 0.95] });
  t.pieza(new THREE.SphereGeometry(0.104, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.55), 0x231c16, [0.01, 0.0, 0], [0, 0, 0.2], { padre: cabeza });
  t.pieza(new THREE.SphereGeometry(0.135, 28, 14), 0x151515, [0.02, 0.07, 0], [0, 0, 0.25], { padre: cabeza, escala: [1, 0.42, 1] }); // boina
  t.pieza(cil(0.012, 0.012, 0.02, 8), 0x151515, [0.0, 0.135, 0], [0, 0, 0.25], { padre: cabeza });
  t.pieza(new THREE.TorusGeometry(0.03, 0.004, 6, 18), 0x111111, [-0.095, 0.01, 0.035], [0, Math.PI / 2, 0], { padre: cabeza }); // anteojos
  t.pieza(new THREE.TorusGeometry(0.03, 0.004, 6, 18), 0x111111, [-0.095, 0.01, -0.035], [0, Math.PI / 2, 0], { padre: cabeza });
  cuerpo.cabeza = cabeza; cuerpo.torso = torso;
  // Piernas
  for (const z of [-0.1, 0.1]) {
    const muslo = hueso(0.085, 0x161616), canilla = hueso(0.075, 0x161616);
    colocar(muslo, V(0.02, 0.7, z), V(-0.38, 0.66, z * 1.2));
    colocar(canilla, V(-0.38, 0.66, z * 1.2), V(-0.44, 0.1, z * 1.3));
    t.pieza(redonda(0.24, 0.08, 0.1, 0.03), 0x0c0c0c, [-0.5, 0.04, z * 1.3], [0, 0, 0], { padre: f });
  }
  // Brazos (se animan)
  cuerpo.brazos = [-1, 1].map(lado => ({ lado, brazo: hueso(0.05, POLERA), ante: hueso(0.04, PIEL), mano: t.pieza(new THREE.SphereGeometry(0.045, 16, 12), PIEL, [0, 0, 0], [0, 0, 0], { padre: f, escala: [1.3, 0.7, 1] }) }));
  cuerpo.colocar = colocar;
  cuerpo.figura = f;
}

/* =====================================================
   02 MOLDERÍA — mesa de corte con moldes
   ===================================================== */
{
  const t = nuevo("molderia");
  const g = t.grupo; g.position.set(-2.4, 0, -0.85);
  t.pieza(caja(2.5, 0.05, 1.45), 0xcfc6b6, [0, 0.9, 0], [0, 0, 0], { matExtra: { roughness: 0.7 } });
  for (const [x, z] of [[-1.18, -0.65], [1.18, -0.65], [-1.18, 0.65], [1.18, 0.65]]) t.pieza(caja(0.06, 0.88, 0.06), N, [x, 0.44, z]);
  t.pieza(caja(2.36, 0.025, 1.3), CLARO, [0, 0.24, 0]);
  t.pieza(cil(0.1, 0.1, 2.0), N, [0, 0.35, -0.3], [0, 0, Math.PI / 2], { casco: true });
  t.pieza(cil(0.09, 0.09, 2.0), CREMA, [0, 0.34, 0.05], [0, 0, Math.PI / 2]);
  t.pieza(cil(0.08, 0.08, 2.0), TAUPE, [0, 0.33, 0.37], [0, 0, Math.PI / 2]);
  // Papel de patronaje
  t.pieza(caja(2.25, 0.004, 1.2), B, [0.02, 0.927, 0], [0, 0.015, 0], { sombra: false });
  const plano = (forma, x, z, giro, color = HUESO) => {
    const geo = new THREE.ExtrudeGeometry(forma, { depth: 0.004, bevelEnabled: false });
    const p = t.pieza(geo, color, [x, 0.931, z], [-Math.PI / 2, 0, giro], { angulo: 10 });
    return p;
  };
  // Delantero
  const del = new THREE.Shape();
  del.moveTo(0, 0); del.lineTo(0.08, 0.02); del.quadraticCurveTo(0.12, 0.09, 0.2, 0.07); del.lineTo(0.34, 0.02);
  del.lineTo(0.37, -0.1); del.quadraticCurveTo(0.3, -0.18, 0.33, -0.26); del.lineTo(0.31, -0.62); del.lineTo(0, -0.62); del.lineTo(0, 0);
  plano(del, -0.95, -0.15, 0.08);
  // Espalda
  const esp = new THREE.Shape();
  esp.moveTo(0, 0); esp.quadraticCurveTo(0.08, -0.03, 0.14, 0.01); esp.lineTo(0.36, -0.03);
  esp.lineTo(0.38, -0.14); esp.quadraticCurveTo(0.31, -0.2, 0.34, -0.28); esp.lineTo(0.33, -0.66); esp.lineTo(0, -0.66); esp.lineTo(0, 0);
  plano(esp, -0.45, -0.18, -0.05);
  // Manga
  const man = new THREE.Shape();
  man.moveTo(-0.2, 0); man.bezierCurveTo(-0.12, 0.16, 0.12, 0.16, 0.2, 0); man.lineTo(0.14, -0.5); man.lineTo(-0.14, -0.5); man.lineTo(-0.2, 0);
  plano(man, 0.32, -0.15, 0.25);
  // Pantalón
  const pan = new THREE.Shape();
  pan.moveTo(0, 0); pan.lineTo(0.24, 0); pan.quadraticCurveTo(0.26, -0.14, 0.34, -0.2); pan.lineTo(0.26, -0.85); pan.lineTo(0.04, -0.85); pan.lineTo(0, 0);
  plano(pan, 0.62, -0.2, -0.1);
  // Tela negra cortada
  const tel = new THREE.Shape();
  tel.moveTo(0, 0); tel.lineTo(0.42, 0.02); tel.lineTo(0.44, -0.3); tel.lineTo(0.02, -0.32);
  plano(tel, -0.2, 0.25, 0.3, N);
  // Regla, escuadra, tijeras, alfileres, metro
  const regla = t.pieza(caja(1.0, 0.008, 0.06), B, [-0.25, 0.94, 0.46], [0, 0.05, 0]);
  const marcas = [];
  for (let i = 0; i <= 40; i++) { const x = -0.48 + i * 0.024; marcas.push(x, 0.005, -0.03, x, 0.005, -0.03 + (i % 5 ? 0.012 : 0.025)); }
  const gm = new THREE.BufferGeometry(); gm.setAttribute("position", new THREE.Float32BufferAttribute(marcas, 3));
  regla.add(new THREE.LineSegments(gm, t.lineas));
  const escuadra = new THREE.Shape();
  escuadra.moveTo(0, 0); escuadra.lineTo(0.5, 0); escuadra.lineTo(0.5, 0.05); escuadra.lineTo(0.05, 0.05); escuadra.lineTo(0.05, 0.3); escuadra.lineTo(0, 0.3);
  plano(escuadra, 0.75, 0.48, 3.0, B);
  const hoja = new THREE.Shape(); hoja.moveTo(0, 0); hoja.lineTo(0.2, 0.012); hoja.lineTo(0.2, -0.004); hoja.lineTo(0, -0.012);
  for (const giro of [0.25, -0.15]) {
    const tj = plano(hoja, 0.35, 0.33, giro, GRIS);
    tj.position.y = 0.935;
    t.pieza(new THREE.TorusGeometry(0.03, 0.009, 6, 20), N, [0.33 - Math.cos(giro) * 0.03, 0.937, 0.33 + Math.sin(giro) * 0.03], [Math.PI / 2, 0, 0]);
  }
  t.pieza(new THREE.SphereGeometry(0.05, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), N, [1.0, 0.93, 0.15], [0, 0, 0], { casco: true });
  t.pieza(cil(0.05, 0.05, 0.02), B, [1.0, 0.93, 0.15]);
  t.pieza(cil(0.045, 0.045, 0.03), N, [-0.95, 0.94, 0.45]);
  for (const [x, z] of [[-0.6, -0.42], [0.1, 0.12], [0.55, -0.5]]) t.pieza(cil(0.035, 0.035, 0.03, 16), OSCURO, [x, 0.945, z]);
}

/* =====================================================
   04 COLECCIONES — perchero con prendas
   ===================================================== */
const prendas = [];
{
  const t = nuevo("colecciones");
  const g = t.grupo; g.position.set(-2.7, 0, -4.45);
  for (const x of [-1.3, 1.3]) {
    t.pieza(cil(0.022, 0.022, 1.8, 12), CROMO, [x, 0.9, 0]);
    t.pieza(caja(0.04, 0.04, 0.55), CROMO, [x, 0.06, 0]);
    for (const z of [-0.25, 0.25]) t.pieza(cil(0.03, 0.03, 0.025, 12), N, [x, 0.03, z], [Math.PI / 2, 0, 0]);
  }
  t.pieza(cil(0.018, 0.018, 2.64, 12), CROMO, [0, 1.79, 0], [0, 0, Math.PI / 2]);
  const prenda = (largo, ancho, cuello) => {
    const s = new THREE.Shape(), a = ancho / 2;
    s.moveTo(-cuello, 0); s.lineTo(-a * 0.82, -0.04); s.lineTo(-a, -0.12); s.lineTo(-a - 0.04, -largo * 0.78);
    s.lineTo(-a + 0.07, -largo * 0.79); s.lineTo(-a * 0.78, -0.26); s.lineTo(-a * 0.78, -largo); s.lineTo(a * 0.78, -largo);
    s.lineTo(a * 0.78, -0.26); s.lineTo(a - 0.07, -largo * 0.79); s.lineTo(a + 0.04, -largo * 0.78); s.lineTo(a, -0.12);
    s.lineTo(a * 0.82, -0.04); s.lineTo(cuello, 0); s.quadraticCurveTo(0, -0.07, -cuello, 0);
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 2, curveSegments: 6 });
    geo.translate(0, 0, -0.025);
    return geo;
  };
  const lista = [
    [0.78, 0.56, N], [0.95, 0.6, 0x262626], [0.7, 0.5, CREMA], [1.05, 0.62, N], [0.72, 0.54, TAUPE],
    [0.9, 0.58, N], [0.68, 0.5, 0xebe7df], [1.0, 0.6, 0x1c1c1c], [0.8, 0.56, OSCURO]
  ];
  lista.forEach(([largo, ancho, color], i) => {
    const p = new THREE.Group();
    p.position.set(-1.08 + i * 0.27, 1.79, 0);
    p.rotation.y = Math.PI / 2 + (i % 2 ? 0.08 : -0.06);
    g.add(p);
    t.pieza(new THREE.TorusGeometry(0.03, 0.005, 6, 16, Math.PI * 1.3), GRIS, [0, 0.015, 0], [0, 0, 0.6], { padre: p, trazo: false });
    t.pieza(cil(0.006, 0.006, ancho * 0.85, 6), GRIS, [0, -0.06, 0], [0, 0, Math.PI / 2], { padre: p, trazo: false });
    const pr = t.pieza(prenda(largo, ancho, 0.07), color, [0, -0.06, 0], [0, 0, 0], { padre: p, angulo: 35 });
    prendas.push({ g: p, fase: i * 0.7 });
    if (color === N && i % 3 === 0) t.pieza(caja(0.012, largo * 0.8, 0.012), GRIS, [0.0, -largo / 2 - 0.08, 0.05], [0, 0, 0], { padre: p, trazo: false }); // cierre
    pr.userData.prenda = true;
  });
}

/* =====================================================
   03 DISEÑO DE PRENDAS — maniquíes
   ===================================================== */
{
  const t = nuevo("diseno");
  const g = t.grupo; g.position.set(-0.45, 0, -4.4);
  const perfil = [[0.001, 0], [0.16, 0.0], [0.185, 0.1], [0.165, 0.21], [0.13, 0.31], [0.155, 0.43], [0.175, 0.5], [0.165, 0.58], [0.185, 0.64], [0.14, 0.7], [0.06, 0.74], [0.05, 0.8], [0.001, 0.81]].map(([r, y]) => new THREE.Vector2(r, y));
  const torso = new THREE.LatheGeometry(perfil, 40);
  const maniqui = (x, z, giro, tela) => {
    const m = new THREE.Group(); m.position.set(x, 0, z); m.rotation.y = giro; g.add(m);
    t.pieza(torso, LINO, [0, 0.92, 0], [0, 0, 0], { padre: m, escala: [1, 1, 0.72] });
    t.pieza(cil(0.035, 0.035, 0.05, 16), N, [0, 1.75, 0], [0, 0, 0], { padre: m });
    t.pieza(cil(0.012, 0.012, 0.92, 8), N, [0, 0.46, 0], [0, 0, 0], { padre: m });
    for (let i = 0; i < 3; i++) {
      const a = i * Math.PI * 2 / 3;
      t.pieza(tubo([[0, 0.3, 0], [Math.cos(a) * 0.22, 0.02, Math.sin(a) * 0.22]], 0.01, 4), N, [0, 0, 0], [0, 0, 0], { padre: m, trazo: false });
    }
    t.pieza(caja(0.05, 0.015, 0.05), CLARO, [0, 0.93, 0.14], [0, 0, 0], { padre: m });
    if (tela) {
      // Tela negra en drapeado sobre un hombro
      const d = new THREE.Shape(); d.moveTo(-0.1, 0); d.quadraticCurveTo(0.05, -0.2, -0.02, -0.55); d.lineTo(0.2, -0.6); d.quadraticCurveTo(0.22, -0.25, 0.12, 0);
      const geo = new THREE.ExtrudeGeometry(d, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2 });
      t.pieza(geo, N, [0.02, 1.57, 0.12], [0.1, 0, -0.1], { padre: m });
      // Cinta métrica al cuello
      t.pieza(new THREE.TorusGeometry(0.075, 0.006, 6, 30, Math.PI * 1.2), B, [0, 1.66, 0.01], [Math.PI / 2 - 0.2, 0, Math.PI * 1.4], { padre: m, trazo: false });
      t.pieza(caja(0.012, 0.32, 0.002), B, [0.07, 1.5, 0.08], [0, 0, 0.05], { padre: m });
      t.pieza(caja(0.012, 0.28, 0.002), B, [-0.07, 1.52, 0.08], [0, 0, -0.08], { padre: m });
    }
  };
  maniqui(0, 0, 0.25, true);
  maniqui(0.8, 0.2, -0.35, false);
}

/* =====================================================
   06 GRÁFICA Y WEB — escritorio
   ===================================================== */
let pantallaTex, pantallaFotos = [], pantallaI = 0;
{
  const t = nuevo("grafica");
  const g = t.grupo; g.position.set(-5.48, 0, 1.55); g.rotation.y = Math.PI / 2;
  t.pieza(caja(2.0, 0.045, 0.85), B, [0, 0.75, 0]);
  for (const x of [-0.85, 0.85]) {
    t.pieza(caja(0.04, 0.72, 0.04), N, [x, 0.37, -0.32]); t.pieza(caja(0.04, 0.72, 0.04), N, [x, 0.37, 0.32]);
    t.pieza(caja(0.04, 0.04, 0.68), N, [x, 0.06, 0]);
  }
  // Monitor
  t.pieza(caja(0.24, 0.015, 0.16), CLARO, [0, 0.78, -0.18]);
  t.pieza(caja(0.04, 0.28, 0.02), CLARO, [0, 0.92, -0.25]);
  t.pieza(redonda(0.86, 0.5, 0.035, 0.012), N, [0, 1.25, -0.22]);
  const c = document.createElement("canvas"); c.width = 640; c.height = 372;
  pantallaTex = new THREE.CanvasTexture(c); pantallaTex.colorSpace = THREE.SRGBColorSpace;
  pantallaTex.userData = { ctx: c.getContext("2d"), w: 640, h: 372 };
  t.pieza(new THREE.PlaneGeometry(0.82, 0.46), B, [0, 1.25, -0.201], [0, 0, 0], { material: new THREE.MeshBasicMaterial({ map: pantallaTex, transparent: true }), trazo: false, sombra: false });
  t.texturados.push(g.children[g.children.length - 1].material);
  // Notebook abierto
  t.pieza(caja(0.42, 0.015, 0.28), CLARO, [-0.62, 0.78, 0.08], [0, 0.35, 0]);
  const tapa = t.pieza(caja(0.42, 0.28, 0.012), CLARO, [-0.68, 0.92, -0.06], [-0.25, 0.35, 0]);
  const von = texturaTexto((x, w, h) => { x.fillStyle = "#111"; x.fillRect(0, 0, w, h); x.fillStyle = "#fff"; x.font = "700 90px Arial, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("VON", w / 2, h / 2); }, 256, 170);
  t.pieza(new THREE.PlaneGeometry(0.38, 0.24), B, [0, 0, 0.007], [0, 0, 0], { padre: tapa, material: t.mat(B, { map: von }), trazo: false, sombra: false });
  // Teclado, mouse, taza, fotos sueltas
  t.pieza(redonda(0.46, 0.02, 0.15, 0.008), B, [0.05, 0.785, 0.18]);
  t.pieza(redonda(0.06, 0.025, 0.1, 0.012), B, [0.42, 0.785, 0.2]);
  t.pieza(cil(0.045, 0.04, 0.1, 20), B, [0.75, 0.82, 0.05], [0, 0, 0], { casco: true });
  t.pieza(new THREE.TorusGeometry(0.028, 0.008, 6, 14), B, [0.8, 0.82, 0.05], [0, 0, 0]);
  const fotos = ["estudio/monitor/umbra-lookbook-g08.jpg", "estudio/monitor/umbra-lookbook-g45.jpg", "estudio/monitor/umbra-lookbook-g22.jpg"];
  fotos.forEach((s, i) => t.pieza(new THREE.PlaneGeometry(0.15, 0.2), B, [0.5 + i * 0.07, 0.774 + i * 0.001, -0.18 + i * 0.03], [-Math.PI / 2, 0, 0.2 - i * 0.35], { material: t.mat(B, { map: texturaGris(s, 150, 200) }) }));
  // Lámpara de escritorio articulada
  t.pieza(cil(0.08, 0.09, 0.03), N, [0.85, 0.785, -0.28]);
  t.pieza(tubo([[0.85, 0.8, -0.28], [0.8, 1.25, -0.32], [0.55, 1.45, -0.2]], 0.01, 12), N, [0, 0, 0], [0, 0, 0], { trazo: false });
  const pantallaLampara = t.pieza(cil(0.03, 0.11, 0.14, 20), N, [0.52, 1.39, -0.18], [0.2, 0, 0.5]);
  const luzEsc = new THREE.SpotLight(0xfff4e6, 0, 3, 0.75, 0.55, 1.3); luzEsc.userData.max = 9;
  luzEsc.position.set(0.5, 1.33, -0.16); luzEsc.target.position.set(0.2, 0.75, 0.05); g.add(luzEsc.target);
  lampara("escritorio", "Lámpara del escritorio", [pantallaLampara], luzEsc, g);
  // Silla de oficina
  const s = new THREE.Group(); s.position.set(0.0, 0, 0.85); s.rotation.y = 0.25; g.add(s);
  t.pieza(redonda(0.5, 0.08, 0.48, 0.04), N, [0, 0.48, 0], [0, 0, 0], { padre: s });
  t.pieza(redonda(0.48, 0.5, 0.06, 0.04), N, [0, 0.82, 0.24], [-0.12, 0, 0], { padre: s });
  t.pieza(cil(0.025, 0.025, 0.36, 10), GRIS, [0, 0.27, 0], [0, 0, 0], { padre: s });
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 2 / 5;
    t.pieza(caja(0.32, 0.03, 0.04), GRIS, [Math.cos(a) * 0.15, 0.06, Math.sin(a) * 0.15], [0, -a, 0], { padre: s });
    t.pieza(cil(0.025, 0.025, 0.03, 10), N, [Math.cos(a) * 0.3, 0.025, Math.sin(a) * 0.3], [Math.PI / 2, 0, a], { padre: s, trazo: false });
  }
  // Póster en la pared
  t.pieza(new THREE.PlaneGeometry(0.6, 0.84), B, [0.45, 2.05, -0.488], [0, 0, 0], { material: t.mat(B, { map: texturaGris("imagenes/trabajos/umbra/graficas/01.jpg", 300, 420) }) });
  t.pieza(caja(0.64, 0.88, 0.015), N, [0.45, 2.05, -0.5]);
}

/* =====================================================
   05 DIRECCIÓN CREATIVA Y VIDEO — set de fotografía
   ===================================================== */
{
  const t = nuevo("direccion");
  const g = t.grupo; g.position.set(3.3, 0, -4.8);
  // Soportes y rollo de papel contra el muro del fondo
  for (const x of [-1.75, 1.75]) {
    t.pieza(cil(0.018, 0.018, 2.8, 10), N, [x, 1.4, 0]);
    for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.4; t.pieza(tubo([[x, 0.6, 0], [x + Math.cos(a) * 0.3, 0, Math.max(-0.12, Math.sin(a) * 0.3)]], 0.012, 4), N, [0, 0, 0], [0, 0, 0], { trazo: false }); }
  }
  t.pieza(cil(0.015, 0.015, 3.6, 10), N, [0, 2.78, 0], [0, 0, Math.PI / 2]);
  t.pieza(cil(0.08, 0.08, 3.2, 28), B, [0, 2.68, 0.07], [0, 0, Math.PI / 2], { casco: true });
  const perfil = [];
  for (let i = 0; i <= 10; i++) perfil.push([0.1, 2.62 - i * 0.2]);
  for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI / 2; perfil.push([0.1 + 0.6 - Math.cos(a) * 0.6, 0.62 - Math.sin(a) * 0.6 + 0.005]); }
  for (let i = 1; i <= 8; i++) perfil.push([0.7 + i * 0.16, 0.006]);
  t.pieza(cinta(perfil, -1.55, 1.55, true), B, [0, 0, 0], [0, 0, 0], { matExtra: { side: THREE.DoubleSide }, angulo: 50, sombra: false });
  // Banqueta negra sobre el papel
  t.pieza(cil(0.2, 0.2, 0.45, 28), N, [0.1, 0.225, 1.0], [0, 0, 0], { casco: true });
  // Ventana de luz (softbox)
  const sb = new THREE.Group(); sb.position.set(2.35, 0, 1.75); sb.rotation.y = 1.23; g.add(sb);
  for (let i = 0; i < 3; i++) { const a = i * 2.1; t.pieza(tubo([[0, 0.55, 0], [Math.cos(a) * 0.35, 0, Math.sin(a) * 0.35]], 0.01, 4), N, [0, 0, 0], [0, 0, 0], { padre: sb, trazo: false }); }
  t.pieza(cil(0.014, 0.014, 1.6, 8), N, [0, 1.0, 0], [0, 0, 0], { padre: sb });
  t.pieza(cil(0.42, 0.1, 0.42, 4, 1), N, [0, 1.8, -0.2], [Math.PI / 2, Math.PI / 4, 0], { padre: sb, angulo: 10 });
  t.pieza(new THREE.PlaneGeometry(0.58, 0.58), B, [0, 1.8, -0.415], [0, Math.PI, 0], { padre: sb, matExtra: { side: THREE.DoubleSide } });
  // Cámara compacta plateada y negra sobre trípode, mirando al papel
  const tr = new THREE.Group(); tr.position.set(0.3, 0, 3.0); tr.rotation.y = Math.PI / 2; g.add(tr);
  for (let i = 0; i < 3; i++) { const a = i * 2.1 + 1; t.pieza(tubo([[0, 1.18, 0], [Math.cos(a) * 0.35, 0, Math.sin(a) * 0.35]], 0.011, 4), N, [0, 0, 0], [0, 0, 0], { padre: tr }); }
  t.pieza(cil(0.03, 0.03, 0.06, 12), N, [0, 1.22, 0], [0, 0, 0], { padre: tr });
  const cam = new THREE.Group(); cam.position.set(0, 1.25, 0); cam.scale.setScalar(1.25); tr.add(cam);
  t.pieza(redonda(0.075, 0.028, 0.13, 0.006), 0xc9cbcd, [0, 0.052, 0], [0, 0, 0], { padre: cam, matExtra: { metalness: 0.85, roughness: 0.28 } }); // mitad superior plateada
  t.pieza(redonda(0.075, 0.045, 0.13, 0.008), 0x1d1d1d, [0, 0.018, 0], [0, 0, 0], { padre: cam, matExtra: { roughness: 0.85 } }); // cuerpo con textura negra
  t.pieza(cil(0.026, 0.026, 0.035, 32), 0xc9cbcd, [0.05, 0.03, 0.015], [0, 0, Math.PI / 2], { padre: cam, matExtra: { metalness: 0.85, roughness: 0.25 } });
  t.pieza(cil(0.02, 0.02, 0.01, 32), 0x0a0a0a, [0.068, 0.03, 0.015], [0, 0, Math.PI / 2], { padre: cam, matExtra: { roughness: 0.1, metalness: 0.4 } });
  for (const [z, r] of [[-0.035, 0.012], [-0.01, 0.01], [0.04, 0.009]]) t.pieza(cil(r, r, 0.008, 24), 0xbfc1c3, [-0.005, 0.07, z], [0, 0, 0], { padre: cam, matExtra: { metalness: 0.9, roughness: 0.3 } });
  t.pieza(caja(0.004, 0.012, 0.022), 0x6c7a86, [0.038, 0.055, -0.04], [0, 0, 0], { padre: cam, matExtra: { roughness: 0.05, metalness: 0.5 } }); // visor
  // Claqueta en el piso
  const cl = new THREE.Group(); cl.position.set(1.3, 0, 2.4); cl.rotation.y = 0.5; g.add(cl);
  t.pieza(caja(0.3, 0.012, 0.22), N, [0, 0.006, 0], [0, 0, 0], { padre: cl });
  for (let i = 0; i < 6; i++) t.pieza(caja(0.05, 0.02, 0.045), i % 2 ? N : B, [-0.125 + i * 0.05, 0.02, -0.09], [0, 0, 0], { padre: cl, trazo: false });
}

/* =====================================================
   07 INTERESES — sofá de cuero, televisor y rincón de música
   ===================================================== */
let disco, brazoTocadiscos, reproductor, tele;
const musica = C.intereses.filter(i => i.grupo === "Música" && i.imagen);
const cine = C.intereses.filter(i => i.grupo === "Cine" && i.imagen);
{
  const t = nuevo("intereses");
  const g = t.grupo;
  // Sofá bajo de cuero negro, acolchado en pliegues
  const so = new THREE.Group(); so.position.set(-4.8, 0, 3.7); so.rotation.y = -0.06; g.add(so);
  t.pieza(redonda(0.98, 0.16, 2.02, 0.06), CUERO, [0, 0.08, 0], [0, 0, 0], { padre: so });
  t.pieza(capsulaZ(0.15, 1.62), CUERO, [0.36, 0.21, 0], [0, 0, 0], { padre: so });
  [[0.16, 0.29, 0.12], [-0.06, 0.3, 0.12], [-0.25, 0.31, 0.11]].forEach(([x, y, r]) => t.pieza(capsulaZ(r, 1.6), CUERO, [x, y, 0], [0, 0, 0], { padre: so }));
  [[-0.36, 0.44], [-0.4, 0.6], [-0.43, 0.75], [-0.44, 0.88]].forEach(([x, y], i) => t.pieza(capsulaZ(0.1 - i * 0.008, 1.58 - i * 0.04), CUERO, [x, y, 0], [0, 0, 0.2], { padre: so }));
  for (const z of [-0.9, 0.9]) {
    t.pieza(capsulaX(0.14, 0.62), CUERO, [0.02, 0.3, z], [0, 0, 0], { padre: so });
    t.pieza(capsulaX(0.11, 0.42), CUERO, [-0.12, 0.47, z * 0.98], [0, 0, 0.25], { padre: so });
  }
  t.pieza(redonda(0.5, 0.05, 0.42, 0.02), CREMA, [0.05, 0.43, 0.5], [0, 0.3, 0.08], { padre: so }); // manta
  // Lámpara de arco sobre el sofá
  t.pieza(cil(0.18, 0.2, 0.06, 32), CROMO, [-5.55, 0.03, 4.7]);
  t.pieza(tubo([[-5.55, 0.05, 4.7], [-5.6, 1.4, 4.6], [-5.4, 2.15, 4.2], [-4.85, 2.15, 3.85], [-4.6, 1.85, 3.75]], 0.014, 60), CROMO);
  const pantallaArco = t.pieza(new THREE.SphereGeometry(0.2, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2), CROMO, [-4.58, 1.8, 3.74], [0, 0, 0], { matExtra: { side: THREE.DoubleSide } });
  const luzArco = new THREE.SpotLight(0xfff1dc, 0, 5, 0.85, 0.6, 1.2); luzArco.userData.max = 14;
  luzArco.position.set(-4.58, 1.75, 3.74); luzArco.target.position.set(-4.7, 0.3, 3.7); g.add(luzArco.target);
  lampara("arco", "Lámpara de arco", [pantallaArco], luzArco, g);
  // Televisor frente al sofá
  const tv = new THREE.Group(); tv.position.set(-2.25, 0, 3.7); g.add(tv);
  t.pieza(redonda(0.42, 0.36, 1.55, 0.02), 0x1b1b1b, [0, 0.18, 0], [0, 0, 0], { padre: tv, matExtra: { roughness: 0.4 } });
  t.pieza(caja(0.005, 0.3, 0.7), 0x2a2a2a, [-0.212, 0.18, -0.38], [0, 0, 0], { padre: tv });
  t.pieza(caja(0.005, 0.3, 0.7), 0x2a2a2a, [-0.212, 0.18, 0.38], [0, 0, 0], { padre: tv });
  t.pieza(caja(0.12, 0.03, 0.3), 0x111111, [0, 0.375, 0], [0, 0, 0], { padre: tv });
  t.pieza(caja(0.05, 0.1, 0.05), 0x111111, [0, 0.43, 0], [0, 0, 0], { padre: tv });
  t.pieza(redonda(0.045, 0.72, 1.26, 0.008), 0x0d0d0d, [0, 0.84, 0], [0, 0, 0], { padre: tv, matExtra: { roughness: 0.3 } });
  tele = pantallaViva(640, 360);
  t.pieza(new THREE.PlaneGeometry(1.2, 0.675), B, [-0.024, 0.84, 0], [0, -Math.PI / 2, 0], { padre: tv, material: new THREE.MeshBasicMaterial({ map: tele.t, transparent: true }), sombra: false });
  const luzTele = new THREE.PointLight(0xcfe0ff, 0, 3, 2); luzTele.position.set(-0.4, 0.85, 0); tv.add(luzTele);
  tele.luz = luzTele;
  t.pieza(cil(0.07, 0.05, 0.22, 20), 0xece9e3, [0, 0.47, 0.6], [0, 0, 0], { padre: tv });
  t.pieza(redonda(0.2, 0.06, 0.28, 0.01), 0xd9d4ca, [0.02, 0.39, -0.55], [0, 0.2, 0], { padre: tv });

  // Rincón de música: consola de acrílico frente a la alfombra
  const mu = new THREE.Group(); mu.position.set(0.5, 0, 2.85); g.add(mu);
  t.pieza(caja(2.0, 0.02, 0.5), ACRILICO, [0, 0.57, 0], [0, 0, 0], { padre: mu });
  t.pieza(caja(2.0, 0.02, 0.5), ACRILICO, [0, 0.22, 0], [0, 0, 0], { padre: mu });
  for (const x of [-0.99, 0.99]) t.pieza(caja(0.02, 0.56, 0.5), ACRILICO, [x, 0.29, 0], [0, 0, 0], { padre: mu });
  const tapa = (src, pos, rot, lado = 0.31) => {
    const m = t.mat(N), cara = t.mat(B, { map: texturaColor(src), roughness: 0.7 });
    const mesh = new THREE.Mesh(caja(lado, 0.006, lado), [m, m, cara, m, m, m]);
    mesh.position.set(...pos); mesh.rotation.set(...rot); mesh.castShadow = mesh.receiveShadow = true;
    mu.add(mesh); return mesh;
  };
  // Tocadiscos
  t.pieza(redonda(0.48, 0.08, 0.4, 0.012), 0x2b2b2b, [-0.62, 0.62, 0], [0, 0, 0], { padre: mu });
  t.pieza(cil(0.17, 0.17, 0.02, 48), CROMO, [-0.67, 0.67, 0], [0, 0, 0], { padre: mu });
  disco = t.pieza(cil(0.155, 0.155, 0.008, 48), N, [-0.67, 0.685, 0], [0, 0, 0], { padre: mu, matExtra: { roughness: 0.3 } });
  const etiqueta = texturaTexto((x, w, h) => { x.fillStyle = "#f0ece4"; x.beginPath(); x.arc(w / 2, h / 2, w / 2, 0, 7); x.fill(); x.fillStyle = "#111"; x.font = "700 22px Arial"; x.textAlign = "center"; x.fillText("VON", w / 2, h / 2 - 10); x.font = "500 13px monospace"; x.fillText("33⅓", w / 2, h / 2 + 18); x.beginPath(); x.arc(w / 2, h / 2, 4, 0, 7); x.fill(); }, 128, 128);
  t.pieza(cil(0.05, 0.05, 0.002, 32), B, [0, 0.0055, 0], [0, 0, 0], { padre: disco, material: [t.mat(0xf0ece4), t.mat(B, { map: etiqueta }), t.mat(0xf0ece4)] });
  for (let i = 0; i < 3; i++) t.pieza(new THREE.TorusGeometry(0.07 + i * 0.025, 0.0008, 4, 64), 0x2e2e2e, [0, 0.0045, 0], [Math.PI / 2, 0, 0], { padre: disco, sombra: false });
  const pivote = new THREE.Group(); pivote.position.set(-0.45, 0.69, -0.12); mu.add(pivote);
  t.pieza(cil(0.022, 0.022, 0.03, 16), CROMO, [0, 0, 0], [0, 0, 0], { padre: pivote });
  brazoTocadiscos = new THREE.Group(); brazoTocadiscos.position.y = 0.02; pivote.add(brazoTocadiscos);
  t.pieza(caja(0.01, 0.01, 0.25), CROMO, [0, 0, 0.12], [0, 0, 0], { padre: brazoTocadiscos });
  t.pieza(caja(0.025, 0.012, 0.04), N, [0, -0.005, 0.25], [0, 0, 0], { padre: brazoTocadiscos });
  brazoTocadiscos.rotation.y = 0.35;
  t.pieza(redonda(0.48, 0.012, 0.4, 0.006), ACRILICO, [-0.62, 0.745, 0], [0, 0, 0], { padre: mu });
  // Pantalla de reproducción en un soporte
  reproductor = pantallaViva(480, 320);
  const tab = new THREE.Group(); tab.position.set(-0.05, 0.58, 0.02); tab.rotation.x = -0.32; mu.add(tab);
  t.pieza(redonda(0.34, 0.235, 0.012, 0.012), 0x1a1a1a, [0, 0.13, 0], [0, 0, 0], { padre: tab });
  t.pieza(new THREE.PlaneGeometry(0.318, 0.212), B, [0, 0.13, 0.0065], [0, 0, 0], { padre: tab, material: new THREE.MeshBasicMaterial({ map: reproductor.t, transparent: true }), sombra: false });
  t.pieza(caja(0.12, 0.012, 0.1), CROMO, [0, 0.005, -0.04], [0.32, 0, 0], { padre: tab });
  // Vinilos con portadas
  tapa("estudio/tapa2.jpg", [0.38, 0.584, 0.0], [0, 0.18, 0]);
  tapa("estudio/tapa1.jpg", [0.44, 0.59, 0.02], [0, -0.1, 0]);
  tapa("estudio/tapa0.jpg", [0.5, 0.596, -0.01], [0, 0.06, 0]);
  // Libros con portadas
  const libro = (src, y, alto, giro, w, l) => {
    const m = t.mat(0xefebe3), cara = t.mat(B, { map: texturaColor(src), roughness: 0.75 });
    const mesh = new THREE.Mesh(caja(w, alto, l), [m, m, cara, m, m, m]);
    mesh.position.set(0.82, y + alto / 2, 0); mesh.rotation.y = giro; mesh.castShadow = mesh.receiveShadow = true;
    mu.add(mesh); return y + alto;
  };
  let y = 0.58;
  y = libro("estudio/tapa5.jpg", y, 0.03, 0.04, 0.3, 0.38);
  y = libro("estudio/tapa6.jpg", y, 0.035, -0.05, 0.28, 0.36);
  y = libro("estudio/tapa4.jpg", y, 0.045, 0.03, 0.3, 0.36);
  libro("estudio/tapa3.jpg", y, 0.03, -0.06, 0.26, 0.34);
  tapa("estudio/tapa1.jpg", [-0.5, 0.235, 0.02], [0, 0.1, 0]);
  tapa("estudio/tapa0.jpg", [-0.45, 0.241, 0], [0, -0.12, 0]);
  for (let i = 0; i < 6; i++) t.pieza(caja(0.34, 0.04, 0.26), i % 2 ? 0x1d1d1d : 0xe2ddd3, [0.45, 0.25 + i * 0.04, 0], [0, (i % 3 - 1) * 0.04, 0], { padre: mu });
  // Cajón de vinilos y parlantes
  t.pieza(caja(0.4, 0.32, 0.38), 0x2a2725, [1.45, 0.16, 0.05], [0, -0.2, 0], { padre: mu });
  for (let i = 0; i < 8; i++) {
    const m = tapa(["estudio/tapa0.jpg", "estudio/tapa1.jpg", "estudio/tapa2.jpg"][i % 3], [1.45 + Math.cos(0.2) * (i - 3.5) * 0.035, 0.31, 0.05 - Math.sin(0.2) * (i - 3.5) * 0.035], [0, 0, 0], 0.3);
    m.rotation.order = "YXZ"; m.rotation.set(Math.PI / 2 - 0.15, -0.2 + Math.PI / 2, 0);
  }
  for (const x of [-1.3]) {
    t.pieza(redonda(0.3, 0.7, 0.3, 0.02), 0x1b1b1b, [x, 0.35, 0], [0, 0, 0], { padre: mu });
    for (const [yy, r] of [[0.26, 0.09], [0.5, 0.05]]) t.pieza(cil(r, r, 0.01, 28), 0x0e0e0e, [x, yy, 0.155], [Math.PI / 2, 0, 0], { padre: mu, matExtra: { roughness: 0.3 } });
  }
  planta("espada", g, [-1.9, 0, 4.7], 0.95, t);
}

/* =====================================================
   TODOS LOS PROYECTOS — plancha de acero sobre el sofá
   ===================================================== */
{
  const t = nuevo("todos");
  const g = t.grupo; g.position.set(-5.97, 0, 3.7);
  t.pieza(caja(0.02, 1.25, 2.15), CROMO, [0, 2.0, 0], [0, 0, 0], { matExtra: { map: texMetal(), roughness: 0.38, metalness: 0.9 } });
  const fotos = C.proyectos.slice(0, 7).map(p => p.portada);
  const lugar = [[2.25, -0.72, 0.32], [2.3, -0.24, 0.28], [2.22, 0.24, 0.36], [2.28, 0.74, 0.28], [1.7, -0.5, 0.4], [1.72, 0.02, 0.32], [1.68, 0.55, 0.36]];
  fotos.forEach((src, i) => {
    const [yy, z, w] = lugar[i], h = w * 1.28;
    t.pieza(caja(0.004, h + 0.05, w + 0.04), 0xf4f2ee, [0.014, yy - 0.012, z]);
    t.pieza(new THREE.PlaneGeometry(w, h), B, [0.018, yy, z], [0, Math.PI / 2, 0], { material: t.mat(B, { map: texturaGris(src, 300, 384), roughness: 0.6 }), sombra: false });
    t.pieza(cil(0.012, 0.012, 0.012, 16), 0x3d3d3d, [0.024, yy + h / 2 - 0.02, z], [0, 0, Math.PI / 2], { matExtra: { metalness: 0.6, roughness: 0.3 } });
  });
}

/* =====================================================
   SOBRE MÍ — mesa de hormigón con la credencial
   ===================================================== */
let credencial;
{
  const t = nuevo("sobre-mi");
  const g = t.grupo; g.position.set(0.75, 0, 1.05);
  const hor = { map: texHormigon("#c9c8c4") };
  t.pieza(caja(1.0, 0.09, 0.62), B, [0, 0.355, 0], [0, 0, 0], { matExtra: hor });
  t.pieza(caja(0.16, 0.31, 0.62), B, [-0.42, 0.155, 0], [0, 0, 0], { matExtra: hor });
  t.pieza(caja(0.16, 0.31, 0.2), B, [0.42, 0.155, -0.21], [0, 0, 0], { matExtra: hor });
  t.pieza(caja(0.16, 0.12, 0.2), B, [0.42, 0.06, 0.21], [0, 0, 0], { matExtra: hor });
  for (const z of [0.12, 0.2, 0.28]) t.pieza(cil(0.006, 0.006, 0.19, 6), 0x4a3b30, [0.42, 0.215, z], [0, 0, 0], { matExtra: { metalness: 0.6, roughness: 0.6 } });
  for (let i = 0; i < 3; i++) t.pieza(caja(0.26, 0.022, 0.33), i === 2 ? 0x2b2b2b : 0xe6e1d8, [0.25, 0.411 + i * 0.022, 0.08], [0, 0.12 - i * 0.04, 0]);
  const silueta = new Image(); silueta.src = C.sobreMi.foto;
  const tex = texturaTexto((x, w, h) => {
    x.fillStyle = "#f7f5ef"; x.fillRect(0, 0, w, h);
    x.fillStyle = "#111"; x.font = "700 54px Arial, sans-serif"; x.fillText("JAVIER", 26, 78); x.fillText("ANDREE", 26, 128);
    x.font = "600 15px Arial"; x.fillText("DISEÑADOR DE VESTUARIO", 26, 160);
    x.fillStyle = "#d8d6d0"; x.fillRect(80, 180, 160, 170);
    x.fillStyle = "#111"; for (let i = 0; i < 40; i++) x.fillRect(26 + i * 4.2, 400, i % 3 ? 2 : 3, 34);
    x.font = "500 18px monospace"; x.fillText("001–JA", 220, 428);
  }, 320, 460);
  silueta.onload = () => { const x = tex.image.getContext("2d"); x.filter = "grayscale(1) brightness(0)"; const s = Math.min(160 / silueta.width, 170 / silueta.height); x.drawImage(silueta, 160 - silueta.width * s / 2, 180, silueta.width * s, silueta.height * s); tex.needsUpdate = true; };
  credencial = new THREE.Group(); credencial.position.set(-0.05, 0.41, 0.1); credencial.rotation.y = 0.5; g.add(credencial);
  t.pieza(redonda(0.22, 0.01, 0.31, 0.014, 2), ACRILICO, [0, 0.006, 0], [0, 0, 0], { padre: credencial });
  t.pieza(new THREE.PlaneGeometry(0.19, 0.27), B, [0, 0.009, 0], [-Math.PI / 2, 0, 0], { padre: credencial, material: t.mat(B, { map: tex, roughness: 0.8 }) });
  t.pieza(new THREE.TorusGeometry(0.12, 0.005, 6, 40), N, [0.02, 0.0, -0.3], [Math.PI / 2, 0, 0], { padre: credencial });
  t.pieza(cil(0.045, 0.04, 0.09, 20), 0xf2efe9, [0.36, 0.445, -0.2]);
  t.pieza(cil(0.04, 0.04, 0.005, 20), 0x3a2414, [0.36, 0.488, -0.2]);
}

/* =====================================================
   INTERACCIÓN
   ===================================================== */
const ZONAS = {
  confeccion: { vista: [2.4, 1.6, 1.6], alto: 1.1 },
  molderia: { vista: [1.4, 3.0, 2.4], alto: 0.95 },
  colecciones: { vista: [1.0, 0.8, 3.8], alto: 1.4 },
  diseno: { vista: [0.8, 0.5, 3.0], alto: 1.4 },
  grafica: { vista: [3.0, 0.9, 0.8], alto: 1.2 },
  direccion: { vista: [0.6, 1.4, 5.6], alto: 1.2 },
  intereses: { vista: [4.4, 4.0, 4.6], alto: 0.6 },
  todos: { vista: [3.3, 0.15, 0.2], alto: 1.95 },
  "sobre-mi": { vista: [0.9, 1.35, 1.25], alto: 0.5 }
};
const info = id => {
  if (id === "sobre-mi") return { n: "", titulo: "Sobre mí", objeto: "Credencial" };
  const z = C.zonas.find(z => z.id === id);
  return z ? { n: z.n, titulo: z.titulo, objeto: z.objeto } : { titulo: id };
};
const anclas = {};
for (const [id, t] of talleres) {
  const box = new THREE.Box3().setFromObject(t.grupo);
  const centro = box.getCenter(new THREE.Vector3());
  centro.y = Math.min(ZONAS[id].alto, box.max.y);
  anclas[id] = { centro, etiqueta: new THREE.Vector3(centro.x, box.max.y + 0.15, centro.z) };
}
anclas.todos.etiqueta.set(-5.9, 2.8, 3.7);
anclas.diseno.etiqueta.y = 1.95;
anclas.colecciones.etiqueta.y = 2.05;
anclas.direccion.etiqueta.set(3.3, 3.0, -4.7);
anclas.grafica.etiqueta.set(-5.6, 1.75, 1.55);
anclas.confeccion.etiqueta.set(-4.9, 1.95, -2.85);
anclas.intereses.etiqueta.set(-2.3, 1.45, 3.7);
anclas.intereses.centro.set(-2.1, 0.6, 3.4);
anclas["sobre-mi"].etiqueta.y = 0.85;

const capa = document.getElementById("marcas");
const marcas = new Map();
for (const id of Object.keys(ZONAS)) {
  const d = info(id);
  const b = document.createElement("button");
  b.className = "marca"; b.dataset.zona = id;
  b.innerHTML = (d.n ? `<b>${d.n}</b>` : "") + `<span>${d.titulo}</span>`;
  b.setAttribute("aria-label", `${d.objeto}: ${d.titulo}`);
  capa.append(b); marcas.set(id, b);
}
const globoTexto = document.createElement("div");
globoTexto.className = "globo-lampara"; document.body.append(globoTexto);

const general = { pos: new THREE.Vector3(), mira: new THREE.Vector3(-0.3, 0.3, -0.3) };
function encuadreGeneral() {
  const a = innerWidth / innerHeight;
  const d = a < 0.6 ? 50 : a < 0.8 ? 38 : a < 1.2 ? 27 : 22;
  const dir = a < 0.8 ? new THREE.Vector3(0.55, 0.7, 0.75) : new THREE.Vector3(0.62, 0.52, 0.72);
  general.pos.copy(general.mira).add(dir.normalize().multiplyScalar(d));
  controles.minDistance = 3;
  controles.maxDistance = d * 1.25;
}

let enfocada = null, transicion = null, desplazamiento = 0, despObjetivo = 0;
function volar(pos, mira, dur = 1.25) {
  if (reducir) dur = 0.001;
  transicion = { p0: camara.position.clone(), m0: controles.target.clone(), p1: pos.clone(), m1: mira.clone(), t: 0, dur };
  controles.enabled = false;
}
const suave = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
function enfocar(id, panel = true) {
  if (!ZONAS[id]) return;
  enfocada = id;
  const a = anclas[id].centro;
  const v = new THREE.Vector3(...ZONAS[id].vista).multiplyScalar(1.35);
  if (innerWidth / innerHeight < 0.8) v.multiplyScalar(1.5);
  volar(a.clone().add(v), a);
  for (const [k, t] of talleres) t.objetivoOpacidad = k === id ? 1 : 0.12;
  sala.objetivoOpacidad = 0.55;
  despObjetivo = panel ? 1 : 0;
  document.body.classList.add("enfocado");
  marcas.forEach((m, k) => m.classList.toggle("activa", k === id));
}
function vistaGeneral() {
  enfocada = null;
  volar(general.pos, general.mira);
  for (const t of [...talleres.values(), sala]) t.objetivoOpacidad = 1;
  despObjetivo = 0;
  document.body.classList.remove("enfocado");
  marcas.forEach(m => m.classList.remove("activa"));
}

/* Lámparas */
let noche = 0;
function alternar(id) {
  const l = lamparas.find(l => l.id === id);
  if (!l) return;
  l.on = !l.on;
  document.body.classList.toggle("noche", lamparas.some(l => l.on));
}

/* Puntero */
const rayo = new THREE.Raycaster();
rayo.params.Line.threshold = 0.01;
rayo.params.Points.threshold = 0.01;
const puntero = new THREE.Vector2();
let sobre = null, sobreLampara = null, presion = null;
const objetosClic = [...talleres.values()].map(t => t.grupo).concat(sala.grupo);
function tocar(e) {
  const r = lienzo.getBoundingClientRect();
  puntero.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  rayo.setFromCamera(puntero, camara);
  for (const hit of rayo.intersectObjects(objetosClic, true)) {
    let o = hit.object;
    if (!o.visible) continue;
    let lamp = null, zona = null;
    while (o) { if (!lamp && o.userData.lampara) lamp = o.userData.lampara; if (o.userData.zona && o.userData.zona !== "sala") { zona = o.userData.zona; break; } o = o.parent; }
    if (lamp) return { lamp };
    if (zona) return { zona };
    if (hit.object.userData.zona === undefined && !lamp) return {};
  }
  return {};
}
function marcarSobre(id) {
  if (sobre === id) return;
  sobre = id;
  marcas.forEach((m, k) => m.classList.toggle("encendida", k === id));
  if (!enfocada) for (const [k, t] of talleres) t.objetivoOpacidad = !id || k === id ? 1 : 0.4;
}
lienzo.addEventListener("pointermove", e => {
  if (e.pointerType !== "mouse" || transicion) return;
  const r = tocar(e);
  sobreLampara = r.lamp || null;
  marcarSobre(r.lamp ? null : r.zona || null);
  document.body.classList.toggle("sobre-objeto", !!(r.lamp || r.zona));
  if (sobreLampara) {
    const l = lamparas.find(l => l.id === sobreLampara);
    globoTexto.textContent = (l.on ? "Apagar · " : "Encender · ") + l.nombre;
    globoTexto.style.transform = `translate(${e.clientX + 14}px, ${e.clientY + 14}px)`;
    globoTexto.classList.add("visible");
  } else globoTexto.classList.remove("visible");
});
lienzo.addEventListener("pointerleave", () => { marcarSobre(null); globoTexto.classList.remove("visible"); });
lienzo.addEventListener("pointerdown", e => { presion = { x: e.clientX, y: e.clientY }; });
lienzo.addEventListener("pointerup", e => {
  if (!presion || Math.hypot(e.clientX - presion.x, e.clientY - presion.y) > 6) return;
  const r = tocar(e);
  if (r.lamp) { alternar(r.lamp); globoTexto.classList.remove("visible"); return; }
  if (r.zona) window.dispatchEvent(new CustomEvent("estudio:abrir", { detail: r.zona }));
  else if (enfocada) window.dispatchEvent(new CustomEvent("estudio:cerrar"));
});
marcas.forEach((m, id) => {
  m.addEventListener("click", () => window.dispatchEvent(new CustomEvent("estudio:abrir", { detail: id })));
  m.addEventListener("pointerenter", () => marcarSobre(id));
  m.addEventListener("pointerleave", () => marcarSobre(null));
});

function medir() {
  renderer.setSize(innerWidth, innerHeight, false);
  camara.aspect = innerWidth / innerHeight;
  camara.updateProjectionMatrix();
  encuadreGeneral();
}
addEventListener("resize", () => { marcas.forEach(m => { m._ancho = 0; }); medir(); if (!enfocada) { camara.position.copy(general.pos); controles.target.copy(general.mira); } });
medir();
camara.position.copy(general.mira).add(new THREE.Vector3(0.2, 1, 0.25).normalize().multiplyScalar(general.pos.distanceTo(general.mira) * 1.15));
controles.target.copy(general.mira);
for (const t of [...talleres.values(), sala]) { t.op = 1; t.objetivoOpacidad = 1; }

/* ---------------- Pantallas vivas ---------------- */
const fuentesPantalla = ["imagenes/trabajos/umbra/graficas/02.jpg", "imagenes/trabajos/von/modelo.jpg", "imagenes/trabajos/souslapluie/portada.jpg", "imagenes/trabajos/pasarela/04.jpg", "imagenes/trabajos/umbra/lookbook/g45.jpg"];
fuentesPantalla.forEach(s => pantallaFotos.push(imagen(s)));
function pintarPantalla() {
  const { ctx, w, h } = pantallaTex.userData;
  ctx.fillStyle = "#0c0c0c"; ctx.fillRect(0, 0, w, h);
  cubrir(ctx, pantallaFotos[pantallaI % pantallaFotos.length], 0, 0, w, h, "grayscale(1) contrast(1.1)");
  ctx.fillStyle = "rgba(255,255,255,.92)"; ctx.fillRect(0, 0, w, 22);
  ctx.fillStyle = "#111"; ctx.font = "600 12px monospace"; ctx.fillText("VON — ARCHIVO", 12, 15);
  pantallaTex.needsUpdate = true;
}
const portadas = musica.map(m => imagen(m.imagen));
const fotogramas = cine.map(m => imagen(m.imagen));
let tema = 0, progreso = 0, peli = 0, tPeli = 0;
function pintarReproductor(activo, dt, t) {
  const { x, w, h } = reproductor;
  progreso += dt * (activo ? 0.06 : 0.02);
  if (progreso >= 1) { progreso = 0; tema = (tema + 1) % musica.length; }
  const m = musica[tema];
  x.fillStyle = "#121212"; x.fillRect(0, 0, w, h);
  cubrir(x, portadas[tema], 24, 24, 150, 150);
  x.fillStyle = "#fff"; x.font = "700 24px Arial"; x.fillText(m.nombre.slice(0, 18), 196, 62);
  x.fillStyle = "#a9a9a9"; x.font = "500 16px Arial"; x.fillText(m.nota.slice(0, 26), 196, 88);
  x.fillStyle = "#8a8a8a"; x.font = "500 12px monospace"; x.fillText(activo ? "REPRODUCIENDO" : "EN PAUSA", 196, 118);
  for (let i = 0; i < 18; i++) { const a = activo ? (0.3 + Math.abs(Math.sin(t * 6 + i * 1.7)) * 0.7) : 0.15; x.fillStyle = "#e8e8e8"; x.fillRect(196 + i * 13, 172 - a * 40, 8, a * 40); }
  x.fillStyle = "#3a3a3a"; x.fillRect(24, 212, w - 48, 4);
  x.fillStyle = "#fff"; x.fillRect(24, 212, (w - 48) * progreso, 4);
  x.beginPath(); x.arc(24 + (w - 48) * progreso, 214, 7, 0, 7); x.fill();
  x.fillStyle = "#fff";
  if (activo) { x.fillRect(w / 2 - 12, 248, 8, 28); x.fillRect(w / 2 + 4, 248, 8, 28); }
  else { x.beginPath(); x.moveTo(w / 2 - 10, 246); x.lineTo(w / 2 + 14, 262); x.lineTo(w / 2 - 10, 278); x.fill(); }
  x.beginPath(); x.moveTo(w / 2 - 60, 262); x.lineTo(w / 2 - 44, 250); x.lineTo(w / 2 - 44, 274); x.fill();
  x.beginPath(); x.moveTo(w / 2 + 60, 262); x.lineTo(w / 2 + 44, 250); x.lineTo(w / 2 + 44, 274); x.fill();
  reproductor.t.needsUpdate = true;
}
function pintarTele(activo, dt, t) {
  const { x, w, h } = tele;
  tPeli += dt;
  if (tPeli > 6) { tPeli = 0; peli = (peli + 1) % cine.length; }
  x.fillStyle = "#000"; x.fillRect(0, 0, w, h);
  const z = 1 + tPeli * 0.012;
  cubrir(x, fotogramas[peli], -w * (z - 1) / 2, 40 - h * (z - 1) / 2, w * z, (h - 80) * z, "grayscale(1) contrast(1.15)");
  x.fillStyle = "#000"; x.fillRect(0, 0, w, 40); x.fillRect(0, h - 40, w, 40);
  x.fillStyle = `rgba(255,255,255,${0.03 + Math.random() * 0.03})`; x.fillRect(0, 40, w, h - 80);
  x.fillStyle = "#e8e8e8"; x.font = "500 15px monospace"; x.fillText(cine[peli].nombre.toUpperCase() + "  ·  " + cine[peli].nota, 18, h - 15);
  tele.t.needsUpdate = true;
}

/* ---------------- Bucle ---------------- */
const reloj = new THREE.Clock();
const proyectar = new THREE.Vector3();
let velDisco = 2.2, cuadroPantalla = 0;
const posMotas = motas.geometry.attributes.position;
function cuadro() {
  const dt = Math.min(reloj.getDelta(), 0.05), t = reloj.elapsedTime;
  if (transicion) {
    transicion.t += dt / transicion.dur;
    const k = suave(Math.min(1, transicion.t));
    camara.position.lerpVectors(transicion.p0, transicion.p1, k);
    controles.target.lerpVectors(transicion.m0, transicion.m1, k);
    if (transicion.t >= 1) { transicion = null; controles.enabled = true; }
  }
  controles.update();
  desplazamiento += (despObjetivo - desplazamiento) * Math.min(1, dt * 5);
  const panel = Math.min(560, innerWidth * 0.42), movil = innerWidth <= 760;
  const dx = movil ? 0 : panel / 2 * desplazamiento, dy = movil ? innerHeight * 0.62 / 2 * desplazamiento : 0;
  if (Math.abs(dx) + Math.abs(dy) > 0.5) camara.setViewOffset(innerWidth, innerHeight, dx, dy, innerWidth, innerHeight);
  else camara.clearViewOffset();
  for (const tt of [...talleres.values(), sala]) {
    const o = tt.op + (tt.objetivoOpacidad - tt.op) * Math.min(1, dt * 6);
    if (Math.abs(o - tt.op) > 0.001) { tt.op = o; tt.opacidad(o); }
  }
  // Día y noche
  const objetivoNoche = lamparas.some(l => l.on) ? 1 : 0;
  noche += (objetivoNoche - noche) * Math.min(1, dt * 2.2);
  const dia = 1 - noche;
  sol.intensity = 3.3 * dia + 0.04;
  cielo.intensity = 0.75 * dia + 0.05;
  relleno.intensity = 0.7 * dia + 0.02;
  escena.environmentIntensity = 0.5 * dia + 0.04;
  escena.background.copy(FONDO_DIA).lerp(FONDO_NOCHE, noche);
  motas.material.opacity = 0.55 * dia;
  for (const l of lamparas) {
    l.nivel += ((l.on ? 1 : 0) - l.nivel) * Math.min(1, dt * 4);
    l.luz.intensity = l.luz.userData.max * l.nivel * (0.45 + 0.55 * noche);
    l.mallas.forEach(m => { m.material.emissiveIntensity = 0.05 + l.nivel * (l.id === "globo" ? 3 : 2.2); });
  }
  if (!reducir) {
    // La luz del sol se mueve despacio
    sol.position.set(-11, 9.5 + Math.sin(t * 0.031) * 1.2, 1.2 + Math.sin(t * 0.045) * 2.6);
    // Tocadiscos: más rápido al pasar por el rincón de intereses
    const activo = sobre === "intereses" || enfocada === "intereses";
    velDisco += ((activo ? 9 : 2.2) - velDisco) * Math.min(1, dt * 3);
    if (disco) disco.rotation.y -= dt * velDisco;
    if (brazoTocadiscos) brazoTocadiscos.rotation.y += ((activo ? -0.18 : 0.12) - brazoTocadiscos.rotation.y) * Math.min(1, dt * 3);
    cuadroPantalla += dt;
    if (cuadroPantalla > 0.08) { pintarReproductor(activo, cuadroPantalla, t); pintarTele(activo, cuadroPantalla, t); cuadroPantalla = 0; }
    tele.luz.intensity = 0.25 + noche * 1.2 + Math.sin(t * 7) * 0.05;
    // Javier cosiendo
    const vel = sobre === "confeccion" || enfocada === "confeccion" ? 1.6 : 1;
    if (aguja) aguja.position.y = Math.sin(t * 24 * vel) * 0.018;
    if (volante) volante.rotation.y += dt * 9 * vel;
    if (cuerpo.brazos) {
      const avance = Math.sin(t * 1.6 * vel) * 0.035;
      cuerpo.brazos.forEach(({ lado, brazo, ante, mano }) => {
        const hombro = V(-0.13, 1.2, lado * 0.18);
        const pos = V(-0.53 + avance + (lado > 0 ? 0.03 : 0), 0.825 + Math.sin(t * 3.2 + lado) * 0.006, 0.12 + lado * 0.11 + Math.sin(t * 0.9 + lado) * 0.015);
        const codo = hombro.clone().lerp(pos, 0.5).add(V(0.06, -0.14, lado * 0.09));
        cuerpo.colocar(brazo, hombro, codo);
        cuerpo.colocar(ante, codo, pos);
        mano.position.copy(pos);
      });
      cuerpo.cabeza.rotation.z = -0.15 + Math.sin(t * 0.7) * 0.04;
      cuerpo.cabeza.rotation.y = Math.sin(t * 0.4) * 0.08;
      cuerpo.torso.rotation.z = 0.28 + Math.sin(t * 1.6 * vel) * 0.012;
      if (telaCostura) telaCostura.position.x = 0.1 + avance * 0.6;
    }
    // Prendas y plantas se mueven con el aire
    const brisa = sobre === "colecciones" || enfocada === "colecciones" ? 1 : 0.35;
    prendas.forEach(p => { p.g.rotation.z = Math.sin(t * 1.4 + p.fase) * 0.025 * brisa; });
    plantas.forEach(p => { p.g.rotation.z = Math.sin(t * 0.8 + p.fase) * 0.018; p.g.rotation.x = Math.sin(t * 0.6 + p.fase * 2) * 0.012; });
    // Polvo en la luz
    for (let i = 0; i < posMotas.count; i++) {
      let y = posMotas.getY(i) + dt * (0.02 + (i % 5) * 0.006);
      if (y > 3.1) y = 0.2;
      posMotas.setY(i, y);
      posMotas.setX(i, posMotas.getX(i) + Math.sin(t * 0.5 + i) * dt * 0.02);
    }
    posMotas.needsUpdate = true;
    if (credencial) credencial.position.y = 0.41 + (sobre === "sobre-mi" ? 0.03 + Math.sin(t * 3) * 0.01 : 0);
  }
  // Etiquetas
  const w = innerWidth, h = innerHeight;
  for (const [id, m] of marcas) {
    proyectar.copy(anclas[id].etiqueta).project(camara);
    const mitad = (m._ancho ||= m.offsetWidth) / 2 + 6;
    const x = Math.min(w - mitad, Math.max(mitad, (proyectar.x * 0.5 + 0.5) * w));
    m.style.transform = `translate(${x}px, ${(-proyectar.y * 0.5 + 0.5) * h}px)`;
    m.classList.toggle("oculta", proyectar.z > 1 || !!enfocada);
  }
  renderer.render(escena, camara);
  requestAnimationFrame(cuadro);
}

Promise.race([Promise.all(cargadas), new Promise(r => setTimeout(r, 2500))]).then(() => {
  pintarPantalla();
  setInterval(() => { if (!document.hidden) { pantallaI++; pintarPantalla(); } }, 3600);
  pintarReproductor(false, 0, 0); pintarTele(false, 0, 0);
  document.body.classList.add("cargada");
  volar(general.pos, general.mira, 2.2);
  window.dispatchEvent(new CustomEvent("estudio:listo"));
});
requestAnimationFrame(cuadro);
window.estudio = { enfocar, vistaGeneral, alternar };
