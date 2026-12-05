import type { Lang } from '../../domain/shared/i18n';
import type { Section } from './routes';
import type { MentoringKind } from '../../domain/academic/mentoring';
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
  home: { courses: string; allTeaching: string; research: string; moreResearch: string };
  links: Record<ProfileLinkKind, string>;
  footer: { contact: string; profiles: string; affiliations: string; updated: string };
  research: { intro: string; current: string; interests: string; earlier: string };
  status: Record<ProjectStatus, string>;
  teaching: {
    intro: string;
    courses: string;
    past: string;
    program: string;
    materials: string;
    resources: string;
    questions: string;
    questionsBody: string;
  };
  students: { intro: string; empty: string; kinds: Record<MentoringKind, string>; supervision: string };
  publications: {
    title: string;
    papers: string;
    talks: string;
    empty: string;
    elsewhere: string;
    undated: string;
    alsoIn: string;
    types: Record<string, string>;
  };
  cv: { about: string; print: string };
  petri: { title: string; caption: string; pause: string; resume: string; desc: (n: number) => string };
  description: Record<Section, string>;
  notFound: { title: string; body: string; back: string };
}

export const strings: Record<Lang, Strings> = {
  es: {
    skip: 'Saltar al contenido',
    nav: {
      home: 'Inicio',
      research: 'Investigación',
      publications: 'Publicaciones',
      teaching: 'Docencia',
      students: 'Alumnos',
      cv: 'CV',
    },
    navLabel: 'Secciones',
    switchTo: 'Read in English',
    switchShort: 'EN',
    hero: { primary: 'Escribime', cv: 'Ver CV' },
    home: {
      courses: 'Materias',
      allTeaching: 'Toda la docencia',
      research: 'Investigación en curso',
      moreResearch: 'Más sobre la investigación',
    },
    links: {
      github: 'GitHub',
      researchgate: 'ResearchGate',
      orcid: 'ORCID',
      scholar: 'Google Scholar',
      youtube: 'YouTube',
      linkedin: 'LinkedIn',
    },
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
      past: 'Materias anteriores',
      program: 'Programa',
      materials: 'Material',
      resources: 'Otros cursos y material',
      questions: 'Consultas',
      questionsBody: 'Para consultas sobre una materia, escribime indicando cuál en el asunto:',
    },
    students: {
      intro:
        'Tesis, proyectos integradores, adscripciones y ayudantías que acompaño. Si estás buscando quien te asesore o querés sumarte, escribime.',
      empty: 'Todavía no hay trabajos cargados.',
      kinds: {
        thesis: 'Tesis y proyectos integradores',
        'research-assistant': 'Adscripciones',
        'teaching-assistant': 'Ayudantías',
      },
      supervision: 'Dirección de estudiantes',
    },
    publications: {
      title: 'Publicaciones y charlas',
      papers: 'Publicaciones',
      talks: 'Charlas',
      empty: 'Todavía no cargué publicaciones en este sitio.',
      elsewhere: 'También están en',
      undated: 'Sin fecha',
      alsoIn: 'También publicado en',
      types: {
        article: 'Revista',
        inproceedings: 'Congreso',
        thesis: 'Tesis',
        mastersthesis: 'Tesis',
        techreport: 'Informe',
        poster: 'Póster',
        misc: 'Otro',
      },
    },
    cv: { about: 'Perfil profesional', print: 'Imprimir CV' },
    petri: {
      title: 'Red de Petri: la cena de los filósofos',
      caption: 'La cena de los filósofos: para comer, cada filósofo (φ) toma a la vez los dos tenedores vecinos.',
      pause: 'Pausar animación',
      resume: 'Reanudar animación',
      desc: (n) =>
        `Red de Petri animada de la cena de los filósofos: ${n} filósofos sentados a una mesa comparten ${n} tenedores, ` +
        `uno entre cada par de vecinos. Cada filósofo piensa y, para comer, toma a la vez sus dos tenedores; ` +
        `al terminar, los devuelve. Dos vecinos nunca comen al mismo tiempo y la red nunca se bloquea.`,
    },
    description: {
      home: 'Gabriel Valenzuela, Ingeniero en Computación: Profesor Asistente en la FCEFyN–UNC (Sistemas Operativos, Algoritmos y Estructuras de Datos), Senior Software Engineer en Mercado Libre e investigador en Redes de Petri (PetriNet Studio).',
      research:
        'Investigación de Gabriel Valenzuela: PetriNet Studio, un SaaS cloud-native para modelado, simulación y análisis formal de Redes de Petri.',
      publications:
        'Publicaciones y charlas de Gabriel Valenzuela: Redes de Petri, sistemas reactivos y enseñanza de C++.',
      teaching:
        'Materias que dicta Gabriel Valenzuela en la FCEFyN–UNC, con programas, material y contacto para consultas.',
      students: 'Tesistas, adscriptos y ayudantes alumnos que trabajan con Gabriel Valenzuela.',
      cv: 'Currículum de Gabriel Valenzuela: formación, cargos docentes e investigación.',
    },
    notFound: { title: 'Página no encontrada', body: 'La dirección no existe o se movió.', back: 'Volver al inicio' },
  },
  en: {
    skip: 'Skip to content',
    nav: {
      home: 'Home',
      research: 'Research',
      publications: 'Publications',
      teaching: 'Teaching',
      students: 'Students',
      cv: 'CV',
    },
    navLabel: 'Sections',
    switchTo: 'Leer en español',
    switchShort: 'ES',
    hero: { primary: 'Email me', cv: 'View CV' },
    home: {
      courses: 'Courses',
      allTeaching: 'All teaching',
      research: 'Current research',
      moreResearch: 'More about my research',
    },
    links: {
      github: 'GitHub',
      researchgate: 'ResearchGate',
      orcid: 'ORCID',
      scholar: 'Google Scholar',
      youtube: 'YouTube',
      linkedin: 'LinkedIn',
    },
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
      past: 'Previous courses',
      program: 'Syllabus',
      materials: 'Materials',
      resources: 'Other courses and materials',
      questions: 'Questions',
      questionsBody: 'For questions about a course, email me and name the course in the subject:',
    },
    students: {
      intro:
        'Theses, capstone projects and assistantships I supervise. If you are looking for an advisor or would like to join, email me.',
      empty: 'Nothing listed yet.',
      kinds: {
        thesis: 'Theses and capstone projects',
        'research-assistant': 'Research assistantships',
        'teaching-assistant': 'Teaching assistantships',
      },
      supervision: 'Student supervision',
    },
    publications: {
      title: 'Publications and talks',
      papers: 'Publications',
      talks: 'Talks',
      empty: 'Publications are not listed on this site yet.',
      elsewhere: 'Also on',
      undated: 'Undated',
      alsoIn: 'Also published in',
      types: {
        article: 'Journal',
        inproceedings: 'Conference',
        thesis: 'Thesis',
        mastersthesis: 'Thesis',
        techreport: 'Report',
        poster: 'Poster',
        misc: 'Other',
      },
    },
    cv: { about: 'Professional summary', print: 'Print CV' },
    petri: {
      title: 'Petri net: the dining philosophers',
      caption: 'The dining philosophers: to eat, each philosopher (φ) takes both neighbouring forks at once.',
      pause: 'Pause animation',
      resume: 'Resume animation',
      desc: (n) =>
        `Animated Petri net of the dining philosophers: ${n} philosophers at a table share ${n} forks, ` +
        `one between each pair of neighbours. Each philosopher thinks and, to eat, takes both forks at once; ` +
        `when done, puts them back. Neighbours never eat at the same time and the net never deadlocks.`,
    },
    description: {
      home: 'Gabriel Valenzuela, computer engineer: Assistant Professor at FCEFyN–UNC (Operating Systems, Algorithms and Data Structures), Senior Software Engineer at Mercado Libre and Petri net researcher (PetriNet Studio).',
      research:
        'Research by Gabriel Valenzuela: PetriNet Studio, a cloud-native SaaS for Petri net modeling, simulation and formal analysis.',
      publications: 'Publications and talks by Gabriel Valenzuela: Petri nets, reactive systems and teaching C++.',
      teaching:
        'Courses taught by Gabriel Valenzuela at FCEFyN–UNC, with syllabi, materials and contact for questions.',
      students: 'Thesis students, research assistants and teaching assistants working with Gabriel Valenzuela.',
      cv: 'Curriculum vitae of Gabriel Valenzuela: education, academic positions and research.',
    },
    notFound: { title: 'Page not found', body: 'This address does not exist or has moved.', back: 'Back to home' },
  },
};

export const t = (lang: Lang): Strings => strings[lang];
