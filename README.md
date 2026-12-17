# PORT2 — Estudio de Javier Andree

Portafolio interactivo: un estudio en 3D, en blanco y negro, que se puede girar y recorrer. Todos los objetos están modelados con código en three.js (sin modelos ni fotos externas en la escena). Cada objeto abre una disciplina.

| Objeto | Apartado |
|---|---|
| Máquina de coser industrial | 01 Confección |
| Mesa de corte y moldes | 02 Moldería |
| Maniquíes | 03 Diseño de prendas |
| Perchero | 04 Colecciones |
| Set de fotografía | 05 Dirección creativa y video |
| Escritorio | 06 Gráfica y web |
| Tocadiscos y libros | 07 Música, libros y artistas |
| Sillón | 08 Cine |
| Tablero en la pared | Todos los proyectos |
| Credencial | Sobre mí y contacto |

## Cómo editar

Todo el contenido está en `assets/js/contenido.js`: textos, proyectos, qué proyecto aparece en cada zona (y con qué imagen y nota), e intereses.

- `index.html` — el estudio
- `proyecto.html?p=slug` — página de cada proyecto
- `assets/css/estilos.css` — estilos
- `assets/js/estudio3d.js` — el estudio 3D (modelos, cámara, interacción)
- `assets/js/interfaz.js` — panel, índice y textos
- `vendor/three/` — three.js

Cada zona se puede abrir con un enlace directo, por ejemplo `index.html#molderia` o `index.html#sobre-mi`.

## Modelos 3D

Los muebles y objetos principales vienen de archivos de Blender, convertidos a GLB en `modelos/`:
máquina industrial y su mesa (`juki.glb`), mesa de corte (`mesacorte.glb`), perchero (`perchero.glb`),
iMac (`imac.glb`), notebook (`notebook.glb`), estantería (`estanteria.glb`), tocadiscos (`tocadiscos.glb`),
sofá (`sofa.glb`) y mesa de hormigón (`mesa.glb`). De la Biblioteca de objetos vienen la columna hongo,
la ventana de fábrica, la alfombra granate, la lámpara ámbar, la canalización roja, los fluorescentes,
el panel de hormigón, la repisa de publicaciones, el perchero textil, las sillas, la mesa de aluminio,
la bandeja, el sofá bouclé, el globo de estudio, los LPs y los afiches de cine y música.
Están comprimidos con meshopt; el resto del estudio se arma con código en `assets/js/estudio3d.js`.
