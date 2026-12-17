/* =========================================================
   Reproductor: la tableta del rincón de música.
   Al tocar la tableta en el estudio se abre esta ventana con
   las canciones de "intereses" (grupo Música) que tienen un
   enlace de Spotify. Para cambiar las canciones, edita
   `spotify` en assets/js/contenido.js ("track/ID", "album/ID"
   o "playlist/ID").
   ========================================================= */
(() => {
  const C = window.CONTENIDO;
  const pistas = (C.intereses || []).filter(i => i.grupo === "Música" && i.spotify);
  if (!pistas.length) return;

  const caja = document.createElement("section");
  caja.className = "tableta";
  caja.id = "tableta";
  caja.hidden = true;
  caja.setAttribute("role", "dialog");
  caja.setAttribute("aria-label", "Reproductor de música");
  caja.innerHTML = `
    <div class="tableta-marco">
      <header class="tableta-cabeza">
        <span>Lo que suena en el estudio</span>
        <button class="tableta-cerrar" aria-label="Cerrar reproductor">×</button>
      </header>
      <div class="tableta-cuerpo">
        <ol class="tableta-lista">
          ${pistas.map((p, i) => `
            <li><button data-i="${i}">
              ${p.imagen ? `<img src="${p.imagen}" alt="" loading="lazy">` : "<i></i>"}
              <span><b>${p.nombre}</b><small>${p.nota}</small></span>
            </button></li>`).join("")}
        </ol>
        <div class="tableta-ahora">
          <div class="tableta-tapa"><img alt=""></div>
          <p class="tableta-titulo"><b></b><small></small></p>
          <div class="tableta-spotify"></div>
        </div>
      </div>
    </div>`;
  document.body.appendChild(caja);

  const lista = caja.querySelectorAll(".tableta-lista button");
  const tapa = caja.querySelector(".tableta-tapa img");
  const titulo = caja.querySelector(".tableta-titulo b");
  const nota = caja.querySelector(".tableta-titulo small");
  const hueco = caja.querySelector(".tableta-spotify");
  let actual = -1;

  function elegir(i, sonando = true) {
    actual = i;
    const p = pistas[i];
    lista.forEach((b, k) => b.classList.toggle("activa", k === i));
    tapa.src = p.imagen || "";
    titulo.textContent = p.nombre;
    nota.textContent = p.nota;
    hueco.innerHTML = `<iframe title="${p.nombre} — ${p.nota} en Spotify" src="https://open.spotify.com/embed/${p.spotify}?utm_source=generator&theme=0" width="100%" height="152" frameborder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>`;
    window.dispatchEvent(new CustomEvent("reproductor:pista", { detail: { indice: i, sonando } }));
  }
  function abrir() {
    caja.hidden = false;
    requestAnimationFrame(() => caja.classList.add("abierta"));
    if (actual < 0) elegir(0);
    else window.dispatchEvent(new CustomEvent("reproductor:pista", { detail: { indice: actual, sonando: true } }));
    caja.querySelector(".tableta-cerrar").focus({ preventScroll: true });
  }
  function cerrar() {
    caja.classList.remove("abierta");
    setTimeout(() => { if (!caja.classList.contains("abierta")) caja.hidden = true; }, 260);
  }
  lista.forEach(b => b.addEventListener("click", () => elegir(+b.dataset.i)));
  caja.querySelector(".tableta-cerrar").addEventListener("click", cerrar);
  addEventListener("keydown", e => { if (e.key === "Escape" && !caja.hidden) cerrar(); });
  window.addEventListener("estudio:reproductor", abrir);
})();
