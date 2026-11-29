import { AdminMetrics, Book, CartFormat, Order, Review, User } from '../types';

const DEMO_DB_KEY = 'estanteria_demo_db_v1';

interface DemoUserRecord extends User {
  password: string;
}

interface DemoCartRow {
  userId: number;
  bookId: number;
  format: CartFormat;
  quantity: number;
}

interface DemoDb {
  users: DemoUserRecord[];
  books: Book[];
  reviews: Review[];
  orders: Order[];
  carts: DemoCartRow[];
  nextIds: {
    user: number;
    book: number;
    review: number;
    order: number;
    orderItem: number;
  };
}

const INITIAL_BOOKS: Book[] = [
  {
    id: 1,
    title: 'Cien años de soledad',
    author: 'Gabriel García Márquez',
    genre: 'Clásicos',
    mood_tags: ['nostálgico', 'mágico', 'épico'],
    price: 18990,
    original_price: 22990,
    format: 'Ambos',
    isbn: '9780307474728',
    pages: 496,
    publisher: 'Vintage Español',
    year: 1967,
    language: 'Español',
    stock: 18,
    cover_url: 'https://covers.openlibrary.org/b/isbn/9780307474728-L.jpg?default=false',
    accent_color: '#d97706',
    featured: true,
    rating_avg: 4.9,
    rating_count: 2,
    synopsis: 'La saga monumental de la familia Buendía a lo largo de siete generaciones en el mítico pueblo de Macondo, donde lo cotidiano y lo prodigioso conviven en un tiempo circular.',
    excerpt: 'CAPÍTULO I — Nota Editorial de Lectura\n\nEn el umbral de Macondo, un pueblo fundado junto a un río de aguas diáfanas y piedras pulidas como huevos prehistóricos, la memoria se entrelaza con la leyenda. En estas primeras páginas el lector conoce a José Arcadio Buendía, un patriarca fascinado por los inventos que los gitanos traen cada marzo.\n\nEsta edición conmemorativa ofrece notas de contexto histórico sobre el realismo mágico latinoamericano y un árbol genealógico para acompañar el viaje por la estirpe de los Buendía.'
  },
  {
    id: 2,
    title: 'Dune',
    author: 'Frank Herbert',
    genre: 'Ciencia Ficción',
    mood_tags: ['épico', 'estratégico', 'inmersivo'],
    price: 21990,
    original_price: 25990,
    format: 'Ambos',
    isbn: '9780441172719',
    pages: 688,
    publisher: 'Ace Books / Debolsillo',
    year: 1965,
    language: 'Español',
    stock: 14,
    cover_url: 'https://covers.openlibrary.org/b/isbn/9780441172719-L.jpg?default=false',
    accent_color: '#ea580c',
    featured: true,
    rating_avg: 4.9,
    rating_count: 1,
    synopsis: 'En el desértico planeta Arrakis, única fuente de la valiosa especia melange, el joven Paul Atreides debe sobrevivir a la traición política y asumir un destino que transformará el universo.',
    excerpt: 'LIBRO PRIMERO: DUNE — Vista Previa\n\nAntes de que las naves de la Cofradía Espacial desciendan sobre el desierto rojo de Arrakis, el frío océano de Caladan despide a la Casa Atreides. En las cámaras de piedra del castillo ancestral, una prueba silenciosa aguarda al joven Paul: medir el dominio de la mente humana frente al miedo.\n\nIncluye glosario del Imperio, mapa topográfico de Arrakeen y apéndice ecológico.'
  },
  {
    id: 3,
    title: 'Clean Code',
    author: 'Robert C. Martin',
    genre: 'Tecnología',
    mood_tags: ['práctico', 'riguroso', 'inspirador'],
    price: 34990,
    original_price: 39990,
    format: 'Ambos',
    isbn: '9780132350884',
    pages: 464,
    publisher: 'Prentice Hall',
    year: 2008,
    language: 'Inglés',
    stock: 9,
    cover_url: 'https://covers.openlibrary.org/b/isbn/9780132350884-L.jpg?default=false',
    accent_color: '#0284c7',
    featured: true,
    rating_avg: 4.7,
    rating_count: 1,
    synopsis: 'Manual esencial de artesanía de software que enseña a escribir código legible, mantenible y elegante mediante principios sólidos, refactorización continua y disciplina profesional.',
    excerpt: 'CAPÍTULO 1: CÓDIGO LIMPIO — Guía de Apertura\n\nLa diferencia entre un prototipo apresurado y un sistema longevo reside en la claridad de sus nombres, la brevedad de sus funciones y el respeto por la intención del lector.\n\nLos capítulos siguientes abordan nombres significativos, manejo de errores limpio y pruebas unitarias expresivas.'
  },
  {
    id: 4,
    title: 'Sapiens: De animales a dioses',
    author: 'Yuval Noah Harari',
    genre: 'Ciencia',
    mood_tags: ['reflexivo', 'curioso', 'panorámico'],
    price: 19990,
    original_price: null,
    format: 'Ambos',
    isbn: '9780062316097',
    pages: 496,
    publisher: 'Debate',
    year: 2011,
    language: 'Español',
    stock: 22,
    cover_url: 'https://covers.openlibrary.org/b/isbn/9780062316097-L.jpg?default=false',
    accent_color: '#b45309',
    featured: true,
    rating_avg: 4.8,
    rating_count: 1,
    synopsis: 'Un recorrido audaz por la historia de la humanidad, desde los primeros homínidos hasta las revoluciones cognitiva, agrícola y científica que moldearon el mundo contemporáneo.',
    excerpt: 'PARTE I: LA REVOLUCIÓN COGNITIVA — Fragmento de Introducción\n\nHace unos setenta mil años, un primate comenzó a formar redes de cooperación a gran escala gracias al lenguaje ficticio: poder hablar de mitos, leyes y metas comunes permitió colaborar a miles de desconocidos.'
  },
  {
    id: 5,
    title: '1984',
    author: 'George Orwell',
    genre: 'Clásicos',
    mood_tags: ['oscuro', 'reflexivo', 'intenso'],
    price: 12990,
    original_price: 15990,
    format: 'Ambos',
    isbn: '9780451524935',
    pages: 328,
    publisher: 'Signet Classics / Debolsillo',
    year: 1949,
    language: 'Español',
    stock: 3,
    cover_url: 'https://covers.openlibrary.org/b/isbn/9780451524935-L.jpg?default=false',
    accent_color: '#dc2626',
    featured: false,
    rating_avg: 4.9,
    rating_count: 1,
    synopsis: 'En una sociedad vigilada por el Gran Hermano y la Policía del Pensamiento, Winston Smith intenta preservar su memoria individual y el derecho a la verdad.',
    excerpt: 'PRIMERA PARTE — Nota de Lectura\n\nWinston Smith trabaja en el Ministerio de la Verdad reescribiendo archivos antiguos, pero en un rincón fuera del alcance de la telepantalla abre un cuaderno de papel crema para preservar su propia memoria.'
  },
  {
    id: 6,
    title: 'El problema de los tres cuerpos',
    author: 'Cixin Liu',
    genre: 'Ciencia Ficción',
    mood_tags: ['futurista', 'enigmático', 'científico'],
    price: 20490,
    original_price: 23990,
    format: 'Ambos',
    isbn: '9780765382030',
    pages: 416,
    publisher: 'Nova / Tor Books',
    year: 2006,
    language: 'Español',
    stock: 11,
    cover_url: 'https://covers.openlibrary.org/b/isbn/9780765382030-L.jpg?default=false',
    accent_color: '#f59e0b',
    featured: true,
    rating_avg: 4.8,
    rating_count: 1,
    synopsis: 'Un proyecto secreto de radiocomunicación espacial desata el primer contacto con una civilización al borde del colapso orbital.',
    excerpt: 'PRÓLOGO DE LA EDICIÓN — El Umbral de Costa Roja\n\nEl investigador Wang Miao descubre una conexión inquietante entre un videojuego de realidad virtual bajo tres soles impredecibles y un proyecto astrofísico secreto.'
  },
  {
    id: 7,
    title: 'Designing Data-Intensive Applications',
    author: 'Martin Kleppmann',
    genre: 'Tecnología',
    mood_tags: ['riguroso', 'arquitectónico', 'práctico'],
    price: 42990,
    original_price: null,
    format: 'Ambos',
    isbn: '9781449373320',
    pages: 616,
    publisher: "O'Reilly Media",
    year: 2017,
    language: 'Inglés',
    stock: 7,
    cover_url: 'https://covers.openlibrary.org/b/isbn/9781449373320-L.jpg?default=false',
    accent_color: '#0d9488',
    featured: true,
    rating_avg: 5.0,
    rating_count: 1,
    synopsis: 'La referencia definitiva sobre arquitectura de sistemas distribuidos, bases de datos, replicación, consenso y procesamiento de flujos de datos a gran escala.',
    excerpt: 'CAPÍTULO 1: SISTEMAS FIABLES, ESCALABLES Y MANTENIBLES\n\nElegir motores de almacenamiento, colas de mensajes y sistemas distribuidos exige comprender los compromisos de fiabilidad, latencia de cola y mantenibilidad.'
  },
  {
    id: 8,
    title: 'Cosmos',
    author: 'Carl Sagan',
    genre: 'Ciencia',
    mood_tags: ['poético', 'curioso', 'luminoso'],
    price: 18490,
    original_price: 21000,
    format: 'Físico',
    isbn: '9780345539434',
    pages: 432,
    publisher: 'Ballantine Books / Planeta',
    year: 1980,
    language: 'Español',
    stock: 15,
    cover_url: 'https://covers.openlibrary.org/b/isbn/9780345539434-L.jpg?default=false',
    accent_color: '#6366f1',
    featured: false,
    rating_avg: 4.9,
    rating_count: 1,
    synopsis: 'Un viaje inolvidable por quince mil millones de años de evolución cósmica, uniendo astronomía, historia de la ciencia y filosofía.',
    excerpt: 'CAPÍTULO I: EN LA ORILLA DEL OCÉANO CÓSMICO\n\nDesde la Biblioteca de Alejandría hasta las sondas Voyager, cada descubrimiento es una carta de amor al conocimiento humano.'
  },
  {
    id: 9,
    title: 'Ficciones',
    author: 'Jorge Luis Borges',
    genre: 'Ficción',
    mood_tags: ['enigmático', 'intelectual', 'mágico'],
    price: 14500,
    original_price: null,
    format: 'Ambos',
    isbn: '9780802130303',
    pages: 174,
    publisher: 'Grove Press / Alianza',
    year: 1944,
    language: 'Español',
    stock: 19,
    cover_url: 'https://covers.openlibrary.org/b/isbn/9780802130303-L.jpg?default=false',
    accent_color: '#d97706',
    featured: true,
    rating_avg: 4.9,
    rating_count: 1,
    synopsis: 'Colección cumbre de relatos breves que exploran bibliotecas infinitas, laberintos temporales, espejos y enciclopedias imaginarias.',
    excerpt: 'PRÓLOGO DE LECTURA: EL LABERINTO Y LA BIBLIOTECA\n\nCada cuento plantea un universo regido por una idea vertiginosa: un libro infinito, un hombre incapaz de olvidar o una biblioteca hexagonal que contiene todo lo escribible.'
  },
  {
    id: 10,
    title: 'Rayuela',
    author: 'Julio Cortázar',
    genre: 'Ficción',
    mood_tags: ['bohemio', 'experimental', 'nostálgico'],
    price: 17990,
    original_price: 19990,
    format: 'Ambos',
    isbn: '9788437604572',
    pages: 736,
    publisher: 'Cátedra / Alfaguara',
    year: 1963,
    language: 'Español',
    stock: 12,
    cover_url: 'https://covers.openlibrary.org/b/isbn/9788437604572-L.jpg?default=false',
    accent_color: '#e11d48',
    featured: false,
    rating_avg: 4.7,
    rating_count: 1,
    synopsis: 'Una antinovela lúdica que sigue a Horacio Oliveira entre el París bohemio y Buenos Aires, con múltiples órdenes de lectura.',
    excerpt: 'TABLERO DE DIRECCIÓN\n\nEl lector puede recorrer este libro de forma lineal o aceptar la invitación del tablero de dirección y saltar entre capítulos siguiendo una secuencia alterna.'
  },
  {
    id: 11,
    title: 'Breves respuestas a las grandes preguntas',
    author: 'Stephen Hawking',
    genre: 'Ciencia',
    mood_tags: ['curioso', 'reflexivo', 'luminoso'],
    price: 16490,
    original_price: null,
    format: 'E-book',
    isbn: '9781984819192',
    pages: 256,
    publisher: 'Bantam / Crítica',
    year: 2018,
    language: 'Español',
    stock: 99,
    cover_url: 'https://covers.openlibrary.org/b/isbn/9781984819192-L.jpg?default=false',
    accent_color: '#3b82f6',
    featured: false,
    rating_avg: 4.6,
    rating_count: 1,
    synopsis: 'El testamento intelectual de Stephen Hawking sobre el origen del universo, los agujeros negros y el futuro humano.',
    excerpt: 'INTRODUCCIÓN\n\nA lo largo de su carrera en Cambridge, Stephen Hawking reunió respuestas accesibles para diez cuestiones fundamentales sobre el tiempo, la inteligencia artificial y el cosmos.'
  },
  {
    id: 12,
    title: 'The Pragmatic Programmer',
    author: 'David Thomas & Andrew Hunt',
    genre: 'Tecnología',
    mood_tags: ['práctico', 'inspirador', 'estratégico'],
    price: 36990,
    original_price: 41990,
    format: 'Ambos',
    isbn: '9780135957059',
    pages: 352,
    publisher: 'Addison-Wesley',
    year: 2019,
    language: 'Inglés',
    stock: 4,
    cover_url: 'https://covers.openlibrary.org/b/isbn/9780135957059-L.jpg?default=false',
    accent_color: '#ea580c',
    featured: false,
    rating_avg: 4.9,
    rating_count: 1,
    synopsis: 'Edición vigésimo aniversario del clásico de desarrollo de software sobre ortogonalidad, automatización y responsabilidad profesional.',
    excerpt: 'TEMA 1: FILOSOFÍA PRAGMÁTICA\n\nConceptos fundacionales como DRY, diseño ortogonal y prototipos trazadores muestran cómo construir software adaptable y duradero.'
  },
  {
    id: 13,
    title: 'Pedro Páramo',
    author: 'Juan Rulfo',
    genre: 'Clásicos',
    mood_tags: ['mágico', 'nostálgico', 'enigmático'],
    price: 11990,
    original_price: null,
    format: 'Ambos',
    isbn: '9780802133908',
    pages: 136,
    publisher: 'Grove Press / RM',
    year: 1955,
    language: 'Español',
    stock: 16,
    cover_url: 'https://covers.openlibrary.org/b/isbn/9780802133908-L.jpg?default=false',
    accent_color: '#78716c',
    featured: false,
    rating_avg: 4.8,
    rating_count: 1,
    synopsis: 'Juan Preciado viaja al ardiente pueblo de Comala para reclamar lo que le pertenece a su padre, descubriendo un territorio de murmullos.',
    excerpt: 'ESTUDIO INTRODUCTORIO: LOS MURMULLOS DE COMALA\n\nCon una prosa elíptica y musical, Rulfo fragmenta la cronología para que las propias voces del pueblo reconstruyan la historia de la Media Luna.'
  },
  {
    id: 14,
    title: 'Neuromante',
    author: 'William Gibson',
    genre: 'Ciencia Ficción',
    mood_tags: ['futurista', 'oscuro', 'intenso'],
    price: 16990,
    original_price: 19500,
    format: 'Ambos',
    isbn: '9780441569595',
    pages: 320,
    publisher: 'Ace / Minotauro',
    year: 1984,
    language: 'Español',
    stock: 2,
    cover_url: 'https://covers.openlibrary.org/b/isbn/9780441569595-L.jpg?default=false',
    accent_color: '#06b6d4',
    featured: false,
    rating_avg: 4.6,
    rating_count: 1,
    synopsis: 'La novela fundacional del cyberpunk: Case, un hacker desahuciado en Chiba City, recibe una última oferta para infiltrarse en la matriz.',
    excerpt: 'PARTE UNO: BLUES DE CHIBA CITY\n\nCase ya no puede proyectar su conciencia dentro de la matriz global de datos, hasta que Molly Millions le propone una misión imposible.'
  },
  {
    id: 15,
    title: 'El infinito en un junco',
    author: 'Irene Vallejo',
    genre: 'Ensayo',
    mood_tags: ['luminoso', 'nostálgico', 'curioso'],
    price: 22490,
    original_price: 24990,
    format: 'Ambos',
    isbn: '9788417860790',
    pages: 452,
    publisher: 'Siruela',
    year: 2019,
    language: 'Español',
    stock: 13,
    cover_url: 'https://covers.openlibrary.org/b/isbn/9788417860790-L.jpg?default=false',
    accent_color: '#d97706',
    featured: true,
    rating_avg: 4.9,
    rating_count: 1,
    synopsis: 'Un ensayo apasionante sobre la invención de los libros en el mundo antiguo, desde Alejandría hasta las librerías clandestinas.',
    excerpt: 'PRÓLOGO EN ALEJANDRÍA\n\nCon el pulso de una novela de aventuras y el rigor de la filología clásica, esta obra celebra el milagro cotidiano de leer.'
  },
  {
    id: 16,
    title: 'Meditaciones',
    author: 'Marco Aurelio',
    genre: 'Filosofía',
    mood_tags: ['reflexivo', 'sereno', 'estoico'],
    price: 11490,
    original_price: null,
    format: 'Ambos',
    isbn: '9780140449334',
    pages: 256,
    publisher: 'Penguin Classics / Gredos',
    year: 180,
    language: 'Español',
    stock: 25,
    cover_url: 'https://covers.openlibrary.org/b/isbn/9780140449334-L.jpg?default=false',
    accent_color: '#a16207',
    featured: false,
    rating_avg: 4.9,
    rating_count: 1,
    synopsis: 'El diario filosófico privado del emperador romano Marco Aurelio con reflexiones atemporales sobre la serenidad y el deber.',
    excerpt: 'LIBRO I Y II\n\nEl cuaderno íntimo que Marco Aurelio escribió en campañas militares para recordarse la distinción entre lo que depende de nuestra voluntad y lo externo.'
  },
  {
    id: 17,
    title: 'Estructura e interpretación de programas de computadora',
    author: 'Harold Abelson & Gerald Jay Sussman',
    genre: 'Tecnología',
    mood_tags: ['riguroso', 'intelectual', 'científico'],
    price: 38990,
    original_price: null,
    format: 'E-book',
    isbn: '9780262510875',
    pages: 657,
    publisher: 'MIT Press',
    year: 1996,
    language: 'Español',
    stock: 99,
    cover_url: 'https://covers.openlibrary.org/b/isbn/9780262510875-L.jpg?default=false',
    accent_color: '#7c3aed',
    featured: false,
    rating_avg: 4.9,
    rating_count: 1,
    synopsis: 'El legendario libro del MIT: una exploración profunda de la abstracción computacional, recursión y diseño de lenguajes.',
    excerpt: 'PREFACIO — La Ciencia de la Abstracción\n\nA través de procedimientos de orden superior y flujos diferidos, Abelson y Sussman muestran cómo nacen los intérpretes.'
  },
  {
    id: 18,
    title: 'La mano izquierda de la oscuridad',
    author: 'Ursula K. Le Guin',
    genre: 'Ciencia Ficción',
    mood_tags: ['reflexivo', 'poético', 'épico'],
    price: 17490,
    original_price: 20490,
    format: 'Ambos',
    isbn: '9780441478125',
    pages: 304,
    publisher: 'Ace / Minotauro',
    year: 1969,
    language: 'Español',
    stock: 8,
    cover_url: 'https://covers.openlibrary.org/b/isbn/9780441478125-L.jpg?default=false',
    accent_color: '#0ea5e9',
    featured: false,
    rating_avg: 4.8,
    rating_count: 1,
    synopsis: 'Un enviado diplomático llega al helado planeta Gueden emprendiendo una travesía transformadora por los glaciares.',
    excerpt: 'CAPÍTULO 1: DESFILE EN ERHENRANG\n\n"La luz es la mano izquierda de la oscuridad..." Así inicia el informe de Genly Ai en el planeta Invierno.'
  }
];

function createInitialDb(): DemoDb {
  const daysAgo = (days: number) => {
    const d = new Date(Date.now() - days * 86400000);
    return d.toISOString();
  };

  return {
    users: [
      { id: 1, name: 'Sofía Valdivia', email: 'lector@estanteria.cl', password: 'Lector123!', role: 'customer' },
      { id: 2, name: 'Mateo Borges', email: 'admin@estanteria.cl', password: 'Admin123!', role: 'admin' }
    ],
    books: INITIAL_BOOKS,
    reviews: [
      { id: 1, book_id: 1, user_id: 1, user_name: 'Sofía Valdivia', rating: 5, comment: 'Una obra hipnótica con edición impecable.', created_at: daysAgo(12) },
      { id: 2, book_id: 2, user_id: 1, user_name: 'Sofía Valdivia', rating: 5, comment: 'Construcción de mundo insuperable.', created_at: daysAgo(9) },
      { id: 3, book_id: 7, user_id: 2, user_name: 'Mateo Borges', rating: 5, comment: 'Referencia obligada en sistemas distribuidos.', created_at: daysAgo(5) }
    ],
    orders: [
      {
        id: 1,
        order_number: 'EST-2026-1041',
        user_id: 1,
        subtotal: 38980,
        discount: 0,
        shipping_cost: 3990,
        total: 42970,
        delivery_method: 'domicilio',
        payment_method: 'tarjeta',
        shipping_address: { fullName: 'Sofía Valdivia', street: 'Av. Providencia 1420', city: 'Santiago', region: 'Metropolitana', phone: '+56 9 8432 1100' },
        status: 'Entregado',
        created_at: daysAgo(14),
        customer_name: 'Sofía Valdivia',
        customer_email: 'lector@estanteria.cl',
        items: [
          { id: 1, order_id: 1, book_id: 1, title: 'Cien años de soledad', author: 'Gabriel García Márquez', cover_url: INITIAL_BOOKS[0].cover_url, format: 'Físico', quantity: 1, unit_price: 18990, ebook_token: null },
          { id: 2, order_id: 1, book_id: 4, title: 'Sapiens: De animales a dioses', author: 'Yuval Noah Harari', cover_url: INITIAL_BOOKS[3].cover_url, format: 'E-book', quantity: 1, unit_price: 19990, ebook_token: 'EBOOK-SAPIENS-9842A' }
        ]
      },
      {
        id: 2,
        order_number: 'EST-2026-1088',
        user_id: 1,
        subtotal: 44480,
        discount: 4448,
        shipping_cost: 0,
        total: 40032,
        delivery_method: 'retiro',
        payment_method: 'transferencia',
        shipping_address: { fullName: 'Sofía Valdivia', street: 'Casa Central - Barrio Lastarria 288', city: 'Santiago', region: 'Metropolitana', phone: '+56 9 8432 1100' },
        status: 'En camino',
        created_at: daysAgo(3),
        customer_name: 'Sofía Valdivia',
        customer_email: 'lector@estanteria.cl',
        items: [
          { id: 3, order_id: 2, book_id: 2, title: 'Dune', author: 'Frank Herbert', cover_url: INITIAL_BOOKS[1].cover_url, format: 'Físico', quantity: 1, unit_price: 21990, ebook_token: null },
          { id: 4, order_id: 2, book_id: 15, title: 'El infinito en un junco', author: 'Irene Vallejo', cover_url: INITIAL_BOOKS[14].cover_url, format: 'E-book', quantity: 1, unit_price: 22490, ebook_token: 'EBOOK-JUNCO-7721B' }
        ]
      },
      {
        id: 3,
        order_number: 'EST-2026-1102',
        user_id: 2,
        subtotal: 77980,
        discount: 7798,
        shipping_cost: 0,
        total: 70182,
        delivery_method: 'retiro',
        payment_method: 'tarjeta',
        shipping_address: { fullName: 'Mateo Borges', street: 'Sucursal Providencia', city: 'Santiago', region: 'Metropolitana', phone: '+56 9 7711 2233' },
        status: 'Entregado',
        created_at: daysAgo(7),
        customer_name: 'Mateo Borges',
        customer_email: 'admin@estanteria.cl',
        items: [
          { id: 5, order_id: 3, book_id: 3, title: 'Clean Code', author: 'Robert C. Martin', cover_url: INITIAL_BOOKS[2].cover_url, format: 'Físico', quantity: 1, unit_price: 34990, ebook_token: null },
          { id: 6, order_id: 3, book_id: 7, title: 'Designing Data-Intensive Applications', author: 'Martin Kleppmann', cover_url: INITIAL_BOOKS[6].cover_url, format: 'Físico', quantity: 1, unit_price: 42990, ebook_token: null }
        ]
      }
    ],
    carts: [],
    nextIds: { user: 3, book: 19, review: 4, order: 4, orderItem: 7 }
  };
}

function loadDb(): DemoDb {
  try {
    const raw = localStorage.getItem(DEMO_DB_KEY);
    if (raw) return JSON.parse(raw) as DemoDb;
  } catch {
    // reset
  }
  const initial = createInitialDb();
  localStorage.setItem(DEMO_DB_KEY, JSON.stringify(initial));
  return initial;
}

function saveDb(db: DemoDb) {
  localStorage.setItem(DEMO_DB_KEY, JSON.stringify(db));
}

function parseToken(token: string | null, db: DemoDb): DemoUserRecord | null {
  if (!token || !token.startsWith('demo-token-')) return null;
  const id = Number(token.replace('demo-token-', ''));
  return db.users.find((u) => u.id === id) || null;
}

export function buildDemoEbookContent(orderNumber: string, itemId: number, userName: string, userEmail: string): { filename: string; content: string } | null {
  const db = loadDb();
  const order = db.orders.find((o) => o.order_number === orderNumber);
  const item = order?.items?.find((i) => i.id === itemId);
  if (!order || !item) return null;
  const book = item.book_id ? db.books.find((b) => b.id === item.book_id) : null;
  const content = [
    '====================================================================',
    '                    LA ESTANTERÍA INFINITA — EDICIÓN DIGITAL',
    '====================================================================',
    `Título:        ${item.title}`,
    `Autor:         ${item.author}`,
    `ISBN:          ${book?.isbn || 'N/A'}`,
    `Editorial:     ${book?.publisher || 'Editorial Infinita'}`,
    `Licencia:      ${item.ebook_token || 'EBOOK-DEMO'}`,
    `Titular:       ${userName} (${userEmail})`,
    `Pedido:        ${order.order_number}`,
    '====================================================================',
    '',
    'SINOPSIS',
    '--------',
    book?.synopsis || '',
    '',
    'VISTA DE LECTURA DIGITAL',
    '------------------------',
    book?.excerpt || 'Edición digital autorizada.'
  ].join('\n');

  const safeSlug = item.title.toLowerCase().replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '');
  return { filename: `${safeSlug}-ebook.txt`, content };
}

export async function demoRequest<T>(
  path: string,
  options: RequestInit = {},
  token: string | null = null
): Promise<T> {
  const db = loadDb();
  const method = (options.method || 'GET').toUpperCase();
  const body = options.body ? JSON.parse(String(options.body)) : {};
  const [pathname, queryStr] = path.split('?');
  const params = new URLSearchParams(queryStr || '');
  const currentUser = parseToken(token, db);

  // AUTH
  if (pathname === '/auth/login' && method === 'POST') {
    const email = String(body.email || '').trim().toLowerCase();
    const u = db.users.find((x) => x.email === email && x.password === body.password);
    if (!u) throw new Error('Credenciales incorrectas.');
    const user: User = { id: u.id, name: u.name, email: u.email, role: u.role };
    return { user, token: `demo-token-${u.id}` } as T;
  }

  if (pathname === '/auth/register' && method === 'POST') {
    const email = String(body.email || '').trim().toLowerCase();
    if (db.users.some((x) => x.email === email)) throw new Error('Ya existe una cuenta registrada con ese correo.');
    const newUser: DemoUserRecord = {
      id: db.nextIds.user++,
      name: String(body.name || '').trim(),
      email,
      password: String(body.password || ''),
      role: 'customer'
    };
    db.users.push(newUser);
    saveDb(db);
    const user: User = { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role };
    return { user, token: `demo-token-${user.id}` } as T;
  }

  if (pathname === '/auth/me' && method === 'GET') {
    if (!currentUser) throw new Error('Sesión inválida o expirada.');
    const user: User = { id: currentUser.id, name: currentUser.name, email: currentUser.email, role: currentUser.role };
    return { user } as T;
  }

  // BOOKS AUTOCOMPLETE
  if (pathname === '/books/autocomplete' && method === 'GET') {
    const q = (params.get('q') || '').trim().toLowerCase();
    if (!q) return { suggestions: [] } as T;
    const suggestions = db.books
      .filter((b) =>
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.genre.toLowerCase().includes(q) ||
        b.isbn.includes(q)
      )
      .slice(0, 7);
    return { suggestions } as T;
  }

  // BOOKS LIST / CREATE
  if (pathname === '/books' && method === 'GET') {
    const page = Math.max(1, parseInt(params.get('page') || '1', 10));
    const limit = Math.min(50, Math.max(1, parseInt(params.get('limit') || '8', 10)));
    const genre = params.get('genre') || '';
    const format = params.get('format') || '';
    const inStock = params.get('inStock') === 'true';
    const minPrice = params.get('minPrice');
    const maxPrice = params.get('maxPrice');
    const mood = (params.get('mood') || '').toLowerCase();
    const q = (params.get('q') || '').trim().toLowerCase();
    const sort = params.get('sort') || 'featured';

    let list = [...db.books];
    if (genre && genre !== 'Todos') list = list.filter((b) => b.genre === genre);
    if (format && format !== 'Todos') list = list.filter((b) => b.format === format || b.format === 'Ambos');
    if (inStock) list = list.filter((b) => b.stock > 0 || b.format === 'E-book');
    if (minPrice) list = list.filter((b) => b.price >= Number(minPrice));
    if (maxPrice) list = list.filter((b) => b.price <= Number(maxPrice));
    if (mood) list = list.filter((b) => b.mood_tags.some((t) => t.toLowerCase().includes(mood)));
    if (q) {
      list = list.filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          b.author.toLowerCase().includes(q) ||
          b.genre.toLowerCase().includes(q) ||
          b.synopsis.toLowerCase().includes(q) ||
          b.isbn.includes(q)
      );
    }

    if (sort === 'price_asc') list.sort((a, b) => a.price - b.price);
    else if (sort === 'price_desc') list.sort((a, b) => b.price - a.price);
    else if (sort === 'rating') list.sort((a, b) => b.rating_avg - a.rating_avg);
    else if (sort === 'newest') list.sort((a, b) => b.year - a.year || b.id - a.id);
    else list.sort((a, b) => Number(b.featured) - Number(a.featured) || b.rating_avg - a.rating_avg);

    const genres = Array.from(new Set(db.books.map((b) => b.genre))).sort();
    const offset = (page - 1) * limit;
    const items = list.slice(offset, offset + limit);
    return {
      items,
      total: list.length,
      page,
      limit,
      hasMore: offset + items.length < list.length,
      genres
    } as T;
  }

  if (pathname === '/books' && method === 'POST') {
    if (!currentUser || currentUser.role !== 'admin') throw new Error('Acceso restringido a administradores.');
    const moodTags = Array.isArray(body.mood_tags)
      ? body.mood_tags
      : String(body.mood_tags || '').split(',').map((s: string) => s.trim().toLowerCase()).filter(Boolean);
    const created: Book = {
      id: db.nextIds.book++,
      title: String(body.title).trim(),
      author: String(body.author).trim(),
      genre: String(body.genre).trim(),
      mood_tags: moodTags,
      price: Number(body.price),
      original_price: body.original_price ? Number(body.original_price) : null,
      format: body.format || 'Ambos',
      isbn: String(body.isbn).trim(),
      pages: Number(body.pages || 280),
      publisher: body.publisher || 'Editorial Infinita',
      year: Number(body.year || 2026),
      language: body.language || 'Español',
      stock: Number(body.stock ?? 10),
      cover_url: body.cover_url?.trim() || `https://covers.openlibrary.org/b/isbn/${encodeURIComponent(String(body.isbn).trim())}-L.jpg?default=false`,
      accent_color: body.accent_color || '#d97706',
      synopsis: body.synopsis || 'Obra seleccionada del catálogo de La Estantería Infinita.',
      excerpt: body.excerpt || 'Vista previa editorial disponible próximamente.',
      rating_avg: 4.8,
      rating_count: 0,
      featured: Boolean(body.featured)
    };
    db.books.push(created);
    saveDb(db);
    return { book: created } as T;
  }

  const bookReviewMatch = pathname.match(/^\/books\/(\d+)\/reviews$/);
  if (bookReviewMatch && method === 'POST') {
    if (!currentUser) throw new Error('Autenticación requerida.');
    const bookId = Number(bookReviewMatch[1]);
    const book = db.books.find((b) => b.id === bookId);
    if (!book) throw new Error('Libro no encontrado.');
    const review: Review = {
      id: db.nextIds.review++,
      book_id: bookId,
      user_id: currentUser.id,
      user_name: currentUser.name,
      rating: Number(body.rating),
      comment: String(body.comment).trim(),
      created_at: new Date().toISOString()
    };
    db.reviews.unshift(review);
    const bookReviews = db.reviews.filter((r) => r.book_id === bookId);
    const avg = bookReviews.reduce((s, r) => s + r.rating, 0) / bookReviews.length;
    book.rating_avg = Number(avg.toFixed(2));
    book.rating_count = bookReviews.length;
    saveDb(db);
    return { review, rating_avg: book.rating_avg, rating_count: book.rating_count } as T;
  }

  const bookIdMatch = pathname.match(/^\/books\/(\d+)$/);
  if (bookIdMatch) {
    const id = Number(bookIdMatch[1]);
    const idx = db.books.findIndex((b) => b.id === id);
    if (idx < 0) throw new Error('Libro no encontrado.');

    if (method === 'GET') {
      const book = db.books[idx];
      const reviews = db.reviews.filter((r) => r.book_id === id);
      const sameGenre = db.books.filter((b) => b.id !== id && b.genre === book.genre);
      const others = db.books.filter((b) => b.id !== id && b.genre !== book.genre);
      const similar = [...sameGenre, ...others].slice(0, 4);
      return { book, reviews, similar } as T;
    }
    if (method === 'PUT') {
      if (!currentUser || currentUser.role !== 'admin') throw new Error('Acceso restringido a administradores.');
      const existing = db.books[idx];
      const moodTags =
        body.mood_tags === undefined
          ? existing.mood_tags
          : Array.isArray(body.mood_tags)
          ? body.mood_tags
          : String(body.mood_tags).split(',').map((s: string) => s.trim().toLowerCase()).filter(Boolean);
      db.books[idx] = { ...existing, ...body, mood_tags: moodTags, id };
      saveDb(db);
      return { book: db.books[idx] } as T;
    }
    if (method === 'DELETE') {
      if (!currentUser || currentUser.role !== 'admin') throw new Error('Acceso restringido a administradores.');
      db.books.splice(idx, 1);
      saveDb(db);
      return { deleted: true, id } as T;
    }
  }

  // CART
  if (pathname === '/cart') {
    if (!currentUser) throw new Error('Autenticación requerida.');
    if (method === 'GET') {
      const items = db.carts
        .filter((c) => c.userId === currentUser.id)
        .map((c) => {
          const b = db.books.find((bk) => bk.id === c.bookId);
          if (!b) return null;
          return {
            bookId: b.id,
            format: c.format,
            quantity: c.quantity,
            title: b.title,
            author: b.author,
            price: b.price,
            coverUrl: b.cover_url,
            accentColor: b.accent_color,
            stock: b.stock,
            availableFormat: b.format
          };
        })
        .filter(Boolean);
      return { items } as T;
    }
    if (method === 'PUT') {
      db.carts = db.carts.filter((c) => c.userId !== currentUser.id);
      for (const it of body.items || []) {
        db.carts.push({
          userId: currentUser.id,
          bookId: Number(it.bookId),
          format: it.format === 'E-book' ? 'E-book' : 'Físico',
          quantity: Math.max(1, Number(it.quantity || 1))
        });
      }
      saveDb(db);
      return { items: [] } as T;
    }
    if (method === 'DELETE') {
      db.carts = db.carts.filter((c) => c.userId !== currentUser.id);
      saveDb(db);
      return { items: [] } as T;
    }
  }

  // ORDERS
  if (pathname === '/orders' && method === 'POST') {
    if (!currentUser) throw new Error('Autenticación requerida.');
    const items = Array.isArray(body.items) ? body.items : [];
    const orderId = db.nextIds.order++;
    const resolved = items.map((raw: { bookId: number; format: CartFormat; quantity: number }) => {
      const b = db.books.find((bk) => bk.id === Number(raw.bookId));
      if (!b) throw new Error('Libro no encontrado.');
      const format: CartFormat = raw.format === 'E-book' ? 'E-book' : 'Físico';
      const qty = Math.max(1, Number(raw.quantity || 1));
      if (format === 'Físico' && b.stock < qty) throw new Error(`Stock insuficiente para "${b.title}".`);
      if (format === 'Físico') b.stock -= qty;
      const unitPrice = format === 'E-book' ? Math.round(b.price * 0.78) : b.price;
      return {
        id: db.nextIds.orderItem++,
        order_id: orderId,
        book_id: b.id,
        title: b.title,
        author: b.author,
        cover_url: b.cover_url,
        format,
        quantity: qty,
        unit_price: unitPrice,
        ebook_token: format === 'E-book' ? `EBOOK-${b.id}-${Math.random().toString(36).slice(2, 8).toUpperCase()}` : null
      };
    });

    const subtotal = resolved.reduce((s: number, i: { unit_price: number; quantity: number }) => s + i.unit_price * i.quantity, 0);
    const totalCount = resolved.reduce((s: number, i: { quantity: number }) => s + i.quantity, 0);
    const rate = totalCount >= 5 ? 0.15 : totalCount >= 3 || subtotal >= 55000 ? 0.1 : 0;
    const discount = Math.round(subtotal * rate);
    const hasPhysical = resolved.some((i: { format: CartFormat }) => i.format === 'Físico');
    const shippingCost = body.deliveryMethod === 'domicilio' && hasPhysical && subtotal - discount < 35000 ? 3990 : 0;

    const newOrder: Order = {
      id: orderId,
      order_number: `EST-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      user_id: currentUser.id,
      subtotal,
      discount,
      shipping_cost: shippingCost,
      total: subtotal - discount + shippingCost,
      delivery_method: body.deliveryMethod || 'domicilio',
      payment_method: body.paymentMethod || 'tarjeta',
      shipping_address: body.shippingAddress,
      status: resolved.every((i: { format: CartFormat }) => i.format === 'E-book') ? 'Entregado' : 'Procesando',
      created_at: new Date().toISOString(),
      customer_name: currentUser.name,
      customer_email: currentUser.email,
      items: resolved
    };

    db.orders.unshift(newOrder);
    db.carts = db.carts.filter((c) => c.userId !== currentUser.id);
    saveDb(db);
    return { order: newOrder } as T;
  }

  if (pathname === '/orders/mine' && method === 'GET') {
    if (!currentUser) throw new Error('Autenticación requerida.');
    const orders = db.orders.filter((o) => o.user_id === currentUser.id);
    return { orders } as T;
  }

  // ADMIN
  if (pathname === '/admin/metrics' && method === 'GET') {
    if (!currentUser || currentUser.role !== 'admin') throw new Error('Acceso restringido.');
    const totalRevenue = db.orders.reduce((s, o) => s + o.total, 0);
    const totalOrders = db.orders.length;
    const avgOrderValue = totalOrders ? Math.round(totalRevenue / totalOrders) : 0;
    const lowStockBooks = db.books.filter((b) => b.format !== 'E-book' && b.stock <= 5).sort((a, b) => a.stock - b.stock);

    const sellerMap = new Map<string, { bookId: number; title: string; author: string; unitsSold: number; revenue: number }>();
    const genreMap = new Map<string, { genre: string; units: number; revenue: number }>();
    const dayMap = new Map<string, { date: string; orders: number; revenue: number }>();

    for (const o of db.orders) {
      const dateKey = o.created_at.slice(0, 10);
      const dayEntry = dayMap.get(dateKey) || { date: dateKey, orders: 0, revenue: 0 };
      dayEntry.orders += 1;
      dayEntry.revenue += o.total;
      dayMap.set(dateKey, dayEntry);

      for (const it of o.items || []) {
        const sEntry = sellerMap.get(it.title) || {
          bookId: it.book_id || 0,
          title: it.title,
          author: it.author,
          unitsSold: 0,
          revenue: 0
        };
        sEntry.unitsSold += it.quantity;
        sEntry.revenue += it.unit_price * it.quantity;
        sellerMap.set(it.title, sEntry);

        const book = db.books.find((b) => b.id === it.book_id);
        const genre = book?.genre || 'Otros';
        const gEntry = genreMap.get(genre) || { genre, units: 0, revenue: 0 };
        gEntry.units += it.quantity;
        gEntry.revenue += it.unit_price * it.quantity;
        genreMap.set(genre, gEntry);
      }
    }

    const metrics: AdminMetrics = {
      summary: {
        totalRevenue,
        totalOrders,
        avgOrderValue,
        totalBooks: db.books.length,
        totalUnits: db.books.reduce((s, b) => s + b.stock, 0),
        lowStockCount: lowStockBooks.length
      },
      lowStockBooks: lowStockBooks.map((b) => ({
        id: b.id,
        title: b.title,
        author: b.author,
        genre: b.genre,
        stock: b.stock,
        price: b.price,
        format: b.format
      })),
      bestSellers: Array.from(sellerMap.values()).sort((a, b) => b.unitsSold - a.unitsSold).slice(0, 6),
      salesByGenre: Array.from(genreMap.values()).sort((a, b) => b.revenue - a.revenue),
      salesTimeline: Array.from(dayMap.values()).sort((a, b) => a.date.localeCompare(b.date)),
      recentOrders: db.orders.slice(0, 15)
    };
    return metrics as T;
  }

  const orderStatusMatch = pathname.match(/^\/admin\/orders\/(\d+)\/status$/);
  if (orderStatusMatch && method === 'PATCH') {
    if (!currentUser || currentUser.role !== 'admin') throw new Error('Acceso restringido.');
    const id = Number(orderStatusMatch[1]);
    const ord = db.orders.find((o) => o.id === id);
    if (!ord) throw new Error('Pedido no encontrado.');
    ord.status = body.status;
    saveDb(db);
    return { order: ord } as T;
  }

  throw new Error(`Endpoint demo no soportado: ${method} ${pathname}`);
}
