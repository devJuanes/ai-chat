import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { INSTRUMENT_SPECS } from '../../core/instruments.js';

const CLASS_LABEL = { forex: 'Forex', metal: 'Metales', index: 'Índices', crypto: 'Cripto', stock: 'Acciones' };

/** Buscador de instrumentos de la cabecera. Ctrl+K o / lo abre; Enter abre el gráfico. */
export default function SymbolSearch() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const input = useRef(null);

  useEffect(() => {
    const onKey = (event) => {
      const typing = /input|textarea|select/i.test(document.activeElement?.tagName || '');
      if ((event.key === 'k' && (event.ctrlKey || event.metaKey)) || (event.key === '/' && !typing)) {
        event.preventDefault();
        setOpen(true);
      }
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => { if (open) input.current?.focus(); }, [open]);

  const list = useMemo(() => {
    const query = q.trim().toLowerCase();
    return INSTRUMENT_SPECS.filter((item) => !query || `${item.symbol} ${item.name}`.toLowerCase().includes(query)).slice(0, 40);
  }, [q]);

  const go = (symbol) => {
    setOpen(false);
    setQ('');
    setActive(0);
    navigate(`/matutrade/grafico?symbol=${symbol}`);
  };

  return (
    <>
      <button type="button" className="mt-head-search" onClick={() => setOpen(true)}>
        <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M20 20l-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        <span>Buscar instrumento</span>
        <kbd>Ctrl K</kbd>
      </button>
      {open ? (
        <div className="ui-modal-wrap is-top" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
          <div className="ui-modal is-md ss-box" role="dialog" aria-modal="true" aria-label="Buscar instrumento">
            <input
              ref={input}
              className="ss-input"
              placeholder="EURUSD, oro, bitcoin…"
              value={q}
              onChange={(e) => { setQ(e.target.value); setActive(0); }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') { e.preventDefault(); setActive((v) => Math.min(list.length - 1, v + 1)); }
                if (e.key === 'ArrowUp') { e.preventDefault(); setActive((v) => Math.max(0, v - 1)); }
                if (e.key === 'Enter' && list[active]) go(list[active].symbol);
              }}
            />
            <div className="ss-list" role="listbox">
              {list.map((item, index) => (
                <button
                  key={item.symbol}
                  type="button"
                  role="option"
                  aria-selected={index === active}
                  className={index === active ? 'is-on' : ''}
                  onMouseEnter={() => setActive(index)}
                  onClick={() => go(item.symbol)}
                >
                  <b>{item.symbol}</b>
                  <span>{item.name}</span>
                  <small>{CLASS_LABEL[item.assetClass] || ''}</small>
                </button>
              ))}
              {!list.length ? <p className="ss-none">Sin resultados para “{q}”.</p> : null}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
