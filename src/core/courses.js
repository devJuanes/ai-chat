/**
 * Cursos de la plataforma y su marca. Para cambiar el nombre de la app en las
 * pantallas de estudio, cambia STUDY_BRAND. Para sumar un curso, agrégalo aquí con
 * status 'active' y su ruta de inicio.
 */
export const STUDY_BRAND = 'MatuEnglish';

export const COURSES = [
  { id: 'english', title: 'Inglés', text: 'De cero a B2, con historias, juegos y llamadas.', status: 'active', path: '/matuenglish/hoy' },
  { id: 'coding', title: 'Programación', text: 'Desde tu primera línea de código.', status: 'soon' },
  { id: 'math', title: 'Matemáticas', text: 'De la aritmética al álgebra, paso a paso.', status: 'soon' },
];
