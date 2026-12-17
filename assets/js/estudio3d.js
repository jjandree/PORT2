/* ==========================================================
   ESTUDIO 3D — Javier Andree
   Todo el estudio está modelado aquí con geometría de three.js:
   no hay modelos ni fotos externas en la escena.
   ========================================================== */
import * as THREE from "three";
import { OrbitControls } from "three/addons/OrbitControls.js";
import { RoundedBoxGeometry } from "three/addons/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/RoomEnvironment.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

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
renderer.toneMappingExposure = 0.92;

const escena = new THREE.Scene();
escena.background = new THREE.Color(0xeeebe6);
const pmrem = new THREE.PMREMGenerator(renderer);
escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
escena.environmentIntensity = 0.32;

const camara = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
const controles = new OrbitControls(camara, lienzo);
controles.enableDamping = true;
controles.dampingFactor = 0.07;
controles.enablePan = true;
controles.screenSpacePanning = true;
controles.panSpeed = 0.9;
controles.rotateSpeed = 0.55;
controles.zoomSpeed = 0.7;
controles.minPolarAngle = 0.35;
controles.maxPolarAngle = 1.25;

/* ---------------- Luz: día de taller ---------------- */
const hemi = new THREE.HemisphereLight(0xf1eee8, 0x6f6a63, 0.55);
escena.add(hemi);
const sol = new THREE.DirectionalLight(0xffeed6, 3.6);
sol.position.set(-11, 9.5, 1.2);
sol.target.position.set(0, 0, -0.6);
sol.castShadow = true;
sol.shadow.mapSize.set(2048, 2048);
Object.assign(sol.shadow.camera, { left: -9, right: 9, top: 8, bottom: -8, near: 1, far: 30 });
sol.shadow.bias = -0.0005;
sol.shadow.normalBias = 0.025;
sol.shadow.radius = 4;
escena.add(sol, sol.target);
const relleno = new THREE.DirectionalLight(0xdfe6ee, 0.6);
relleno.position.set(8, 6, 9);
escena.add(relleno);

/* ---------------- Texturas hechas a mano (canvas) ---------------- */
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
function lienzoTex(w, h, dibujar, rep = [1, 1], color = true) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  dibujar(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...rep);
  t.anisotropy = 8;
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
function grano(x, w, h, n, alfa) {
  for (let i = 0; i < n; i++) {
    const v = rnd() < 0.5 ? 0 : 255;
    x.fillStyle = `rgba(${v},${v},${v},${alfa * rnd()})`;
    x.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 1.5, 1 + rnd() * 1.5);
  }
}
const texHormigon = (base = "#a9a49d", rep = [1, 1]) => lienzoTex(1024, 1024, (x, w, h) => {
  x.fillStyle = base; x.fillRect(0, 0, w, h);
  manchas(x, w, h, 70, ["90,86,80", "200,196,188", "120,114,106"], 60, 260, 0.22);
  manchas(x, w, h, 260, ["70,66,60", "220,216,210"], 6, 40, 0.18);
  grano(x, w, h, 26000, 0.22);
  x.strokeStyle = "rgba(60,56,52,.35)"; x.lineWidth = 1;
  for (let i = 0; i < 6; i++) { x.beginPath(); let px = rnd() * w, py = rnd() * h; x.moveTo(px, py); for (let k = 0; k < 9; k++) { px += (rnd() - 0.5) * 70; py += (rnd() - 0.3) * 50; x.lineTo(px, py); } x.stroke(); }
}, rep);
const texYeso = rep => lienzoTex(1024, 512, (x, w, h) => {
  x.fillStyle = "#e7e2da"; x.fillRect(0, 0, w, h);
  manchas(x, w, h, 40, ["196,186,170", "170,162,150", "238,234,228"], 40, 200, 0.35);
  manchas(x, w, h, 18, ["150,140,126"], 20, 90, 0.25);
  grano(x, w, h, 14000, 0.15);
}, rep);
const texLadrillo = rep => lienzoTex(1024, 1024, (x, w, h) => {
  x.fillStyle = "#cfcac2"; x.fillRect(0, 0, w, h);
  const bh = 32, bw = 96;
  for (let f = 0; f < h / bh; f++) for (let c = -1; c < w / bw + 1; c++) {
    const ox = (f % 2) * bw / 2, v = 214 + Math.floor((rnd() - 0.5) * 26);
    x.fillStyle = `rgb(${v},${v - 4},${v - 10})`;
    x.fillRect(c * bw + ox + 2, f * bh + 2, bw - 4, bh - 4);
  }
  manchas(x, w, h, 50, ["150,140,128", "235,232,226"], 30, 160, 0.3);
  grano(x, w, h, 18000, 0.16);
}, rep);
const texPersa = () => lienzoTex(1024, 760, (x, w, h) => {
  const fondo = "#45423f", medio = "#6f6b66", claro = "#b9b2a6", oscuro = "#2b2927";
  x.fillStyle = fondo; x.fillRect(0, 0, w, h);
  const flor = (cx, cy, r, c1, c2, puntas = 8) => {
    x.fillStyle = c1; x.beginPath();
    for (let i = 0; i < puntas * 2; i++) { const a = i / (puntas * 2) * Math.PI * 2, rr = i % 2 ? r * 0.5 : r; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
    x.fill(); x.fillStyle = c2; x.beginPath(); x.arc(cx, cy, r * 0.3, 0, Math.PI * 2); x.fill();
  };
  // Campo: zarcillos y flores pequeñas
  x.strokeStyle = medio; x.lineWidth = 2; x.globalAlpha = 0.7;
  for (let i = 0; i < 160; i++) { const cx = rnd() * w, cy = rnd() * h; x.beginPath(); x.arc(cx, cy, 8 + rnd() * 16, rnd() * 6, rnd() * 6 + 2.5); x.stroke(); }
  x.globalAlpha = 1;
  for (let i = 0; i < 420; i++) flor(rnd() * w, rnd() * h, 3 + rnd() * 5, rnd() < 0.55 ? medio : claro, oscuro, 6);
  // Medallón
  x.save(); x.translate(w / 2, h / 2);
  x.fillStyle = oscuro; x.beginPath();
  for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2, r = i % 2 ? 1 : 0.82; x.lineTo(Math.cos(a) * 190 * r, Math.sin(a) * 130 * r); }
  x.fill();
  x.fillStyle = medio; x.beginPath(); x.ellipse(0, 0, 120, 82, 0, 0, Math.PI * 2); x.fill();
  x.fillStyle = fondo; x.beginPath(); x.ellipse(0, 0, 86, 58, 0, 0, Math.PI * 2); x.fill();
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; flor(Math.cos(a) * 150, Math.sin(a) * 104, 10, claro, oscuro); flor(Math.cos(a) * 62, Math.sin(a) * 42, 7, claro, medio); }
  flor(0, 0, 22, claro, oscuro, 12);
  x.restore();
  // Bordes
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
const texTela = (base, rep = [3, 3]) => lienzoTex(256, 256, (x, w, h) => {
  x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let i = 0; i < w; i += 2) { x.fillStyle = `rgba(255,255,255,${0.03 + rnd() * 0.03})`; x.fillRect(i, 0, 1, h); x.fillStyle = `rgba(0,0,0,${0.04 + rnd() * 0.04})`; x.fillRect(0, i, w, 1); }
  grano(x, w, h, 3000, 0.12);
}, rep);

/* ---------------- Materiales ---------------- */
const B = 0xffffff, HUESO = 0xf1f1f1, CLARO = 0xdcdcdc, GRIS = 0xa8a8a8, OSCURO = 0x3c3c3c, N = 0x161616;
const CROMO = 0xd0d0d1, ACRILICO = 0xfafafb, LINO = 0xd9d0bf, TOGO = 0x44423f, CREMA = 0xdcd5c8, TAUPE = 0x6d675f, VERDE = 0x45503d, NARANJA = 0xff7a1a;
const TINTA = 0x111111;
const MAQUINA = 0xece7da;
const PALETA = {
  [B]: { color: 0xece8e1, roughness: 0.92 },
  [HUESO]: { color: 0xe0dbd2, roughness: 0.88 },
  [CLARO]: { color: 0xc4c0b9, roughness: 0.6, metalness: 0.1 },
  [GRIS]: { color: 0xa9adb1, roughness: 0.32, metalness: 0.85 },
  [OSCURO]: { color: 0x3b3a38, roughness: 0.9 },
  [N]: { color: 0x151515, roughness: 0.55, metalness: 0.15 },
  [CROMO]: { color: 0xdedfe1, roughness: 0.14, metalness: 1 },
  [ACRILICO]: { color: 0xf4f6f7, roughness: 0.05, metalness: 0, opacity: 0.2, depthWrite: false },
  [LINO]: { color: LINO, roughness: 0.95 },
  [TOGO]: { color: 0xffffff, map: texTela("#4a4844", [5, 5]), roughness: 1 },
  [VERDE]: { color: VERDE, roughness: 0.75 },
  [MAQUINA]: { color: MAQUINA, roughness: 0.38, metalness: 0.05 },
  [NARANJA]: { color: 0xffb070, emissive: NARANJA, emissiveIntensity: 2.2, roughness: 0.2 }
};

/* Cada grupo (zona) tiene sus propios materiales para poder desvanecerlo. */
class Taller {
  constructor(id) {
    this.id = id;
    this.grupo = new THREE.Group();
    this.grupo.userData.zona = id;
    this.mats = new Map();
    this.lineas = new THREE.LineBasicMaterial({ color: 0x9a968f, transparent: true });
    this.lineas.userData.op0 = 1;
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
    if (o.trazo === true || color === ACRILICO) {
      const l = new THREE.LineSegments(new THREE.EdgesGeometry(geo, o.angulo || 28), this.lineas);
      l.raycast = () => {};
      m.add(l);
    }
    (o.padre || this.grupo).add(m);
    return m;
  }
  opacidad(v) {
    const todos = [...this.mats.values(), ...this.texturados, this.lineas];
    this.grupo.traverse(o => { if (o.material && !Array.isArray(o.material) && !todos.includes(o.material)) todos.push(o.material); });
    for (const m of todos) { if (m.userData.op0 === undefined) m.userData.op0 = m.opacity; m.transparent = true; m.opacity = v * m.userData.op0; }
  }
}

const caja = (x, y, z) => new THREE.BoxGeometry(x, y, z);
const redonda = (x, y, z, r = 0.04, s = 4) => new RoundedBoxGeometry(x, y, z, s, r);
const cil = (rt, rb, h, seg = 28) => new THREE.CylinderGeometry(rt, rb, h, seg);
const tubo = (puntos, r = 0.015, seg = 48) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntos.map(p => new THREE.Vector3(...p))), seg, r, 8, false);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

/* Textura en escala de grises desde una imagen */
const cargadas = [];
function texturaGris(src, w = 512, h = 512, ajuste = "cover") {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#ddd"; ctx.fillRect(0, 0, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const img = new Image();
  img.crossOrigin = "anonymous";
  const p = new Promise(r => {
    img.onload = () => {
      const s = ajuste === "cover" ? Math.max(w / img.width, h / img.height) : Math.min(w / img.width, h / img.height);
      ctx.filter = "grayscale(1) contrast(1.08)";
      ctx.drawImage(img, (w - img.width * s) / 2, (h - img.height * s) / 2, img.width * s, img.height * s);
      t.needsUpdate = true; r();
    };
    img.onerror = r;
  });
  img.src = src;
  cargadas.push(p);
  return t;
}
function texturaTexto(dibujar, w = 512, h = 512) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  dibujar(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/* Cinta (perfil 2D barrido a lo largo de z): papel del sinfín */
function cinta(perfil, z0, z1, ejeX = false) {
  const g = new THREE.BufferGeometry();
  const pos = [], idx = [];
  perfil.forEach(([x, y]) => { if (ejeX) pos.push(z0, y, x, z1, y, x); else pos.push(x, y, z0, x, y, z1); });
  for (let i = 0; i < perfil.length - 1; i++) {
    const a = i * 2;
    idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
  }
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const cargador = new THREE.TextureLoader();
function texturaColor(src) {
  const t = cargador.load(src);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  cargadas.push(new Promise(r => { const i = new Image(); i.onload = r; i.onerror = r; i.src = src; }));
  return t;
}
const talleres = new Map();
/* Modelos 3D hechos en Blender (carpeta modelos/) */
const cargadorGLB = new GLTFLoader();
cargadorGLB.setMeshoptDecoder(MeshoptDecoder);
function modelo(archivo, t, { pos = [0, 0, 0], rot = [0, 0, 0], escala = 1, padre, alListo } = {}) {
  const raiz = new THREE.Group();
  raiz.position.set(...pos); raiz.rotation.set(...rot); if (Array.isArray(escala)) raiz.scale.set(...escala); else raiz.scale.setScalar(escala);
  (padre || t.grupo).add(raiz);
  cargadas.push(new Promise(listo => cargadorGLB.load(`modelos/${archivo}.glb`, gltf => {
    gltf.scene.traverse(o => {
      if (!o.isMesh) return;
      o.castShadow = o.receiveShadow = true;
      [].concat(o.material).forEach(m => {
        if (/acr[ií]lico|cristal/i.test(m.name)) { m.opacity = /acr/i.test(m.name) ? 0.28 : 1; m.roughness = 0.08; }
        if (/vidrio/i.test(m.name)) { m.opacity = 0.12; m.roughness = 0.05; o.castShadow = false; }
        if (/opal/i.test(m.name)) { m.emissive = new THREE.Color(/ámbar|ambar/i.test(m.name) ? 0xff8a3a : 0xffffff); m.emissiveIntensity = /ámbar|ambar/i.test(m.name) ? 2.0 : 1.4; o.castShadow = false; }
        m.transparent = true; m.userData.op0 = m.opacity;
        if (t.op !== undefined) m.opacity = m.userData.op0 * t.op;
      });
    });
    raiz.add(gltf.scene);
    if (alListo) alListo(gltf.scene, raiz);
    listo();
  }, undefined, () => listo())));
  return raiz;
}
/* Coordenadas de textura proyectadas por caras (para materiales procedurales de Blender) */
function uvCaja(malla, escala = 1) {
  const g = malla.geometry, pos = g.attributes.position;
  if (!g.attributes.normal) g.computeVertexNormals();
  const nor = g.attributes.normal, uv = new Float32Array(pos.count * 2);
  const v = new THREE.Vector3(), n = new THREE.Vector3(), mat = malla.matrix, nm = new THREE.Matrix3().getNormalMatrix(mat);
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).applyMatrix4(mat); n.fromBufferAttribute(nor, i).applyMatrix3(nm);
    const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
    const [a, b] = ay >= ax && ay >= az ? [v.x, v.z] : ax >= az ? [v.z, v.y] : [v.x, v.y];
    uv[i * 2] = a * escala; uv[i * 2 + 1] = b * escala;
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
}
const buscar = (raiz, prueba) => { const r = []; raiz.traverse(o => { if (o.isMesh && [].concat(o.material).some(m => prueba(m.name || ""))) r.push(o); }); return r; };

const nuevo = id => { const t = new Taller(id); talleres.set(id, t); escena.add(t.grupo); return t; };

/* =====================================================
   SALA — hormigón, yeso, ladrillo pintado y acero
   ===================================================== */
// Hormigón procedural sobre las piezas "Hormigón visto" de los modelos
function hormigonar(e, color, escala = 1.6) {
  const tx = texHormigon(color);
  e.updateMatrixWorld(true);
  buscar(e, n => /hormig/i.test(n)).forEach(m => {
    uvCaja(m, escala);
    [].concat(m.material).forEach(x => { if (/hormig/i.test(x.name)) { x.map = tx; x.color.set(0xffffff); x.roughness = 0.9; x.needsUpdate = true; } });
  });
}
// Cables hasta el cielo desde los extremos de un modelo colgante
function cables(raiz, grupo, fr = 0.12) {
  raiz.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(raiz), w = b.max.x - b.min.x, d = b.max.z - b.min.z;
  const largo = w >= d;
  for (const f of [fr, 1 - fr]) {
    const x = largo ? b.min.x + w * f : (b.min.x + b.max.x) / 2, z = largo ? (b.min.z + b.max.z) / 2 : b.min.z + d * f;
    const a = grupo.worldToLocal(V(x, b.max.y - 0.01, z)), c = grupo.worldToLocal(V(x, 6, z));
    grupo.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, c]), new THREE.LineBasicMaterial({ color: 0x111111, transparent: true })));
  }
}
/* ---------------- Lámparas que se encienden ----------------
   Cada lámpara guarda sus luces y sus materiales que brillan.
   Con cualquiera encendida el estudio pasa a noche. */
const lamparas = [];
function lampara(nombre, raiz, { luces = [], emisivos = [] } = {}) {
  const l = { nombre, raiz, luces, emisivos, on: false, k: 0 };
  raiz.userData.lampara = l;
  luces.forEach(({ luz }) => { luz.intensity = 0; luz.castShadow = false; });
  lamparas.push(l);
  return l;
}
// Luz que brilla: material emisivo que va de "apagado" a "encendido"
function brillo(l, mat, apagado, encendido) { mat.emissiveIntensity = apagado; l.emisivos.push({ mat, apagado, encendido }); }
function foco(color, max, distancia, angulo = 0.8, penumbra = 0.6) {
  const luz = new THREE.SpotLight(color, 0, distancia, angulo, penumbra, 2);
  return { luz, max };
}
function bombilla(color, max, distancia) { return { luz: new THREE.PointLight(color, 0, distancia, 2), max }; }
// Volumen invisible para que una lámpara pequeña sea fácil de clicar
function zonaClic(padre, r, pos) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), new THREE.MeshBasicMaterial());
  m.visible = false; m.position.set(...pos); m.userData.ayudaClic = true; padre.add(m); return m;
}
function fluorescente(fl, nombre) {
  const f = foco(0xf3f6ff, 14, 5.5, 1.05, 0.7);
  f.luz.position.set(0, 0.02, 0); f.luz.target.position.set(0, -2, 0); fl.add(f.luz, f.luz.target);
  const l = lampara(nombre, fl, { luces: [f] });
  fl.traverse(o => { if (o.isMesh) [].concat(o.material).forEach(m => { if (/opal/i.test(m.name)) brillo(l, m, 0.12, 2.6); }); });
}
const golpesSala = [];
let globo;
const sala = new Taller("sala");
escena.add(sala.grupo);
{
  const s = sala;
  const piso = texHormigon("#9f9a92", [3, 2.5]);
  s.pieza(caja(12, 0.25, 10), B, [0, -0.125, 0], [0, 0, 0], { sombra: false, matExtra: { map: piso, color: 0xffffff, roughness: 0.62, metalness: 0.05 } });
  // Juntas de dilatación
  const juntas = [];
  for (let x = -3; x <= 3; x += 3) juntas.push(x, 0.003, -5, x, 0.003, 5);
  for (let z = -2; z <= 4; z += 3) juntas.push(-6, 0.003, z, 6, 0.003, z);
  const gj = new THREE.BufferGeometry();
  gj.setAttribute("position", new THREE.Float32BufferAttribute(juntas, 3));
  s.grupo.add(new THREE.LineSegments(gj, new THREE.LineBasicMaterial({ color: 0x8d8880, transparent: true, opacity: 0.6 })));
  // Muro del fondo: ladrillo pintado de blanco
  s.pieza(caja(12.2, 3.4, 0.2), B, [-0.1, 1.7, -5.1], [0, 0, 0], { sombra: false, matExtra: { map: texLadrillo([3, 1]), color: 0xffffff, roughness: 0.95 } });
  // Ducto de ventilación
  s.pieza(cil(0.2, 0.2, 11.6, 28), GRIS, [-0.1, 3.05, -4.7], [0, 0, Math.PI / 2]);
  for (let x = -5; x <= 5; x += 1.4) s.pieza(cil(0.205, 0.205, 0.03, 28), CROMO, [x, 3.05, -4.7], [0, 0, Math.PI / 2]);
  // Canalización roja contra el ladrillo
  modelo("canalizacion", s, { pos: [-3.9, 2.3, -4.38] });
  // Muro izquierdo de yeso con ventanal de acero
  const X = -6.1, w0 = -4.3, w1 = -0.1, y0 = 0.8, y1 = 3.1;
  const yeso = { map: texYeso([2, 1]), color: 0xffffff };
  s.pieza(caja(0.2, y0, 10.2), B, [X, y0 / 2, -0.1], [0, 0, 0], { sombra: false, matExtra: yeso });
  s.pieza(caja(0.2, 3.4 - y1, 10.2), B, [X, (3.4 + y1) / 2, -0.1], [0, 0, 0], { sombra: false, matExtra: yeso });
  s.pieza(caja(0.2, y1 - y0, w0 + 5.2), B, [X, (y0 + y1) / 2, (-5.2 + w0) / 2], [0, 0, 0], { matExtra: yeso });
  s.pieza(caja(0.2, y1 - y0, 5.0 - w1), B, [X, (y0 + y1) / 2, (w1 + 5.0) / 2], [0, 0, 0], { matExtra: yeso });
  modelo("ventana", s, { pos: [X + 0.02, y0, (w0 + w1) / 2], rot: [0, Math.PI / 2, 0], escala: [(w1 - w0) / 2.94, (y1 - y0) / 2.2, 1] });
  // Columna de hormigón con la lámpara de globo sobre un bloque
  const col = new THREE.Group(); col.position.set(0.95, 0, -1.25); s.grupo.add(col);
  modelo("columna", s, { padre: col, escala: [1, 3.4 / 3.17, 1], alListo: e => hormigonar(e, "#c9c4bc", 1.2) });
  const bloque = s.pieza(caja(0.39, 0.19, 0.19), B, [0.12, 0.095, 0.38], [0, 0, 0], { padre: col, matExtra: { map: texHormigon("#a8a39b"), color: 0xffffff } });
  for (const dx of [-0.12, 0, 0.12]) s.pieza(caja(0.09, 0.192, 0.11), 0x3a3835, [0.12 + dx, 0.095, 0.38], [0, 0, 0], { padre: col, sombra: false });
  const lAmbar = modelo("lampara-ambar", s, { padre: col, pos: [0.12, 0.19, 0.38], rot: [0, -0.6, 0], alListo: e => {
    e.traverse(o => { if (o.isMesh && [].concat(o.material).some(m => /opal/i.test(m.name))) globo = o; });
    if (globo) brillo(lzAmbar, globo.material, 0.25, 2.4);
  } });
  const bAmbar = bombilla(0xff8a3a, 4.5, 4.5);
  bAmbar.luz.position.set(0, 0.2, 0.05); lAmbar.add(bAmbar.luz);
  zonaClic(lAmbar, 0.2, [0, 0.17, 0]);
  const lzAmbar = lampara("la lámpara ámbar", lAmbar, { luces: [bAmbar] });
  golpesSala.push(lAmbar);
  s.grupo.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(1.07, 0.3, -0.87), V(1.0, 0.6, -0.99), V(1.0, 1.6, -0.99)]), new THREE.LineBasicMaterial({ color: 0x111111, transparent: true })));
  // Revistas amarradas contra el muro
  const pila = (x, z, n, giro) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = giro; s.grupo.add(g);
    for (let i = 0; i < n; i++) s.pieza(caja(0.24, 0.012, 0.32), i % 5 ? 0x2f2f30 : 0x5c5c5d, [(rnd() - 0.5) * 0.015, 0.006 + i * 0.012, (rnd() - 0.5) * 0.015], [0, (rnd() - 0.5) * 0.06, 0], { padre: g, sombra: i === n - 1 });
    const h = n * 0.012;
    s.pieza(caja(0.004, h + 0.004, 0.33), 0xb59e78, [0, h / 2, 0], [0, 0, 0], { padre: g, sombra: false });
    s.pieza(caja(0.25, h + 0.004, 0.004), 0xb59e78, [0, h / 2, 0.06], [0, 0, 0], { padre: g, sombra: false });
  };
  pila(1.6, -1.35, 34, 0.1); pila(1.62, -0.9, 14, -0.15); pila(1.92, -1.15, 20, 0.3);
  // Lámparas de papel colgando
  for (const [x, y, z, r] of [[0.2, 2.45, 1.25, 0.27]]) {
    const pap = s.pieza(new THREE.SphereGeometry(r, 32, 20), 0xf7f3ea, [x, y, z], [0, 0, 0], { sombra: false, matExtra: { emissive: 0xfff3df, emissiveIntensity: 0.35, roughness: 1 } });
    const bp = bombilla(0xffe4bf, 9, 7); bp.luz.position.set(x, y - 0.05, z); s.grupo.add(bp.luz);
    const lp = lampara("la lámpara de papel", pap, { luces: [bp] }); brillo(lp, pap.material, 0.35, 2.2);
    golpesSala.push(pap);
    s.grupo.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(x, y + r, z), V(x, 6, z)]), new THREE.LineBasicMaterial({ color: 0x111111, transparent: true })));
  }
  // Alfombra persa granate (modelo)
  const RX = 0.35, RZ = 1.15;
  modelo("alfombra", s, { pos: [RX, 0.002, RZ], escala: 3.3 / 2.822 });
  // Sofá bouclé junto a la zona de gráfica, mirando hacia la alfombra
  modelo("sofa-boucle", s, { pos: [-2.75, 0, 3.45], rot: [0, Math.PI / 2, 0] });
  // Afiches de cine colgados en el ladrillo, más pequeños
  ["afiche-train-dreams", "afiche-nosferatu", "afiche-once-we-were-us", "afiche-perfect-days"].forEach((a, i) => {
    modelo(a, s, { pos: [-4.8 + i * 0.47, 1.25, -4.982], escala: 0.68 });
  });
  // Planta en la esquina, junto a la ventana
  const p = new THREE.Group(); p.position.set(-5.55, 0, -4.55); s.grupo.add(p);
  s.pieza(cil(0.3, 0.24, 0.5, 32), 0x1d1c1b, [0, 0.25, 0], [0, 0, 0], { padre: p });
  s.pieza(cil(0.28, 0.28, 0.02), 0x3a2f26, [0, 0.49, 0], [0, 0, 0], { padre: p });
  const hoja = new THREE.Shape();
  hoja.moveTo(0, 0); hoja.bezierCurveTo(0.22, 0.05, 0.3, 0.32, 0, 0.5); hoja.bezierCurveTo(-0.3, 0.32, -0.22, 0.05, 0, 0);
  const gh = new THREE.ShapeGeometry(hoja, 10);
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2 + 0.3, alto = 0.8 + (i % 3) * 0.3, r = 0.24 + (i % 2) * 0.13;
    s.pieza(tubo([[0, 0.48, 0], [Math.cos(a) * r * 0.4, alto * 0.8, Math.sin(a) * r * 0.4], [Math.cos(a) * r, alto, Math.sin(a) * r]], 0.008, 12), 0x4b5a3f, [0, 0, 0], [0, 0, 0], { padre: p });
    const h = s.pieza(gh, VERDE, [Math.cos(a) * r, alto, Math.sin(a) * r], [0, 0, 0], { padre: p, matExtra: { side: THREE.DoubleSide } });
    h.rotation.order = "YXZ";
    h.rotation.set(-0.9, -a + Math.PI / 2, 0);
    h.scale.setScalar(0.85 + (i % 3) * 0.15);
  }
}

/* =====================================================
   01 CONFECCIÓN — máquina de coser industrial
   ===================================================== */
let aguja, volante;
{
  const t = nuevo("confeccion");
  const g = t.grupo; g.position.set(-5.2, 0, -2.85);
  // Máquina industrial con su mesa (modelo Juki.blend)
  const juki = modelo("juki", t, { rot: [0, Math.PI / 2, 0] });
  // Luz LED integrada bajo el cabezal, junto a la aguja (Blender x,z,−y)
  {
    const led = new THREE.Group(); led.position.set(0.02, 0.872, 0.035); juki.add(led);
    const tira = t.pieza(caja(0.07, 0.012, 0.018), 0x1a1a1a, [0, 0, 0], [0, 0, 0], { padre: led, sombra: false });
    const diodo = t.pieza(caja(0.055, 0.003, 0.01), 0xffffff, [0, -0.0065, 0], [0, 0, 0], { padre: led, sombra: false, matExtra: { emissive: 0xf4f8ff, emissiveIntensity: 0.05 } });
    const f = foco(0xf1f5ff, 2.2, 1.4, 0.75, 0.5);
    f.luz.position.set(0, -0.01, 0); f.luz.target.position.set(-0.01, -0.5, 0); led.add(f.luz, f.luz.target);
    const lz = lampara("la luz de la máquina", led, { luces: [f] });
    brillo(lz, diodo.material, 0.05, 6);
    zonaClic(led, 0.11, [0.06, 0.05, 0]);
  }
  // Silla de malla frente a la máquina
  modelo("silla-malla", t, { pos: [0.72, 0, 0.12], rot: [0, -Math.PI / 2 + 0.15, 0] });
  // Fluorescente doble colgado sobre la máquina
  const fl = modelo("fluorescente", t, { pos: [0.1, 2.15, 0], rot: [0, Math.PI / 2, 0], alListo: () => { cables(fl, sala.grupo, 0.2); fluorescente(fl, "el fluorescente"); } });
  fl.userData.colgante = true;
}

/* =====================================================
   02 MOLDERÍA — mesa de corte con moldes
   ===================================================== */
{
  const t = nuevo("molderia");
  const g = t.grupo; g.position.set(-2.4, 0, -0.85);
  const mesaCorte = modelo("mesacorte", t);
  const fl = modelo("fluorescente", t, { pos: [0, 2.2, 0], alListo: () => { cables(fl, sala.grupo, 0.2); fluorescente(fl, "el fluorescente"); } });
  fl.userData.colgante = true;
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
  // Los moldes quedan sobre la cubierta de la mesa de corte
  const sobre = new THREE.Group(); sobre.position.y = -0.03; sobre.scale.set(0.72, 1, 0.64);
  [...g.children].filter(c => c !== mesaCorte).forEach(c => sobre.add(c));
  g.add(sobre);
}

/* =====================================================
   04 COLECCIONES — perchero y barra colgante (modelos)
   ===================================================== */
const prendas = [];
{
  const t = nuevo("colecciones");
  const g = t.grupo; g.position.set(-2.7, 0, -4.45);
  modelo("perchero", t);
  // Perchero colgante con ropa (modelo Perchero textil)
  const pt = modelo("perchero-textil", t, { pos: [1.6, 0.55, -0.1], alListo: () => cables(pt, sala.grupo, 0.03) });
}

/* =====================================================
   03 DISEÑO DE PRENDAS — maniquíes
   ===================================================== */
{
  const t = nuevo("diseno");
  const g = t.grupo; g.position.set(0.5, 0, -4.35);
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
let tabletaTex;
{
  const t = nuevo("grafica");
  const g = t.grupo; g.position.set(-5.48, 0, 1.55); g.rotation.y = Math.PI / 2;
  t.pieza(caja(2.0, 0.045, 0.85), B, [0, 0.75, 0]);
  for (const x of [-0.85, 0.85]) {
    t.pieza(caja(0.04, 0.72, 0.04), N, [x, 0.37, -0.32]); t.pieza(caja(0.04, 0.72, 0.04), N, [x, 0.37, 0.32]);
    t.pieza(caja(0.04, 0.04, 0.68), N, [x, 0.06, 0]);
  }
  // Monitor (modelo iMac.blend) con proyectos en pantalla
  const c = document.createElement("canvas"); c.width = 640; c.height = 372;
  pantallaTex = new THREE.CanvasTexture(c); pantallaTex.colorSpace = THREE.SRGBColorSpace;
  pantallaTex.userData = { ctx: c.getContext("2d"), w: 640, h: 372 };
  modelo("imac", t, { pos: [0, 0.7725, -0.2], alListo: (escena3d, raiz) => {
    const panel = buscar(escena3d, n => /panel/i.test(n))[0];
    if (!panel) return;
    raiz.updateMatrixWorld(true);
    const caja3 = new THREE.Box3().setFromObject(panel), inv = raiz.matrixWorld.clone().invert();
    caja3.applyMatrix4(inv);
    const tam = caja3.getSize(new THREE.Vector3()), centro = caja3.getCenter(new THREE.Vector3());
    const mat = new THREE.MeshBasicMaterial({ map: pantallaTex, transparent: true });
    mat.userData.op0 = 1;
    const plano = new THREE.Mesh(new THREE.PlaneGeometry(tam.x * 0.97, tam.y * 0.95), mat);
    plano.position.set(centro.x, centro.y, caja3.max.z + 0.002);
    raiz.add(plano);
  } });
  // Notebook (modelo Notebook.blend)
  modelo("notebook", t, { pos: [-0.6, 0.7725, 0.06], rot: [0, 0.35, 0] });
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
  const pantallaLamp = t.pieza(cil(0.03, 0.11, 0.14, 20, 1), N, [0.52, 1.39, -0.18], [0.2, 0, 0.5], { casco: true });
  {
    const ampolleta = t.pieza(new THREE.SphereGeometry(0.035, 16, 10), 0xfff6e8, [0.49, 1.33, -0.17], [0, 0, 0], { sombra: false, matExtra: { emissive: 0xffe2b8 } });
    const f = foco(0xffe6c4, 7, 3, 0.85, 0.55);
    f.luz.position.set(0.48, 1.31, -0.16); f.luz.target.position.set(0.2, 0.77, 0.05); g.add(f.luz, f.luz.target);
    const l = lampara("la lámpara del escritorio", pantallaLamp, { luces: [f] });
    brillo(l, ampolleta.material, 0.05, 3);
    ampolleta.userData.lampara = l;
  }
  // Silla continua cromada
  modelo("silla-continua", t, { pos: [0.05, 0, 0.72], rot: [0, Math.PI + 0.2, 0] });
  // Panel de hormigón contra el muro y repisa con publicaciones
  modelo("panel-hormigon", t, { pos: [0, 0, -0.447], alListo: e => hormigonar(e, "#b7b2aa", 1.4) });
  modelo("repisa", t, { pos: [-0.5, 1.32, -0.3] });
  // Póster en la pared
  t.pieza(new THREE.PlaneGeometry(0.6, 0.84), B, [0.62, 2.1, -0.356], [0, 0, 0], { material: t.mat(B, { map: texturaGris("imagenes/trabajos/umbra/graficas/01.jpg", 300, 420) }) });
  t.pieza(caja(0.64, 0.88, 0.015), N, [0.62, 2.1, -0.367]);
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
  // Globo de luz (linterna) apuntando al set: se enciende
  const ge = modelo("globo-estudio", t, { pos: [-2.0, 0, 2.35], rot: [0, 2.05, 0], alListo: e => {
    const b = new THREE.Box3().setFromObject(e), c = e.worldToLocal(b.getCenter(V()));
    let cabeza = null;
    e.traverse(o => { if (o.isMesh && [].concat(o.material).some(m => /marfil/i.test(m.name))) cabeza = cabeza || o; });
    const centro = cabeza ? e.worldToLocal(new THREE.Box3().setFromObject(cabeza).getCenter(V())) : c;
    const bl = bombilla(0xfff1dc, 10, 6); bl.luz.position.copy(centro); e.add(bl.luz);
    const l = lampara("el globo de estudio", e, { luces: [bl] });
    e.traverse(o => { if (o.isMesh) [].concat(o.material).forEach(m => { if (/marfil/i.test(m.name)) { m.emissive = new THREE.Color(0xfff4e4); brillo(l, m, 0.0, 1.6); } }); });
  } });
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
   07 MÚSICA, LIBROS Y ARTISTAS — consola de acrílico
   ===================================================== */
let disco; const platos = [];
{
  const t = nuevo("biblioteca");
  const g = t.grupo; g.position.set(0.5, 0, 2.85); g.rotation.y = -Math.PI / 2;
  // Estantería de acero (modelo Estanteria.blend)
  modelo("estanteria", t, { rot: [0, Math.PI / 2, 0] });
  const ARRIBA = 0.693;
  const tapa = (src, pos, rot, lado = 0.31) => {
    const m = t.mat(N), cara = t.mat(B, { map: texturaColor(src), roughness: 0.7 });
    const mesh = new THREE.Mesh(caja(lado, 0.006, lado), [m, m, cara, m, m, m]);
    mesh.position.set(...pos); mesh.rotation.set(...rot);
    mesh.castShadow = mesh.receiveShadow = true;
    g.add(mesh);
    return mesh;
  };
  // Tocadiscos (modelo Tocadiscos.blend): el plato gira
  modelo("tocadiscos", t, { pos: [0, ARRIBA, -0.38], rot: [0, Math.PI / 2, 0], alListo: e => {
    e.traverse(o => { if (/^Plato/.test(o.name) && o.parent && !/^Plato/.test(o.parent.name)) platos.push(o); });
  } });
  // Audífonos
  t.pieza(new THREE.TorusGeometry(0.09, 0.012, 8, 24, Math.PI), N, [0, ARRIBA + 0.02, -0.02], [-Math.PI / 2, 0, 0.3]);
  for (const s of [-1, 1]) t.pieza(cil(0.045, 0.045, 0.035, 18), N, [s * 0.09 * Math.cos(0.3), ARRIBA + 0.018, -0.02 + s * 0.09 * Math.sin(0.3)]);
  // Vinilos con sus portadas, abiertos en abanico
  modelo("lp-rojo", t, { pos: [0.0, ARRIBA + 0.001, 0.2], rot: [0, Math.PI / 2 + 0.2, 0] });
  modelo("lp-mood", t, { pos: [0.02, ARRIBA + 0.007, 0.22], rot: [0, Math.PI / 2 - 0.12, 0] });
  // Más LPs en el piso, junto al cajón
  modelo("lp-oliva", t, { pos: [0.55, 0.004, 1.05], rot: [0, 0.5, 0] });
  modelo("lp-wave", t, { pos: [0.6, 0.009, 1.12], rot: [0, 0.1, 0] });
  modelo("lp-cinta", t, { pos: [0.5, 0.014, 1.0], rot: [0, -0.35, 0] });
  // Afiche de LNGSHOT apoyado contra el cajón de vinilos
  const af = new THREE.Group(); af.position.set(0.92, 0, 0.62); af.rotation.y = Math.PI / 2 + 0.2; g.add(af);
  modelo("afiche-lngshot", t, { padre: af, rot: [-0.16, 0, 0], pos: [0, 0, 0.06] });
  // Libros apilados con portadas
  const libro = (src, y, alto, giro, dx, w = 0.28, l = 0.36) => {
    const m = t.mat(0xefebe3), cara = t.mat(B, { map: texturaColor(src), roughness: 0.75 });
    const mesh = new THREE.Mesh(caja(w, alto, l), [m, m, cara, m, m, m]);
    mesh.position.set(dx, y + alto / 2, 0.47); mesh.rotation.y = giro;
    mesh.castShadow = mesh.receiveShadow = true;
    g.add(mesh);
    return y + alto;
  };
  let y = ARRIBA;
  y = libro("estudio/tapa5.jpg", y, 0.03, 0.04, 0.0, 0.28, 0.32);
  y = libro("estudio/tapa6.jpg", y, 0.035, -0.05, 0.01, 0.27, 0.31);
  y = libro("estudio/tapa4.jpg", y, 0.045, 0.03, -0.01, 0.28, 0.31);
  libro("estudio/tapa3.jpg", y, 0.03, -0.06, 0.02, 0.25, 0.3);
  // En el estante inferior: más vinilos y libros
  for (let i = 0; i < 6; i++) t.pieza(caja(0.26, 0.035, 0.3), i % 2 ? 0x1d1d1d : 0xe2ddd3, [0.0, 0.37 + i * 0.035, 0.4], [0, (i % 3 - 1) * 0.04, 0]);
  // Cajón de vinilos en el piso y parlante
  t.pieza(caja(0.38, 0.32, 0.4), 0x2a2725, [0.65, 0.16, 0.6], [0, 0.2, 0]);
  for (let i = 0; i < 8; i++) {
    const m = tapa(["estudio/tapa0.jpg", "estudio/tapa1.jpg", "estudio/tapa2.jpg"][i % 3], [0.65 - Math.sin(0.2) * (i - 3.5) * 0.035, 0.31, 0.6 - Math.cos(0.2) * (i - 3.5) * 0.035], [Math.PI / 2 - 0.15, 0.2, 0], 0.3);
    m.rotation.order = "YXZ"; m.rotation.set(Math.PI / 2 - 0.15, 0.2, 0);
  }
  t.pieza(redonda(0.3, 0.7, 0.3, 0.02), 0x1b1b1b, [0.0, 0.35, -1.3]);
  // Tableta con el reproductor, apoyada en un soporte sobre el parlante
  {
    const tb = new THREE.Group(); tb.position.set(0.0, 0.7, -1.3); tb.rotation.y = Math.PI / 2; g.add(tb);
    t.pieza(caja(0.09, 0.012, 0.07), 0x2a2a2a, [0, 0.006, -0.01], [0, 0, 0], { padre: tb });
    const cuerpo = new THREE.Group(); cuerpo.position.set(0, 0.105, 0); cuerpo.rotation.x = -0.28; tb.add(cuerpo);
    t.pieza(redonda(0.27, 0.19, 0.009, 0.012, 2), 0x161616, [0, 0, 0], [0, 0, 0], { padre: cuerpo });
    const lienzoT = document.createElement("canvas"); lienzoT.width = 540; lienzoT.height = 380;
    tabletaTex = new THREE.CanvasTexture(lienzoT); tabletaTex.colorSpace = THREE.SRGBColorSpace; tabletaTex.anisotropy = 8;
    tabletaTex.userData = { ctx: lienzoT.getContext("2d"), w: 540, h: 380 };
    const pantalla = t.pieza(new THREE.PlaneGeometry(0.252, 0.172), B, [0, 0, 0.0052], [0, 0, 0], { padre: cuerpo, sombra: false, material: new THREE.MeshBasicMaterial({ map: tabletaTex, toneMapped: false }) });
    pantalla.userData.op0 = 1;
    tb.userData.reproductor = true;
    zonaClic(tb, 0.17, [0, 0.11, 0.02]);
  }
  for (const [yy, r] of [[0.26, 0.09], [0.5, 0.05]]) t.pieza(cil(r, r, 0.01, 28), 0x0e0e0e, [0.155, yy, -1.3], [0, 0, Math.PI / 2], { matExtra: { roughness: 0.3 } });
}

/* =====================================================
   TODOS LOS PROYECTOS — plancha de acero con fotos
   ===================================================== */
{
  const t = nuevo("todos");
  const g = t.grupo; g.position.set(-5.97, 0, 3.85);
  t.pieza(caja(0.02, 1.3, 2.15), CROMO, [0, 1.9, 0], [0, 0, 0], { matExtra: { map: texMetal(), color: 0xffffff, roughness: 0.38, metalness: 0.9 } });
  const fotos = C.proyectos.slice(0, 7).map(p => p.portada);
  const lugar = [[2.15, -0.72, 0.34], [2.2, -0.22, 0.3], [2.12, 0.26, 0.38], [2.18, 0.76, 0.3], [1.58, -0.5, 0.42], [1.6, 0.02, 0.34], [1.55, 0.55, 0.38]];
  fotos.forEach((src, i) => {
    const [y, z, w] = lugar[i];
    const h = w * 1.28;
    t.pieza(caja(0.004, h + 0.05, w + 0.04), 0xf4f2ee, [0.014, y - 0.012, z], [0, 0, 0]);
    t.pieza(new THREE.PlaneGeometry(w, h), B, [0.018, y, z], [0, Math.PI / 2, 0], { material: t.mat(B, { map: texturaGris(src, 300, 384), roughness: 0.6 }), sombra: false });
    t.pieza(cil(0.012, 0.012, 0.012, 16), 0x3d3d3d, [0.024, y + h / 2 - 0.02, z], [0, 0, Math.PI / 2], { matExtra: { metalness: 0.6, roughness: 0.3 } });
  });
}

/* =====================================================
   08 CINE — sillón y lámpara de arco
   ===================================================== */
{
  const t = nuevo("cine");
  const g = t.grupo; g.position.set(3.7, 0, 2.3); g.rotation.y = 2.25;
  // Sofá de cuero negro (modelo Sofa.blend)
  modelo("sofa", t, { rot: [0, -Math.PI / 2, 0] });
  // Lámpara de arco
  t.pieza(cil(0.18, 0.2, 0.06, 28), CROMO, [0.95, 0.03, -1.3], [0, 0, 0], { casco: true });
  t.pieza(tubo([[0.95, 0.05, -1.3], [1.0, 1.4, -1.15], [0.7, 2.1, -0.65], [0.05, 2.05, -0.2], [-0.25, 1.78, -0.05]], 0.014, 60), CROMO, [0, 0, 0], [0, 0, 0], { trazo: false });
  const sombrero = t.pieza(new THREE.SphereGeometry(0.2, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), CROMO, [-0.28, 1.72, -0.05], [0, 0, 0], { matExtra: { side: THREE.DoubleSide }, casco: true });
  {
    const amp = t.pieza(new THREE.SphereGeometry(0.06, 16, 10), 0xfff6e8, [-0.28, 1.74, -0.05], [0, 0, 0], { sombra: false, matExtra: { emissive: 0xffd9a8 } });
    const f = foco(0xffdcae, 16, 5, 0.95, 0.6);
    f.luz.position.set(-0.28, 1.68, -0.05); f.luz.target.position.set(-0.4, 0, 0.1); g.add(f.luz, f.luz.target);
    const l = lampara("la lámpara de arco", sombrero, { luces: [f] });
    brillo(l, amp.material, 0.05, 4);
    amp.userData.lampara = l;
  }
  // Mesa de aluminio con bandeja frente al sofá
  modelo("mesa-aluminio", t, { pos: [-1.05, 0, 0.05], rot: [0, Math.PI / 2, 0] });
  modelo("bandeja", t, { pos: [-1.0, 0.305, 0.2], rot: [0, 0.3, 0] });
  // Rollo de película en el piso
  t.pieza(cil(0.17, 0.17, 0.03, 32), N, [-0.85, 0.015, 1.3]);
  for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5; t.pieza(cil(0.035, 0.035, 0.032, 12), B, [-0.85 + Math.cos(a) * 0.09, 0.016, 1.3 + Math.sin(a) * 0.09], [0, 0, 0], { trazo: false }); }
}

/* =====================================================
   SOBRE MÍ — mesa auxiliar con credencial
   ===================================================== */
let credencial;
{
  const t = nuevo("sobre-mi");
  const g = t.grupo; g.position.set(0.75, 0, 1.0);
  // Mesa de hormigón con fierros oxidados (modelo Mesa.blend)
  const hormigonMesa = texHormigon("#bcb7af");
  modelo("mesa", t, { alListo: e => {
    e.updateMatrixWorld(true);
    buscar(e, n => /hormig/i.test(n)).forEach(m => {
      uvCaja(m, 1.6);
      [].concat(m.material).forEach(x => { if (/hormig/i.test(x.name)) { x.map = hormigonMesa; x.color.set(0xffffff); x.roughness = 0.9; x.needsUpdate = true; } });
    });
  } });
  // Libros y revistas sobre la mesa
  for (let i = 0; i < 3; i++) t.pieza(caja(0.26, 0.022, 0.33), i === 2 ? 0x2b2b2b : 0xe6e1d8, [0.25, 0.471 + i * 0.022, 0.08], [0, 0.12 - i * 0.04, 0]);
  t.pieza(caja(0.22, 0.008, 0.29), 0x1c1c1c, [-0.3, 0.464, -0.12], [0, -0.3, 0]);
  const silueta = new Image(); silueta.src = C.sobreMi.foto;
  const tex = texturaTexto((x, w, h) => {
    x.fillStyle = "#fbfbfb"; x.fillRect(0, 0, w, h);
    x.fillStyle = "#9a9a9a"; x.fillRect(w / 2 - 34, 22, 68, 14);
    x.fillStyle = "#111"; x.font = "700 52px Arial, sans-serif"; x.fillText("JAVIER", 28, 110); x.fillText("ANDREE", 28, 162);
    x.font = "500 20px monospace"; x.fillText("001–JA", 28, h - 28);
    x.fillText("DISEÑADOR DE VESTUARIO", 28, 196);
  }, 320, 460);
  silueta.onload = () => { const x = tex.image.getContext("2d"); x.filter = "grayscale(1) brightness(0)"; x.drawImage(silueta, 120, 210, 170, 170 * silueta.height / silueta.width > 210 ? 210 : 170 * silueta.height / silueta.width); tex.needsUpdate = true; };
  credencial = t.pieza(redonda(0.2, 0.008, 0.29, 0.012, 2), B, [-0.02, 0.468, 0.12], [0, 0.5, 0], { material: [t.mat(B), t.mat(B), t.mat(B, { map: tex }), t.mat(B), t.mat(B), t.mat(B)] });
  t.pieza(new THREE.TorusGeometry(0.1, 0.004, 6, 30), N, [0.05, 0.464, -0.15], [Math.PI / 2, 0, 0]);
  t.pieza(cil(0.045, 0.04, 0.09, 20), 0xf2efe9, [0.36, 0.505, -0.2]);
  t.pieza(cil(0.04, 0.04, 0.005, 20), 0x3a2414, [0.36, 0.548, -0.2]);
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
  biblioteca: { vista: [0.5, 2.4, 1.9], alto: 0.6 },
  todos: { vista: [3.3, 0.15, 0.2], alto: 1.85 },
  cine: { vista: [2.6, 2.0, 2.4], alto: 0.6 },
  "sobre-mi": { vista: [0.9, 1.4, 1.3], alto: 0.5 }
};
const info = id => {
  if (id === "sobre-mi") return { n: "", titulo: "Sobre mí", objeto: "Credencial" };
  const z = C.zonas.find(z => z.id === id);
  return z ? { n: z.n, titulo: z.titulo, objeto: z.objeto } : { titulo: id };
};

/* Anclas: centro de cada zona y punto de la etiqueta */
const anclas = {};
function calcularAnclas() {
for (const [id, t] of talleres) {
  // Las piezas colgantes (fluorescentes, perchero de cielo) no suben la etiqueta
  const box = new THREE.Box3();
  t.grupo.updateMatrixWorld(true);
  t.grupo.traverse(o => {
    if (!o.isMesh) return;
    for (let p = o; p; p = p.parent) if (p.userData.colgante) return;
    box.expandByObject(o);
  });
  const centro = box.getCenter(new THREE.Vector3());
  const z = ZONAS[id];
  centro.y = Math.min(z.alto, box.max.y);
  anclas[id] = { centro, etiqueta: new THREE.Vector3(centro.x, box.max.y + 0.15, centro.z) };
}
anclas.todos.etiqueta.set(-5.9, 2.65, 3.85);
anclas.diseno.etiqueta.y = 1.95;
anclas.colecciones.etiqueta.y = 2.05;
anclas.direccion.etiqueta.set(3.3, 3.0, -4.7);
anclas.grafica.etiqueta.set(-5.6, 1.75, 1.55);
anclas.confeccion.etiqueta.y = 1.65;
anclas.cine.etiqueta.y = 1.2;
anclas["sobre-mi"].etiqueta.y = 0.85;
}
calcularAnclas();

/* Etiquetas HTML */
const capa = document.getElementById("marcas");
const marcas = new Map();
for (const id of Object.keys(ZONAS)) {
  const d = info(id);
  const b = document.createElement("button");
  b.className = "marca";
  b.dataset.zona = id;
  b.innerHTML = (d.n ? `<b>${d.n}</b>` : "") + `<span>${d.titulo}</span>`;
  b.setAttribute("aria-label", `${d.objeto}: ${d.titulo}`);
  capa.append(b);
  marcas.set(id, b);
}

/* Cámara: vista general y vistas de cada zona */
const objetivo = new THREE.Vector3();
const general = { pos: new THREE.Vector3(), mira: new THREE.Vector3(-0.3, 0.3, -0.5) };
function encuadreGeneral() {
  const a = innerWidth / innerHeight;
  const d = a < 0.6 ? 50 : a < 0.8 ? 38 : a < 1.2 ? 27 : 22;
  const dir = a < 0.8 ? new THREE.Vector3(0.55, 0.7, 0.75) : new THREE.Vector3(0.62, 0.52, 0.72);
  general.pos.copy(general.mira).add(dir.normalize().multiplyScalar(d));
  controles.minDistance = 3;
  controles.maxDistance = d * 1.25;
}

let enfocada = null, transicion = null, desplazamiento = 0, despObjetivo = 0, baseActual = 0;
function volar(pos, mira, dur = 1.25) {
  if (reducir) dur = 0.001;
  transicion = { p0: camara.position.clone(), m0: controles.target.clone(), p1: pos.clone(), m1: mira.clone(), t: 0, dur };
  controles.enabled = false;
}
const suave = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

export function enfocar(id) {
  if (!ZONAS[id]) return;
  enfocada = id;
  const a = anclas[id].centro;
  const v = new THREE.Vector3(...ZONAS[id].vista).multiplyScalar(1.35);
  if (innerWidth / innerHeight < 0.8) v.multiplyScalar(1.5);
  volar(a.clone().add(v), a);
  for (const [k, t] of talleres) if (k !== "sala") t.objetivoOpacidad = k === id ? 1 : 0.12;
  sala.objetivoOpacidad = 0.55;
  despObjetivo = 1;
  document.body.classList.add("enfocado");
  marcas.forEach((m, k) => m.classList.toggle("activa", k === id));
}
export function vistaGeneral() {
  enfocada = null;
  volar(general.pos, general.mira);
  for (const t of [...talleres.values(), sala]) t.objetivoOpacidad = 1;
  despObjetivo = 0;
  document.body.classList.remove("enfocado");
  marcas.forEach(m => m.classList.remove("activa"));
}

/* Puntero: hover y clic */
const rayo = new THREE.Raycaster();
const puntero = new THREE.Vector2();
let sobre = null, presion = null;
const objetosClic = [...talleres.values()].map(t => t.grupo).concat(golpesSala);
rayo.params.Line.threshold = 0.01;
function objetivoEn(e) {
  const r = lienzo.getBoundingClientRect();
  puntero.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  rayo.setFromCamera(puntero, camara);
  const hit = rayo.intersectObjects(objetosClic, true).find(h => !h.object.isLine);
  if (!hit) return null;
  for (let o = hit.object; o; o = o.parent) {
    if (o.userData.lampara) return { lampara: o.userData.lampara };
    if (o.userData.reproductor) return { reproductor: true };
    if (o.userData.zona) return { zona: o.userData.zona };
  }
  return null;
}
const zonaEn = e => objetivoEn(e)?.zona || null;
// Pista que sigue al cursor sobre lámparas y la tableta
const pista = document.createElement("div"); pista.className = "pista-luz"; pista.hidden = true; document.body.appendChild(pista);
function mostrarPista(e, o) {
  const texto = o?.lampara ? `${o.lampara.on ? "Apagar" : "Encender"} ${o.lampara.nombre}` : o?.reproductor ? "Abrir el reproductor" : "";
  pista.hidden = !texto;
  if (texto) { pista.textContent = texto; pista.style.transform = `translate(${e.clientX + 14}px, ${e.clientY + 16}px)`; }
}
export function alternarLampara(l) { l.on = !l.on; }
export function apagarTodo() { lamparas.forEach(l => { l.on = false; }); }
function marcarSobre(id) {
  if (sobre === id) return;
  sobre = id;
  document.body.classList.toggle("sobre-objeto", !!id);
  marcas.forEach((m, k) => m.classList.toggle("encendida", k === id));
  if (!enfocada) for (const [k, t] of talleres) t.objetivoOpacidad = !id || k === id ? 1 : 0.4;
}
lienzo.addEventListener("pointermove", e => {
  if (e.pointerType !== "mouse" || transicion || e.buttons) { pista.hidden = true; return; }
  const o = objetivoEn(e);
  marcarSobre(o?.zona || null);
  document.body.classList.toggle("sobre-objeto", !!o);
  mostrarPista(e, o);
});
lienzo.addEventListener("pointerleave", () => { marcarSobre(null); pista.hidden = true; });
lienzo.addEventListener("pointerdown", e => { presion = { x: e.clientX, y: e.clientY }; });
lienzo.addEventListener("pointerup", e => {
  if (!presion || Math.hypot(e.clientX - presion.x, e.clientY - presion.y) > 6) return;
  const o = objetivoEn(e);
  if (o?.lampara) { alternarLampara(o.lampara); mostrarPista(e, o); return; }
  if (o?.reproductor) { window.dispatchEvent(new CustomEvent("estudio:reproductor")); return; }
  const id = o?.zona;
  if (id) window.dispatchEvent(new CustomEvent("estudio:abrir", { detail: id }));
  else if (enfocada) window.dispatchEvent(new CustomEvent("estudio:cerrar"));
});
marcas.forEach((m, id) => {
  m.addEventListener("click", () => window.dispatchEvent(new CustomEvent("estudio:abrir", { detail: id })));
  m.addEventListener("pointerenter", () => marcarSobre(id));
  m.addEventListener("pointerleave", () => marcarSobre(null));
});

/* Tamaño */
function medir() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camara.aspect = w / h;
  camara.updateProjectionMatrix();
  encuadreGeneral();
}
addEventListener("resize", () => { marcas.forEach(m => { m._ancho = 0; }); medir(); if (!enfocada) { camara.position.copy(general.pos); controles.target.copy(general.mira); } });
medir();

/* Arranque: la cámara baja desde arriba */
camara.position.copy(general.mira).add(new THREE.Vector3(0.2, 1, 0.25).normalize().multiplyScalar(general.pos.distanceTo(general.mira) * 1.15));
controles.target.copy(general.mira);
for (const t of [...talleres.values(), sala]) { t.op = 1; t.objetivoOpacidad = 1; }

/* Pantalla del monitor: proyectos en bucle */
const fuentesPantalla = ["imagenes/trabajos/umbra/graficas/02.jpg", "imagenes/trabajos/von/modelo.jpg", "imagenes/trabajos/souslapluie/portada.jpg", "imagenes/trabajos/pasarela/04.jpg", "imagenes/trabajos/umbra/lookbook/g45.jpg"];
fuentesPantalla.forEach(s => { const i = new Image(); i.src = s; pantallaFotos.push(i); cargadas.push(new Promise(r => { i.onload = r; i.onerror = r; })); });
function pintarPantalla() {
  const { ctx, w, h } = pantallaTex.userData;
  const img = pantallaFotos[pantallaI % pantallaFotos.length];
  ctx.fillStyle = "#0c0c0c"; ctx.fillRect(0, 0, w, h);
  if (img.complete && img.naturalWidth) {
    const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    ctx.filter = "grayscale(1) contrast(1.1)";
    ctx.drawImage(img, (w - img.naturalWidth * s) / 2, (h - img.naturalHeight * s) / 2, img.naturalWidth * s, img.naturalHeight * s);
    ctx.filter = "none";
  }
  ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.fillRect(0, 0, w, 22);
  ctx.fillStyle = "#111"; ctx.font = "600 12px monospace"; ctx.fillText("VON — ARCHIVO", 12, 15);
  pantallaTex.needsUpdate = true;
}

/* Pantalla de la tableta: la canción elegida en el reproductor */
const pistas = (C.intereses || []).filter(i => i.grupo === "Música" && i.spotify);
let pistaI = 0, sonando = false;
const tapas = pistas.map(p => { const i = new Image(); i.src = p.imagen; i.onload = () => pintarTableta(0); return i; });
function pintarTableta(tt) {
  if (!tabletaTex || !pistas.length) return;
  const { ctx: x, w, h } = tabletaTex.userData, p = pistas[pistaI], img = tapas[pistaI];
  x.fillStyle = "#101010"; x.fillRect(0, 0, w, h);
  const lado = 250, ox = 30, oy = 46;
  if (img.complete && img.naturalWidth) {
    const k = Math.max(lado / img.naturalWidth, lado / img.naturalHeight);
    x.save(); x.beginPath(); x.rect(ox, oy, lado, lado); x.clip();
    x.drawImage(img, ox + (lado - img.naturalWidth * k) / 2, oy + (lado - img.naturalHeight * k) / 2, img.naturalWidth * k, img.naturalHeight * k); x.restore();
  } else { x.fillStyle = "#2a2a2a"; x.fillRect(ox, oy, lado, lado); }
  x.fillStyle = "#8d8d8d"; x.font = "500 15px monospace"; x.fillText(sonando ? "SONANDO EN EL ESTUDIO" : "TOCA PARA ESCUCHAR", 30, 28);
  x.fillStyle = "#f2f2f2"; x.font = "700 30px Arial, sans-serif";
  const titulo = p.nombre.length > 16 ? p.nombre.slice(0, 15) + "…" : p.nombre;
  x.fillText(titulo, 300, 90);
  x.fillStyle = "#a8a8a8"; x.font = "500 20px Arial, sans-serif"; x.fillText(p.nota.length > 22 ? p.nota.slice(0, 21) + "…" : p.nota, 300, 122);
  // Ecualizador
  for (let i = 0; i < 9; i++) {
    const a = sonando ? 0.25 + 0.75 * Math.abs(Math.sin(tt * (2.2 + i * 0.37) + i * 1.7)) : 0.12;
    x.fillStyle = "#f2f2f2"; x.fillRect(300 + i * 22, 230 - a * 70, 12, a * 70);
  }
  // Barra y controles
  x.fillStyle = "#3a3a3a"; x.fillRect(300, 256, 210, 4);
  x.fillStyle = "#f2f2f2"; x.fillRect(300, 256, sonando ? 60 + (tt * 6) % 150 : 0, 4);
  x.beginPath(); x.arc(405, 316, 26, 0, Math.PI * 2); x.fill();
  x.fillStyle = "#101010";
  if (sonando) { x.fillRect(396, 304, 6, 24); x.fillRect(408, 304, 6, 24); }
  else { x.beginPath(); x.moveTo(398, 302); x.lineTo(418, 316); x.lineTo(398, 330); x.fill(); }
  x.fillStyle = "#f2f2f2";
  x.fillText("‹‹", 330, 323); x.fillText("››", 462, 323);
  x.fillStyle = "#6a6a6a"; x.font = "500 13px monospace"; x.fillText(`${pistaI + 1} / ${pistas.length}`, 30, 330);
  tabletaTex.needsUpdate = true;
}
window.addEventListener("reproductor:pista", e => { pistaI = e.detail.indice; sonando = e.detail.sonando; pintarTableta(reloj.elapsedTime); });
let ultimaTableta = 0;

/* Noche: con cualquier lámpara encendida baja la luz del día */
let noche = 0;
const fondoDia = new THREE.Color(0xeeebe6), fondoNoche = new THREE.Color(0x121317);
const solDia = new THREE.Color(0xffeed6), solNoche = new THREE.Color(0x7d93c4);
const _p = new THREE.Vector3();

/* Bucle */
const reloj = new THREE.Clock();
let velDisco = 2.4;
const proyectar = new THREE.Vector3();
function cuadro() {
  requestAnimationFrame(cuadro);
  const dt = Math.min(reloj.getDelta(), 0.05), t = reloj.elapsedTime;
  if (transicion) {
    transicion.t += dt / transicion.dur;
    const k = suave(Math.min(1, transicion.t));
    camara.position.lerpVectors(transicion.p0, transicion.p1, k);
    controles.target.lerpVectors(transicion.m0, transicion.m1, k);
    if (transicion.t >= 1) { transicion = null; controles.enabled = true; }
  }
  controles.update();
  // El paneo con Shift no saca la escena del estudio
  _p.copy(controles.target);
  controles.target.x = Math.min(5, Math.max(-5.5, controles.target.x));
  controles.target.z = Math.min(4.5, Math.max(-4.5, controles.target.z));
  controles.target.y = Math.min(2.2, Math.max(-0.2, controles.target.y));
  if (!_p.equals(controles.target)) camara.position.add(_p.subVectors(controles.target, _p));
  // Lámparas y noche
  const encendidas = lamparas.some(l => l.on);
  noche += ((encendidas ? 1 : 0) - noche) * Math.min(1, dt * 2.4);
  for (const l of lamparas) {
    l.k += ((l.on ? 1 : 0) - l.k) * Math.min(1, dt * 7);
    const parpadeo = l === lamparas.find(x => x.nombre === "la lámpara ámbar") ? 1 + Math.sin(t * 1.3) * 0.06 : 1;
    for (const { luz, max } of l.luces) luz.intensity = max * l.k * parpadeo;
    for (const e of l.emisivos) e.mat.emissiveIntensity = e.apagado + (e.encendido - e.apagado) * l.k * parpadeo;
  }
  hemi.intensity = 0.55 * (1 - 0.86 * noche);
  sol.intensity = 3.6 * (1 - 0.9 * noche);
  sol.color.lerpColors(solDia, solNoche, noche);
  relleno.intensity = 0.6 * (1 - 0.9 * noche);
  escena.environmentIntensity = 0.32 * (1 - 0.78 * noche);
  escena.background.lerpColors(fondoDia, fondoNoche, noche);
  document.body.classList.toggle("noche", noche > 0.5);
  if (sonando && t - ultimaTableta > 0.12) { ultimaTableta = t; pintarTableta(t); }
  // Desplaza el encuadre a la izquierda cuando el panel está abierto
  desplazamiento += (despObjetivo - desplazamiento) * Math.min(1, dt * 5);
  const panel = Math.min(560, innerWidth * 0.42);
  const base = 0;
  baseActual += (base - baseActual) * Math.min(1, dt * 4);
  const movil = innerWidth <= 760;
  const dx = movil ? baseActual : baseActual + panel / 2 * desplazamiento;
  const dy = movil ? innerHeight * 0.62 / 2 * desplazamiento : 0;
  if (Math.abs(dx) + Math.abs(dy) > 0.5) camara.setViewOffset(innerWidth, innerHeight, dx, dy, innerWidth, innerHeight);
  else camara.clearViewOffset();
  // Opacidades
  for (const tt of [...talleres.values(), sala]) {
    const o = tt.op + (tt.objetivoOpacidad - tt.op) * Math.min(1, dt * 6);
    if (Math.abs(o - tt.op) > 0.001) { tt.op = o; tt.opacidad(o); }
  }
  // Animaciones pequeñas
  if (!reducir) {
    velDisco += ((sobre === "biblioteca" || enfocada === "biblioteca" ? 9 : 2.4) - velDisco) * Math.min(1, dt * 3);
    platos.forEach(p => { p.rotation.y -= dt * velDisco; });
    const cosiendo = sobre === "confeccion" || enfocada === "confeccion";
    if (aguja) aguja.position.y = cosiendo ? Math.sin(t * 28) * 0.018 : 0;
    if (volante && cosiendo) volante.rotation.y += dt * 12;
    const brisa = sobre === "colecciones" || enfocada === "colecciones" ? 1 : 0.25;
    prendas.forEach(p => { p.g.rotation.z = Math.sin(t * 1.4 + p.fase) * 0.025 * brisa; });
    if (credencial) credencial.position.y = 0.468 + (sobre === "sobre-mi" ? 0.03 + Math.sin(t * 3) * 0.01 : 0);
  }
  // Etiquetas
  const w = innerWidth, h = innerHeight;
  for (const [id, m] of marcas) {
    proyectar.copy(anclas[id].etiqueta).project(camara);
    const oculto = proyectar.z > 1 || !!enfocada;
    const mitad = (m._ancho ||= m.offsetWidth) / 2 + 6;
    const x = Math.min(w - mitad, Math.max(mitad, (proyectar.x * 0.5 + 0.5) * w));
    m.style.transform = `translate(${x}px, ${(-proyectar.y * 0.5 + 0.5) * h}px)`;
    m.classList.toggle("oculta", oculto);
  }
  renderer.render(escena, camara);
}

Promise.race([Promise.all(cargadas), new Promise(r => setTimeout(r, 7000))]).then(() => {
  calcularAnclas();
  Promise.all(cargadas).then(calcularAnclas);
  pintarPantalla();
  pintarTableta(0);
  setInterval(() => { if (!document.hidden) { pantallaI++; pintarPantalla(); } }, 3600);
  document.body.classList.add("cargada");
  volar(general.pos, general.mira, 2.2);
  window.dispatchEvent(new CustomEvent("estudio:listo"));
});
requestAnimationFrame(cuadro);
window.estudio = { enfocar, vistaGeneral, lamparas, apagarTodo };
