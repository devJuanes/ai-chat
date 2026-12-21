import { useEffect, useRef } from 'react';

/** Preloader circular. Nunca texto "Cargando…". */
export function Preloader({ inline = false, size = 34 }) {
  return (
    <div className={inline ? 'ui-preload is-inline' : 'ui-preload'} role="status" aria-label="Cargando">
      <span className="ui-ring" style={{ width: size, height: size }} />
    </div>
  );
}

/** Cabecera de página: título a la izquierda, acción principal a la derecha. */
export function PageHead({ title, lead, children }) {
  return (
    <header className="ui-head">
      <div>
        <h1>{title}</h1>
        {lead ? <p>{lead}</p> : null}
      </div>
      {children ? <div className="ui-head-actions">{children}</div> : null}
    </header>
  );
}

export function Page({ title, lead, actions, children, wide = false }) {
  return (
    <div className={wide ? 'td-page is-wide' : 'td-page'}>
      {title ? <PageHead title={title} lead={lead}>{actions}</PageHead> : null}
      {children}
    </div>
  );
}

export function Empty({ title, text, children }) {
  return (
    <div className="ui-empty">
      <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h10M4 17h7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
      <strong>{title}</strong>
      {text ? <p>{text}</p> : null}
      {children}
    </div>
  );
}

export function ErrorBox({ message, onRetry }) {
  if (!message) return null;
  return (
    <div className="td-error ui-error">
      <span>{message}</span>
      {onRetry ? <button type="button" onClick={onRetry}>Reintentar</button> : null}
    </div>
  );
}

/** Modal accesible: Esc cierra, clic fuera cierra, foco al primer campo. */
export function Modal({ open, title, onClose, children, footer, size = 'md' }) {
  const box = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => { if (event.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const first = box.current?.querySelector('input, select, textarea, button:not(.ui-modal-x)');
    first?.focus();
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="ui-modal-wrap" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className={`ui-modal is-${size}`} role="dialog" aria-modal="true" aria-label={title} ref={box}>
        <div className="ui-modal-head">
          <h2>{title}</h2>
          <button type="button" className="ui-modal-x" onClick={onClose} aria-label="Cerrar">×</button>
        </div>
        <div className="ui-modal-body">{children}</div>
        {footer ? <div className="ui-modal-foot">{footer}</div> : null}
      </div>
    </div>
  );
}

/** Botón "Nuevo" con icono +. */
export function NewButton({ children, onClick }) {
  return (
    <button type="button" className="td-btn is-primary" onClick={onClick}>
      <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
      {children}
    </button>
  );
}

export function Toast({ message, onDone }) {
  useEffect(() => {
    if (!message) return undefined;
    const id = setTimeout(onDone, 2600);
    return () => clearTimeout(id);
  }, [message, onDone]);
  if (!message) return null;
  return <div className="ui-toast" role="status">{message}</div>;
}
