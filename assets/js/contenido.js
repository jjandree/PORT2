/* ==========================================================
   CONTENIDO DEL PORTAFOLIO — Javier Andree
   ----------------------------------------------------------
   Este es el archivo que editas para cambiar textos, proyectos,
   zonas del estudio e intereses. Las rutas de imágenes son
   relativas a la raíz del sitio.
   ========================================================== */

window.CONTENIDO = {

  nombre: "Javier Andree",
  nombreCompleto: "Javier Andree Silva",
  titulo: "Diseñador de vestuario y director creativo",
  ciudad: "Chile",
  // Frase de presentación: qué haces, para quién y qué te diferencia.
  presentacion: "Diseño, patronaje y confecciono prendas de autor, y construyo el universo visual que las rodea: dirección creativa, gráfica y video. Fundador de VON — Victims of Nostalgia.",
  sello: "Mención honrosa · Chile Diseño 2025",

  contacto: {
    texto: "Disponible para colaboraciones con marcas, estudios, directores de arte y equipos creativos.",
    correo: "jjandree.silva@gmail.com",
    enlaces: [
      { texto: "Instagram", url: "https://instagram.com/jjandree" },
      { texto: "Behance", url: "https://www.behance.net/jjandree" },
      { texto: "VON", url: "https://victimsofnostalgia.com" },
      { texto: "TikTok VON", url: "https://www.tiktok.com/@von.nll" }
    ]
  },

  sobreMi: {
    foto: "imagenes/sobre-mi-silueta.png",
    parrafos: [
      "Soy Javier Andree Silva, diseñador de vestuario chileno con una mirada multidisciplinaria y una curiosidad constante por aprender.",
      "Creo en el valor del detalle y en la rigurosidad del proceso creativo, desde la conceptualización de una idea hasta su materialización. Mi trabajo abarca el diseño de vestuario, la dirección creativa, la comunicación visual y la experimentación digital.",
      "Encuentro inspiración en el cine, la música, el arte y las experiencias cotidianas, y uso el diseño como un medio para construir narrativas y conectar ideas a través de lo visual."
    ],
    habilidades: [
      "Dirección creativa y pensamiento conceptual",
      "Diseño, patronaje y confección de prendas",
      "Creación y gestión de marca propia (VON)",
      "Fotografía, edición audiovisual y diseño gráfico",
      "Visualización 3D de prendas (CLO 3D, Blender)"
    ],
    herramientas: ["Illustrator", "Photoshop", "Lightroom", "Premiere Pro", "After Effects", "CLO 3D", "Blender", "Shopify"],
    idiomas: ["Español nativo", "Inglés intermedio"],
    reconocimientos: [
      { anio: "2025", titulo: "Mención honrosa — Chile Diseño", detalle: "Chaqueta desarrollada bajo la metodología zero waste." }
    ]
  },

  /* ----------------------------------------------------------
     DISCIPLINAS (para la ficha técnica de cada proyecto)
     ---------------------------------------------------------- */
  disciplinas: [
    { id: "vestuario", nombre: "Vestuario", detalle: "Diseño, moldería y confección" },
    { id: "direccion", nombre: "Dirección creativa" },
    { id: "grafico", nombre: "Diseño gráfico" },
    { id: "video", nombre: "Edición de video" },
    { id: "web", nombre: "Web y redes" }
  ],

  /* ----------------------------------------------------------
     ZONAS DEL ESTUDIO
     piezas: qué muestra cada proyecto EN ESTA disciplina
     ---------------------------------------------------------- */
  zonas: [
    {
      id: "confeccion", n: "01", objeto: "Máquina de coser industrial", titulo: "Confección",
      intro: "Llevo cada diseño a una prenda real: confección industrial, prototipos, terminaciones y correcciones de calce.",
      capacidades: ["Confección en maquinaria industrial", "Prototipado y pruebas de calce", "Terminaciones", "Upcycling y experimentación textil"],
      piezas: [
        { p: "von-zero-waste", img: "https://cdn.shopify.com/s/files/1/0791/8865/6300/files/von-zero-waste-01.jpg", nota: "Chaqueta construida sin desperdicio textil, de la tizada a la última costura." },
        { p: "victims-of-nostalgia", img: "imagenes/trabajos/von/02.jpg", nota: "Cada prenda de VON la confecciono yo, bajo pedido." },
        { p: "sous-la-pluie", img: "imagenes/trabajos/souslapluie/portada.jpg", nota: "Ropa usada intervenida y recompuesta a mano, con costuras visibles." },
        { p: "diseno-de-prendas", img: "imagenes/trabajos/diseno/07.jpg", nota: "Prototipos y terminaciones de distintos encargos." }
      ]
    },
    {
      id: "molderia", n: "02", objeto: "Mesa de corte y moldes", titulo: "Moldería",
      intro: "Del cuerpo al plano: patronaje, escalado y tizadas pensadas para aprovechar todo el textil.",
      capacidades: ["Patronaje y escalado", "Tizadas y optimización de tela", "Metodología zero waste", "Ajustes de patrón tras cada prueba"],
      piezas: [
        { p: "victims-of-nostalgia", img: "imagenes/trabajos/von/18.jpg", nota: "Tizadas y moldes de la primera cápsula de VON." },
        { p: "von-zero-waste", img: "imagenes/trabajos/chaquetaexamen/01.jpg", nota: "Moldería zero waste: 0 % de residuo textil." },
        { p: "diseno-de-prendas", img: "imagenes/trabajos/diseno/03.jpg", nota: "Patronaje y prototipos de prendas de archivo." }
      ]
    },
    {
      id: "diseno", n: "03", objeto: "Maniquíes", titulo: "Diseño de prendas",
      intro: "Investigación, concepto, siluetas y materiales. Diseño desde el volumen y la textura.",
      capacidades: ["Investigación y referentes", "Desarrollo conceptual", "Figurines y diseño técnico", "Siluetas, volúmenes y materiales"],
      piezas: [
        { p: "sous-la-pluie", img: "imagenes/trabajos/souslapluie/figurin-la-dama.jpg", nota: "Cinco personajes, sus figurines y los fundamentos de la colección." },
        { p: "umbra", img: "imagenes/trabajos/umbra/lookbook/g45.jpg", nota: "Mi parte de los diseños del drop: volumen redondeado y sastrería amplia." },
        { p: "diseno-de-prendas", img: "imagenes/trabajos/diseno/01.jpg", nota: "Archivo de prendas diseñadas por encargo y como ejercicio." }
      ]
    },
    {
      id: "colecciones", n: "04", objeto: "Perchero", titulo: "Colecciones",
      intro: "Colecciones y drops completos, de la idea a la prenda terminada.",
      capacidades: ["Desarrollo de colección", "Coherencia de línea", "Producción bajo pedido", "Colaboraciones entre marcas"],
      piezas: [
        { p: "victims-of-nostalgia", img: "imagenes/trabajos/von/modelo.jpg", nota: "Mi marca de diseño de autor, de la investigación a la venta." },
        { p: "umbra", img: "imagenes/trabajos/umbra/lookbook/g08.jpg", nota: "Drop colaborativo VON × Vestigio." },
        { p: "sous-la-pluie", img: "imagenes/trabajos/souslapluie/portada.jpg", nota: "Colección de upcycling para un universo frío y húmedo." },
        { p: "von-zero-waste", img: "https://cdn.shopify.com/s/files/1/0791/8865/6300/files/von-zero-waste-02.jpg", nota: "Primera versión de Umbra, premiada en Chile Diseño 2025." }
      ]
    },
    {
      id: "direccion", n: "05", objeto: "Set de fotografía", titulo: "Dirección creativa y video",
      intro: "Construyo el universo de cada proyecto: cómo se ve, cómo se cuenta y cómo se mueve.",
      capacidades: ["Conceptos y moodboards", "Dirección de arte en sesiones", "Narrativa visual", "Edición de fashion films"],
      piezas: [
        { p: "umbra", img: "imagenes/trabajos/umbra/lookbook/g22.jpg", nota: "Dirección creativa del drop y su lookbook." },
        { p: "victims-of-nostalgia", img: "imagenes/trabajos/von/modelo.jpg", nota: "Universo, imagen y campañas de la marca." },
        { p: "sous-la-pluie", img: "imagenes/trabajos/souslapluie/moodboard.jpg", nota: "Universo, relato y atmósfera de la colección." },
        { p: "fashion-films", img: "videos/blast.jpg", nota: "Dirección de arte y edición de fashion films." }
      ]
    },
    {
      id: "grafica", n: "06", objeto: "Escritorio", titulo: "Gráfica y web",
      intro: "Piezas gráficas, contenido para redes y la web de mi marca.",
      capacidades: ["Gráficas de campaña", "Composición tipográfica", "Contenido para redes", "Web y comercio electrónico"],
      piezas: [
        { p: "umbra", img: "imagenes/trabajos/umbra/graficas/01.jpg", nota: "Gráficas de la campaña del drop." },
        { p: "pasarela-valparaiso", img: "imagenes/trabajos/pasarela/04.jpg", nota: "Piezas de casting, convocatoria y difusión del desfile." },
        { p: "victims-of-nostalgia", img: "imagenes/trabajos/von/23.jpg", nota: "Identidad gráfica, redes y tienda online de VON." }
      ]
    },
    {
      id: "biblioteca", n: "07", objeto: "Tocadiscos y libros", titulo: "Música, libros y artistas", intereses: "Música"
    },
    {
      id: "cine", n: "08", objeto: "Sillón", titulo: "Cine", intereses: "Cine"
    },
    {
      id: "todos", n: "", objeto: "Tablero de proyectos", titulo: "Todos los proyectos", indice: true
    }
  ],

  /* Chaquetas 3D de VON colgadas en la barra (vistas del render 3D de la web de VON) */
  chaquetas3d: [
    { nombre: "Dhampir", proyecto: "umbra", vistas: { frente: "imagenes/perchero/von-umbra3d-frente.png", derecha: "imagenes/perchero/von-umbra3d-derecha.png", izquierda: "imagenes/perchero/von-umbra3d-izquierda.png", espalda: "imagenes/perchero/von-umbra3d-espalda.png" } },
    { nombre: "Bomber", proyecto: "victims-of-nostalgia", vistas: { frente: "imagenes/perchero/von-bomber3d-frente.png", derecha: "imagenes/perchero/von-bomber3d-derecha.png", izquierda: "imagenes/perchero/von-bomber3d-izquierda.png", espalda: "imagenes/perchero/von-bomber3d-espalda.png" } },
    { nombre: "Drift", proyecto: "victims-of-nostalgia", vistas: { frente: "imagenes/perchero/von-drift3d-frente.png", derecha: "imagenes/perchero/von-drift3d-derecha.png", izquierda: "imagenes/perchero/von-drift3d-izquierda.png", espalda: "imagenes/perchero/von-drift3d-espalda.png" } }
  ],

  /* ----------------------------------------------------------
     PROYECTOS
     ---------------------------------------------------------- */
  proyectos: [
    {
      slug: "victims-of-nostalgia", numero: "2026-001", nombre: "Victims of Nostalgia", corto: "VON",
      colaboracion: "Marca propia", anio: "",
      rol: "Marca propia: dirección creativa, diseño, moldería, confección, gráfica, redes, video y web.",
      disciplinas: ["vestuario", "direccion", "grafico", "video", "web"],
      descripcion: "VON nace de la necesidad de transformar ideas en prendas. Parte de bases limpias y cotidianas que toman carácter a través de nuevas telas, texturas, caídas y el juego con las capas, reinterpretando códigos clásicos. El nombre viene de la relación con los recuerdos, el paso del tiempo y lo que permanece en los objetos. La marca trabaja de forma independiente y made to order.",
      tareas: "En VON me encargo de todo: la investigación, el diseño, la moldería, el prototipado y la confección, además de la dirección creativa, la identidad gráfica, las redes, el contenido, los videos y la página web.",
      enlace: { texto: "victimsofnostalgia.com", url: "https://victimsofnostalgia.com" },
      portada: "imagenes/trabajos/von/modelo.jpg",
      galeria: ["imagenes/trabajos/von/02.jpg", "imagenes/trabajos/von/23.jpg", "imagenes/trabajos/von/24.jpg", "imagenes/trabajos/von/25.jpg", "imagenes/trabajos/von/26.jpg", "imagenes/trabajos/von/27.jpg", "imagenes/trabajos/von/28.jpg", "imagenes/trabajos/von/29.jpg", "imagenes/trabajos/von/03.jpg", "imagenes/trabajos/von/05.jpg", "imagenes/trabajos/von/06.jpg", "imagenes/trabajos/von/07.jpg", "imagenes/trabajos/von/08.jpg", "imagenes/trabajos/von/09.jpg", "imagenes/trabajos/von/11.jpg", "imagenes/trabajos/von/12.jpg"],
      procesoTexto: "La primera cápsula se construyó bajo el concepto «Entre la sombra y el cuerpo». Sus valores: autenticidad, sencillez, comodidad e innovación. Estas son las tizadas con que se cortaron sus prendas.",
      proceso: ["imagenes/trabajos/von/18.jpg", "imagenes/trabajos/von/19.jpg", "imagenes/trabajos/von/20.jpg", "imagenes/trabajos/von/21.jpg"]
    },
    {
      slug: "umbra", numero: "2026-002", nombre: "Umbra", corto: "UMBRA",
      colaboracion: "VON × Vestigio", anio: "",
      rol: "Drop colaborativo VON × Vestigio: dirección creativa, gráficas y diseño de prendas.",
      disciplinas: ["vestuario", "direccion", "grafico"],
      descripcion: "Umbra es el drop colaborativo entre VON y la marca Vestigio. La colección trabaja la sombra como forma: chaquetas de cuerina de volumen redondeado, puños y bastas con elástico, y pantalones amplios de sastrería. «The magic of the shadow is its ability to erase the unnecessary.»",
      tareas: "Realicé la dirección creativa del drop, las gráficas de la campaña y mi parte de los diseños de la colección.",
      portada: "imagenes/trabajos/umbra/lookbook/g45.jpg",
      galeria: ["imagenes/trabajos/umbra/lookbook/g08.jpg", "imagenes/trabajos/umbra/lookbook/g12.jpg", "imagenes/trabajos/umbra/lookbook/g22.jpg", "imagenes/trabajos/umbra/lookbook/g32.jpg", "imagenes/trabajos/umbra/lookbook/g39.jpg", "imagenes/trabajos/umbra/lookbook/g36.jpg", "imagenes/trabajos/umbra/lookbook/g41.jpg", "imagenes/trabajos/umbra/lookbook/g48.jpg", "imagenes/trabajos/umbra/lookbook/g03.jpg", "imagenes/trabajos/umbra/lookbook/g05.jpg", "imagenes/trabajos/umbra/lookbook/g50.jpg"],
      graficas: ["imagenes/trabajos/umbra/graficas/01.jpg", "imagenes/trabajos/umbra/graficas/02.jpg", "imagenes/trabajos/umbra/graficas/03.jpg", "imagenes/trabajos/umbra/graficas/04.jpg", "imagenes/trabajos/umbra/graficas/05.jpg", "imagenes/trabajos/umbra/graficas/06.jpg", "imagenes/trabajos/umbra/graficas/07.jpg", "imagenes/trabajos/umbra/graficas/08.jpg", "imagenes/trabajos/umbra/graficas/09.jpg", "imagenes/trabajos/umbra/graficas/10.jpg", "imagenes/trabajos/umbra/graficas/11.jpg"]
    },
    {
      slug: "von-zero-waste", numero: "2026-003", nombre: "VON Zero Waste", corto: "ZERO WASTE",
      colaboracion: "Chile Diseño 2025 · Mención honrosa", anio: "2025",
      rol: "Diseño de vestuario y moldería zero waste. Mención honrosa, Chile Diseño 2025.",
      disciplinas: ["vestuario"],
      descripcion: "Diseño y construcción de una chaqueta bajo la metodología zero waste, explorando la relación entre el diseño, la construcción de la prenda y el aprovechamiento total del textil.",
      origen: "Fue la primera versión de Umbra, antes de la colaboración con Vestigio. Al empezar el drop, Umbra tomó otra estética, sin zero waste.",
      portada: "https://cdn.shopify.com/s/files/1/0791/8865/6300/files/von-zero-waste-01.jpg",
      galeria: ["https://cdn.shopify.com/s/files/1/0791/8865/6300/files/von-zero-waste-02.jpg", "https://cdn.shopify.com/s/files/1/0791/8865/6300/files/von-zero-waste-03.jpg", "https://cdn.shopify.com/s/files/1/0791/8865/6300/files/von-zero-waste-04.jpg", "https://cdn.shopify.com/s/files/1/0791/8865/6300/files/von-zero-waste-05.jpg", "https://cdn.shopify.com/s/files/1/0791/8865/6300/files/von-zero-waste-06.jpg"],
      procesoTexto: "Moldes de la chaqueta: cada pieza se encaja en el ancho de la tela para no dejar residuo.",
      proceso: ["imagenes/trabajos/chaquetaexamen/01.jpg"]
    },
    {
      slug: "sous-la-pluie", numero: "2026-004", nombre: "Sous la pluie", corto: "SOUS LA PLUIE",
      colaboracion: "Gestión y producción con recursos locales", anio: "",
      rol: "Creación de universo y diseño de prendas.",
      disciplinas: ["vestuario", "direccion"],
      oscuro: true,
      descripcion: "Colección de upcycling: ropa reutilizada, intervenida y recompuesta a mano para habitar un universo frío, oscuro y húmedo. Cinco personajes, un relato y una estética propia, donde nada es limpio y todo tiene memoria.",
      tareas: "Creé el universo de la colección, su relato y su atmósfera, y diseñé las prendas.",
      portada: "imagenes/trabajos/souslapluie/portada.jpg",
      galeria: [],
      universo: {
        moodboard: "imagenes/trabajos/souslapluie/moodboard.jpg",
        figurines: [
          { nombre: "El ladrón", src: "imagenes/trabajos/souslapluie/figurin-el-ladron.jpg" },
          { nombre: "El sastre", src: "imagenes/trabajos/souslapluie/figurin-el-sastre.jpg" },
          { nombre: "La dama", src: "imagenes/trabajos/souslapluie/figurin-la-dama.jpg" },
          { nombre: "El recolector", src: "imagenes/trabajos/souslapluie/figurin-el-recolector.jpg" },
          { nombre: "La viuda", src: "imagenes/trabajos/souslapluie/figurin-la-viuda.jpg" }
        ],
        secciones: [
          { titulo: "Concepto", parrafos: [
            "Sous la pluie (bajo la lluvia) surge de un universo detenido en una noche sin fin. Un lugar donde la ciudad respira humedad, penumbra y un frío que parece venir de otro tiempo.",
            "No hay estaciones: solo la certeza de que acaba de llover, siempre. Las calles están mojadas, las paredes rezuman agua, los faroles titilan sobre charcos que reflejan siluetas distorsionadas.",
            "Las personas que habitan este lugar no siguen modas, cargan capas que no combinan, ni pretenden hacerlo. Sus prendas están hechas de fragmentos rescatados, retales de otras vidas: camisas deformadas, blazers desmembrados, vendas que cubren metal, panties rasgadas. Todo proviene de lo que otros dejaron atrás.",
            "La colección parte de ropa reutilizada, intervenida y recompuesta a mano: cada puntada visible, cada corte irregular es testigo de un proceso donde lo viejo se convierte en estructura nueva, sin borrar la memoria de lo que fue."
          ]},
          { titulo: "Relato", parrafos: [
            "La ciudad vive atrapada bajo un cielo inmóvil.",
            "La lluvia ha cesado, pero su rastro permanece: el suelo brilla húmedo, el aire se filtra frío entre muros resquebrajados, las ventanas empañadas deforman sombras que cruzan sin prisa.",
            "Aquí, cada prenda parece elegida por una necesidad que nadie nombra. No es lujo ni abrigo: es peso, es testimonio.",
            "Lo que se viste no cubre del todo: deja ver el error, la herida, la reparación.",
            "Nada es nuevo. Nada es limpio. Pero todo respira.",
            "Aquí, bajo la lluvia, el día nunca llega. Y cada silueta existe como si supiera que jamás amanecerá."
          ]},
          { titulo: "Materiales", parrafos: [
            "Telas envejecidas, desgastadas por el tiempo y el uso. Lanas abiertas, algodones rígidos, denim decolorado, forros expuestos, cuero agrietado. Superficies que crujen, raspan, se deshilachan. Texturas enfrentadas que revelan historia: lo suave con lo tosco, lo ligero con lo denso. Cada material conserva su huella original, pero es reconfigurado desde el desecho. Nada es limpio, todo tiene memoria."
          ]},
          { titulo: "Fundamentos", lista: [
            ["Volumen", "Las siluetas se construyen desde el exceso o desde la deformidad. Prendas que cargan peso visual, que deforman la figura, que hacen que el cuerpo se imponga frente al entorno. El volumen no busca embellecer: busca afirmar presencia."],
            ["Textura", "Cada prenda revela su materialidad en estado puro: cortes abiertos, telas sin terminar, yuxtaposición de superficies disonantes. Las texturas no se pulen, se enfrentan. El resultado es táctil, áspero, emocional."],
            ["Temporada · Otoño – invierno", "El clima siempre frío y húmedo define la necesidad de capas, volumen y protección. Las prendas son abrigadas, pesadas y construidas para resistir el ambiente constante de humedad nocturna."]
          ]},
          { titulo: "Referencias", parrafos: [
            "Maison Margiela Artisanal SS24, como núcleo visual y narrativo.",
            "Influencias teatrales, bohemias y decadentes de los años 20, distorsionadas.",
            "Accesorios experimentales: vendas, transparencias, estructuras metálicas."
          ]},
          { titulo: "Lo que aprendí", parrafos: [
            "Este proyecto me ayudó a entender que el upcycling es mucho más que el patchwork. Pude abordarlo de una forma en la que me siento cómodo, creando volúmenes, texturas y siluetas, y llevando esta técnica a un lado mucho más personal.",
            "Aprendí a dejar costuras visibles, a no tapar manchas ni marcas, a entender que esas cosas suman carácter. Esta colección me mostró que no necesito materiales nuevos para crear algo que tenga presencia, y que a veces lo mejor surge cuando dejo que la prenda hable por sí sola."
          ]}
        ]
      }
    },
    {
      slug: "pasarela-valparaiso", numero: "2026-005", nombre: "Pasarela Valparaíso", corto: "BACKSTAGE",
      colaboracion: "Práctica laboral · DUOC UC Viña del Mar", anio: "2025",
      rol: "Diseño gráfico para redes sociales y edición del fashion film del desfile.",
      disciplinas: ["grafico", "video", "web"],
      descripcion: "Práctica laboral en DUOC UC Viña del Mar, entre octubre de 2024 y enero de 2025. El desfile se realizó el 25 de enero de 2025 en Parqtec V21 bajo el concepto «Territorial»: el artista no solo plasma su historia, también refleja la historia y la cultura de su comunidad.",
      tareas: "Realicé las propuestas para redes sociales: las piezas gráficas del casting y la convocatoria, y los videos de difusión. También edité el fashion film del desfile.",
      portada: "imagenes/trabajos/pasarela/04.jpg",
      galeria: ["imagenes/trabajos/pasarela/01.jpg", "imagenes/trabajos/pasarela/02.jpg", "imagenes/trabajos/pasarela/03.jpg", "imagenes/trabajos/pasarela/05.jpg", "imagenes/trabajos/pasarela/06.jpg", "imagenes/trabajos/pasarela/07.jpg", "imagenes/trabajos/pasarela/08.jpg", "imagenes/trabajos/pasarela/09.jpg", "imagenes/trabajos/pasarela/10.jpg", "imagenes/trabajos/pasarela/11.jpg", "imagenes/trabajos/pasarela/12.jpg", "imagenes/trabajos/pasarela/13.jpg"],
      videos: ["pasarela"]
    },
    {
      slug: "fashion-films", numero: "2026-006", nombre: "Fashion films", corto: "FASHION FILMS",
      colaboracion: "Blast · Intersecciones · Volver al origen", anio: "",
      rol: "Dirección de arte y edición de video.",
      disciplinas: ["direccion", "video"],
      descripcion: "Una selección de fashion films donde hice la dirección de arte o la edición: ritmo, color y montaje al servicio de cada colección.",
      portada: "videos/blast.jpg",
      galeria: [],
      videos: ["blast", "klassy", "onix", "pasarela"]
    },
    {
      slug: "diseno-de-prendas", numero: "2026-007", nombre: "Diseño de prendas", corto: "ARCHIVO",
      colaboracion: "Archivo", anio: "",
      rol: "Diseño y confección.",
      disciplinas: ["vestuario"],
      descripcion: "Prendas diseñadas y confeccionadas en distintos encargos y ejercicios: patronaje, prototipos y terminaciones.",
      portada: "imagenes/trabajos/diseno/03.jpg",
      galeria: ["imagenes/trabajos/diseno/01.jpg", "imagenes/trabajos/diseno/02.jpg", "imagenes/trabajos/diseno/04.jpg", "imagenes/trabajos/diseno/05.jpg", "imagenes/trabajos/diseno/06.jpg", "imagenes/trabajos/diseno/07.jpg", "imagenes/trabajos/diseno/08.jpg"],
      proceso: ["imagenes/trabajos/chaquetaexamen/01.jpg"]
    }
  ],

  videos: {
    blast: { titulo: "Blast", rol: "Dirección de arte y edición completa.", descripcion: "Fashion film del editorial Blast.", archivo: "videos/blast.mp4", poster: "videos/blast.jpg" },
    klassy: { titulo: "Volver al origen", rol: "Edición.", descripcion: "Colección inspirada en la obra de Santos Chávez, junto a Klassy Studio.", archivo: "videos/klassy.mp4", poster: "videos/klassy.jpg" },
    onix: { titulo: "Intersecciones", rol: "Edición.", descripcion: "Colección ONIX × Bekanvas sobre la convergencia de identidades.", archivo: "videos/onix.mp4", poster: "videos/onix.jpg" },
    pasarela: { titulo: "Pasarela Valparaíso", rol: "Edición del fashion film.", descripcion: "Desfile «Territorial», Parqtec V21, Viña del Mar, 2025.", archivo: "videos/pasarela-fashion-film.mp4", poster: "videos/pasarela-fashion-film.jpg" }
  },

  /* ----------------------------------------------------------
     INTERESES
     ---------------------------------------------------------- */
  interesesTexto: "Me apasiona el cine y todo lo visual. Me gusta observar cómo la luz, el color y las emociones construyen una historia sin decir demasiado. Las películas y los videos musicales me ayudan a pensar en atmósferas, ritmo y composición.",
  intereses: [
    { grupo: "Cine", nombre: "In the Mood for Love", nota: "Wong Kar Wai", detalle: "Los encuentros se repiten en pasillos estrechos y los cambios de vestido de ella marcan el paso del tiempo.", imagen: "estudio/tapa3.jpg" },
    { grupo: "Cine", nombre: "Nosferatu", nota: "Robert Eggers · 2024", detalle: "Romanticismo oscuro, sombras y una estética gótica cuidada al detalle.", imagen: "imagenes/intereses/cine/nosferatu.jpg" },
    { grupo: "Cine", nombre: "Isle of Dogs", nota: "Wes Anderson · 2018", detalle: "Stop-motion de composición obsesiva y simétrica.", imagen: "imagenes/intereses/cine/isle-of-dogs.jpg" },
    { grupo: "Cine", nombre: "Better Days", nota: "Derek Tsang · 2019", detalle: "Un drama crudo sobre la soledad y el cuidado.", imagen: "imagenes/intereses/cine/better-days.jpg" },
    { grupo: "Cine", nombre: "Train Dreams", nota: "Clint Bentley · 2025", detalle: "Amor, pérdida y un paisaje que cambia para siempre.", imagen: "imagenes/intereses/cine/train-dreams.jpg" },
    { grupo: "Cine", nombre: "12 Angry Men", nota: "Sidney Lumet · 1957", detalle: "Tensión pura con un solo escenario.", imagen: "imagenes/intereses/cine/12-angry-men.jpg" },

    { grupo: "Música", nombre: "ICYMI", nota: "EDEN", detalle: "Una voz que se corta, se superpone y vuelve a aparecer entre sintetizadores.", imagen: "estudio/tapa0.jpg" },
    { grupo: "Música", nombre: "Nectar", nota: "Joji", detalle: "Baladas de piano y ritmos electrónicos sobre la distancia y el deseo.", imagen: "estudio/tapa1.jpg" },
    { grupo: "Música", nombre: "9 months & 50 hours", nota: "Fred again.. y LATIN MAFIA", detalle: "Voces, grabaciones y pulsos electrónicos que suenan a sesión en vivo.", imagen: "estudio/tapa2.jpg" },
    { grupo: "Música", nombre: "projector", nota: "EDEN", detalle: "Del álbum no future (2019).", imagen: "imagenes/intereses/musica/eden-projector.jpg" },
    { grupo: "Música", nombre: "heaven and hell", nota: "Wave to Earth", detalle: "Single, 2026.", imagen: "imagenes/intereses/musica/wave-to-earth-heaven-and-hell.jpg" },
    { grupo: "Música", nombre: "Glimpse of Us", nota: "Joji", detalle: "Del álbum SMITHEREENS (2022).", imagen: "imagenes/intereses/musica/joji-glimpse-of-us.jpg" },
    { grupo: "Música", nombre: "Moonwalkin'", nota: "Lngshot", detalle: "Del EP SHOT CALLERS (2026).", imagen: "imagenes/intereses/musica/lngshot-moonwalkin.jpg" },
    { grupo: "Música", nombre: "Bad", nota: "So!YoON!", detalle: "Del álbum Episode1 : Love (2023).", imagen: "imagenes/intereses/musica/so-yoon-bad.jpg" },

    { grupo: "Libros", nombre: "Maison Martin Margiela", nota: "Maison Margiela", detalle: "Las costuras expuestas y las prendas reconstruidas dejan ver cómo se hizo cada pieza.", imagen: "estudio/tapa4.jpg" },
    { grupo: "Libros", nombre: "My Dear Bomb", nota: "Yohji Yamamoto", detalle: "Su madre, su oficio y la distancia que deja entre el cuerpo y la ropa.", imagen: "" },
    { grupo: "Libros", nombre: "La tregua", nota: "Mario Benedetti", detalle: "El diario de una rutina que cambia con una llegada inesperada.", imagen: "estudio/tapa5.jpg" },
    { grupo: "Libros", nombre: "Kafka en la orilla", nota: "Haruki Murakami", detalle: "Un Japón donde los sueños alteran la vida cotidiana.", imagen: "estudio/tapa6.jpg" },

    { grupo: "Artistas", nombre: "Yohji Yamamoto", nota: "Diseño de moda" },
    { grupo: "Artistas", nombre: "Ann Demeulemeester", nota: "Diseño de moda" },
    { grupo: "Artistas", nombre: "Rick Owens", nota: "Diseño de moda" },
    { grupo: "Artistas", nombre: "Enfants Riches Déprimés", nota: "Diseño de moda" },
    { grupo: "Artistas", nombre: "Wim Wenders", nota: "Cine y fotografía" }
  ]
};
