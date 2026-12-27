/** Meta de amigos que se registran con tu enlace para verificar la cuenta y abrir otros cursos. */
export const REFERRAL_GOAL = 7;
export const REFERRAL_REWARD_XP = 100;

export function cleanReferralCode(value) {
  return String(value || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
}

export function referralProgress(count) {
  const friends = Math.max(0, Math.floor(Number(count) || 0));
  return {
    friends,
    goal: REFERRAL_GOAL,
    verified: friends >= REFERRAL_GOAL,
    left: Math.max(0, REFERRAL_GOAL - friends),
  };
}
