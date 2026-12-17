/* Interfaz del estudio: firma, índice, panel y contenido. */
(() => {
  const C = window.CONTENIDO;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = t => String(t ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const proyecto = slug => C.proyectos.find(p => p.slug === slug);

  document.querySelectorAll("[data-c]").forEach(el => { el.textContent = C[el.dataset.c] || ""; });

  const panel = $("#panel"), cuerpo = $("#panel-cuerpo");
  let abierta = null, volverA = null;

  const ficha = (p, img, nota, zona) => `
    <a class="ficha" href="proyecto.html?p=${p.slug}${zona ? "&desde=" + zona : ""}">
      <span class="ficha-img"><img src="${img || p.portada}" alt="" loading="lazy"></span>
      <span class="ficha-texto">
        <small>N° ${p.numero} — ${esc(p.colaboracion)}</small>
        <strong>${esc(p.nombre)}</strong>
        <span>${esc(nota || p.rol)}</span>
      </span>
      <i aria-hidden="true">→</i>
    </a>`;

  function htmlZona(z) {
    return `
      <p class="panel-sobre">${z.n} — ${esc(z.objeto)}</p>
      <h2 id="panel-titulo">${esc(z.titulo)}</h2>
      <p class="panel-intro">${esc(z.intro)}</p>
      <ul class="capacidades">${z.capacidades.map(c => `<li>${esc(c)}</li>`).join("")}</ul>
      <h3 class="panel-sub">Proyectos — ${z.piezas.length}</h3>
      <div class="fichas">${z.piezas.map(pz => ficha(proyecto(pz.p), pz.img, pz.nota, z.id)).join("")}</div>`;
  }
  function htmlTodos() {
    return `
      <p class="panel-sobre">Tablero — Índice</p>
      <h2 id="panel-titulo">Todos los proyectos</h2>
      <p class="panel-intro">${C.proyectos.length} proyectos entre vestuario, dirección creativa, gráfica y video.</p>
      <div class="fichas">${C.proyectos.map(p => ficha(p, null, null, "todos")).join("")}</div>`;
  }
  function htmlSobreMi() {
    const s = C.sobreMi, k = C.contacto;
    return `
      <p class="panel-sobre">Credencial — 001–JA</p>
      <h2 id="panel-titulo">${esc(C.nombreCompleto)}</h2>
      <p class="perfil-rol">${esc(C.titulo)} — ${esc(C.ciudad)}</p>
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
        <a class="boton" href="mailto:${k.correo}">${esc(k.correo)}</a>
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
      <div class="intereses">${htmlGrupo(grupo)}</div>`;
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
    if (!abierta) volverA = document.activeElement;
    abierta = id;
    cuerpo.innerHTML = html;
    panel.scrollTop = 0;
    panel.setAttribute("aria-hidden", "false");
    document.body.classList.add("panel-abierto");
    if (window.estudio) window.estudio.enfocar(id);
    if (!desdeHash) history.replaceState(null, "", "#" + id);
    cerrarIndice();
    setTimeout(() => panel.focus({ preventScroll: true }), 60);
  }
  function cerrar() {
    if (!abierta) return;
    abierta = null;
    panel.setAttribute("aria-hidden", "true");
    document.body.classList.remove("panel-abierto");
    if (window.estudio) window.estudio.vistaGeneral();
    history.replaceState(null, "", location.pathname + location.search);
    if (volverA && volverA.focus) volverA.focus({ preventScroll: true });
  }

  addEventListener("estudio:abrir", e => abrir(e.detail));
  addEventListener("estudio:cerrar", cerrar);
  $(".panel-cerrar").addEventListener("click", cerrar);
  $("#volver-general").addEventListener("click", cerrar);
  addEventListener("keydown", e => { if (e.key === "Escape") { if (abierta) cerrar(); else cerrarIndice(); } });
  cuerpo.addEventListener("click", e => {
    const t = e.target.closest("button[data-grupo]");
    if (!t) return;
    cuerpo.querySelectorAll(".pestanas button").forEach(b => b.setAttribute("aria-selected", b === t));
    $(".intereses", cuerpo).innerHTML = htmlGrupo(t.dataset.grupo);
  });
  document.querySelectorAll("[data-abrir]").forEach(b => b.addEventListener("click", () => abrir(b.dataset.abrir)));

  /* Índice */
  const indice = $("#indice"), botonIndice = $(".indice-boton");
  const entradas = [
    ...C.zonas.filter(z => !z.indice).map(z => [z.id, z.n, z.titulo, z.objeto]),
    ["todos", "", "Todos los proyectos", "Tablero"],
    ["sobre-mi", "", "Sobre mí y contacto", "Credencial"]
  ];
  indice.innerHTML = `<ol>${entradas.map(([id, n, t, o]) => `<li><button data-ir="${id}"><b>${n || "—"}</b><span>${esc(t)}</span><small>${esc(o)}</small></button></li>`).join("")}</ol>`;
  indice.addEventListener("click", e => { const b = e.target.closest("[data-ir]"); if (b) abrir(b.dataset.ir); });
  function cerrarIndice() { if (document.body.classList.contains("sin-3d")) return; indice.hidden = true; botonIndice.setAttribute("aria-expanded", "false"); }
  botonIndice.addEventListener("click", () => {
    const v = indice.hidden;
    indice.hidden = !v;
    botonIndice.setAttribute("aria-expanded", String(v));
  });

  /* Firma plegable */
  const firma = $("#firma"), plegar = $(".firma-plegar");
  plegar.addEventListener("click", () => {
    const p = firma.classList.toggle("plegada");
    plegar.setAttribute("aria-expanded", String(!p));
  });
  if (innerWidth < 760) { firma.classList.add("plegada"); plegar.setAttribute("aria-expanded", "false"); }

  /* Enlace directo (#confeccion…) cuando el estudio está listo */
  addEventListener("estudio:listo", () => {
    const h = location.hash.slice(1);
    if (h) setTimeout(() => abrir(h, true), 400);
  });

  /* Sin WebGL: el índice queda a la vista */
  const prueba = document.createElement("canvas");
  if (!(prueba.getContext("webgl2") || prueba.getContext("webgl"))) {
    document.body.classList.add("sin-3d", "cargada");
    indice.hidden = false;
  }
  setTimeout(() => { if (!document.body.classList.contains("cargada")) document.body.classList.add("sin-3d", "cargada"), indice.hidden = false; }, 12000);
  document.documentElement.classList.toggle("tactil", matchMedia("(pointer: coarse)").matches);
})();
