/* ==========================================================
   ESTUDIO 3D — Javier Andree
   Todo el estudio está modelado aquí con geometría de three.js:
   no hay modelos ni fotos externas en la escena.
   ========================================================== */
import * as THREE from "three";
import { OrbitControls } from "three/addons/OrbitControls.js";
import { RoundedBoxGeometry } from "three/addons/RoundedBoxGeometry.js";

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

const escena = new THREE.Scene();
escena.background = new THREE.Color(0xffffff);

const camara = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
const controles = new OrbitControls(camara, lienzo);
controles.enableDamping = true;
controles.dampingFactor = 0.07;
controles.enablePan = false;
controles.rotateSpeed = 0.55;
controles.zoomSpeed = 0.7;
controles.minPolarAngle = 0.35;
controles.maxPolarAngle = 1.25;

/* ---------------- Luz ---------------- */
escena.add(new THREE.HemisphereLight(0xffffff, 0xe6e6e6, 1.35));
const sol = new THREE.DirectionalLight(0xffffff, 2.1);
sol.position.set(-11, 9.5, 1.2);
sol.target.position.set(0, 0, -0.6);
sol.castShadow = true;
sol.shadow.mapSize.set(2048, 2048);
Object.assign(sol.shadow.camera, { left: -9, right: 9, top: 8, bottom: -8, near: 1, far: 30 });
sol.shadow.bias = -0.0006;
sol.shadow.normalBias = 0.02;
sol.shadow.radius = 3;
escena.add(sol, sol.target);
const relleno = new THREE.DirectionalLight(0xffffff, 0.55);
relleno.position.set(8, 6, 9);
escena.add(relleno);

/* ---------------- Materiales: blanco y negro ---------------- */
const tonos = new Uint8Array([150, 150, 150, 255, 212, 212, 212, 255, 255, 255, 255, 255]);
const rampa = new THREE.DataTexture(tonos, 3, 1, THREE.RGBAFormat);
rampa.minFilter = rampa.magFilter = THREE.NearestFilter;
rampa.needsUpdate = true;

const B = 0xffffff, HUESO = 0xf1f1f1, CLARO = 0xdcdcdc, GRIS = 0xa8a8a8, OSCURO = 0x3c3c3c, N = 0x161616;
const TINTA = 0x111111;

/* Cada grupo (zona) tiene sus propios materiales para poder desvanecerlo. */
class Taller {
  constructor(id) {
    this.id = id;
    this.grupo = new THREE.Group();
    this.grupo.userData.zona = id;
    this.mats = new Map();
    this.lineas = new THREE.LineBasicMaterial({ color: TINTA, transparent: true });
    this.contorno = new THREE.MeshBasicMaterial({ color: TINTA, side: THREE.BackSide, transparent: true });
    this.contorno.onBeforeCompile = s => {
      s.vertexShader = s.vertexShader.replace("#include <begin_vertex>", "vec3 transformed = position + normal * 0.011;");
    };
    this.texturados = [];
  }
  mat(color, extra = {}) {
    const k = color + JSON.stringify(Object.keys(extra));
    if (!extra.map && this.mats.has(k)) return this.mats.get(k);
    const m = new THREE.MeshToonMaterial({ color, gradientMap: rampa, transparent: true, ...extra });
    if (extra.map) this.texturados.push(m); else this.mats.set(k, m);
    return m;
  }
  /* Agrega una pieza con trazo de tinta. */
  pieza(geo, color, pos = [0, 0, 0], rot = [0, 0, 0], o = {}) {
    const m = new THREE.Mesh(geo, o.material || this.mat(color, o.matExtra || {}));
    m.position.set(...pos);
    m.rotation.set(...rot);
    if (o.escala) m.scale.set(...o.escala);
    m.castShadow = o.sombra !== false;
    m.receiveShadow = true;
    if (o.trazo !== false) {
      const l = new THREE.LineSegments(new THREE.EdgesGeometry(geo, o.angulo || 28), this.lineas);
      l.raycast = () => {};
      m.add(l);
    }
    if (o.casco) {
      const h = new THREE.Mesh(geo, this.contorno);
      h.raycast = () => {};
      m.add(h);
    }
    (o.padre || this.grupo).add(m);
    return m;
  }
  opacidad(v) {
    for (const m of [...this.mats.values(), ...this.texturados]) m.opacity = v;
    this.lineas.opacity = v;
    this.contorno.opacity = v;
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

const talleres = new Map();
const nuevo = id => { const t = new Taller(id); talleres.set(id, t); escena.add(t.grupo); return t; };

/* =====================================================
   SALA
   ===================================================== */
const sala = new Taller("sala");
escena.add(sala.grupo);
{
  const s = sala;
  s.pieza(caja(12, 0.25, 10), 0xf6f6f6, [0, -0.125, 0], [0, 0, 0], { sombra: false });
  // Juntas del piso de hormigón
  const juntas = [];
  for (let x = -4.5; x <= 4.5; x += 1.5) juntas.push(x, 0.002, -5, x, 0.002, 5);
  for (let z = -3.5; z <= 4.5; z += 1.5) juntas.push(-6, 0.002, z, 6, 0.002, z);
  const gj = new THREE.BufferGeometry();
  gj.setAttribute("position", new THREE.Float32BufferAttribute(juntas, 3));
  s.grupo.add(new THREE.LineSegments(gj, new THREE.LineBasicMaterial({ color: 0xd4d4d4 })));
  // Muro del fondo
  s.pieza(caja(12.2, 3.4, 0.2), B, [-0.1, 1.7, -5.1], [0, 0, 0], { sombra: false });
  s.pieza(caja(12.0, 0.1, 0.03), HUESO, [0, 0.05, -4.985]);
  // Muro izquierdo con ventanal
  const X = -6.1, w0 = -4.3, w1 = -0.1, y0 = 0.8, y1 = 3.1;
  s.pieza(caja(0.2, y0, 10.2), B, [X, y0 / 2, -0.1], [0, 0, 0], { sombra: false });
  s.pieza(caja(0.2, 3.4 - y1, 10.2), B, [X, (3.4 + y1) / 2, -0.1], [0, 0, 0], { sombra: false });
  s.pieza(caja(0.2, y1 - y0, w0 + 5.2), B, [X, (y0 + y1) / 2, (-5.2 + w0) / 2]);
  s.pieza(caja(0.2, y1 - y0, 5.0 - w1), B, [X, (y0 + y1) / 2, (w1 + 5.0) / 2]);
  s.pieza(caja(0.03, 0.1, 10.0), HUESO, [-5.985, 0.05, 0]);
  // Carpintería del ventanal (negra)
  const vm = 0.035;
  for (let i = 0; i <= 6; i++) { const z = w0 + (w1 - w0) * i / 6; s.pieza(caja(0.08, y1 - y0, vm), N, [X, (y0 + y1) / 2, z]); }
  for (const y of [y0, y0 + 0.8, y0 + 1.55, y1]) s.pieza(caja(0.08, vm, w1 - w0), N, [X, y, (w0 + w1) / 2]);
  s.pieza(caja(0.32, 0.05, w1 - w0 + 0.1), HUESO, [X + 0.12, y0 - 0.02, (w0 + w1) / 2]); // alféizar
  // Alfombra
  const RX = 0.35, RZ = 1.15;
  s.pieza(caja(3.1, 0.02, 2.3), B, [RX, 0.01, RZ], [0, 0, 0], { sombra: false });
  const marco = (w, d, y) => {
    const p = [[-w, -d], [w, -d], [w, d], [-w, d], [-w, -d]].map(([a, b]) => V(RX + a, y, RZ + b));
    s.grupo.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(p), s.lineas));
  };
  marco(1.42, 1.02, 0.022); marco(1.32, 0.92, 0.022);
  marco(0.9, 0.5, 0.022);
  for (let i = 0; i < 26; i++) { // flecos
    const z = RZ - 1.05 + i * 0.084;
    for (const x of [RX - 1.55, RX + 1.55]) {
      const d = x < 0 ? -0.09 : 0.09;
      s.grupo.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(x, 0.005, z), V(x + d, 0.005, z)]), s.lineas));
    }
  }
  // Planta (monstera) en la esquina, junto a la ventana
  const p = new THREE.Group(); p.position.set(-5.55, 0, -4.55); s.grupo.add(p);
  s.pieza(cil(0.26, 0.2, 0.5), B, [0, 0.25, 0], [0, 0, 0], { padre: p, casco: true });
  s.pieza(cil(0.24, 0.24, 0.02), OSCURO, [0, 0.49, 0], [0, 0, 0], { padre: p, trazo: false });
  const hoja = new THREE.Shape();
  hoja.moveTo(0, 0); hoja.bezierCurveTo(0.22, 0.05, 0.3, 0.32, 0, 0.5); hoja.bezierCurveTo(-0.3, 0.32, -0.22, 0.05, 0, 0);
  const gh = new THREE.ShapeGeometry(hoja, 10);
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2 + 0.3, alto = 0.75 + (i % 3) * 0.28, r = 0.22 + (i % 2) * 0.12;
    s.pieza(tubo([[0, 0.48, 0], [Math.cos(a) * r * 0.4, alto * 0.8, Math.sin(a) * r * 0.4], [Math.cos(a) * r, alto, Math.sin(a) * r]], 0.008, 12), OSCURO, [0, 0, 0], [0, 0, 0], { padre: p, trazo: false });
    const h = s.pieza(gh, B, [Math.cos(a) * r, alto, Math.sin(a) * r], [0, 0, 0], { padre: p, matExtra: { side: THREE.DoubleSide } });
    h.rotation.order = "YXZ";
    h.rotation.set(-0.9, -a + Math.PI / 2, 0);
    h.scale.setScalar(0.8 + (i % 3) * 0.15);
  }
}

/* =====================================================
   01 CONFECCIÓN — máquina de coser industrial
   ===================================================== */
let aguja, volante;
{
  const t = nuevo("confeccion");
  const g = t.grupo; g.position.set(-5.3, 0, -2.9);
  // Mesa
  t.pieza(caja(0.72, 0.045, 1.35), B, [0, 0.78, 0]);
  for (const [x, z] of [[-0.3, -0.6], [0.3, -0.6], [-0.3, 0.6], [0.3, 0.6]]) t.pieza(caja(0.035, 0.76, 0.035), GRIS, [x, 0.38, z]);
  t.pieza(caja(0.6, 0.03, 0.03), GRIS, [0, 0.12, -0.6]); t.pieza(caja(0.6, 0.03, 0.03), GRIS, [0, 0.12, 0.6]);
  t.pieza(caja(0.03, 0.03, 1.2), GRIS, [0, 0.12, 0]);
  // Máquina
  const m = new THREE.Group(); m.position.set(0.02, 0.8, -0.05); g.add(m);
  t.pieza(redonda(0.2, 0.05, 0.52, 0.012), N, [0, 0.025, 0], [0, 0, 0], { padre: m });
  t.pieza(redonda(0.12, 0.28, 0.12, 0.02), N, [0, 0.19, 0.19], [0, 0, 0], { padre: m });
  t.pieza(redonda(0.1, 0.1, 0.5, 0.03), N, [0, 0.31, -0.01], [0, 0, 0], { padre: m });
  t.pieza(redonda(0.11, 0.2, 0.1, 0.02), N, [0, 0.21, -0.22], [0, 0, 0], { padre: m });
  t.pieza(caja(0.112, 0.03, 0.06), B, [0, 0.31, 0.05], [0, 0, 0], { padre: m, trazo: false }); // franja blanca
  aguja = t.pieza(cil(0.004, 0.004, 0.08, 6), GRIS, [0.03, 0.09, -0.24], [0, 0, 0], { padre: m, trazo: false });
  t.pieza(caja(0.05, 0.006, 0.04), GRIS, [0.03, 0.053, -0.24], [0, 0, 0], { padre: m }); // prensatelas
  volante = t.pieza(cil(0.075, 0.075, 0.03), OSCURO, [0, 0.27, 0.27], [Math.PI / 2, 0, 0], { padre: m });
  t.pieza(cil(0.02, 0.02, 0.04), GRIS, [0, 0.27, 0.25], [Math.PI / 2, 0, 0], { padre: m });
  // Portaconos
  t.pieza(cil(0.006, 0.006, 0.75, 8), GRIS, [-0.26, 1.16, 0.45]);
  t.pieza(caja(0.006, 0.006, 0.3), GRIS, [-0.26, 1.52, 0.45]);
  t.pieza(cil(0.035, 0.05, 0.12), B, [-0.26, 0.86, 0.36]);
  t.pieza(cil(0.035, 0.05, 0.12), N, [-0.26, 0.86, 0.54]);
  // Motor y pedal
  t.pieza(cil(0.09, 0.09, 0.22), CLARO, [-0.05, 0.62, 0.28], [Math.PI / 2, 0, 0], { casco: true });
  t.pieza(caja(0.28, 0.03, 0.18), OSCURO, [0.14, 0.04, 0.05], [0, 0, -0.2]);
  // Tela negra bajo la aguja, cayendo por el borde
  t.pieza(caja(0.32, 0.012, 0.46), N, [0.12, 0.81, -0.25], [0, 0.05, 0], { trazo: false });
  t.pieza(caja(0.012, 0.34, 0.44), N, [0.355, 0.64, -0.24], [0, 0.05, -0.12], { trazo: false });
  // Tijeras y carrete
  t.pieza(caja(0.16, 0.006, 0.018), GRIS, [0.2, 0.808, 0.32], [0, 0.4, 0]);
  t.pieza(caja(0.16, 0.006, 0.018), GRIS, [0.2, 0.808, 0.32], [0, -0.1, 0]);
  t.pieza(cil(0.022, 0.022, 0.035), B, [0.24, 0.82, 0.5]);
  // Taburete
  const tb = new THREE.Group(); tb.position.set(0.72, 0, -0.1); g.add(tb);
  t.pieza(cil(0.17, 0.16, 0.06), N, [0, 0.62, 0], [0, 0, 0], { padre: tb, casco: true });
  t.pieza(cil(0.022, 0.022, 0.56, 10), GRIS, [0, 0.31, 0], [0, 0, 0], { padre: tb });
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + 0.4;
    t.pieza(tubo([[0, 0.25, 0], [Math.cos(a) * 0.2, 0.08, Math.sin(a) * 0.2], [Math.cos(a) * 0.24, 0, Math.sin(a) * 0.24]], 0.01, 10), GRIS, [0, 0, 0], [0, 0, 0], { padre: tb, trazo: false });
  }
  t.pieza(new THREE.TorusGeometry(0.17, 0.008, 6, 32), GRIS, [0, 0.22, 0], [Math.PI / 2, 0, 0], { padre: tb, trazo: false });
}

/* =====================================================
   02 MOLDERÍA — mesa de corte con moldes
   ===================================================== */
{
  const t = nuevo("molderia");
  const g = t.grupo; g.position.set(-2.4, 0, -0.85);
  t.pieza(caja(2.5, 0.05, 1.45), B, [0, 0.9, 0]);
  for (const [x, z] of [[-1.18, -0.65], [1.18, -0.65], [-1.18, 0.65], [1.18, 0.65]]) t.pieza(caja(0.06, 0.88, 0.06), N, [x, 0.44, z]);
  t.pieza(caja(2.36, 0.025, 1.3), CLARO, [0, 0.24, 0]);
  t.pieza(cil(0.1, 0.1, 2.0), N, [0, 0.35, -0.3], [0, 0, Math.PI / 2], { casco: true });
  t.pieza(cil(0.09, 0.09, 2.0), B, [0, 0.34, 0.05], [0, 0, Math.PI / 2], { casco: true });
  t.pieza(cil(0.08, 0.08, 2.0), GRIS, [0, 0.33, 0.37], [0, 0, Math.PI / 2], { casco: true });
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
    t.pieza(cil(0.022, 0.022, 1.8, 12), GRIS, [x, 0.9, 0]);
    t.pieza(caja(0.04, 0.04, 0.55), GRIS, [x, 0.06, 0]);
    for (const z of [-0.25, 0.25]) t.pieza(cil(0.03, 0.03, 0.025, 12), N, [x, 0.03, z], [Math.PI / 2, 0, 0]);
  }
  t.pieza(cil(0.018, 0.018, 2.64, 12), GRIS, [0, 1.79, 0], [0, 0, Math.PI / 2]);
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
    [0.78, 0.56, N], [0.95, 0.6, N], [0.7, 0.5, B], [1.05, 0.62, N], [0.72, 0.54, OSCURO],
    [0.9, 0.58, N], [0.68, 0.5, B], [1.0, 0.6, N], [0.8, 0.56, N]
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
    t.pieza(torso, HUESO, [0, 0.92, 0], [0, 0, 0], { padre: m, escala: [1, 1, 0.72], casco: true, angulo: 60 });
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
  t.pieza(cil(0.03, 0.11, 0.14, 20, 1), N, [0.52, 1.39, -0.18], [0.2, 0, 0.5], { casco: true });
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
  // Cámara sobre trípode, mirando al papel
  const tr = new THREE.Group(); tr.position.set(0.3, 0, 3.0); tr.rotation.y = Math.PI / 2; g.add(tr);
  for (let i = 0; i < 3; i++) { const a = i * 2.1 + 1; t.pieza(tubo([[0, 1.18, 0], [Math.cos(a) * 0.35, 0, Math.sin(a) * 0.35]], 0.011, 4), N, [0, 0, 0], [0, 0, 0], { padre: tr, trazo: false }); }
  t.pieza(cil(0.03, 0.03, 0.06, 12), N, [0, 1.22, 0], [0, 0, 0], { padre: tr });
  t.pieza(redonda(0.13, 0.09, 0.07, 0.012), CLARO, [0, 1.3, 0], [0, 0, 0], { padre: tr });
  t.pieza(caja(0.135, 0.03, 0.072), N, [0, 1.27, 0], [0, 0, 0], { padre: tr, trazo: false });
  t.pieza(cil(0.032, 0.035, 0.08, 20), N, [0.09, 1.3, 0], [0, 0, Math.PI / 2], { padre: tr });
  t.pieza(cil(0.012, 0.012, 0.012, 12), N, [0.04, 1.355, 0.01], [0, 0, 0], { padre: tr });
  // Claqueta en el piso
  const cl = new THREE.Group(); cl.position.set(1.3, 0, 2.4); cl.rotation.y = 0.5; g.add(cl);
  t.pieza(caja(0.3, 0.012, 0.22), N, [0, 0.006, 0], [0, 0, 0], { padre: cl });
  for (let i = 0; i < 6; i++) t.pieza(caja(0.05, 0.02, 0.045), i % 2 ? N : B, [-0.125 + i * 0.05, 0.02, -0.09], [0, 0, 0], { padre: cl, trazo: false });
}

/* =====================================================
   07 MÚSICA, LIBROS Y ARTISTAS — consola
   ===================================================== */
let disco;
{
  const t = nuevo("biblioteca");
  const g = t.grupo; g.position.set(-5.74, 0, 3.85);
  t.pieza(caja(0.48, 0.5, 1.95), B, [0, 0.33, 0]);
  for (const z of [-0.65, 0, 0.65]) t.pieza(caja(0.005, 0.42, 0.6), CLARO, [0.245, 0.33, z], [0, 0, 0], { sombra: false });
  for (const [z, x] of [[-0.9, -0.18], [-0.9, 0.18], [0.9, -0.18], [0.9, 0.18]]) t.pieza(cil(0.015, 0.012, 0.08, 8), N, [x, 0.04, z]);
  // Tocadiscos
  t.pieza(redonda(0.4, 0.08, 0.48, 0.01), N, [0, 0.62, -0.6]);
  t.pieza(cil(0.17, 0.17, 0.02, 40), GRIS, [0, 0.67, -0.64]);
  disco = t.pieza(cil(0.155, 0.155, 0.008, 40), N, [0, 0.685, -0.64], [0, 0, 0], { trazo: false });
  t.pieza(cil(0.05, 0.05, 0.002, 24), B, [0, 0.0055, 0], [0, 0, 0], { padre: disco, trazo: false });
  t.pieza(caja(0.012, 0.012, 0.24), CLARO, [0.14, 0.7, -0.6], [0, 0.35, 0]);
  t.pieza(cil(0.022, 0.022, 0.03, 12), CLARO, [0.15, 0.68, -0.45]);
  // Audífonos
  t.pieza(new THREE.TorusGeometry(0.09, 0.012, 8, 24, Math.PI), N, [0, 0.62, -0.05], [-Math.PI / 2, 0, 0.3]);
  for (const s of [-1, 1]) t.pieza(cil(0.045, 0.045, 0.035, 18), N, [s * 0.09 * Math.cos(0.3), 0.6, -0.05 + s * 0.09 * Math.sin(0.3)], [0, 0, 0], { casco: true });
  // Libros (lomos con títulos)
  const titulos = ["MARGIELA", "MY DEAR BOMB", "LA TREGUA", "KAFKA EN LA ORILLA", "RICK OWENS", "WENDERS"];
  let y = 0.58;
  titulos.forEach((tt, i) => {
    const alto = 0.035 + (i % 3) * 0.012, ancho = 0.28 + (i % 2) * 0.05, largo = 0.36 + (i % 3) * 0.04;
    const tex = texturaTexto((x, w, h) => { x.fillStyle = i % 2 ? "#151515" : "#fafafa"; x.fillRect(0, 0, w, h); x.fillStyle = i % 2 ? "#fafafa" : "#151515"; x.font = "700 34px Arial, sans-serif"; x.textBaseline = "middle"; x.fillText(tt, 16, h / 2 + 2); }, 512, 52);
    const mats = Array(6).fill(t.mat(i % 2 ? N : B));
    const lomo = t.mat(B, { map: tex });
    const geo = caja(ancho, alto, largo);
    const m = new THREE.Mesh(geo, [lomo, mats[1], mats[2], mats[3], mats[4], mats[5]]);
    m.position.set(0.02 + (i % 2 ? -0.02 : 0.015), y + alto / 2, 0.5);
    m.rotation.y = (i % 3 - 1) * 0.06;
    m.castShadow = m.receiveShadow = true;
    const l = new THREE.LineSegments(new THREE.EdgesGeometry(geo), t.lineas); l.raycast = () => {}; m.add(l);
    g.add(m);
    y += alto;
  });
  // Cajón de vinilos en el piso
  t.pieza(caja(0.38, 0.32, 0.4), B, [0.7, 0.16, 0.55], [0, 0.2, 0]);
  for (let i = 0; i < 9; i++) t.pieza(caja(0.31, 0.31, 0.006), i % 3 ? N : B, [0.7 - Math.sin(0.2) * (i - 4) * 0.035, 0.3, 0.55 - Math.cos(0.2) * (i - 4) * 0.035], [-0.12, 0.2, 0], { trazo: i % 3 === 0 });
  // Parlantes
  for (const z of [-1.25]) {
    t.pieza(redonda(0.3, 0.5, 0.3, 0.02), N, [0.05, 0.25, z]);
    t.pieza(cil(0.09, 0.09, 0.01, 24), OSCURO, [0.205, 0.3, z], [0, 0, Math.PI / 2]);
    t.pieza(cil(0.04, 0.04, 0.01, 16), OSCURO, [0.205, 0.44, z], [0, 0, Math.PI / 2]);
  }
}

/* =====================================================
   TODOS LOS PROYECTOS — tablero en la pared
   ===================================================== */
{
  const t = nuevo("todos");
  const g = t.grupo; g.position.set(-5.97, 0, 3.85);
  t.pieza(caja(0.04, 1.25, 2.1), B, [0, 1.85, 0]);
  const fotos = C.proyectos.slice(0, 7).map(p => p.portada);
  const lugar = [[2.12, -0.72], [2.14, -0.24], [2.11, 0.24], [2.13, 0.72], [1.56, -0.48], [1.58, 0.0], [1.55, 0.48]];
  fotos.forEach((src, i) => {
    const [y, z] = lugar[i];
    const r = (i % 2 ? 1 : -1) * 0.05;
    t.pieza(new THREE.PlaneGeometry(0.36, 0.45), B, [0.03, y, z], [0, Math.PI / 2, r], { material: t.mat(B, { map: texturaGris(src, 288, 360) }), trazo: false, sombra: false });
    t.pieza(caja(0.004, 0.48, 0.39), B, [0.024, y, z], [r, 0, 0], { sombra: false });
    t.pieza(new THREE.SphereGeometry(0.014, 10, 8), N, [0.045, y + 0.2, z], [0, 0, 0], { trazo: false });
  });
  // Hilo entre fotos
  const hilo = lugar.slice(0, 4).map(([y, z]) => V(0.05, y + 0.2, z));
  g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(hilo), t.lineas));
}

/* =====================================================
   08 CINE — sillón y lámpara de arco
   ===================================================== */
{
  const t = nuevo("cine");
  const g = t.grupo; g.position.set(3.7, 0, 2.3); g.rotation.y = 2.25;
  t.pieza(redonda(0.95, 0.36, 2.05, 0.16, 5), OSCURO, [0, 0.18, 0], [0, 0, 0], { casco: true, angulo: 50 });
  for (let i = 0; i < 3; i++) t.pieza(redonda(0.34, 0.2, 2.05, 0.09, 5), OSCURO, [0.33 - i * 0.04, 0.42 + i * 0.16, 0], [0, 0, 0.25], { casco: true, angulo: 50 });
  for (const z of [-0.95, 0.95]) t.pieza(redonda(0.82, 0.16, 0.2, 0.08, 4), OSCURO, [-0.02, 0.4, z], [0, 0, 0], { casco: true, angulo: 50 });
  // Manta blanca doblada sobre el asiento
  t.pieza(redonda(0.5, 0.05, 0.4, 0.02), B, [-0.12, 0.39, 0.55], [0, 0.3, 0]);
  // Claqueta
  t.pieza(caja(0.28, 0.012, 0.2), B, [-0.15, 0.375, -0.45], [0, -0.4, 0]);
  // Lámpara de arco
  t.pieza(cil(0.18, 0.2, 0.06, 28), GRIS, [0.95, 0.03, -1.3], [0, 0, 0], { casco: true });
  t.pieza(tubo([[0.95, 0.05, -1.3], [1.0, 1.4, -1.15], [0.7, 2.1, -0.65], [0.05, 2.05, -0.2], [-0.25, 1.78, -0.05]], 0.014, 60), GRIS, [0, 0, 0], [0, 0, 0], { trazo: false });
  t.pieza(new THREE.SphereGeometry(0.2, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), CLARO, [-0.28, 1.72, -0.05], [0, 0, 0], { matExtra: { side: THREE.DoubleSide }, casco: true });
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
  t.pieza(cil(0.42, 0.42, 0.045, 48), B, [0, 0.42, 0], [0, 0, 0], { casco: true });
  t.pieza(cil(0.05, 0.08, 0.4, 16), N, [0, 0.2, 0]);
  t.pieza(cil(0.22, 0.24, 0.025, 32), N, [0, 0.012, 0]);
  const silueta = new Image(); silueta.src = C.sobreMi.foto;
  const tex = texturaTexto((x, w, h) => {
    x.fillStyle = "#fbfbfb"; x.fillRect(0, 0, w, h);
    x.fillStyle = "#9a9a9a"; x.fillRect(w / 2 - 34, 22, 68, 14);
    x.fillStyle = "#111"; x.font = "700 52px Arial, sans-serif"; x.fillText("JAVIER", 28, 110); x.fillText("ANDREE", 28, 162);
    x.font = "500 20px monospace"; x.fillText("001–JA", 28, h - 28);
    x.fillText("DISEÑADOR DE VESTUARIO", 28, 196);
  }, 320, 460);
  silueta.onload = () => { const x = tex.image.getContext("2d"); x.filter = "grayscale(1) brightness(0)"; x.drawImage(silueta, 120, 210, 170, 170 * silueta.height / silueta.width > 210 ? 210 : 170 * silueta.height / silueta.width); tex.needsUpdate = true; };
  credencial = t.pieza(redonda(0.2, 0.008, 0.29, 0.012, 2), B, [-0.05, 0.45, 0.02], [0, 0.5, 0], { material: [t.mat(B), t.mat(B), t.mat(B, { map: tex }), t.mat(B), t.mat(B), t.mat(B)] });
  t.pieza(new THREE.TorusGeometry(0.1, 0.004, 6, 30), N, [0.12, 0.447, -0.2], [Math.PI / 2, 0, 0], { trazo: false });
  t.pieza(cil(0.045, 0.04, 0.09, 20), B, [0.22, 0.49, 0.15], [0, 0, 0], { casco: true });
  t.pieza(cil(0.04, 0.04, 0.005, 20), OSCURO, [0.22, 0.533, 0.15], [0, 0, 0], { trazo: false });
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
  biblioteca: { vista: [2.8, 1.3, 0.6], alto: 0.9 },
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
for (const [id, t] of talleres) {
  const box = new THREE.Box3().setFromObject(t.grupo);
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
const objetosClic = [...talleres.values()].map(t => t.grupo);
function zonaEn(e) {
  const r = lienzo.getBoundingClientRect();
  puntero.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  rayo.setFromCamera(puntero, camara);
  const hit = rayo.intersectObjects(objetosClic, true)[0];
  if (!hit) return null;
  let o = hit.object;
  while (o && !o.userData.zona) o = o.parent;
  return o ? o.userData.zona : null;
}
function marcarSobre(id) {
  if (sobre === id) return;
  sobre = id;
  document.body.classList.toggle("sobre-objeto", !!id);
  marcas.forEach((m, k) => m.classList.toggle("encendida", k === id));
  if (!enfocada) for (const [k, t] of talleres) t.objetivoOpacidad = !id || k === id ? 1 : 0.4;
}
lienzo.addEventListener("pointermove", e => { if (e.pointerType === "mouse" && !transicion) marcarSobre(zonaEn(e)); });
lienzo.addEventListener("pointerleave", () => marcarSobre(null));
lienzo.addEventListener("pointerdown", e => { presion = { x: e.clientX, y: e.clientY }; });
lienzo.addEventListener("pointerup", e => {
  if (!presion || Math.hypot(e.clientX - presion.x, e.clientY - presion.y) > 6) return;
  const id = zonaEn(e);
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

/* Bucle */
const reloj = new THREE.Clock();
const proyectar = new THREE.Vector3();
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
    if (disco) disco.rotation.y -= dt * 3.5;
    const cosiendo = sobre === "confeccion" || enfocada === "confeccion";
    if (aguja) aguja.position.y = 0.09 + (cosiendo ? Math.sin(t * 28) * 0.02 : 0);
    if (volante && cosiendo) volante.rotation.y += dt * 12;
    const brisa = sobre === "colecciones" || enfocada === "colecciones" ? 1 : 0.25;
    prendas.forEach(p => { p.g.rotation.z = Math.sin(t * 1.4 + p.fase) * 0.025 * brisa; });
    if (credencial) credencial.position.y = 0.45 + (sobre === "sobre-mi" ? 0.03 + Math.sin(t * 3) * 0.01 : 0);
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
  requestAnimationFrame(cuadro);
}

Promise.race([Promise.all(cargadas), new Promise(r => setTimeout(r, 2500))]).then(() => {
  pintarPantalla();
  setInterval(() => { if (!document.hidden) { pantallaI++; pintarPantalla(); } }, 3600);
  document.body.classList.add("cargada");
  volar(general.pos, general.mira, 2.2);
  window.dispatchEvent(new CustomEvent("estudio:listo"));
});
requestAnimationFrame(cuadro);
window.estudio = { enfocar, vistaGeneral };
