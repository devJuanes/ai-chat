import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../lib/auth';
import { api } from '../../lib/api';
import { fmtDate } from './deskHooks';
import { Empty, ErrorBox, Modal, NewButton, Page, Preloader, Toast } from './ui';

const SYMBOLS = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'USDCOP', 'EURUSD', 'AAPL', 'NVDA', 'MSFT'];

function money(value, digits = 4) {
  if (value == null || Number.isNaN(Number(value))) return '—';
  return Number(value).toLocaleString('es-CO', { maximumFractionDigits: digits });
}

function Pnl({ value }) {
  const n = Number(value);
  if (value == null || Number.isNaN(n)) return '—';
  return <span className={n > 0 ? 'up' : n < 0 ? 'down' : ''}>{n > 0 ? '+' : ''}{money(n, 2)}</span>;
}

/** Libro de práctica: posiciones de papel con precio en vivo. */
export default function MatuTradeBook() {
  const auth = useAuth();
  const token = auth.getToken();
  const [positions, setPositions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('open');
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ symbol: 'BTCUSDT', side: 'largo', qty: '1' });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [closing, setClosing] = useState('');
  const [toast, setToast] = useState('');

  const load = useCallback(() => api('/api/matutrade/book', { token })
    .then((json) => { setPositions(json.positions || []); setError(''); })
    .catch((err) => setError(err.message || 'No se pudo leer el libro'))
    .finally(() => setLoading(false)), [token]);

  useEffect(() => {
    load();
    const id = setInterval(() => { if (!document.hidden) load(); }, 20000);
    return () => clearInterval(id);
  }, [load]);

  const open = positions.filter((row) => row.status === 'open');
  const closed = positions.filter((row) => row.status === 'closed');
  const openPnl = useMemo(() => open.reduce((sum, row) => sum + (Number(row.pnl) || 0), 0), [open]);
  const closedPnl = useMemo(() => closed.reduce((sum, row) => sum + (Number(row.pnl) || 0), 0), [closed]);

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const json = await api('/api/matutrade/book', { token, method: 'POST', body: { ...form, qty: Number(form.qty) } });
      if (json.position) setPositions((prev) => [json.position, ...prev]);
      setModal(false);
      setTab('open');
      setToast('Práctica abierta al precio actual.');
    } catch (err) {
      setFormError(err.message || 'No se pudo abrir la práctica');
    } finally {
      setSaving(false);
    }
  };

  const close = async (id) => {
    setClosing(id);
    try {
      const json = await api(`/api/matutrade/book/${id}/close`, { token, method: 'POST', body: {} });
      if (json.position) setPositions((prev) => prev.map((row) => (row.id === id ? json.position : row)));
      setToast('Práctica cerrada.');
    } catch (err) {
      setError(err.message || 'No se pudo cerrar la práctica');
    } finally {
      setClosing('');
    }
  };

  const rows = tab === 'open' ? open : closed;

  return (
    <Page wide title="Libro de práctica" lead="Abres y cierras con el precio en vivo. El resultado es de papel: no hay broker ni dinero real." actions={<NewButton onClick={() => setModal(true)}>Abrir práctica</NewButton>}>
      <ErrorBox message={error} onRetry={load} />
      {loading ? <Preloader /> : (
        <>
          <div className="ui-kpis">
            <div className="ui-kpi"><span>Abiertas</span><strong>{open.length}</strong></div>
            <div className="ui-kpi"><span>Cerradas</span><strong>{closed.length}</strong></div>
            <div className="ui-kpi"><span>P&amp;L abierto</span><strong><Pnl value={openPnl} /></strong></div>
            <div className="ui-kpi"><span>P&amp;L realizado</span><strong><Pnl value={closedPnl} /></strong></div>
          </div>
          <div className="ui-panel">
            <div className="ui-tabs">
              <button type="button" className={tab === 'open' ? 'is-on' : ''} onClick={() => setTab('open')}>Posiciones abiertas<em>{open.length}</em></button>
              <button type="button" className={tab === 'closed' ? 'is-on' : ''} onClick={() => setTab('closed')}>Historial<em>{closed.length}</em></button>
            </div>
            {rows.length ? (
              <div className="ui-scroll">
                <table className="ui-table">
                  <thead>
                    <tr>
                      <th>Instrumento</th><th>Lado</th><th className="num">Cantidad</th><th className="num">Entrada</th>
                      <th className="num">{tab === 'open' ? 'Precio actual' : 'Salida'}</th><th className="num">P&amp;L</th><th>{tab === 'open' ? 'Abierta' : 'Cerrada'}</th>{tab === 'open' ? <th /> : null}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row.id}>
                        <td><div className="ui-sym"><div><b>{row.symbol}</b><small>{row.name || ''}</small></div></div></td>
                        <td>{row.side === 'corto' ? <span className="ui-badge red">▼ Corto</span> : <span className="ui-badge blue">▲ Largo</span>}</td>
                        <td className="num">{money(row.qty)}</td>
                        <td className="num">{money(row.entry)}</td>
                        <td className="num">{money(tab === 'open' ? row.mark : row.exit)}</td>
                        <td className="num"><Pnl value={row.pnl} /></td>
                        <td>{fmtDate(tab === 'open' ? row.opened_at : row.closed_at)}</td>
                        {tab === 'open' ? (
                          <td className="act"><button type="button" className="td-btn" disabled={closing === row.id} onClick={() => close(row.id)}>Cerrar</button></td>
                        ) : null}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : tab === 'open' ? (
              <Empty title="No hay prácticas abiertas" text="Abre una posición de papel y sigue su resultado con el precio en vivo."><NewButton onClick={() => setModal(true)}>Abrir práctica</NewButton></Empty>
            ) : <Empty title="Sin historial" text="Las prácticas cerradas aparecen aquí." />}
          </div>
        </>
      )}

      <Modal open={modal} title="Abrir práctica" onClose={() => setModal(false)} footer={<><button type="button" className="td-btn" onClick={() => setModal(false)}>Cancelar</button><button type="submit" form="book-form" className="td-btn is-primary" disabled={saving}>{saving ? <span className="ui-ring is-btn" /> : null}Abrir al precio actual</button></>}>
        <form id="book-form" className="ui-form" onSubmit={submit}>
          <div className="ui-side">
            <button type="button" className={form.side === 'largo' ? 'is-buy' : ''} onClick={() => setForm({ ...form, side: 'largo' })}>▲ Largo</button>
            <button type="button" className={form.side === 'corto' ? 'is-sell' : ''} onClick={() => setForm({ ...form, side: 'corto' })}>▼ Corto</button>
          </div>
          <div className="ui-grid2">
            <label className="td-label">Instrumento
              <select className="td-select" value={form.symbol} onChange={(e) => setForm({ ...form, symbol: e.target.value })}>{SYMBOLS.map((s) => <option key={s}>{s}</option>)}</select>
            </label>
            <label className="td-label">Cantidad<input className="td-input td-mono" type="number" min="0.0001" step="any" value={form.qty} onChange={(e) => setForm({ ...form, qty: e.target.value })} required /></label>
          </div>
          <ErrorBox message={formError} />
        </form>
      </Modal>
      <Toast message={toast} onDone={() => setToast('')} />
    </Page>
  );
}
