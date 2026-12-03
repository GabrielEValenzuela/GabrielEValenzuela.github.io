import type { Lang } from '../lib/data';
import type { RouteKey } from './routes';

/** UI strings. Spanish uses Argentine voseo. */
export const ui = {
  es: {
    skip: 'Saltar al contenido',
    nav: {
      home: 'Inicio', cv: 'CV', research: 'Investigación', teaching: 'Docencia',
      students: 'Alumnos', publications: 'Publicaciones',
    } satisfies Record<RouteKey, string>,
    navLabel: 'Secciones',
    switchTo: 'Read in English',
    switchShort: 'EN',
    latestNews: 'Novedades',
    interests: 'Intereses',
    explore: 'Recorré el sitio',
    contact: 'Contacto',
    writeMe: 'Escribime a',
    updated: 'Última actualización',
    builtWith: 'Sitio estático hecho con Astro.',
    featured: 'Proyecto principal',
    otherProjects: 'Otros proyectos',
    status: { active: 'en curso', finished: 'finalizado' },
    noPubs: 'Todavía no hay publicaciones cargadas. Mirá la sección de investigación para el trabajo en curso.',
    undated: 'Sin fecha',
    courses: 'Materias',
    studentRoles: { adscripto: 'Adscriptos', ayudante: 'Ayudantes', tesista: 'Tesistas' },
    noStudents: 'Todavía no hay alumnos cargados.',
    studentsIntro:
      'Estudiantes con quienes trabajo o trabajé como adscriptos, ayudantes alumnos o tesistas. Si te interesa sumarte, escribime.',
    print: 'Imprimir CV',
    repo: 'Repositorio',
    pending: 'pendiente',
    quick: {
      research: 'PetriNet Studio y líneas de trabajo',
      publications: 'Artículos y tesis, por año',
      teaching: 'Materias que dicto en la FCEFyN',
      students: 'Adscriptos, ayudantes y tesistas',
      cv: 'Trayectoria completa, imprimible',
    },
    petri: {
      caption: 'Productor/consumidor con buffer acotado (N = 3). Pasá el mouse o enfocá la red para pausarla.',
      aria: (n: number) =>
        `Red de Petri animada de un productor y un consumidor que comparten un buffer acotado de ${n} lugares. ` +
        `El productor produce un ítem y lo deposita solo si hay un lugar vacío; el consumidor retira un ítem solo si hay un lugar lleno y luego lo consume. ` +
        `Los lugares "vacíos" y "llenos" siempre suman ${n}.`,
    },
    description: {
      home: 'Gabriel E. Valenzuela: Profesor Asistente en FCEFyN–UNC (Algoritmos y Estructuras de Datos, Sistemas Operativos I) y maestrando en Ingeniería de Software (UNLP), con una tesis sobre PetriNet Studio.',
      cv: 'Currículum de Gabriel E. Valenzuela: formación, cargos docentes e investigación.',
      research: 'Investigación de Gabriel E. Valenzuela: PetriNet Studio, un SaaS cloud-native para modelado, simulación y análisis formal de Redes de Petri.',
      teaching: 'Materias que dicta Gabriel E. Valenzuela en la FCEFyN–UNC.',
      students: 'Adscriptos, ayudantes y tesistas que trabajan con Gabriel E. Valenzuela.',
      publications: 'Publicaciones de Gabriel E. Valenzuela, agrupadas por año.',
    } satisfies Record<RouteKey, string>,
  },
  en: {
    skip: 'Skip to content',
    nav: {
      home: 'Home', cv: 'CV', research: 'Research', teaching: 'Teaching',
      students: 'Students', publications: 'Publications',
    } satisfies Record<RouteKey, string>,
    navLabel: 'Sections',
    switchTo: 'Leer en español',
    switchShort: 'ES',
    latestNews: 'News',
    interests: 'Interests',
    explore: 'Explore',
    contact: 'Contact',
    writeMe: 'Write to me at',
    updated: 'Last updated',
    builtWith: 'Static site built with Astro.',
    featured: 'Main project',
    otherProjects: 'Other projects',
    status: { active: 'in progress', finished: 'finished' },
    noPubs: 'No publications listed yet. See the research section for ongoing work.',
    undated: 'Undated',
    courses: 'Courses',
    studentRoles: { adscripto: 'Research assistants', ayudante: 'Teaching assistants', tesista: 'Thesis students' },
    noStudents: 'No students listed yet.',
    studentsIntro:
      'Students I work or have worked with as research assistants, teaching assistants or thesis students. If you would like to join, write to me.',
    print: 'Print CV',
    repo: 'Repository',
    pending: 'pending',
    quick: {
      research: 'PetriNet Studio and research lines',
      publications: 'Papers and theses, by year',
      teaching: 'Courses I teach at FCEFyN',
      students: 'Assistants and thesis students',
      cv: 'Full record, printable',
    },
    petri: {
      caption: 'Producer/consumer with a bounded buffer (N = 3). Hover or focus the net to pause it.',
      aria: (n: number) =>
        `Animated Petri net of a producer and a consumer sharing a bounded buffer of ${n} slots. ` +
        `The producer makes an item and puts it only if a slot is empty; the consumer takes an item only if a slot is full and then consumes it. ` +
        `The "empty" and "full" places always add up to ${n}.`,
    },
    description: {
      home: 'Gabriel E. Valenzuela: Assistant Professor at FCEFyN–UNC (Algorithms and Data Structures, Operating Systems I) and MSc student in Software Engineering (UNLP), with a thesis on PetriNet Studio.',
      cv: 'Curriculum vitae of Gabriel E. Valenzuela: education, academic positions and research.',
      research: 'Research by Gabriel E. Valenzuela: PetriNet Studio, a cloud-native SaaS for Petri net modeling, simulation and formal analysis.',
      teaching: 'Courses taught by Gabriel E. Valenzuela at FCEFyN–UNC.',
      students: 'Research assistants, teaching assistants and thesis students working with Gabriel E. Valenzuela.',
      publications: 'Publications by Gabriel E. Valenzuela, grouped by year.',
    } satisfies Record<RouteKey, string>,
  },
} as const;

export const t = (lang: Lang) => ui[lang];
