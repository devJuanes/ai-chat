export const PLAN_LIMITS = {
  free: { alerts: 3, markets: 8, backtests: 1, telegram: false, walkForward: false },
  pro: { alerts: 50, markets: 40, backtests: 10, telegram: true, walkForward: false },
  elite: { alerts: Infinity, markets: Infinity, backtests: 100, telegram: true, walkForward: true },
};

export function can(planId, feature) {
  const plan = PLAN_LIMITS[planId] || PLAN_LIMITS.free;
  if (feature === 'alerts.telegram') return Boolean(plan.telegram);
  if (feature === 'backtest.walkForward') return Boolean(plan.walkForward);
  if (feature === 'alerts') return plan.alerts;
  if (feature === 'markets') return plan.markets;
  if (feature === 'backtests') return plan.backtests;
  return false;
}

export function bannedText(text, words) {
  const value = String(text || '').toLowerCase();
  return (words || []).find((word) => value.includes(String(word).toLowerCase())) || '';
}
