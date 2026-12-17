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
  const ETIQUETA = { Cine: "Película", "Música": "Música", Libros: "Libro", Artistas: "Referente" };
  function htmlIntereses() {
    const orden = ["Cine", "Música", "Libros", "Artistas"];
    const lista = orden.flatMap(g => C.intereses.filter(i => i.grupo === g));
    return `
      <p class="panel-sobre">07 — Sofá, televisor y tocadiscos</p>
      <h2 id="panel-titulo">Intereses</h2>
      <p class="panel-intro">${esc(C.interesesTexto)}</p>
      <div class="estante">${lista.map(i => `
        <article class="obra${i.grupo === "Música" ? " obra-disco" : ""}${i.imagen ? "" : " obra-texto"}">
          <span class="obra-tapa">${i.imagen ? `<img src="${i.imagen}" alt="" loading="lazy">` : `<b>${esc(i.nombre)}</b>`}</span>
          <small>${ETIQUETA[i.grupo] || i.grupo}</small>
          <strong>${esc(i.nombre)}</strong>
          <span>${esc(i.nota)}</span>
        </article>`).join("")}</div>`;
  }

  /* Credencial que se abre y gira */
  const capaCred = document.createElement("div");
  capaCred.className = "credencial-capa";
  capaCred.hidden = true;
  const s = C.sobreMi;
  const barras = Array.from({ length: 46 }, (_, i) => `<i style="width:${i % 3 ? 2 : i % 5 ? 3 : 1}px"></i>`).join("");
  capaCred.innerHTML = `
    <button class="cred-cerrar" aria-label="Cerrar credencial">Cerrar ×</button>
    <div class="cred-escena">
      <div class="cordon"><i></i></div>
      <div class="tarjeta" tabindex="0" role="img" aria-label="Credencial de Javier Andree. Arrastra o usa las flechas para girarla.">
        <div class="cara frente">
          <span class="ojal"></span>
          <div class="papel">
            <h3>JAVIER<br>ANDREE</h3>
            <p class="cargo">${esc(C.titulo.split(" y ")[0]).toUpperCase()}</p>
            <div class="retrato"><img src="${s.foto}" alt="" draggable="false"></div>
            <dl><div><dt>Nombre</dt><dd>${esc(C.nombreCompleto)}</dd></div><div><dt>Base</dt><dd>${esc(C.ciudad)}</dd></div></dl>
            <p class="pie"><span class="barras">${barras}</span><span>001–JA</span></p>
          </div>
        </div>
        <div class="cara dorso">
          <span class="ojal"></span>
          <div class="papel">
            <h3>SOBRE MÍ</h3>
            <p class="cargo">${esc(C.nombreCompleto).toUpperCase()}</p>
            ${(s.credencial || s.parrafos.slice(0, 2)).map(p => `<p class="texto">${esc(p)}</p>`).join("")}
            <p class="pie"><span class="barras">${barras}</span><span>001–JA</span></p>
          </div>
        </div>
      </div>
    </div>
    <div class="cred-acciones"><button class="cred-girar">Girar ↻</button><button class="cred-perfil">Perfil completo y contacto ↗</button></div>
    <p class="cred-ayuda">Arrastra la tarjeta o usa las flechas para girarla.</p>`;
  document.body.append(capaCred);
  const tarjeta = $(".tarjeta", capaCred);
  let giro = 0, inclina = 0, arrastre = null, credAbierta = false;
  const pintarGiro = (suave) => { tarjeta.style.transition = suave ? "transform .8s cubic-bezier(.2,.8,.2,1)" : "none"; tarjeta.style.transform = `rotateX(${inclina}deg) rotateY(${giro}deg)`; };
  const asentar = () => { giro = Math.round(giro / 180) * 180; inclina = 0; pintarGiro(true); };
  tarjeta.addEventListener("pointerdown", e => { arrastre = { x: e.clientX, y: e.clientY, g: giro }; tarjeta.setPointerCapture(e.pointerId); });
  tarjeta.addEventListener("pointermove", e => { if (!arrastre) return; giro = arrastre.g + (e.clientX - arrastre.x) * 0.6; inclina = Math.max(-18, Math.min(18, -(e.clientY - arrastre.y) * 0.2)); pintarGiro(false); });
  tarjeta.addEventListener("pointerup", () => { arrastre = null; asentar(); });
  tarjeta.addEventListener("keydown", e => { if (e.key === "ArrowRight") { giro += 180; pintarGiro(true); } if (e.key === "ArrowLeft") { giro -= 180; pintarGiro(true); } });
  $(".cred-girar", capaCred).onclick = () => { giro += 180; pintarGiro(true); };
  $(".cred-perfil", capaCred).onclick = () => { cerrarCredencial(true); abrir("sobre-mi", false, true); };
  $(".cred-cerrar", capaCred).onclick = () => cerrarCredencial();
  capaCred.addEventListener("click", e => { if (e.target === capaCred) cerrarCredencial(); });
  function abrirCredencial() {
    credAbierta = true; volverA = document.activeElement;
    capaCred.hidden = false;
    requestAnimationFrame(() => capaCred.classList.add("abierta"));
    giro = -540; inclina = 10; pintarGiro(false);
    requestAnimationFrame(() => requestAnimationFrame(() => { giro = 0; inclina = 0; pintarGiro(true); }));
    if (window.estudio) window.estudio.enfocar("sobre-mi", false);
    history.replaceState(null, "", "#sobre-mi");
    setTimeout(() => tarjeta.focus({ preventScroll: true }), 300);
  }
  function cerrarCredencial(seguir) {
    if (!credAbierta) return;
    credAbierta = false;
    capaCred.classList.remove("abierta");
    setTimeout(() => { if (!credAbierta) capaCred.hidden = true; }, 400);
    if (!seguir) { if (window.estudio) window.estudio.vistaGeneral(); history.replaceState(null, "", location.pathname + location.search); }
  }

  function abrir(id, desdeHash, perfil) {
    const z = C.zonas.find(z => z.id === id);
    let html;
    if (id === "sobre-mi" && !perfil) { cerrarIndice(); return abrirCredencial(); }
    if (id === "sobre-mi") html = htmlSobreMi();
    else if (z && z.indice) html = htmlTodos();
    else if (z && z.intereses) html = htmlIntereses();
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
  addEventListener("keydown", e => { if (e.key === "Escape") { if (credAbierta) cerrarCredencial(); else if (abierta) cerrar(); else cerrarIndice(); } });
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
