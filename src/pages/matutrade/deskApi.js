import { api } from '../../lib/api';

export function desk(token, path, options = {}) {
  return api(`/api/matutrade${path}`, { token, ...options });
}

export function lightText(state) {
  if (state === 'green') return '▲ Verde';
  if (state === 'red') return '▼ Rojo';
  return '● Dorado';
}
