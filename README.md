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
| Sofá, televisor y tocadiscos | 07 Intereses |
| Plancha de acero con fotos | Todos los proyectos |
| Credencial (se abre y gira) | Sobre mí y contacto |

Las lámparas se encienden con un clic: el estudio se oscurece y quedan iluminando su rincón.

## Cómo editar

Todo el contenido está en `assets/js/contenido.js`: textos, proyectos, qué proyecto aparece en cada zona (y con qué imagen y nota), e intereses.

- `index.html` — el estudio
- `proyecto.html?p=slug` — página de cada proyecto
- `assets/css/estilos.css` — estilos
- `assets/js/estudio3d.js` — el estudio 3D (modelos, cámara, interacción)
- `assets/js/interfaz.js` — panel, índice y textos
- `vendor/three/` — three.js

Cada zona se puede abrir con un enlace directo, por ejemplo `index.html#molderia` o `index.html#sobre-mi`.
