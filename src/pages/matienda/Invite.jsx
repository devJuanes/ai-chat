import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import SeoHead from '../../components/seo/SeoHead';
import { PERMISSIONS } from '../../core/matienda';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { TIENDA_INVITE, TIENDA_LOGIN, TIENDA_PANEL, TIENDA_REGISTER } from '../../lib/matiendaPaths';
import EntryPage from './EntryPage';
import { shopApi } from './api';
import { Button, Loading, Notice } from './ui';

export default function Invite() {
  const auth = useAuth();
  const navigate = useNavigate();
  const { hash } = useLocation();
  const token = hash.slice(1);
  const [invite, setInvite] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { shopApi('/invite', { method: 'POST', body: { token } }).then(setInvite, (err) => setError(err.message)); }, [token]);

  const back = { from: TIENDA_INVITE + hash, email: invite?.email };
  const right = auth.user?.email?.toLowerCase() === invite?.email;
  async function accept() {
    setBusy(true);
    setError('');
    try {
      const joined = await api('/api/matienda/invites/accept', { token: auth.getToken(), method: 'POST', body: { token } });
      navigate(`${TIENDA_PANEL}?tienda=${joined.store_id}`, { replace: true });
    } catch (err) { setError(err.message); setBusy(false); }
  }
  const seo = <SeoHead path={TIENDA_INVITE} title="Invitación" noindex />;
  if (!invite) return <EntryPage title={error ? 'No pudimos abrir la invitación' : 'Tu invitación'}>{seo}{error ? <Notice>{error}</Notice> : <Loading />}</EntryPage>;
  return (
    <EntryPage title={`Únete a ${invite.store}`} text={invite.role ? `Te invitaron con el rol ${invite.role}.` : 'Te invitaron a su equipo.'}>
      {seo}
      <p className="m-0 mb-2 font-semibold">Podrás hacer esto:</p>
      <ul className="m-0 mb-6 flex list-disc flex-col gap-1 pl-5 text-ti-dim">{invite.permissions.map((id) => <li key={id}>{PERMISSIONS[id].text}</li>)}</ul>
      <div className="flex flex-col gap-3">
        {error ? <Notice>{error}</Notice> : null}
        {!auth.user ? (
          <><p className="m-0 text-ti-dim">La invitación es para <b className="break-all text-ti-ink">{invite.email}</b>. Usa ese correo.</p><Button to={TIENDA_REGISTER} state={back} variant="primary" size="lg">Crear mi cuenta</Button><Button to={TIENDA_LOGIN} state={back} size="lg">Ya tengo cuenta</Button></>
        ) : right ? <Button variant="primary" size="lg" busy={busy} onClick={accept}>Aceptar invitación</Button> : (
          <><Notice>Entraste como {auth.user.email}, pero la invitación es para {invite.email}.</Notice><Button size="lg" onClick={async () => { await auth.signOut({ redirectTo: null }); }}>Cambiar de cuenta</Button></>
        )}
      </div>
    </EntryPage>
  );
}
