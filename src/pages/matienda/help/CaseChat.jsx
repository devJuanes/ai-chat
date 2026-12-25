import { useCallback, useEffect, useRef, useState } from 'react';
import { TICKET_STATUS } from '../../../core/matienda';
import { api } from '../../../lib/api';
import { upload } from '../api';
import { Thread } from '../Conversation';
import { openStream } from '../live';
import { Button, Notice, Skeleton, Tag } from '../ui';

/** Un caso visto por quien pidió ayuda. Funciona con cuenta y sin ella: la llave es el enlace. */
export default function CaseChat({ token, back }) {
  const base = `/api/matienda/public/tickets/${encodeURIComponent(token)}`;
  const [state, setState] = useState({ data: null, error: '' });
  const [busy, setBusy] = useState(false);
  const live = useRef(true);
  const load = useCallback(() => api(base).then((data) => { if (live.current) setState({ data, error: '' }); }, (err) => { if (live.current) setState((old) => ({ ...old, error: err.message })); }), [base]);
  useEffect(() => {
    live.current = true;
    load();
    const stop = openStream(`${base}/live`, '', load);
    return () => { live.current = false; stop(); };
  }, [base, load]);
  const { data, error } = state;
  if (!data) return error ? <div className="p-4"><Notice>{error}</Notice></div> : <Skeleton />;
  const status = TICKET_STATUS[data.status];
  const send = async (message) => setState({ data: await api(`${base}/messages`, { method: 'POST', body: message }), error: '' });
  const solve = async () => { setBusy(true); try { setState({ data: await api(`${base}/solve`, { method: 'POST' }), error: '' }); } catch (err) { setState({ data, error: err.message }); } setBusy(false); };
  // En el chat, "tienda" es MaTienda.
  const messages = data.messages.map((item) => ({ ...item, author: item.author === 'equipo' ? 'tienda' : item.author }));
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 items-center gap-2.5 border-b border-ti-line bg-white px-3 py-2.5">
        {back}
        <div className="min-w-0 flex-1 pl-1"><h2 className="m-0 truncate text-[17px] font-bold leading-tight">{data.subject}</h2><p className="m-0 mt-1 flex items-center gap-2 text-[14px] text-ti-dim"><span className="whitespace-nowrap">Caso #{data.number}</span><Tag tone={status.tone}>{status.mine}</Tag></p></div>
        {data.status === 'resuelto' ? null : <Button size="sm" busy={busy} onClick={solve}>Ya quedó</Button>}
      </div>
      {error ? <div className="p-2"><Notice>{error}</Notice></div> : null}
      <div className="min-h-0 flex-1"><Thread mine="cliente" messages={messages} onSend={send} onPhoto={(file) => upload(`${base}/images`, file)} onRead={() => api(`${base}/read`, { method: 'POST' }).catch(() => {})} /></div>
    </div>
  );
}
