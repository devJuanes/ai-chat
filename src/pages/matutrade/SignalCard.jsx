import { Check, X } from 'lucide-react';
import { useState } from 'react';
import { Preloader } from './ui';

function fmt(value, decimals) {
  return value == null || !Number.isFinite(Number(value)) ? '—' : Number(value).toFixed(decimals);
}

/**
 * Tarjeta de la mejor señal: una a la vez, con Aceptar / Rechazar
 * y la pérdida máxima que define el lote.
 */
export default function SignalCard({ best, decimalsOf, current, onOpen, onPlan, onAlert }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [confirmBox, setConfirmBox] = useState(null);
  const [testing, setTesting] = useState({ key: '', ok: false });
  const s = best.signal;
  const risk = best.risk;
  // La confirmación y la casilla valen solo para la señal en la que se abrieron.
  const confirm = confirmBox && confirmBox.key === s?.key ? confirmBox.value : null;
  const setConfirm = (value) => setConfirmBox(value ? { key: s?.key, value } : null);
  const testingOk = testing.key === s?.key && testing.ok;
  const setTestingOk = (ok) => setTesting({ key: s?.key, ok });
  const account = best.mt5?.account;
  const mt5Line = account
    ? `MT5 · ${account.server} · cuenta ${account.mode}${account.algoAllowed ? '' : ' · activa Trading algorítmico'}`
    : (best.mt5?.error || 'MT5 · revisando el terminal');

  const askOpen = async () => {
    const json = await best.preview();
    if (json) setConfirm(json);
  };

  const openOrder = async () => {
    const json = await best.decide('accepted', { acceptTesting: testingOk });
    if (json) setConfirm(null);
  };

  const riskRow = (
    <div className="sg-risk">
      {editing ? (
        <form className="sg-risk-form" onSubmit={async (e) => { e.preventDefault(); if (await best.saveRisk(Number(draft))) setEditing(false); }}>
          <label htmlFor="sg-max">Pérdida máx.</label>
          <input id="sg-max" className="td-input td-mono" inputMode="decimal" autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} />
          <span>USD</span>
          <button type="submit" className="td-btn is-primary" disabled={best.busy === 'risk'}>Guardar</button>
        </form>
      ) : (
        <button type="button" className="sg-risk-btn" onClick={() => { setDraft(String(risk?.maxLossUsd ?? 10)); setEditing(true); }}>
          Pérdida máxima por operación <b>{risk ? `${risk.maxLossUsd} USD` : '—'}</b> <em>Editar</em>
        </button>
      )}
    </div>
  );

  if (!best.loaded) {
    return <div className="sg-card"><p className="sg-kicker">Mejor señal ahora</p><Preloader inline /></div>;
  }

  if (!s) {
    return (
      <div className="sg-card">
        {best.notice ? <p className="sg-notice">{best.notice}</p> : null}
        <p className="sg-title">Sin señales por ahora</p>
        <p className="tc-dim">Ningún mercado tiene una entrada clara que no hayas revisado. Te mostramos la siguiente apenas aparezca.</p>
        {riskRow}
        {best.error ? <p className="ui-warn is-bad">{best.error}</p> : null}
      </div>
    );
  }

  const d = decimalsOf(s.symbol);
  const buy = s.direction === 'buy';
  const here = current.symbol === s.symbol && current.timeframe === s.timeframe;
  return (
    <div className={`sg-card is-${s.direction}`}>
      {best.notice ? <p className="sg-notice">{best.notice}</p> : null}
      <div className="sg-head">
        <span className="sg-kicker">Mejor señal ahora{best.pending > 1 ? ` · 1 de ${best.pending}` : ''}</span>
        <span className={`sg-side ${buy ? 'is-buy' : 'is-sell'}`}>{buy ? '▲ COMPRA' : '▼ VENTA'}</span>
      </div>
      <p className="sg-mt5">{mt5Line}</p>
      <p className="sg-title">{s.symbol} <small>{s.timeframe} · {s.strategyName}</small></p>
      {s.validation?.status === 'respaldada' ? (
        <p className="sg-proof is-ok">
          <b><Check size={14} aria-hidden="true" className="inline align-[-2px]" /> Respaldada por el historial.</b> En {s.validation.backtest.n} operaciones fuera de muestra con spread real: {(s.validation.backtest.winRate * 100).toFixed(0)}% aciertos, {s.validation.backtest.avgR >= 0 ? '+' : ''}{s.validation.backtest.avgR.toFixed(2)} R por operación.{s.validation.live?.trades ? ` En vivo: ${s.validation.live.trades} cerradas, ${s.validation.live.avgR >= 0 ? '+' : ''}${s.validation.live.avgR.toFixed(2)} R.` : ''} Ganar en el pasado no garantiza ganar ahora.
        </p>
      ) : (
        <p className="sg-proof is-test">
          <b>En prueba.</b> No hay historial suficiente que demuestre que esta combinación gana. Úsala solo en cuenta demo.
        </p>
      )}
      <dl className="sg-levels">
        <div><dt>Entrada</dt><dd>{fmt(s.entry, d)}</dd></div>
        <div><dt>Stop loss</dt><dd className="is-down">{fmt(s.stopLoss, d)}<small>−{fmt(s.slPips, 1)} pips · −{s.lossUsd} USD</small></dd></div>
        <div><dt>Take profit</dt><dd className="is-up">{fmt(s.takeProfit, d)}<small>+{fmt(s.tpPips, 1)} pips · +{s.gainUsd ?? '—'} USD</small></dd></div>
        <div><dt>Lote</dt><dd>{s.lot}<small>R:R {s.rewardRisk ?? '—'}</small></dd></div>
      </dl>
      {s.lotTooSmall ? (
        <p className="ui-warn">Con {risk?.maxLossUsd} USD el lote queda bajo el mínimo ({s.minLot ?? '0.01'}). Con el lote mínimo perderías {s.minLossUsd ?? '—'} USD en el stop.</p>
      ) : null}
      {s.livePrice ? <p className="sg-reason">Precio ahora {fmt(s.livePrice, d)}. Stop {fmt(s.stopLoss, d)} · objetivo {fmt(s.takeProfit, d)}.</p> : null}
      {s.reason ? <p className="sg-reason">{s.reason}</p> : null}
      {riskRow}
      {!here ? <button type="button" className="tc-cta is-ghost" onClick={() => onOpen(s)}>Ver en el gráfico</button> : null}
      {confirm ? (
        <div className="sg-confirm">
          <p>Se abre en MT5 la misma operación: {confirm.order.direction === 'buy' ? 'compra' : 'venta'} {confirm.order.volume} {confirm.order.symbol} a mercado, stop {confirm.order.stopLoss} y objetivo {confirm.order.takeProfit}.</p>
          <p>El stop y el objetivo guardan la misma distancia de la señal, medidos desde el precio del broker: bid {confirm.order.bid} · ask {confirm.order.ask}. Cuenta {confirm.account.mode} en {confirm.account.server}.</p>
          {Number(confirm.order.volume) > Number(confirm.signal.lot) ? <p>El broker pide un lote mínimo de {confirm.order.volume}. La pérdida en el stop puede ser mayor que la de la tarjeta.</p> : null}
          {confirm.signal.lotTooSmall ? <p>Con el lote mínimo la pérdida en el stop es {confirm.signal.minLossUsd} USD.</p> : null}
          {!confirm.account.algoAllowed ? <p>Activa Trading algorítmico en MetaTrader 5 antes de abrir la orden.</p> : null}
          {s.validation?.status !== 'respaldada' ? (
            <label className="sg-check"><input type="checkbox" checked={testingOk} onChange={(e) => setTestingOk(e.target.checked)} /> Entiendo que esta estrategia está en prueba y que puedo perder lo del stop.{confirm.account.mode && !/demo/i.test(confirm.account.mode) ? ' Esta es una cuenta REAL.' : ''}</label>
          ) : null}
          <div className="sg-actions">
            <button type="button" className="td-btn" disabled={Boolean(best.busy)} onClick={() => setConfirm(null)}>Cancelar</button>
            <button type="button" className={`td-btn ${buy ? 'is-buy' : 'is-sell'}`} disabled={Boolean(best.busy) || !confirm.account.algoAllowed || (s.validation?.status !== 'respaldada' && !testingOk)} onClick={openOrder}>{best.busy === 'accepted' ? <span className="ui-ring is-btn" /> : 'Abrir en MT5'}</button>
          </div>
        </div>
      ) : (
        <div className="sg-actions">
          <button type="button" className="td-btn" disabled={Boolean(best.busy)} onClick={() => best.decide('rejected')}>{best.busy === 'rejected' ? <span className="ui-ring is-btn" /> : <X size={14} aria-hidden="true" className="inline align-[-2px]" />} Rechazar</button>
          <button type="button" className={`td-btn ${buy ? 'is-buy' : 'is-sell'}`} disabled={Boolean(best.busy)} onClick={askOpen}>{best.busy === 'preview' ? <span className="ui-ring is-btn" /> : <Check size={14} aria-hidden="true" className="inline align-[-2px]" />} La tomé</button>
        </div>
      )}
      <div className="sg-links">
        <button type="button" className="ui-link-btn" onClick={() => onPlan(s)}>Abrir en el planificador</button>
        <button type="button" className="ui-link-btn" onClick={() => onAlert(s)}>Avisarme en SL y TP</button>
        <button type="button" className="ui-link-btn" disabled={Boolean(best.busy)} onClick={() => best.decide('missed')}>Ya se pasó</button>
      </div>
      {best.error ? <p className="ui-warn is-bad">{best.error}</p> : null}
      {best.history?.length ? (
        <details className="sg-history">
          <summary>Mis decisiones ({best.history.length})</summary>
          <ul>
            {best.history.slice(0, 8).map((h) => (
              <li key={h.key}>
                <span className={`ui-badge ${h.decision === 'accepted' ? 'is-up' : ''}`}>{h.decision === 'accepted' ? 'Tomada' : h.decision === 'missed' ? 'Se pasó' : 'Rechazada'}</span>
                <b>{h.symbol}</b> {h.direction === 'buy' ? '▲' : '▼'} {h.timeframe}
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </div>
  );
}
