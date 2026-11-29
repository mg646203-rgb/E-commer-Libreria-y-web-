import bcrypt from 'bcryptjs';
import { db, initSchema } from './database.js';

export const SEED_BOOKS = [
  {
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
    featured: 1,
    rating_avg: 4.9,
    rating_count: 3,
    synopsis: 'La saga monumental de la familia Buendía a lo largo de siete generaciones en el mítico pueblo de Macondo, donde lo cotidiano y lo prodigioso conviven en un tiempo circular.',
    excerpt: 'CAPÍTULO I — Nota Editorial de Lectura\n\nEn el umbral de Macondo, un pueblo fundado junto a un río de aguas diáfanas y piedras pulidas como huevos prehistóricos, la memoria se entrelaza con la leyenda. En estas primeras páginas el lector conoce a José Arcadio Buendía, un patriarca fascinado por los inventos que los gitanos traen cada marzo al son de pífanos y timbales.\n\nLo que comienza como una aldea de veinte casas de barro y cañabrava pronto se convierte en un espejo del continente entero: un territorio donde los imanes despiertan la codicia por la ciencia, los telescopios prometen descifrar el cielo y cada objeto cotidiano guarda el peso de un destino anunciado.\n\nEsta edición conmemorativa ofrece notas de contexto histórico sobre el realismo mágico latinoamericano y un árbol genealógico interactivo para acompañar el viaje por la estirpe de los Buendía.'
  },
  {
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
    featured: 1,
    rating_avg: 4.9,
    rating_count: 2,
    synopsis: 'En el desértico planeta Arrakis, única fuente de la valiosa especia melange, el joven Paul Atreides debe sobrevivir a la traición política y asumir un destino que transformará el universo.',
    excerpt: 'LIBRO PRIMERO: DUNE — Vista Previa\n\nAntes de que las naves de la Cofradía Espacial desciendan sobre el desierto rojo de Arrakis, el frío océano de Caladan despide a la Casa Atreides. En las cámaras de piedra del castillo ancestral, una prueba silenciosa aguarda al joven Paul: medir el dominio de la mente humana frente al miedo y al dolor.\n\nMientras el duque Leto prepara la transición de poder sobre el planeta más hostil y codiciado del Imperio, las intrigas de los Harkonnen, las profecías sembradas por la hermandad Bene Gesserit y la ecología implacable de los gusanos de arena convergen en un equilibrio frágil.\n\nIncluye glosario del Imperio, mapa topográfico de Arrakeen y apéndice ecológico de Pardot Kynes.'
  },
  {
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
    featured: 1,
    rating_avg: 4.7,
    rating_count: 2,
    synopsis: 'Manual esencial de artesanía de software que enseña a escribir código legible, mantenible y elegante mediante principios sólidos, refactorización continua y disciplina profesional.',
    excerpt: 'CAPÍTULO 1: CÓDIGO LIMPIO — Guía de Apertura\n\nTodo equipo de ingeniería reconoce el momento en que una base de código empieza a frenar cada nueva funcionalidad. La diferencia entre un prototipo apresurado y un sistema longevo reside en la claridad de sus nombres, la brevedad de sus funciones y el respeto por la intención del lector.\n\nEn este capítulo introductorio se analizan las consecuencias reales de la deuda técnica, la regla del boy scout ("deja el código más limpio de como lo encontraste") y las definiciones de código limpio propuestas por arquitectos veteranos de la industria.\n\nLos siguientes capítulos abordan nombres significativos, manejo de errores sin ruido visual, pruebas unitarias limpias y estudios de caso paso a paso.'
  },
  {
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
    featured: 1,
    rating_avg: 4.8,
    rating_count: 2,
    synopsis: 'Un recorrido audaz por la historia de la humanidad, desde los primeros homínidos hasta las revoluciones cognitiva, agrícola y científica que moldearon el mundo contemporáneo.',
    excerpt: 'PARTE I: LA REVOLUCIÓN COGNITIVA — Fragmento de Introducción\n\nHace unos setenta mil años, un primate sin rasgos físicos extraordinarios comenzó a formar redes de cooperación a gran escala. ¿Cómo logró el Homo sapiens pasar de ocupar un rincón discreto en África oriental a redefinir los ecosistemas de todo el planeta?\n\nLa clave radicó en una capacidad inédita: el lenguaje ficticio. Poder hablar de lo que no existe físicamente —mitos compartidos, leyes, monedas y naciones— permitió que miles de desconocidos colaboraran hacia metas comunes.\n\nA lo largo de esta primera sección se examina el encuentro entre especies humanas antiguas y el salto cultural que encendió nuestra historia.'
  },
  {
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
    featured: 0,
    rating_avg: 4.9,
    rating_count: 2,
    synopsis: 'En una sociedad vigilada por el Gran Hermano y la Policía del Pensamiento, Winston Smith intenta preservar su memoria individual y el derecho a la verdad en un Estado totalitario.',
    excerpt: 'PRIMERA PARTE — Nota de Lectura\n\nBajo un cielo frío de abril sobre Londres, capital de la Franja Aérea Uno, los ascensores fallan y las telepantallas vigilan cada gesto en los edificios grises de las Casas de la Victoria. Winston Smith trabaja en el Ministerio de la Verdad reescribiendo periódicos antiguos para que el pasado coincida siempre con el presente oficial.\n\nSin embargo, en un rincón fuera del alcance de la cámara, abre un cuaderno de papel crema y comienza a trazar palabras prohibidas: un acto mínimo de disidencia en un mundo donde la neolengua busca volver impensable toda rebelión.\n\nEsta edición incluye el apéndice sobre los principios de la neolengua y ensayo crítico contemporáneo.'
  },
  {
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
    featured: 1,
    rating_avg: 4.8,
    rating_count: 1,
    synopsis: 'Un proyecto secreto de radiocomunicación espacial desata el primer contacto con una civilización al borde del colapso orbital, poniendo en jaque la física y el futuro de la Tierra.',
    excerpt: 'PRÓLOGO DE LA EDICIÓN — El Umbral de Costa Roja\n\nEn las montañas del noreste de China, una antena parabólica apunta hacia el silencio cósmico en busca de vida inteligente. Décadas más tarde, el investigador en nanomateriales Wang Miao es convocado a una reunión de emergencia: físicos de primer nivel están abandonando sus experimentos tras descubrir que las leyes fundamentales de la materia parecen perder coherencia.\n\nLa única pista conecta un misterioso videojuego de realidad virtual —ambientado en un mundo caótico iluminado por tres soles impredecibles— con la historia oculta de la astrofísica Ye Wenjie.\n\nPremio Hugo a la Mejor Novela: un thriller científico de escala cósmica.'
  },
  {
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
    featured: 1,
    rating_avg: 5.0,
    rating_count: 2,
    synopsis: 'La referencia definitiva sobre arquitectura de sistemas distribuidos, bases de datos, replicación, consenso y procesamiento de flujos de datos a gran escala.',
    excerpt: 'CAPÍTULO 1: SISTEMAS FIABLES, ESCALABLES Y MANTENIBLES\n\nLas aplicaciones modernas ya no están limitadas únicamente por la velocidad de la CPU, sino por la cantidad, complejidad y velocidad de cambio de sus datos. Elegir entre motores de almacenamiento, colas de mensajes y cachés distribuidas exige comprender los compromisos subyacentes.\n\nEn esta primera unidad se definen con precisión tres pilares de ingeniería: fiabilidad ante fallos de hardware o humanos, escalabilidad medida en percentiles de latencia de cola, y mantenibilidad para que nuevos equipos evolucionen el sistema sin temor.\n\nIncluye diagramas de flujo, comparativas entre modelos relacionales y documentales y referencias académicas.'
  },
  {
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
    featured: 0,
    rating_avg: 4.9,
    rating_count: 1,
    synopsis: 'Un viaje inolvidable por quince mil millones de años de evolución cósmica, uniendo astronomía, historia de la ciencia y filosofía para celebrar nuestra conexión con las estrellas.',
    excerpt: 'CAPÍTULO I: EN LA ORILLA DEL OCÉANO CÓSMICO\n\nLa imaginación humana suele llevarnos a mundos que nunca existieron, pero la ciencia nos abre las puertas de un universo mucho más asombroso que cualquier mito. Desde la Biblioteca de Alejandría —donde Eratóstenes midió la circunferencia de la Tierra con una vara y una sombra— hasta las sondas Voyager viajando más allá de Saturno, cada descubrimiento es una carta de amor al conocimiento.\n\nCarl Sagan invita al lector a mirar el cielo nocturno no como un telón lejano, sino como nuestro hogar de origen: los elementos pesados que forman nuestras manos nacieron en el corazón de estrellas antiguas.'
  },
  {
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
    featured: 1,
    rating_avg: 4.9,
    rating_count: 2,
    synopsis: 'Colección cumbre de relatos breves que exploran bibliotecas infinitas, laberintos temporales, espejos y enciclopedias imaginarias con precisión matemática y asombro filosófico.',
    excerpt: 'PRÓLOGO DE LECTURA: EL LABERINTO Y LA BIBLIOTECA\n\nPocas obras del siglo XX concentran tanta densidad metafísica en tan pocas páginas. En estos relatos —entre ellos "Tlön, Uqbar, Orbis Tertius", "El jardín de senderos que se bifurcan" y "La biblioteca de Babel"—, Borges transforma la reseña bibliográfica, la novela policial y el tratado teológico en formas puras de narrativa fantástica.\n\nCada cuento plantea un universo regido por una idea vertiginosa: un libro cuyas páginas se multiplican al infinito, un hombre incapaz de olvidar un solo instante percibido, o un universo hexagonal que contiene todos los libros posibles.\n\nLectura indispensable para amantes de las arquitecturas literarias.'
  },
  {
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
    featured: 0,
    rating_avg: 4.7,
    rating_count: 1,
    synopsis: 'Una antinovela lúdica y deslumbrante que sigue a Horacio Oliveira entre el París bohemio del Club de la Serpiente y el Buenos Aires de la melancolía, con múltiples órdenes de lectura.',
    excerpt: 'TABLERO DE DIRECCIÓN — Cómo recorrer este libro\n\nA su manera, este libro es muchos libros, pero sobre todo es dos libros: el lector puede recorrerlo de forma lineal hasta el capítulo 56, o bien aceptar la invitación del tablero de dirección y saltar de un fragmento a otro siguiendo una secuencia alterna que mezcla narrativa, recortes de prensa y reflexiones estéticas de Morelli.\n\nEntre cafés brumosos a orillas del Sena, discos de jazz y encuentros fortuitos con la Maga, Cortázar dinamita las convenciones del relato tradicional para convertir la lectura en un juego participativo.\n\nIncluye guía de capítulos prescindibles y notas críticas.'
  },
  {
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
    featured: 0,
    rating_avg: 4.6,
    rating_count: 1,
    synopsis: 'El testamento intelectual de Stephen Hawking, donde aborda con claridad y humor diez cuestiones esenciales sobre el origen del universo, los agujeros negros y el futuro humano.',
    excerpt: 'INTRODUCCIÓN: ¿POR QUÉ DEBEMOS HACERNOS GRANDES PREGUNTAS?\n\nA lo largo de su carrera en Cambridge, Stephen Hawking recibió miles de cartas de lectores curiosos por saber cómo empezó el tiempo, si es posible viajar hacia el pasado o qué papel jugará la inteligencia artificial en nuestro siglo.\n\nEn este volumen póstumo, reunido a partir de sus archivos personales y conferencias, el físico ofrece respuestas accesibles que prescinden de ecuaciones complejas para enfocarse en la intuición geométrica y en el optimismo científico.\n\nFormato digital optimizado con índice temático interactivo.'
  },
  {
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
    featured: 0,
    rating_avg: 4.9,
    rating_count: 1,
    synopsis: 'Edición vigésimo aniversario del clásico moderno de desarrollo de software: consejos atemporales sobre ortogonalidad, automatización, trazadoras y responsabilidad profesional.',
    excerpt: 'TEMA 1: ES TU VIDA — Filosofía Pragmática\n\nConvertirse en un programador pragmático comienza por asumir la propiedad intelectual de cada proyecto: no culpar al entorno ni resignarse a herramientas obsoletas, sino aprender continuamente y adaptar el flujo de trabajo al problema real.\n\nConceptos fundacionales como DRY (Don’t Repeat Yourself), diseño ortogonal y prototipos desechables muestran cómo evitar que un cambio menor en los requisitos rompa diez módulos distintos.\n\nActualizado para arquitecturas modernas, concurrencia y aprendizaje continuo.'
  },
  {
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
    featured: 0,
    rating_avg: 4.8,
    rating_count: 1,
    synopsis: 'Juan Preciado viaja al ardiente pueblo de Comala para reclamar lo que le pertenece a su padre, un cacique llamado Pedro Páramo, descubriendo un territorio habitado por murmullos y fantasmas.',
    excerpt: 'ESTUDIO INTRODUCTORIO: LOS MURMULLOS DE COMALA\n\nPocas novelas breves han transformado tanto la literatura en lengua española. Al descender por el camino polvoriento hacia Comala en el mes de agosto, el viajero percibe que el calor borra las fronteras entre los vivos y los recuerdos.\n\nCon una prosa seca, musical y elíptica, Juan Rulfo fragmenta la cronología para que sean las propias voces del pueblo quienes reconstruyan el ascenso y la caída del cacique de la Media Luna.\n\nEdición cuidada con cronología de la obra de Rulfo.'
  },
  {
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
    featured: 0,
    rating_avg: 4.6,
    rating_count: 1,
    synopsis: 'La novela fundacional del cyberpunk: Case, un vaquero de consola desahuciado en Chiba City, recibe una última oferta para infiltrarse en la matriz corporativa más protegida del ciberespacio.',
    excerpt: 'PARTE UNO: BLUES DE CHIBA CITY — Contexto de Apertura\n\nBajo un cielo iluminado por neones húmedos y anuncios holográficos, las calles de Night City reúnen traficantes de implantes neuronales, mercenarios y hackers exiliados del ciberespacio. Case ya no puede proyectar su conciencia dentro de la matriz global de datos, hasta que una misteriosa empleadora llamada Molly Millions le ofrece reparar su sistema nervioso a cambio de una misión imposible.\n\nPublicado en 1984, este libro acuñó nuestra imaginación visual sobre la red, la inteligencia artificial y las megacorporaciones.'
  },
  {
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
    featured: 1,
    rating_avg: 4.9,
    rating_count: 2,
    synopsis: 'Un ensayo apasionante sobre la invención de los libros en el mundo antiguo, desde los rollos de papiro de Alejandría hasta las librerías clandestinas que salvaron la memoria humana.',
    excerpt: 'PRÓLOGO EN ALEJANDRÍA — Fragmento de Bienvenida\n\nMucho antes de que existiera la imprenta o las pantallas digitales, emisarios a caballo recorrían las rutas del Mediterráneo buscando manuscritos raros para alimentar la Gran Biblioteca de Alejandría. Irene Vallejo narra la historia del libro como una aventura épica tejida con barro, cañas del Nilo, pergamino, imprentas y libreros valientes.\n\nCon el pulso de una novela de aventuras y el rigor de la filología clásica, esta obra celebra el milagro cotidiano de leer: conversar a través de los siglos con voces que siguen vivas.'
  },
  {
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
    featured: 0,
    rating_avg: 4.9,
    rating_count: 1,
    synopsis: 'El diario filosófico privado del emperador romano Marco Aurelio, escrito en campañas militares, con reflexiones atemporales sobre el deber, la serenidad y el dominio interior.',
    excerpt: 'LIBRO I Y II — Notas Privadas para Sí Mismo\n\n"Agradezco a mi abuelo Vero el buen carácter y la serenidad; a la reputación de mi padre, la modestia y el porte varonil..." Así comienza el cuaderno íntimo que Marco Aurelio jamás destinó a la imprenta.\n\nEn medio de las fronteras del Danubio, el emperador se recordaba cada mañana la brevedad de la vida, la distinción entre lo que depende de nuestra voluntad y lo que es externo, y la necesidad de actuar con justicia hacia la comunidad humana.\n\nTraducción anotada de dominio público con índice de aforismos.'
  },
  {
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
    featured: 0,
    rating_avg: 4.9,
    rating_count: 1,
    synopsis: 'El legendario "Libro del Mago" del MIT: una exploración profunda de la abstracción computacional, la recursión, los evaluadores metacirculares y el diseño de lenguajes.',
    excerpt: 'PREFACIO — La Ciencia de la Abstracción\n\nLa programación no consiste simplemente en instruir a una máquina paso a paso, sino en construir un lenguaje adecuado para expresar procesos complejos con elegancia. A través de procedimientos de orden superior, datos compuestos y flujos diferidos, Abelson y Sussman muestran cómo nacen los intérpretes y compiladores.\n\nEsta edición digital incluye ejercicios comentados sobre recursión lineal, árboles de expresión y evaluación perezosa.'
  },
  {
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
    featured: 0,
    rating_avg: 4.8,
    rating_count: 1,
    synopsis: 'Un enviado diplomático llega al helado planeta Gueden para persuadir a sus habitantes ambisexuales de unirse a una confederación interestelar, emprendiendo una travesía transformadora por los glaciares.',
    excerpt: 'CAPÍTULO 1: DESFILE EN ERHENRANG — Nota Introductoria\n\n"La luz es la mano izquierda de la oscuridad, y la oscuridad es la mano derecha de la luz." Con este proverbio de Karhide comienza el informe de Genly Ai, primer enviado humano en el planeta Invierno.\n\nAtrapado entre tensiones palaciegas y las sospechas de culturas que no conocen la guerra ni las divisiones binarias de género, Genly deberá cruzar la inmensa capa de hielo Gobrin junto a un aliado caído en desgracia para descubrir el verdadero sentido de la lealtad.\n\nGanadora de los premios Hugo y Nébula.'
  }
];

export function seedIfEmpty({ force = false } = {}) {
  initSchema();

  const existingCount = db.prepare('SELECT COUNT(*) AS count FROM books').get().count;
  if (existingCount > 0 && !force) {
    return { seeded: false, books: existingCount };
  }

  if (force) {
    db.exec('DELETE FROM order_items; DELETE FROM orders; DELETE FROM cart_items; DELETE FROM reviews; DELETE FROM books; DELETE FROM users;');
  }

  const insertUser = db.prepare(`
    INSERT INTO users (name, email, password_hash, role)
    VALUES (?, ?, ?, ?)
  `);

  const customerHash = bcrypt.hashSync('Lector123!', 10);
  const adminHash = bcrypt.hashSync('Admin123!', 10);

  const customerRes = insertUser.run('Sofía Valdivia', 'lector@estanteria.cl', customerHash, 'customer');
  const adminRes = insertUser.run('Mateo Borges', 'admin@estanteria.cl', adminHash, 'admin');

  const customerId = Number(customerRes.lastInsertRowid);
  const adminId = Number(adminRes.lastInsertRowid);

  const insertBook = db.prepare(`
    INSERT INTO books (
      title, author, genre, mood_tags, price, original_price, format, isbn,
      pages, publisher, year, language, stock, cover_url, accent_color,
      synopsis, excerpt, rating_avg, rating_count, featured
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const bookIds = [];
  for (const b of SEED_BOOKS) {
    const res = insertBook.run(
      b.title,
      b.author,
      b.genre,
      JSON.stringify(b.mood_tags),
      b.price,
      b.original_price,
      b.format,
      b.isbn,
      b.pages,
      b.publisher,
      b.year,
      b.language,
      b.stock,
      b.cover_url,
      b.accent_color,
      b.synopsis,
      b.excerpt,
      b.rating_avg,
      b.rating_count,
      b.featured
    );
    bookIds.push(Number(res.lastInsertRowid));
  }

  // Seed sample reviews
  const insertReview = db.prepare(`
    INSERT INTO reviews (book_id, user_id, user_name, rating, comment)
    VALUES (?, ?, ?, ?, ?)
  `);

  const sampleReviews = [
    [bookIds[0], customerId, 'Sofía Valdivia', 5, 'Una obra hipnótica. La edición tiene una tipografía impecable y el árbol genealógico ayuda muchísimo.'],
    [bookIds[0], adminId, 'Mateo Borges', 5, 'Cada relectura en Macondo revela detalles nuevos. Imprescindible en cualquier estantería.'],
    [bookIds[1], customerId, 'Sofía Valdivia', 5, 'Construcción de mundo insuperable. La mezcla de ecología, política y misticismo atrapa desde la página 1.'],
    [bookIds[2], adminId, 'Mateo Borges', 5, 'Cambió por completo la forma en que estructuro servicios y pruebas en equipo.'],
    [bookIds[3], customerId, 'Sofía Valdivia', 5, 'Fascinante de principio a fin. Te hace replantearte cómo funcionan el dinero, los mitos y la historia.'],
    [bookIds[4], customerId, 'Sofía Valdivia', 5, 'Más vigente que nunca. Cada capítulo deja pensando en el poder del lenguaje.'],
    [bookIds[6], adminId, 'Mateo Borges', 5, 'La biblia moderna de sistemas distribuidos. Clara, profunda y sin desperdicio.'],
    [bookIds[8], customerId, 'Sofía Valdivia', 5, 'Borges logra condensar universos enteros en cinco páginas. Joya absoluta.'],
    [bookIds[14], customerId, 'Sofía Valdivia', 5, 'Un homenaje emocionante a los libros, las bibliotecas y quienes los cuidaron durante siglos.']
  ];

  for (const r of sampleReviews) {
    insertReview.run(...r);
  }

  // Seed historical orders for analytics and customer order history
  const insertOrder = db.prepare(`
    INSERT INTO orders (
      order_number, user_id, subtotal, discount, shipping_cost, total,
      delivery_method, payment_method, shipping_address, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertOrderItem = db.prepare(`
    INSERT INTO order_items (
      order_id, book_id, title, author, cover_url, format, quantity, unit_price, ebook_token
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const order1 = insertOrder.run(
    'EST-2026-1041',
    customerId,
    38980,
    0,
    3990,
    42970,
    'domicilio',
    'tarjeta',
    JSON.stringify({ fullName: 'Sofía Valdivia', street: 'Av. Providencia 1420, Depto 502', city: 'Santiago', region: 'Metropolitana', phone: '+56 9 8432 1100' }),
    'Entregado',
    "datetime('now', '-18 days')"
  );
  // Fix created_at literal vs SQL expression by updating or using real ISO strings:
  db.prepare("UPDATE orders SET created_at = datetime('now', '-18 days') WHERE id = ?").run(Number(order1.lastInsertRowid));
  insertOrderItem.run(Number(order1.lastInsertRowid), bookIds[0], SEED_BOOKS[0].title, SEED_BOOKS[0].author, SEED_BOOKS[0].cover_url, 'Físico', 1, 18990, null);
  insertOrderItem.run(Number(order1.lastInsertRowid), bookIds[3], SEED_BOOKS[3].title, SEED_BOOKS[3].author, SEED_BOOKS[3].cover_url, 'E-book', 1, 19990, 'EBOOK-SAPIENS-9842A');

  const order2 = insertOrder.run(
    'EST-2026-1088',
    customerId,
    44480,
    4448,
    0,
    40032,
    'retiro',
    'transferencia',
    JSON.stringify({ fullName: 'Sofía Valdivia', street: 'Punto de Retiro Casa Central - Barrio Lastarria 288', city: 'Santiago', region: 'Metropolitana', phone: '+56 9 8432 1100' }),
    'En camino',
    "datetime('now', '-4 days')"
  );
  db.prepare("UPDATE orders SET created_at = datetime('now', '-4 days') WHERE id = ?").run(Number(order2.lastInsertRowid));
  insertOrderItem.run(Number(order2.lastInsertRowid), bookIds[1], SEED_BOOKS[1].title, SEED_BOOKS[1].author, SEED_BOOKS[1].cover_url, 'Físico', 1, 21990, null);
  insertOrderItem.run(Number(order2.lastInsertRowid), bookIds[14], SEED_BOOKS[14].title, SEED_BOOKS[14].author, SEED_BOOKS[14].cover_url, 'E-book', 1, 22490, 'EBOOK-JUNCO-7721B');

  const order3 = insertOrder.run(
    'EST-2026-1102',
    adminId,
    77980,
    7798,
    0,
    70182,
    'retiro',
    'tarjeta',
    JSON.stringify({ fullName: 'Mateo Borges', street: 'Punto de Retiro Providencia', city: 'Santiago', region: 'Metropolitana', phone: '+56 9 7711 2233' }),
    'Entregado',
    "datetime('now', '-9 days')"
  );
  db.prepare("UPDATE orders SET created_at = datetime('now', '-9 days') WHERE id = ?").run(Number(order3.lastInsertRowid));
  insertOrderItem.run(Number(order3.lastInsertRowid), bookIds[2], SEED_BOOKS[2].title, SEED_BOOKS[2].author, SEED_BOOKS[2].cover_url, 'Físico', 1, 34990, null);
  insertOrderItem.run(Number(order3.lastInsertRowid), bookIds[6], SEED_BOOKS[6].title, SEED_BOOKS[6].author, SEED_BOOKS[6].cover_url, 'Físico', 1, 42990, null);

  const order4 = insertOrder.run(
    'EST-2026-1115',
    customerId,
    14500,
    0,
    0,
    14500,
    'retiro',
    'tarjeta',
    JSON.stringify({ fullName: 'Sofía Valdivia', street: 'Descarga Digital Instantánea', city: 'Santiago', region: 'Metropolitana', phone: '+56 9 8432 1100' }),
    'Entregado',
    "datetime('now', '-1 days')"
  );
  db.prepare("UPDATE orders SET created_at = datetime('now', '-1 days') WHERE id = ?").run(Number(order4.lastInsertRowid));
  insertOrderItem.run(Number(order4.lastInsertRowid), bookIds[8], SEED_BOOKS[8].title, SEED_BOOKS[8].author, SEED_BOOKS[8].cover_url, 'E-book', 1, 14500, 'EBOOK-FICCIONES-5120C');

  return { seeded: true, books: bookIds.length };
}

// Allow running directly via `npm run seed`
const isMain = process.argv[1] && process.argv[1].endsWith('seed.js');
if (isMain) {
  const result = seedIfEmpty({ force: true });
  console.log('Database seeded successfully:', result);
}
