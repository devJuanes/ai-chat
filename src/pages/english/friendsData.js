/** La pandilla de Lori: avatares del perfil y guías de los juegos para niños. */
export const FRIENDS = {
  coco: { name: 'Coco', kind: 'el mono', skin: '#9a5b34', dark: '#6f3d20', face: '#f3cfa4', ears: 'side' },
  luna: { name: 'Luna', kind: 'la gata', skin: '#8f7bd8', dark: '#6652b3', face: '#ece6ff', ears: 'point' },
  max: { name: 'Max', kind: 'el perro', skin: '#e2a45c', dark: '#96602a', face: '#fff3df', ears: 'flop' },
  pipo: { name: 'Pipo', kind: 'la rana', skin: '#4fc983', dark: '#268a52', face: '#c9f5d8', ears: 'frog' },
  nina: { name: 'Nina', kind: 'la zorra', skin: '#f0703a', dark: '#5b2a19', face: '#fff3e6', ears: 'point' },
  bruno: { name: 'Bruno', kind: 'el oso', skin: '#7d5a45', dark: '#55392a', face: '#dcbfa4', ears: 'round' },
  mia: { name: 'Mía', kind: 'la coneja', skin: '#f2ecf5', dark: '#f49ab4', face: '#ffffff', ears: 'long' },
  teo: { name: 'Teo', kind: 'el tigre', skin: '#ffab3d', dark: '#4a2b16', face: '#fff6e5', ears: 'round', stripes: true },
  kiki: { name: 'Kiki', kind: 'la panda', skin: '#fbfaf5', dark: '#26303d', face: '#ffffff', ears: 'round', patch: true },
};
export const friendName = (id) => FRIENDS[id]?.name || 'Lori';

const TONES = { sun: 'bg-en-sun', sky: 'bg-en-sky', ok: 'bg-en-ok', brand: 'bg-en-brand', bad: 'bg-en-bad', text: 'bg-en-text' };
export const avatarTone = (tone) => TONES[tone] || TONES.sky;
