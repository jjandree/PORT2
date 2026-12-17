(() => {
  const C = window.CONTENIDO;
  const $ = (s, r = document) => r.querySelector(s);
  const BASE_W = 1983, BASE_H = 793;           // píxeles de la foto base
  const ZONA_UTIL = [397, 1587];                // franja donde está el estudio
  const proyecto = slug => C.proyectos.find(p => p.slug === slug);
  const reducir = matchMedia("(prefers-reduced-motion: reduce)");
  const esc = t => String(t ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---------- Textos de la firma ---------- */
  document.querySelectorAll("[data-c]").forEach(el => { el.textContent = C[el.dataset.c] || ""; });

  const visor = $("#visor"), escena = $("#escena"), objetos = $("#objetos"), velo = $(".velo");
  const panel = $("#panel"), cuerpo = $("#panel-cuerpo");
  let escala = 1;

  /* ---------- Tamaño de la escena ---------- */
  function medir() {
    const vw = visor.clientWidth, vh = visor.clientHeight;
    escala = Math.max(vh / BASE_H, vw / BASE_W);
    escena.style.width = BASE_W * escala + "px";
    escena.style.height = BASE_H * escala + "px";
    const hayMas = BASE_W * escala > vw + 4;
    document.body.classList.toggle("se-arrastra", hayMas);
  }
  function encuadrar(x, suave) {
    const vw = visor.clientWidth;
    const izquierda = x * escala - vw / 2;
    visor.scrollTo({ left: izquierda, top: (escena.offsetHeight - visor.clientHeight) / 2, behavior: suave && !reducir.matches ? "smooth" : "auto" });
  }
  function encuadreInicial() {
    const anchoVisible = visor.clientWidth / escala;
    const util = ZONA_UTIL[1] - ZONA_UTIL[0];
    // Si cabe el estudio completo, se centra; si no, se parte por la mesa de costura.
    encuadrar(anchoVisible >= util ? (ZONA_UTIL[0] + ZONA_UTIL[1]) / 2 : 420 + anchoVisible / 2);
  }
  medir();
  encuadreInicial();
  let reloj;
  addEventListener("resize", () => { clearTimeout(reloj); reloj = setTimeout(() => { medir(); if (!abierta) encuadreInicial(); }, 120); });

  const pct = (v, total) => (v / total * 100) + "%";
  const ubicar = (el, [x, y, w, h]) => Object.assign(el.style, { left: pct(x, BASE_W), top: pct(y, BASE_H), width: pct(w, BASE_W), height: pct(h, BASE_H) });

  /* ---------- Zonas ---------- */
  const zonas = new Map();
  C.zonas.forEach(z => {
    const b = document.createElement("button");
    b.className = "zona" + (z.indice ? " zona-alfombra" : "");
    b.dataset.zona = z.id;
    b.setAttribute("aria-label", `${z.objeto}: ${z.titulo}`);
    ubicar(b, z.rect);
    const [x, y, w, h] = z.rect;
    const tag = document.createElement("span");
    tag.className = "etiqueta" + (z.indice ? " etiqueta-negra" : "");
    tag.style.left = pct(z.etiqueta[0] - x, w);
    tag.style.top = pct(z.etiqueta[1] - y, h);
    tag.innerHTML = (z.n ? `<b>${z.n}</b>` : "") + `<span>${esc(z.titulo)}</span>` + (z.indice ? " <em>↗</em>" : "");
    b.append(tag);
    objetos.append(b);
    zonas.set(z.id, b);
  });

  /* Objetos especiales sobre la bandeja y el escritorio */
  const credencial = document.createElement("button");
  credencial.className = "credencial";
  credencial.dataset.zona = "sobre-mi";
  credencial.setAttribute("aria-label", "Credencial: sobre mí y contacto");
  ubicar(credencial, [978, 356, 78, 104]);
  credencial.innerHTML = `<span class="credencial-tarjeta"><i></i><b>JAVIER<br>ANDREE</b><img src="${C.sobreMi.foto}" alt="" draggable="false"><em>001–JA</em></span><span class="etiqueta etiqueta-blanca"><span>Sobre mí</span></span>`;
  objetos.append(credencial);
  zonas.set("sobre-mi", credencial);

  const ipad = document.createElement("a");
  ipad.className = "ipad";
  ipad.href = "https://www.tiktok.com/@von.nll";
  ipad.target = "_blank"; ipad.rel = "noopener";
  ipad.setAttribute("aria-label", "TikTok de VON (se abre en otra pestaña)");
  ubicar(ipad, [906, 365, 49, 68]);
  ipad.innerHTML = `<img src="tiktok/poster.jpg" alt="" draggable="false"><b>♪ TikTok</b>`;
  objetos.append(ipad);

  const notebook = document.createElement("a");
  notebook.className = "notebook";
  notebook.href = "https://victimsofnostalgia.com";
  notebook.target = "_blank"; notebook.rel = "noopener";
  notebook.setAttribute("aria-label", "Sitio de VON, victimsofnostalgia.com (se abre en otra pestaña)");
  ubicar(notebook, [1190, 42, 66, 66]);
  notebook.innerHTML = `<span class="globo">victimsofnostalgia.com ↗</span>`;
  objetos.append(notebook);

  /* Pantalla del escritorio: muestra trabajos en bucle */
  const pantalla = document.createElement("div");
  pantalla.className = "pantalla";
  pantalla.setAttribute("aria-hidden", "true");
  ubicar(pantalla, [1282, 15, 126, 53]);
  const diapos = ["estudio/monitor/umbra-lookbook-g45.jpg", "estudio/monitor/souslapluie-portada.jpg", "estudio/monitor/von-02.jpg", "estudio/monitor/umbra-lookbook-g22.jpg", "estudio/monitor/von-23.jpg"];
  pantalla.innerHTML = diapos.map((s, k) => `<img src="${s}" alt="" class="${k ? "" : "actual"}" draggable="false">`).join("");
  objetos.prepend(pantalla);
  if (!reducir.matches) {
    let d = 0;
    setInterval(() => {
      if (document.hidden) return;
      const imgs = pantalla.children;
      imgs[d].classList.remove("actual");
      d = (d + 1) % imgs.length;
      imgs[d].classList.add("actual");
    }, 3800);
  }

  /* ---------- Foco al pasar el cursor ---------- */
  function enfocar(id) {
    const z = C.zonas.find(z => z.id === id);
    const rect = z ? z.rect : id === "sobre-mi" ? [978, 356, 78, 104] : null;
    if (!rect) return soltar();
    const [x, y, w, h] = rect;
    velo.style.setProperty("--x", pct(x + w / 2, BASE_W));
    velo.style.setProperty("--y", pct(y + h / 2, BASE_H));
    velo.style.setProperty("--rx", pct(w * .78, BASE_W));
    velo.style.setProperty("--ry", pct(h * .78, BASE_H));
    escena.classList.add("enfocada");
    zonas.forEach((el, k) => el.classList.toggle("activa", k === id));
  }
  function soltar() {
    if (abierta) return;
    escena.classList.remove("enfocada");
    zonas.forEach(el => el.classList.remove("activa"));
  }
  zonas.forEach((el, id) => {
    el.addEventListener("pointerenter", e => { if (e.pointerType === "mouse" && !abierta) enfocar(id); });
    el.addEventListener("pointerleave", () => { if (!abierta) soltar(); });
    el.addEventListener("focus", () => { if (!abierta) enfocar(id); });
    el.addEventListener("blur", () => { if (!abierta) soltar(); });
    el.addEventListener("click", () => { if (!arrastrado) abrir(id); });
  });

  /* ---------- Arrastrar para recorrer ---------- */
  let arrastrado = false;
  (() => {
    let inicio = null;
    visor.addEventListener("pointerdown", e => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      inicio = { x: e.clientX, y: e.clientY, l: visor.scrollLeft, t: visor.scrollTop };
      arrastrado = false;
    });
    addEventListener("pointermove", e => {
      if (!inicio) return;
      const dx = e.clientX - inicio.x, dy = e.clientY - inicio.y;
      if (!arrastrado && Math.hypot(dx, dy) > 6) { arrastrado = true; document.body.classList.add("arrastrando"); }
      if (arrastrado) { visor.scrollLeft = inicio.l - dx; visor.scrollTop = inicio.t - dy; }
    });
    addEventListener("pointerup", () => {
      inicio = null;
      document.body.classList.remove("arrastrando");
      setTimeout(() => { arrastrado = false; }, 0);
    });
    visor.addEventListener("scroll", () => $("#pista").classList.add("oculta"), { once: true });
  })();

  /* ---------- Panel ---------- */
  let abierta = null, volverA = null;

  const tarjetaProyecto = (p, img, nota, zona) => `
    <a class="ficha" href="proyecto.html?p=${p.slug}${zona ? "&desde=" + zona : ""}">
      <span class="ficha-img"><img src="${img || p.portada}" alt="" loading="lazy"></span>
      <span class="ficha-texto">
        <small>N° ${p.numero} · ${esc(p.colaboracion)}</small>
        <strong>${esc(p.nombre)}</strong>
        <span>${esc(nota || p.rol)}</span>
      </span>
      <i aria-hidden="true">↗</i>
    </a>`;

  function htmlZona(z) {
    return `
      <p class="panel-sobre">${z.n} — ${esc(z.objeto)}</p>
      <h2 id="panel-titulo">${esc(z.titulo)}</h2>
      <p class="panel-intro">${esc(z.intro)}</p>
      <ul class="capacidades">${z.capacidades.map(c => `<li>${esc(c)}</li>`).join("")}</ul>
      <h3 class="panel-sub">Proyectos en ${esc(z.titulo.toLowerCase())}</h3>
      <div class="fichas">${z.piezas.map(pz => tarjetaProyecto(proyecto(pz.p), pz.img, pz.nota, z.id)).join("")}</div>`;
  }

  function htmlTodos() {
    return `
      <p class="panel-sobre">Alfombra — Índice</p>
      <h2 id="panel-titulo">Todos los proyectos</h2>
      <p class="panel-intro">${C.proyectos.length} proyectos entre vestuario, dirección creativa, gráfica y video.</p>
      <div class="fichas">${C.proyectos.map(p => tarjetaProyecto(p)).join("")}</div>`;
  }

  function htmlSobreMi() {
    const s = C.sobreMi, k = C.contacto;
    return `
      <p class="panel-sobre">Credencial — 001–JA</p>
      <div class="perfil">
        <img src="${s.foto}" alt="Silueta de Javier Andree" class="perfil-foto">
        <div>
          <h2 id="panel-titulo">${esc(C.nombreCompleto)}</h2>
          <p class="perfil-rol">${esc(C.titulo)} · ${esc(C.ciudad)}</p>
        </div>
      </div>
      ${s.parrafos.map(t => `<p class="panel-texto">${esc(t)}</p>`).join("")}
      <h3 class="panel-sub">Capacidades</h3>
      <ul class="capacidades">${s.habilidades.map(c => `<li>${esc(c)}</li>`).join("")}</ul>
      <h3 class="panel-sub">Herramientas</h3>
      <p class="chips">${s.herramientas.map(h => `<span>${esc(h)}</span>`).join("")}</p>
      <h3 class="panel-sub">Reconocimientos</h3>
      ${s.reconocimientos.map(r => `<p class="premio"><b>${r.anio}</b> ${esc(r.titulo)}<br><span>${esc(r.detalle)}</span></p>`).join("")}
      <h3 class="panel-sub">Idiomas</h3>
      <p class="panel-texto">${s.idiomas.map(esc).join(" · ")}</p>
      <div class="contacto">
        <p>${esc(k.texto)}</p>
        <a class="boton boton-claro" href="mailto:${k.correo}">${esc(k.correo)}</a>
        <p class="enlaces">${k.enlaces.map(e => `<a href="${e.url}" target="_blank" rel="noopener">${esc(e.texto)} ↗</a>`).join("")}</p>
      </div>`;
  }

  const GRUPOS = ["Cine", "Música", "Libros", "Artistas"];
  function htmlIntereses(grupo) {
    return `
      <p class="panel-sobre">Fuera del taller</p>
      <h2 id="panel-titulo">Intereses</h2>
      <p class="panel-intro">${esc(C.interesesTexto)}</p>
      <div class="pestanas" role="tablist">${GRUPOS.map(g => `<button role="tab" aria-selected="${g === grupo}" data-grupo="${g}">${g}</button>`).join("")}</div>
      <div class="intereses" data-grupo="${grupo}">${htmlGrupo(grupo)}</div>`;
  }
  function htmlGrupo(grupo) {
    const lista = C.intereses.filter(i => i.grupo === grupo);
    if (grupo === "Artistas") return `<ol class="artistas">${lista.map(i => `<li><strong>${esc(i.nombre)}</strong><span>${esc(i.nota)}</span></li>`).join("")}</ol>`;
    return lista.map(i => `
      <article class="interes${grupo === "Música" ? " interes-disco" : ""}">
        <span class="interes-tapa">${i.imagen ? `<img src="${i.imagen}" alt="" loading="lazy">` : `<b>${esc(i.nombre)}</b>`}</span>
        <div><strong>${esc(i.nombre)}</strong><small>${esc(i.nota)}</small><p>${esc(i.detalle)}</p></div>
      </article>`).join("");
  }

  function abrir(id, desdeHash) {
    const z = C.zonas.find(z => z.id === id);
    let html;
    if (id === "sobre-mi") html = htmlSobreMi();
    else if (z && z.indice) html = htmlTodos();
    else if (z && z.intereses) html = htmlIntereses(z.intereses);
    else if (z) html = htmlZona(z);
    else return;
    volverA = volverA || document.activeElement;
    abierta = id;
    cuerpo.innerHTML = html;
    cuerpo.scrollTop = 0;
    panel.classList.toggle("panel-oscuro", true);
    panel.setAttribute("aria-hidden", "false");
    document.body.classList.add("panel-abierto");
    enfocar(id);
    // Acercar la cámara al objeto.
    const r = z ? z.rect : [978, 356, 78, 104];
    const cx = r[0] + r[2] / 2;
    const anchoPanel = innerWidth > 760 ? panel.offsetWidth : 0;
    const libre = visor.clientWidth - anchoPanel;
    visor.scrollTo({ left: cx * escala - libre / 2, behavior: reducir.matches ? "auto" : "smooth" });
    escena.style.transformOrigin = `${pct(cx, BASE_W)} ${pct(r[1] + r[3] / 2, BASE_H)}`;
    escena.classList.add("cerca");
    if (!desdeHash) history.replaceState(null, "", "#" + id);
    setTimeout(() => panel.focus({ preventScroll: true }), 50);
    cerrarIndice();
  }

  function cerrar() {
    if (!abierta) return;
    abierta = null;
    panel.setAttribute("aria-hidden", "true");
    document.body.classList.remove("panel-abierto");
    escena.classList.remove("cerca");
    soltar();
    history.replaceState(null, "", location.pathname + location.search);
    if (volverA && volverA.focus) volverA.focus({ preventScroll: true });
    volverA = null;
  }

  $(".panel-cerrar").addEventListener("click", cerrar);
  cuerpo.addEventListener("click", e => {
    const t = e.target.closest("[data-grupo]");
    if (t && t.tagName === "BUTTON") {
      cuerpo.querySelectorAll(".pestanas button").forEach(b => b.setAttribute("aria-selected", b === t));
      $(".intereses", cuerpo).innerHTML = htmlGrupo(t.dataset.grupo);
    }
  });
  addEventListener("keydown", e => { if (e.key === "Escape") { if (abierta) cerrar(); else cerrarIndice(); } });
  visor.addEventListener("click", e => { if (abierta && !e.target.closest(".zona,.credencial") && !arrastrado) cerrar(); });
  document.querySelectorAll("[data-abrir]").forEach(b => b.addEventListener("click", () => abrir(b.dataset.abrir)));

  /* ---------- Índice ---------- */
  const indice = $("#indice"), botonIndice = $(".indice-boton");
  const entradas = [
    ...C.zonas.filter(z => !z.indice).map(z => [z.id, z.n, z.titulo, z.objeto]),
    ["todos", "", "Todos los proyectos", "Alfombra"],
    ["sobre-mi", "", "Sobre mí y contacto", "Credencial"]
  ];
  indice.innerHTML = `<ol>${entradas.map(([id, n, t, o]) => `<li><button data-ir="${id}"><b>${n || "—"}</b><span>${esc(t)}</span><small>${esc(o)}</small></button></li>`).join("")}</ol>`;
  indice.addEventListener("click", e => { const b = e.target.closest("[data-ir]"); if (b) abrir(b.dataset.ir); });
  function cerrarIndice() { indice.hidden = true; botonIndice.setAttribute("aria-expanded", "false"); }
  botonIndice.addEventListener("click", () => {
    const abrirlo = indice.hidden;
    indice.hidden = !abrirlo;
    botonIndice.setAttribute("aria-expanded", String(abrirlo));
  });

  /* ---------- Plegar la firma ---------- */
  const firma = $("#firma"), plegar = $(".firma-plegar");
  plegar.addEventListener("click", () => {
    const plegada = firma.classList.toggle("plegada");
    plegar.setAttribute("aria-expanded", String(!plegada));
  });
  if (innerWidth < 760) { firma.classList.add("plegada"); plegar.setAttribute("aria-expanded", "false"); }

  /* ---------- Enlace directo a una zona (#confeccion, #sobre-mi…) ---------- */
  const inicial = location.hash.slice(1);
  if (inicial) requestAnimationFrame(() => abrir(inicial, true));

  /* Al cargar la foto, retirar la pantalla de carga */
  const foto = $(".escena-foto");
  const listo = () => document.body.classList.add("cargada");
  foto.complete ? listo() : foto.addEventListener("load", listo);
})();
