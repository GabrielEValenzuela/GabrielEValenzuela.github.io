import type { Lang } from '../../domain/shared/i18n';
import type { Section } from '../../domain/shared/content';
import type { StudentRole } from '../../domain/academic/mentoring';
import type { ProjectStatus } from '../../domain/academic/research';
import type { ProfileLinkKind } from '../../domain/academic/profile';

/** Interface copy. Spanish uses Argentine voseo. Headings always carry a noun. */
interface Strings {
  skip: string;
  nav: Record<Section, string>;
  navLabel: string;
  switchTo: string;
  switchShort: string;
  hero: { primary: string; cv: string };
  home: { courses: string; allTeaching: string; research: string; moreResearch: string; news: string };
  links: Record<ProfileLinkKind, string>;
  footer: { contact: string; profiles: string; affiliations: string; updated: string };
  research: { intro: string; current: string; interests: string; earlier: string };
  status: Record<ProjectStatus, string>;
  teaching: { intro: string; courses: string; program: string; materials: string; questions: string; questionsBody: string };
  students: { intro: string; empty: string; roles: Record<StudentRole, string>; repo: string };
  publications: { title: string; papers: string; talks: string; empty: string; elsewhere: string; undated: string; types: Record<string, string> };
  cv: { about: string; print: string };
  petri: { title: string; caption: string; desc: (n: number) => string };
  description: Record<Section, string>;
  notFound: { title: string; body: string; back: string };
}

export const strings: Record<Lang, Strings> = {
  es: {
    skip: 'Saltar al contenido',
    nav: { home: 'Inicio', research: 'Investigación', publications: 'Publicaciones', teaching: 'Docencia', students: 'Alumnos', cv: 'CV' },
    navLabel: 'Secciones',
    switchTo: 'Read in English',
    switchShort: 'EN',
    hero: { primary: 'Escribime', cv: 'Ver CV' },
    home: {
      courses: 'Materias',
      allTeaching: 'Toda la docencia',
      research: 'Investigación en curso',
      moreResearch: 'Más sobre la investigación',
      news: 'Novedades',
    },
    links: { github: 'GitHub', researchgate: 'ResearchGate', orcid: 'ORCID', scholar: 'Google Scholar', linkedin: 'LinkedIn' },
    footer: { contact: 'Contacto', profiles: 'Perfiles', affiliations: 'Afiliaciones', updated: 'Actualizado el' },
    research: {
      intro: 'Trabajo en la intersección entre métodos formales, concurrencia e ingeniería de software.',
      current: 'Proyecto actual',
      interests: 'Líneas de interés',
      earlier: 'Trabajos anteriores',
    },
    status: { active: 'En curso', finished: 'Finalizado' },
    teaching: {
      intro: 'Materias en las que soy docente en la Facultad de Ciencias Exactas, Físicas y Naturales de la UNC.',
      courses: 'Materias',
      program: 'Programa',
      materials: 'Material',
      questions: 'Consultas',
      questionsBody: 'Para consultas sobre una materia, escribime indicando cuál en el asunto:',
    },
    students: {
      intro: 'Estudiantes con quienes trabajo como adscriptos, ayudantes alumnos o tesistas. Si te interesa sumarte, escribime.',
      empty: 'Todavía no hay alumnos cargados.',
      roles: { tesista: 'Tesistas', adscripto: 'Adscriptos', ayudante: 'Ayudantes alumnos' },
      repo: 'Repositorio',
    },
    publications: {
      title: 'Publicaciones y charlas',
      papers: 'Publicaciones',
      talks: 'Charlas',
      empty: 'Todavía no cargué publicaciones en este sitio.',
      elsewhere: 'También están en',
      undated: 'Sin fecha',
      types: { article: 'Revista', inproceedings: 'Congreso', thesis: 'Tesis', mastersthesis: 'Tesis', misc: 'Otro' },
    },
    cv: { about: 'Perfil', print: 'Imprimir CV' },
    petri: {
      title: 'Red de Petri: productor y consumidor con buffer acotado',
      caption: 'Productor y consumidor con un buffer de 3 lugares. La animación se pausa con el mouse o el foco.',
      desc: (n) =>
        `Red de Petri animada: un productor y un consumidor comparten un buffer de ${n} lugares. ` +
        `El productor deposita un ítem solo si hay un lugar vacío; el consumidor retira un ítem solo si hay uno lleno. ` +
        `Los lugares vacíos y llenos siempre suman ${n}.`,
    },
    description: {
      home: 'Gabriel E. Valenzuela, Ingeniero en Computación: Profesor Asistente en la FCEFyN–UNC (Sistemas Operativos, Algoritmos y Estructuras de Datos), Senior Software Engineer en Mercado Libre e investigador en Redes de Petri (PetriNet Studio).',
      research: 'Investigación de Gabriel E. Valenzuela: PetriNet Studio, un SaaS cloud-native para modelado, simulación y análisis formal de Redes de Petri.',
      publications: 'Publicaciones y charlas de Gabriel E. Valenzuela: Redes de Petri, sistemas reactivos y enseñanza de C++.',
      teaching: 'Materias que dicta Gabriel E. Valenzuela en la FCEFyN–UNC, con programas, material y contacto para consultas.',
      students: 'Tesistas, adscriptos y ayudantes alumnos que trabajan con Gabriel E. Valenzuela.',
      cv: 'Currículum de Gabriel E. Valenzuela: formación, cargos docentes e investigación.',
    },
    notFound: { title: 'Página no encontrada', body: 'La dirección no existe o se movió.', back: 'Volver al inicio' },
  },
  en: {
    skip: 'Skip to content',
    nav: { home: 'Home', research: 'Research', publications: 'Publications', teaching: 'Teaching', students: 'Students', cv: 'CV' },
    navLabel: 'Sections',
    switchTo: 'Leer en español',
    switchShort: 'ES',
    hero: { primary: 'Email me', cv: 'View CV' },
    home: {
      courses: 'Courses',
      allTeaching: 'All teaching',
      research: 'Current research',
      moreResearch: 'More about my research',
      news: 'News',
    },
    links: { github: 'GitHub', researchgate: 'ResearchGate', orcid: 'ORCID', scholar: 'Google Scholar', linkedin: 'LinkedIn' },
    footer: { contact: 'Contact', profiles: 'Profiles', affiliations: 'Affiliations', updated: 'Updated' },
    research: {
      intro: 'My work sits at the intersection of formal methods, concurrency and software engineering.',
      current: 'Current project',
      interests: 'Research interests',
      earlier: 'Earlier work',
    },
    status: { active: 'In progress', finished: 'Finished' },
    teaching: {
      intro: 'Courses I teach at the Faculty of Exact, Physical and Natural Sciences, National University of Córdoba.',
      courses: 'Courses',
      program: 'Syllabus',
      materials: 'Materials',
      questions: 'Questions',
      questionsBody: 'For questions about a course, email me and name the course in the subject:',
    },
    students: {
      intro: 'Students I work with as research assistants, teaching assistants or thesis students. If you would like to join, email me.',
      empty: 'No students listed yet.',
      roles: { tesista: 'Thesis students', adscripto: 'Research assistants', ayudante: 'Teaching assistants' },
      repo: 'Repository',
    },
    publications: {
      title: 'Publications and talks',
      papers: 'Publications',
      talks: 'Talks',
      empty: 'Publications are not listed on this site yet.',
      elsewhere: 'Also on',
      undated: 'Undated',
      types: { article: 'Journal', inproceedings: 'Conference', thesis: 'Thesis', mastersthesis: 'Thesis', misc: 'Other' },
    },
    cv: { about: 'Profile', print: 'Print CV' },
    petri: {
      title: 'Petri net: producer and consumer with a bounded buffer',
      caption: 'Producer and consumer sharing a 3-slot buffer. Hover or focus to pause the animation.',
      desc: (n) =>
        `Animated Petri net: a producer and a consumer share a buffer of ${n} slots. ` +
        `The producer puts an item only if a slot is empty; the consumer takes an item only if a slot is full. ` +
        `The empty and full places always add up to ${n}.`,
    },
    description: {
      home: 'Gabriel E. Valenzuela, computer engineer: Assistant Professor at FCEFyN–UNC (Operating Systems, Algorithms and Data Structures), Senior Software Engineer at Mercado Libre and Petri net researcher (PetriNet Studio).',
      research: 'Research by Gabriel E. Valenzuela: PetriNet Studio, a cloud-native SaaS for Petri net modeling, simulation and formal analysis.',
      publications: 'Publications and talks by Gabriel E. Valenzuela: Petri nets, reactive systems and teaching C++.',
      teaching: 'Courses taught by Gabriel E. Valenzuela at FCEFyN–UNC, with syllabi, materials and contact for questions.',
      students: 'Thesis students, research assistants and teaching assistants working with Gabriel E. Valenzuela.',
      cv: 'Curriculum vitae of Gabriel E. Valenzuela: education, academic positions and research.',
    },
    notFound: { title: 'Page not found', body: 'This address does not exist or has moved.', back: 'Back to home' },
  },
};

export const t = (lang: Lang): Strings => strings[lang];
