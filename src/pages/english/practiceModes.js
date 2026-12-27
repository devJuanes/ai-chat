import { AudioLines, Baby, BookOpen, Bug, Ear, Hand, History, Keyboard, LayoutGrid, MessagesSquare, Phone, Puzzle, TextCursorInput, Timer } from 'lucide-react';
import { ENGLISH_CHAT, ENGLISH_HISTORIAS, ENGLISH_LLAMADA, ENGLISH_NINOS, LORI_LIVE_ENABLED } from '../../lib/englishPaths';

export const PRACTICE_MODES = [
  { id: 'desliza', title: 'Desliza', text: '¿Está bien traducida? Sí a la derecha, no a la izquierda.', icon: Hand, tone: 'bg-en-sun' },
  { id: 'parejas', title: 'Parejas', text: 'Traza una línea entre cada palabra y su significado.', icon: Puzzle, tone: 'bg-en-sky' },
  { id: 'escucha', title: 'Escucha', text: 'Oye la palabra y elige qué significa.', icon: Ear, tone: 'bg-en-ok' },
  { id: 'memoria', title: 'Memoria', text: 'Voltea cartas y encuentra las parejas.', icon: LayoutGrid, tone: 'bg-en-brand' },
  { id: 'dictado', title: 'Dictado', text: 'Oye la palabra y escríbela.', icon: Keyboard, tone: 'bg-en-sky' },
  { id: 'completa', title: 'Completa', text: 'Pon la palabra que falta en la frase.', icon: TextCursorInput, tone: 'bg-en-ok' },
  { id: 'contrarreloj', title: 'Contrarreloj', text: 'Responde todas las que puedas en 60 segundos.', icon: Timer, tone: 'bg-en-sun' },
];

export const DRILL_STYLE = {
  ear: { icon: AudioLines, tone: 'bg-en-sky' },
  verbs: { icon: History, tone: 'bg-en-sun' },
  errors: { icon: Bug, tone: 'bg-en-bad' },
};

export const PRACTICE_TOOLS = [
  { id: 'call', to: ENGLISH_LLAMADA, title: 'Llama a Lori', text: 'Habla en inglés y recibe correcciones.', icon: Phone, tone: 'bg-en-sun', soon: !LORI_LIVE_ENABLED },
  { id: 'chat', to: ENGLISH_CHAT, title: 'Chatea con Lori', text: 'Escribe o manda notas de voz.', icon: MessagesSquare, tone: 'bg-en-brand', soon: !LORI_LIVE_ENABLED },
  { id: 'stories', to: ENGLISH_HISTORIAS, title: 'Mini historias', text: 'Lee y escucha libros cortos.', icon: BookOpen, tone: 'bg-en-sky' },
  { id: 'kids', to: ENGLISH_NINOS, title: 'Para niños', text: 'Dibujos, sonidos y juegos sin leer.', icon: Baby, tone: 'bg-en-ok' },
];
