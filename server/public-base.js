import { config } from './config.js';

/** Dirección pública para los enlaces de los correos. Nunca devuelve localhost. */
export function publicBase(brand) {
  const id = String(brand || '').toLowerCase();
  if (id === 'edu') {
    return (
      config.eduCreatorPublicUrl || 'https://educreator.matubyte.com'
    ).replace(/\/$/, '');
  }
  const raw = config.publicAppUrl || '';
  if (!raw || /localhost|127\.0\.0\.1/.test(raw)) return 'https://ai.matubyte.com';
  return raw.replace(/\/$/, '');
}
