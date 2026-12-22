/** Efectos de sonido hechos con el navegador: no se descarga ningún archivo. */
const KEY = 'matuenglish-sonidos';
let context = null;

export const soundsOn = () => localStorage.getItem(KEY) !== 'no';
export const setSounds = (on) => localStorage.setItem(KEY, on ? 'si' : 'no');

function notes(list, { type = 'sine', volume = 0.16 } = {}) {
  if (!soundsOn()) return;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return;
  context ||= new Ctor();
  if (context.state === 'suspended') context.resume().catch(() => {});
  for (const [frequency, at, length] of list) {
    const start = context.currentTime + at;
    const wave = context.createOscillator();
    const gain = context.createGain();
    wave.type = type;
    wave.frequency.value = frequency;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, start + length);
    wave.connect(gain).connect(context.destination);
    wave.start(start);
    wave.stop(start + length);
  }
}

export const playOk = () => notes([[659, 0, 0.16], [988, 0.09, 0.26]]);
export const playBad = () => notes([[220, 0, 0.18], [175, 0.12, 0.26]], { type: 'triangle' });
export const playTap = () => notes([[520, 0, 0.07]], { volume: 0.08 });
export const playStar = (index) => notes([[[784, 988, 1319][index] || 784, 0, 0.4], [[1568, 1976, 2637][index] || 1568, 0.05, 0.3]], { volume: 0.12 });
/** Fanfarria corta para el final de una lección. */
export const playWin = () => notes([[523, 0, 0.18], [659, 0.13, 0.18], [784, 0.26, 0.18], [1047, 0.39, 0.6], [659, 0.39, 0.6], [784, 0.39, 0.6]], { type: 'triangle', volume: 0.13 });
export const playSoft = () => notes([[440, 0, 0.25], [523, 0.18, 0.4]], { type: 'triangle', volume: 0.12 });
const TUNE = [[262, 330, 392, 330], [294, 349, 440, 349], [330, 392, 523, 392], [294, 392, 330, 262]];
/** Compás suave para acompañar una línea de las rondas de niños. */
export const playTune = (line) => notes(TUNE[line % TUNE.length].flatMap((note, index) => [[note, index * 0.42, 0.4], [note / 2, index * 0.42, 0.25]]), { type: 'triangle', volume: 0.05 });
