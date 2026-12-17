(() => {
  const C = window.CONTENIDO;
  const q = new URLSearchParams(location.search);
  const lista = C.proyectos;
  const i = Math.max(0, lista.findIndex(p => p.slug === q.get("p")));
  const p = lista[i];
  const sig = lista[(i + 1) % lista.length];
  const desde = q.get("desde");
  const esc = t => String(t ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  document.title = `${p.nombre} — ${C.nombre}`;
  if (p.oscuro) document.body.classList.add("oscuro");
  const volver = document.getElementById("volver");
  volver.href = "index.html" + (desde ? "#" + desde : "");
  const zona = desde && C.zonas.find(z => z.id === desde);
  if (zona) volver.textContent = "← " + zona.titulo;

  const fotos = [];
  const foto = (src, cls = "") => { fotos.push(src); return `<button class="${cls}" data-i="${fotos.length - 1}" aria-label="Ampliar imagen"><img src="${src}" alt="" loading="lazy"></button>`; };

  let html = `
    <header class="p-cabecera">
      <p class="p-numero"><span>Product N° ${p.numero}</span><span>${esc(p.colaboracion)}</span></p>
      <h1 class="p-titulo">${esc(p.nombre)}</h1>
      <p class="p-rol">${esc(p.rol)}</p>
    </header>
    <section class="p-ficha" aria-label="Ficha técnica">
      ${p.anio ? `<div class="p-dato"><small>Año</small>${esc(p.anio)}</div>` : ""}
      <div class="p-dato"><small>Proyecto</small>${esc(p.colaboracion)}</div>
      <div class="p-disciplinas" aria-label="Disciplinas">${C.disciplinas.map(d => `<span class="${p.disciplinas.includes(d.id) ? "si" : "no"}">${esc(d.nombre)}</span>`).join("")}</div>
    </section>
    <figure class="p-portada"><img src="${p.portada}" alt="${esc(p.nombre)}" fetchpriority="high"></figure>
    <section class="p-texto">
      <div><h2>El proyecto</h2><p>${esc(p.descripcion)}</p>${p.origen ? `<p class="p-origen">${esc(p.origen)}</p>` : ""}</div>
      <div><h2>Mi parte</h2><p>${esc(p.tareas || p.rol)}</p>${p.enlace ? `<a class="p-enlace" href="${p.enlace.url}" target="_blank" rel="noopener">${esc(p.enlace.texto)} ↗</a>` : ""}</div>
    </section>`;

  if (p.universo) {
    const u = p.universo;
    html += `
      <section class="p-seccion"><h2>Personajes · figurines</h2>
        <div class="figurines">${u.figurines.map(f => `<figure>${foto(f.src)}<figcaption>${esc(f.nombre)}</figcaption></figure>`).join("")}</div>
      </section>
      <section class="p-seccion"><h2>Moodboard</h2><div class="galeria" style="columns:1">${foto(u.moodboard)}</div></section>
      <section class="p-seccion"><h2>Universo</h2>
        ${u.secciones.map((s, k) => `
          <details class="desplegable"${k === 0 ? " open" : ""}>
            <summary>${esc(s.titulo)}</summary>
            <div class="contenido">${s.parrafos ? s.parrafos.map(t => `<p>${esc(t)}</p>`).join("") : ""}${s.lista ? `<dl>${s.lista.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join("")}</dl>` : ""}</div>
          </details>`).join("")}
      </section>`;
  }

  if (p.galeria && p.galeria.length) html += `<section class="p-seccion"><h2>Galería · ${p.galeria.length} imágenes</h2><div class="galeria">${p.galeria.map(s => foto(s)).join("")}</div></section>`;
  if (p.graficas) html += `<section class="p-seccion"><h2>Gráficas de campaña</h2><div class="galeria">${p.graficas.map(s => foto(s)).join("")}</div></section>`;
  if (p.proceso && p.proceso.length) html += `
    <section class="p-seccion"><h2>Proceso</h2>
      <details class="desplegable"${desde === "molderia" ? " open" : ""}>
        <summary>Moldes y desarrollo</summary>
        <div class="contenido">${p.procesoTexto ? `<p>${esc(p.procesoTexto)}</p>` : ""}<div class="galeria" style="columns:2 220px">${p.proceso.map(s => foto(s)).join("")}</div></div>
      </details>
    </section>`;
  if (p.videos) html += `
    <section class="p-seccion"><h2>Videos</h2><div class="videos">${p.videos.map(k => C.videos[k]).map(v => `
      <figure><video controls preload="none" playsinline poster="${v.poster}" src="${v.archivo}"></video>
      <figcaption><strong>${esc(v.titulo)}</strong><span>${esc(v.descripcion)} ${esc(v.rol)}</span></figcaption></figure>`).join("")}</div></section>`;

  html += `<a class="siguiente" href="proyecto.html?p=${sig.slug}"><small>Siguiente proyecto · N° ${sig.numero}</small><strong>${esc(sig.nombre)} →</strong></a>`;
  document.getElementById("proyecto").innerHTML = html;

  /* Visor de fotos */
  const dlg = document.getElementById("visor-foto"), img = dlg.querySelector("img");
  let actual = 0;
  const mostrar = n => { actual = (n + fotos.length) % fotos.length; img.src = fotos[actual]; };
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-i]");
    if (b) { mostrar(+b.dataset.i); dlg.showModal(); }
  });
  dlg.querySelector(".vf-cerrar").onclick = () => dlg.close();
  dlg.querySelector(".vf-ant").onclick = () => mostrar(actual - 1);
  dlg.querySelector(".vf-sig").onclick = () => mostrar(actual + 1);
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
  addEventListener("keydown", e => {
    if (!dlg.open) return;
    if (e.key === "ArrowLeft") mostrar(actual - 1);
    if (e.key === "ArrowRight") mostrar(actual + 1);
  });
})();
