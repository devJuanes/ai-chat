import { getDb, newId } from '../db.js';

const FEATURES = new Set(['call', 'chat']);
const VOTES = new Set(['like', 'dislike']);

function fail(message, status = 400) {
  return Object.assign(new Error(message), { status });
}

export async function getFeatureVotes(userId) {
  const { data, error } = await getDb()
    .from('matuenglish_feature_votes')
    .select('feature, vote')
    .eq('user_id', userId)
    .limit(20);
  if (error) throw fail('No pudimos leer tu respuesta. Inténtalo de nuevo.', 503);
  const rows = Array.isArray(data) ? data : data ? [data] : [];
  const votes = {};
  for (const row of rows) {
    if (FEATURES.has(row.feature) && VOTES.has(row.vote)) {
      votes[row.feature] = row.vote;
    }
  }
  return { votes };
}

export async function saveFeatureVote(userId, body) {
  const feature = String(body?.feature || '').trim().toLowerCase();
  const vote = String(body?.vote || '').trim().toLowerCase();
  if (!FEATURES.has(feature)) throw fail('Opción no válida.', 400);
  if (!VOTES.has(vote)) throw fail('Respuesta no válida.', 400);

  const db = getDb();
  const now = new Date().toISOString();
  const { data, error: selErr } = await db
    .from('matuenglish_feature_votes')
    .select('id, vote')
    .eq('user_id', userId)
    .eq('feature', feature)
    .limit(1);
  if (selErr) throw fail('No pudimos guardar tu respuesta. Inténtalo de nuevo.', 503);

  const existing = Array.isArray(data) ? data[0] : data;
  if (existing?.id) {
    const { error: updErr } = await db
      .from('matuenglish_feature_votes')
      .eq('id', existing.id)
      .eq('user_id', userId)
      .update({ vote, updated_at: now });
    if (updErr) throw fail('No pudimos actualizar tu respuesta. Inténtalo de nuevo.', 503);
    return { ok: true, feature, vote };
  }

  const { error: insErr } = await db
    .from('matuenglish_feature_votes')
    .insert({
      id: newId(),
      user_id: userId,
      feature,
      vote,
      created_at: now,
      updated_at: now,
    });
  if (insErr) {
    // Si llegó una carrera contra el UNIQUE (user_id, feature), leemos la fila y actualizamos.
    const { data: retryData } = await db
      .from('matuenglish_feature_votes')
      .select('id')
      .eq('user_id', userId)
      .eq('feature', feature)
      .limit(1);
    const retryRow = Array.isArray(retryData) ? retryData[0] : retryData;
    if (retryRow?.id) {
      const { error: retryUpdErr } = await db
        .from('matuenglish_feature_votes')
        .eq('id', retryRow.id)
        .eq('user_id', userId)
        .update({ vote, updated_at: now });
      if (!retryUpdErr) return { ok: true, feature, vote };
    }
    throw fail('No pudimos guardar tu respuesta. Inténtalo de nuevo.', 503);
  }
  return { ok: true, feature, vote };
}
