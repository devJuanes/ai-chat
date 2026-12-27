import crypto from 'node:crypto';
import { getDb, newId } from '../db.js';
import { REFERRAL_GOAL, REFERRAL_REWARD_XP, cleanReferralCode, referralProgress } from '../../src/core/englishReferral.js';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function fail(message, status = 400) {
  return Object.assign(new Error(message), { status });
}

function rowsOf(data) {
  return Array.isArray(data) ? data : data ? [data] : [];
}

function makeCode() {
  const bytes = crypto.randomBytes(8);
  return [...bytes].map((byte) => ALPHABET[byte % ALPHABET.length]).join('');
}

async function codeRow(userId) {
  const { data, error } = await getDb()
    .from('matuenglish_referral_codes')
    .select('id, user_id, code, verified_at, reward_xp')
    .eq('user_id', userId)
    .limit(1);
  if (error) throw fail('No pudimos leer tu código de invitación. Inténtalo de nuevo.', 503);
  return rowsOf(data)[0] || null;
}

async function findCode(code) {
  const clean = cleanReferralCode(code);
  if (clean.length < 6) return null;
  const { data, error } = await getDb()
    .from('matuenglish_referral_codes')
    .select('id, user_id, code, verified_at, reward_xp')
    .eq('code', clean)
    .limit(1);
  if (error) throw fail('No pudimos revisar esa invitación. Inténtalo de nuevo.', 503);
  return rowsOf(data)[0] || null;
}

export async function isValidReferralCode(code) {
  return Boolean(await findCode(code));
}

export async function ensureReferralCode(userId) {
  const existing = await codeRow(userId);
  if (existing?.code) return existing;
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const code = makeCode();
    const { error } = await getDb().from('matuenglish_referral_codes').insert({
      id: newId(),
      user_id: userId,
      code,
      verified_at: null,
      reward_xp: 0,
      created_at: new Date().toISOString(),
    });
    if (!error) return codeRow(userId);
    const again = await codeRow(userId);
    if (again?.code) return again;
  }
  throw fail('No pudimos crear tu código de invitación. Inténtalo de nuevo.', 503);
}

async function listReferrals(userId) {
  const { data, error } = await getDb()
    .from('matuenglish_referrals')
    .select('id, referred_id, referred_name, created_at')
    .eq('referrer_id', userId)
    .limit(50);
  if (error) throw fail('No pudimos leer a tus amigos. Inténtalo de nuevo.', 503);
  return rowsOf(data);
}

async function grantReward(userId, row, count) {
  if (count < REFERRAL_GOAL || row.verified_at) return row;
  const now = new Date().toISOString();
  const { error } = await getDb()
    .from('matuenglish_referral_codes')
    .eq('id', row.id)
    .eq('user_id', userId)
    .update({ verified_at: now, reward_xp: REFERRAL_REWARD_XP });
  if (error) throw fail('No pudimos guardar tu recompensa. Inténtalo de nuevo.', 503);
  try {
    const { rewardReferral } = await import('./progress.js');
    await rewardReferral(userId, REFERRAL_REWARD_XP);
  } catch (err) {
    console.warn('[matuenglish] referral reward', err?.message || err);
  }
  return { ...row, verified_at: now, reward_xp: REFERRAL_REWARD_XP };
}

export async function getReferralStatus(userId) {
  const row = await ensureReferralCode(userId);
  const friends = await listReferrals(userId);
  const progress = referralProgress(friends.length);
  const saved = progress.verified ? await grantReward(userId, row, friends.length) : row;
  return {
    code: saved.code,
    friends: progress.friends,
    goal: progress.goal,
    left: progress.left,
    verified: Boolean(saved.verified_at) || progress.verified,
    rewardXp: Number(saved.reward_xp) || 0,
    people: friends.map((item) => ({
      name: String(item.referred_name || 'Amigo').slice(0, 40),
      at: item.created_at,
    })),
  };
}

export async function attachReferral({ referredId, referredName, code }) {
  const clean = cleanReferralCode(code);
  if (!clean || !referredId) return null;
  const owner = await findCode(clean);
  if (!owner?.user_id || owner.user_id === referredId) return null;

  const { data, error } = await getDb()
    .from('matuenglish_referrals')
    .select('id')
    .eq('referred_id', referredId)
    .limit(1);
  if (error) throw fail('No pudimos guardar la invitación.', 503);
  if (rowsOf(data)[0]?.id) return null;

  const { error: insErr } = await getDb().from('matuenglish_referrals').insert({
    id: newId(),
    referrer_id: owner.user_id,
    referred_id: referredId,
    referred_name: String(referredName || 'Amigo').replace(/[<>]/g, '').trim().slice(0, 40) || 'Amigo',
    code: owner.code,
    created_at: new Date().toISOString(),
  });
  if (insErr) {
    const again = await getDb().from('matuenglish_referrals').select('id').eq('referred_id', referredId).limit(1);
    if (rowsOf(again.data)[0]?.id) return null;
    throw fail('No pudimos guardar la invitación.', 503);
  }

  const friends = await listReferrals(owner.user_id);
  if (friends.length >= REFERRAL_GOAL) await grantReward(owner.user_id, owner, friends.length);
  return { referrerId: owner.user_id, count: friends.length };
}

export async function peekReferral(code) {
  const owner = await findCode(code);
  return { ok: Boolean(owner?.code), code: owner?.code || '' };
}
