export type ExhibitCategory = 'all' | 'diploma' | 'mencion' | 'exaltacion' | 'boletin' | 'reporte' | 'momento';

export interface ExhibitItem {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<ExhibitCategory, 'all'>;
  categoryLabel: string;
  date: string;
  recipient: string;
  issuer: string;
  highlight: string;
  description: string;
  image: string;
  aspect?: 'landscape' | 'portrait';
}

export interface GradeWing {
  id: string;
  shortLabel: string;
  title: string;
  year: string;
  level: 'Primaria' | 'Bachillerato';
  status: 'active' | 'upcoming';
  summary: string;
  stats?: {
    label: string;
    value: string;
  }[];
  exhibits: ExhibitItem[];
}

export const STUDENT_PROFILE = {
  name: 'Benjamín Tabares Díaz',
  school: 'I.E.D. Santa Inés de Silvania',
  campus: 'Sede John F. Kennedy · Silvania, Cundinamarca',
  tagline: 'Museo Personal de Logros, Diplomas y Menciones de Honor',
};

export const GRADE_WINGS: GradeWing[] = [
  {
    id: '3',
    shortLabel: '3° Primaria',
    title: 'Sala Tercero de Primaria',
    year: '2026',
    level: 'Primaria',
    status: 'active',
    summary: 'Un año inolvidable en el Grado 302 lleno de excelencia académica, primer puesto y grandes reconocimientos.',
    stats: [
      { label: 'Promedio Final', value: '4.745' },
      { label: 'Puesto en Curso', value: '1° de 37' },
      { label: 'Puntaje PIRA', value: '472 / 500' },
      { label: 'Desempeño', value: 'Superior' },
    ],
    exhibits: [
      {
        id: '302-reconocimiento-rectoria',
        title: 'Reconocimiento Institucional',
        subtitle: 'Medalla Dorada · Grado 302',
        category: 'diploma',
        categoryLabel: 'Diploma Oficial',
        date: 'Diciembre de 2026',
        recipient: 'Benjamín Tabares Díaz',
        issuer: 'I.E.D. Santa Inés de Silvania · Rectora Rosa Helena Velandia Velásquez',
        highlight: 'Culminación Exitosa',
        description:
          'Otorgado por haber concluido satisfactoriamente sus estudios de Grado 302, demostrando dedicación, esfuerzo y compromiso durante su formación académica.',
        image: 'diplomas/302/Scan_20261203_084828.jpg',
        aspect: 'landscape',
      },
      {
        id: '302-reconocimiento-grado',
        title: 'Mención de Honor Académica',
        subtitle: 'Destacado Desempeño 2026',
        category: 'mencion',
        categoryLabel: 'Mención de Honor',
        date: 'Diciembre de 2026',
        recipient: 'Benjamín Tabares Díaz',
        issuer: 'Miriam Janet Vargas · Directora de Grado 302',
        highlight: 'Desempeño Destacado',
        description:
          'Reconocimiento especial otorgado por la dirección de grupo por su sobresaliente rendimiento y ejemplo durante todo el año escolar 2026.',
        image: 'diplomas/302/Scan_20261203_084814.jpg',
        aspect: 'landscape',
      },
      {
        id: '302-exaltacion-pira',
        title: 'Exaltación Mejor Promedio',
        subtitle: 'Pruebas PIRA · Los Tres Editores',
        category: 'exaltacion',
        categoryLabel: 'Exaltación',
        date: '27 de Octubre de 2026',
        recipient: 'Tabares Díaz Benjamín',
        issuer: 'Los Tres Editores · Investigación e Innovación Pedagógica',
        highlight: 'Mejor Promedio: 472.00',
        description:
          'Exaltación nacional expedida en Cali por alcanzar el mejor promedio (472.00) del curso 3-2 en la evaluación PIRA de la I.E.D. Santa Inés.',
        image: 'diplomas/302/Scan_20261203_084922.jpg',
        aspect: 'landscape',
      },
      {
        id: '302-boletin-final',
        title: 'Boletín Final de Calificaciones',
        subtitle: 'Puesto 1 de 37 · Promedio 4.745',
        category: 'boletin',
        categoryLabel: 'Boletín Oficial',
        date: '1 de Diciembre de 2026',
        recipient: 'Tabares Díaz Benjamín',
        issuer: 'Colegio Santa Inés 1 · Jornada Mañana',
        highlight: '100% Superior',
        description:
          'Todas las áreas en nivel Superior: Matemáticas (4.8), Lengua Castellana (4.9), Inglés (4.8), Ciencias Sociales (4.8), Ciencias Naturales (4.7), Informática (4.9) y más.',
        image: 'diplomas/302/Scan_20261203_084756.jpg',
        aspect: 'portrait',
      },
      {
        id: '302-reporte-pira',
        title: 'Reporte Individual PIRA',
        subtitle: 'Prueba Punto C · Grado 3',
        category: 'reporte',
        categoryLabel: 'Resultados',
        date: '27 de Octubre de 2026',
        recipient: 'Tabares Díaz Benjamín',
        issuer: 'Los Tres Editores · Grupo 32-JU',
        highlight: 'Puesto 1 · 472.0 / 500',
        description:
          'Desglose de excelencia: Sociales y Ciudadanas (493/500, percentil 98), Matemáticas (485/500, percentil 99), Lenguaje (483/500), Inglés (461/500) y Ciencias Naturales (431/500).',
        image: 'diplomas/302/Scan_20261203_084841.jpg',
        aspect: 'landscape',
      },
      {
        id: '302-foto-insignia',
        title: 'Insignia Excelencia 2026',
        subtitle: 'Ceremonia de Clausura',
        category: 'momento',
        categoryLabel: 'Momento Especial',
        date: '3 de Diciembre de 2026',
        recipient: 'Benjamín Tabares Díaz',
        issuer: 'Salón de Grado 302',
        highlight: '¡Felicidades!',
        description:
          'Benjamín sonriendo con su escarapela de "Excelencia 2026 ¡Felicidades!" tras recibir sus distinciones frente a padres y compañeros.',
        image: 'diplomas/302/20261203_083613.jpg',
        aspect: 'landscape',
      },
      {
        id: '302-foto-diplomas',
        title: 'Orgullo en el Aula',
        subtitle: 'Recibiendo sus Distinciones',
        category: 'momento',
        categoryLabel: 'Momento Especial',
        date: '3 de Diciembre de 2026',
        recipient: 'Benjamín Tabares Díaz',
        issuer: 'Sede John F. Kennedy · Grado 302',
        highlight: '¡Misión Cumplida!',
        description:
          'Mostrando con alegría su reporte PIRA y sus diplomas en el salón de clases al finalizar tercero de primaria.',
        image: 'diplomas/302/20261203_083615.jpg',
        aspect: 'landscape',
      },
    ],
  },
  {
    id: '4',
    shortLabel: '4° Primaria',
    title: 'Sala Cuarto de Primaria',
    year: '2027',
    level: 'Primaria',
    status: 'upcoming',
    summary: 'Espacio reservado para los nuevos logros, diplomas y aventuras de Benjamín en Cuarto de Primaria.',
    exhibits: [],
  },
  {
    id: '5',
    shortLabel: '5° Primaria',
    title: 'Sala Quinto de Primaria',
    year: '2028',
    level: 'Primaria',
    status: 'upcoming',
    summary: 'Vitrina preparada para celebrar el cierre de la primaria y todas las menciones que vendrán.',
    exhibits: [],
  },
  {
    id: '6',
    shortLabel: '6° Bachillerato',
    title: 'Sala Sexto de Bachillerato',
    year: '2029',
    level: 'Bachillerato',
    status: 'upcoming',
    summary: 'El comienzo de una nueva etapa en el bachillerato, lista para llenarse de nuevos triunfos.',
    exhibits: [],
  },
  {
    id: '7',
    shortLabel: '7° Bachillerato',
    title: 'Sala Séptimo de Bachillerato',
    year: '2030',
    level: 'Bachillerato',
    status: 'upcoming',
    summary: 'Sala futura reservada para las distinciones y proyectos de Séptimo grado.',
    exhibits: [],
  },
  {
    id: '8',
    shortLabel: '8° Bachillerato',
    title: 'Sala Octavo de Bachillerato',
    year: '2031',
    level: 'Bachillerato',
    status: 'upcoming',
    summary: 'Espacio futuro para seguir coleccionando metas cumplidas.',
    exhibits: [],
  },
  {
    id: '9',
    shortLabel: '9° Bachillerato',
    title: 'Sala Noveno de Bachillerato',
    year: '2032',
    level: 'Bachillerato',
    status: 'upcoming',
    summary: 'Espacio futuro para los reconocimientos de Noveno grado.',
    exhibits: [],
  },
  {
    id: '10',
    shortLabel: '10° Bachillerato',
    title: 'Sala Décimo de Bachillerato',
    year: '2033',
    level: 'Bachillerato',
    status: 'upcoming',
    summary: 'Camino a la meta final del colegio, lista para tus logros.',
    exhibits: [],
  },
  {
    id: '11',
    shortLabel: '11° Promoción',
    title: 'Sala Undécimo · Promoción',
    year: '2034',
    level: 'Bachillerato',
    status: 'upcoming',
    summary: 'La gran sala de graduación que espera los mejores recuerdos de Benjamín.',
    exhibits: [],
  },
];
