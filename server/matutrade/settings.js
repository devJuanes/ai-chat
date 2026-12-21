import { getDb } from '../db.js';

export async function readSetting(key) {
  const { data, error } = await getDb().from('matutrade_app_settings').select('key, value').eq('key', key).limit(1);
  if (error) return null;
  const row = Array.isArray(data) ? data[0] : data;
  const value = row?.value ?? null;
  // MatuDB solo acepta objetos JSON. Las listas se guardan envueltas y se devuelven como arreglo.
  if (value && typeof value === 'object' && !Array.isArray(value) && Array.isArray(value.__matu_list)) {
    return value.__matu_list;
  }
  return value;
}

export async function writeSetting(key, value) {
  const current = await readSetting(key);
  const stored = Array.isArray(value) ? { __matu_list: value } : value;
  const payload = { value: stored, updated_at: new Date().toISOString() };
  if (current != null) {
    const { error } = await getDb().from('matutrade_app_settings').eq('key', key).update(payload);
    if (error) throw Object.assign(new Error(error.message || 'No se pudo guardar el ajuste'), { status: 500 });
    return value;
  }
  const { error } = await getDb().from('matutrade_app_settings').insert({ key, value: stored });
  if (error) {
    const { error: upd } = await getDb().from('matutrade_app_settings').eq('key', key).update(payload);
    if (upd) throw Object.assign(new Error(error.message || 'No se pudo crear el ajuste'), { status: 500 });
  }
  return value;
}
