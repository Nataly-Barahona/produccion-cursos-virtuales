/* =========================================================================
   DATOS REALES DEL PROCESO (extraídos del PDF de producción de cursos).
   Edita aquí los valores si cambian; la app los lee automáticamente.
   ========================================================================= */

/** Parámetros generales del curso (página 1 del PDF). */
const PARAMETROS = {
  cantidadCursos: 1,
  unidadesPorCurso: 2,
  horasDireccionPorDia: 8,
  horasAsesoria: 17.75,
  duracionDias: 27,
  elongacionDias: 5,
  idealDiasExperto: 15,
};

/**
 * Escenarios de esfuerzo por rol (página 1).
 * El "Escenario 1" es la optimización propuesta.
 */
const ESCENARIOS = [
  { rol: "Asesor pedagógico", escenario: "Escenario actual", horas: 14.85, dias: null, horasDia: null },
  { rol: "Asesor pedagógico", escenario: "Escenario 1",      horas: 14.85, dias: null, horasDia: null },
  { rol: "Experto temático",  escenario: "Escenario actual", horas: 216,   dias: 27,   horasDia: 8 },
  { rol: "Experto temático",  escenario: "Escenario 1",      horas: 120,   dias: 15,   horasDia: 4 },
];

/**
 * Etapas del proceso de producción del curso (páginas 1-3).
 * Cada etapa agrupa las actividades reales del flujo.
 */
const ETAPAS_PROCESO = [
  {
    id: "presentacion",
    nombre: "Presentación del curso",
    bloque: "PRIMER MOMENTO",
    items: [
      "Formato de introducción de video del curso",
      "Formato de organizador gráfico",
      "Syllabus",
      "Formato de plan de trabajo",
      "Formato inicio y cierre",
    ],
  },
  {
    id: "unidad1",
    nombre: "Unidad 1 — Reconocimiento y Contextualización",
    bloque: "DESARROLLO DE CONTENIDO",
    items: [
      "Acción formativa (material intelectual)",
      "Material complementario (base de datos, web, videos)",
      "Evaluación diagnóstica",
      "Actividad entregable",
      "Video experto (PPT + MP4)",
      "Actividad de refuerzo",
    ],
  },
  {
    id: "unidad2",
    nombre: "Unidad 2/3 — Profundización",
    bloque: "DESARROLLO DE CONTENIDO",
    items: [
      "Acción formativa (material intelectual)",
      "Video experto (PPT + MP4)",
      "Material complementario",
      "Actividad de refuerzo",
      "Actividad entregable",
    ],
  },
  {
    id: "unidad3",
    nombre: "Unidad Transferencia",
    bloque: "DESARROLLO DE CONTENIDO",
    items: [
      "Acción formativa (material intelectual)",
      "Video experto (PPT + MP4)",
      "Material complementario",
      "Actividad entregable",
      "Evaluación Final",
    ],
  },
  {
    id: "adecuacion",
    nombre: "Adecuación y corrección de estilo",
    bloque: "PROCESO",
    items: [
      "Unidad 1 HTML (Reconocimiento + Contextualización PDF)",
      "Unidad 2 HTML (Profundización PDF)",
      "Unidad 3 HTML (Transferencia PDF)",
      "Cuestionarios",
      "Actividades académicas",
    ],
  },
  {
    id: "revision",
    nombre: "Revisión de los recursos",
    bloque: "PROCESO",
    items: ["Revisiones de HTML del curso"],
  },
  {
    id: "implementacion",
    nombre: "Implementación en plataforma",
    bloque: "PROCESO",
    items: [
      "Subir recurso a carpetas producción",
      "Diligenciamiento formato Excel",
    ],
  },
  {
    id: "cierre",
    nombre: "Cierre del proceso",
    bloque: "CIERRE PROCESO",
    items: ["Revisión (correo)", "Ajustes (plataforma)", "Cierre de proceso (plataforma)"],
  },
];

/**
 * Catálogo de recursos con el tiempo de esfuerzo del asesor (minutos),
 * extraído de las tablas de las páginas 23-25.
 */
const CATALOGO_RECURSOS = [
  { recurso: "Acción formativa (material intelectual)", extension: "2000 palabras", minutosAsesor: 190, nivel: "Alto" },
  { recurso: "Video experto - guion presentación",      extension: "300 palabras",  minutosAsesor: 90,  nivel: "Medio" },
  { recurso: "Organizador gráfico",                     extension: "50 palabras",   minutosAsesor: 50,  nivel: "Medio" },
  { recurso: "Syllabus",                                extension: "300 palabras",  minutosAsesor: 15,  nivel: "Bajo" },
  { recurso: "Plan de trabajo",                         extension: "100 palabras",  minutosAsesor: 20,  nivel: "Alto" },
  { recurso: "Presentación PPT",                        extension: "5 a 10 slides", minutosAsesor: 10,  nivel: "Alto" },
  { recurso: "Video MP4",                               extension: "10 minutos",    minutosAsesor: 10,  nivel: "Medio" },
  { recurso: "Base de datos",                           extension: "10 páginas",    minutosAsesor: 15,  nivel: "Alto" },
  { recurso: "Recurso web",                             extension: "1 página",      minutosAsesor: 10,  nivel: "Alto" },
  { recurso: "Videos web",                              extension: "5 a 10 min",    minutosAsesor: 10,  nivel: "Bajo" },
  { recurso: "Actividad de refuerzo (cuestionario)",    extension: "10 preguntas",  minutosAsesor: 15,  nivel: "Alto" },
  { recurso: "Actividad entregable",                    extension: "300 palabras",  minutosAsesor: 15,  nivel: "Alto" },
  { recurso: "Evaluación diagnóstica/final",            extension: "40 preguntas",  minutosAsesor: 20,  nivel: "Alto" },
  { recurso: "Adecuación HTML por unidad",              extension: "760 palabras",  minutosAsesor: 30,  nivel: "Alto" },
  { recurso: "Subida a plataforma (producción)",        extension: "16 archivos",   minutosAsesor: 5,   nivel: "Alto" },
  { recurso: "Diligenciamiento formato Excel",          extension: "100 palabras",  minutosAsesor: 15,  nivel: "Alto" },
  { recurso: "Presentación del curso (HTML)",           extension: "200 palabras",  minutosAsesor: 15,  nivel: "Medio" },
];

/**
 * Cronograma del asesor pedagógico: 8 procesos de entrega (páginas 45-47).
 * El total debe dar 1065 min = 17,75 h.
 */
const PROCESOS_ENTREGA = [
  { nombre: "Proceso 0 — Inicio de construcción del material (2 sesiones)", minutos: 190 },
  { nombre: "Primer proceso de entrega (1 semana)", minutos: 195 },
  { nombre: "Segundo proceso de entrega", minutos: 190 },
  { nombre: "Tercer proceso de entrega", minutos: 140 },
  { nombre: "Cuarto proceso de entrega", minutos: 140 },
  { nombre: "Quinto proceso por parte del asesor", minutos: 135 },
  { nombre: "Sexto proceso por parte del asesor", minutos: 30 },
  { nombre: "Séptimo proceso por parte del asesor", minutos: 20 },
  { nombre: "Octavo proceso por parte del asesor", minutos: 25 },
];
// El 2º proceso agrupa sus dos sub-entregas (60 + 130 = 190 min).
// Total: 190+195+190+140+140+135+30+20+25 = 1065 min = 17,75 h.
const TOTAL_MINUTOS_ASESOR = 1065;

/** Producción a escala (página 23): total horas para 10 cursos. */
const PRODUCCION_ESCALA = [
  { duracionDias: 27, cursosACargo: "15 a 20", totalHoras10Cursos: 222.75 },
  { duracionDias: 30, cursosACargo: "10",      totalHoras10Cursos: 148.5 },
];
