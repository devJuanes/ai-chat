/** Nombre y color que alguien probó en la página de inicio: siguen puestos al registrarse y al crear la tienda. */
const KEY = 'matienda_prueba';
export const COLORS = [['#9b2f5b', 'Frambuesa'], ['#4a2350', 'Ciruela'], ['#1f6b4f', 'Bosque'], ['#b84a2c', 'Terracota'], ['#17171b', 'Negro']];

export function readDraft() {
  try {
    const { name, color } = JSON.parse(sessionStorage.getItem(KEY)) || {};
    return { name: String(name || '').slice(0, 60), color: /^#[0-9a-f]{6}$/i.test(color) ? color : COLORS[0][0] };
  } catch { return { name: '', color: COLORS[0][0] }; }
}
export function saveDraft(draft) {
  try { sessionStorage.setItem(KEY, JSON.stringify(draft)); } catch { /* sin espacio o bloqueado: solo se pierde la prueba */ }
}
