/** Avatares, colores y metas del perfil. Los dibujos están en pages/english/Friends.jsx. */
export const AVATARS = ['lori', 'coco', 'luna', 'max', 'pipo', 'nina', 'bruno', 'mia', 'teo', 'kiki'];
export const AVATAR_TONES = ['sun', 'sky', 'ok', 'brand', 'bad', 'text'];
export const GOALS = [
  { xp: 15, title: 'Tranquila', text: 'Una lección al día' },
  { xp: 30, title: 'Normal', text: 'Dos lecciones al día' },
  { xp: 60, title: 'Seria', text: 'Cuatro lecciones al día' },
  { xp: 100, title: 'Intensa', text: 'Para avanzar muy rápido' },
];

export function cleanProfile(raw) {
  const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  return {
    name: String(src.name || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 30),
    avatar: AVATARS.includes(src.avatar) ? src.avatar : 'lori',
    tone: AVATAR_TONES.includes(src.tone) ? src.tone : 'sky',
    goal: GOALS.some((item) => item.xp === Number(src.goal)) ? Number(src.goal) : 30,
  };
}
