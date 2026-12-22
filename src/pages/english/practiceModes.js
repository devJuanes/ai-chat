import { Ear, Hand, Puzzle } from 'lucide-react';

export const PRACTICE_MODES = [
  { id: 'desliza', title: 'Desliza', text: '¿Está bien traducida? Sí a la derecha, no a la izquierda.', icon: Hand, tone: 'bg-en-sun' },
  { id: 'parejas', title: 'Parejas', text: 'Une cada palabra con su significado.', icon: Puzzle, tone: 'bg-en-sky' },
  { id: 'escucha', title: 'Escucha', text: 'Oye la palabra y elige qué significa.', icon: Ear, tone: 'bg-en-ok' },
];
