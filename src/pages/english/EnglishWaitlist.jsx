import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronDown, Gamepad2, LoaderCircle, MessageCircle, Send, Sparkles } from 'lucide-react';
import SeoHead from '../../components/seo/SeoHead';
import { COUNTRIES, checkWaitlist } from '../../core/waitlist';
import { api } from '../../lib/api';
import { ENGLISH_LANDING, ENGLISH_LOGIN, ENGLISH_WAITLIST, ENGLISH_WAITLIST_DONE } from '../../lib/englishPaths';
import { absoluteUrl } from '../../lib/site';
import { EntryShell, Field, Notice } from './EntryShell';
import { Confetti } from './Lori';
import { playWin } from './sounds';
import { Button } from './ui';

const EMPTY = { name: '', email: '', phone: '', country: 'CO', website: '' };

export default function EnglishWaitlist() {
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ ...EMPTY, email: location.state?.email || '' });
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState('');
  const { values, errors, ok } = checkWaitlist(form);
  const shown = tried ? errors : {};
  const code = COUNTRIES.find(([id]) => id === form.country)[2];
  const set = (key) => (event) => setForm((old) => ({ ...old, [key]: event.target.value }));

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setTried(true);
    setFailed('');
    if (!ok) {
      const first = ['name', 'email', 'phone'].find((key) => errors[key]);
      event.currentTarget.elements[first]?.focus();
      return;
    }
    setBusy(true);
    try {
      await api('/api/matuenglish/waitlist', { method: 'POST', body: form, timeout: 20000 });
      playWin();
      navigate(ENGLISH_WAITLIST_DONE, { replace: true, state: { name: values.name.split(' ')[0] } });
    } catch (err) {
      setFailed(err.message);
      setBusy(false);
    }
  }

  return (
    <EntryShell
      title={<><span className="text-en-sun">Aparta</span> tu<br /><span className="text-en-sky">lugar</span></>}
      text="Estamos preparando la apertura de MatuEnglish. Déjanos tus datos y te avisamos cuando puedas entrar."
      bubble="Save your spot!"
      action={<Button to={ENGLISH_LOGIN} variant="outline" className="whitespace-nowrap">Ya tengo cuenta</Button>}
    >
      <SeoHead path={ENGLISH_WAITLIST} />
      <form onSubmit={submit} noValidate className="flex flex-col gap-5">
        <h2 className="m-0 text-2xl font-bold tracking-[-0.02em]">Únete a la lista de espera</h2>
        <Field label="Nombre" name="name" value={form.name} onChange={set('name')} error={shown.name} autoComplete="name" placeholder="Ana Gómez" maxLength={80} required />
        <Field label="Correo" name="email" type="email" value={form.email} onChange={set('email')} error={shown.email} hint="Con este correo crearás tu cuenta." autoComplete="email" inputMode="email" placeholder="ana@correo.com" maxLength={160} required />
        <Field
          label="Número de WhatsApp" name="phone" type="tel" value={form.phone} onChange={set('phone')} error={shown.phone}
          autoComplete="tel" inputMode="tel" placeholder={form.country === 'CO' ? '300 123 4567' : 'Tu número'} maxLength={20} required
          before={(
            <span className="relative shrink-0">
              <span aria-hidden="true" className="pointer-events-none flex h-14 items-center gap-1.5 rounded-2xl border-2 border-en-line bg-en-deep pl-3.5 pr-2.5 text-[17px] font-bold">
                +{code}<ChevronDown size={18} className="text-en-sun" />
              </span>
              <select aria-label="País del número" value={form.country} onChange={set('country')} className="absolute inset-0 size-full cursor-pointer rounded-2xl bg-en-deep text-base text-en-text opacity-0 focus-visible:opacity-100">
                {COUNTRIES.map(([id, name, prefix]) => <option key={id} value={id}>{name} (+{prefix})</option>)}
              </select>
            </span>
          )}
        />
        <input type="text" name="website" value={form.website} onChange={set('website')} tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px]" />
        {failed ? <Notice>{failed}</Notice> : null}
        <Button type="submit" variant="primary" size="lg" disabled={busy} icon={busy ? LoaderCircle : undefined} iconEnd={busy ? undefined : ArrowRight} className={`h-14 w-full text-lg ${busy ? '[&_svg]:animate-spin' : ''}`}>
          {busy ? 'Guardando…' : 'Unirme a la lista'}
        </Button>
        <p className="text-[15px] leading-snug text-en-soft">
          Al unirte aceptas que Matubyte guarde estos datos y te escriba para avisarte de la apertura. <Link to="/privacidad" className="font-bold underline underline-offset-4">Política de privacidad</Link>
        </p>
      </form>
    </EntryShell>
  );
}

const NEXT = [
  [Sparkles, 'Terminamos de preparar todo', 'bg-en-sky'],
  [MessageCircle, 'Te avisamos por WhatsApp o correo', 'bg-en-ok'],
  [Send, 'Creas tu cuenta con el correo que dejaste', 'bg-en-sun'],
];

/** Confirmación. Quien llega sin pasar por el formulario la ve sin nombre. */
export function EnglishWaitlistDone() {
  const name = useLocation().state?.name;
  const invite = `Me uní a la lista de espera de MatuEnglish para aprender inglés. Aparta tu lugar: ${absoluteUrl(ENGLISH_WAITLIST)}`;
  return (
    <EntryShell
      mood="cheer"
      bubble="You are in!"
      title={<><span className="text-en-ok">¡Listo{name ? ',' : '!'}</span>{name ? <> <span className="break-words text-en-sun">{name}!</span></> : null}<br />Ya estás <span className="text-en-sky">en la lista</span></>}
      text="Guardamos tus datos. No tienes que hacer nada más."
    >
      <SeoHead path={ENGLISH_WAITLIST_DONE} title="Ya estás en la lista de espera" noindex />
      <Confetti />
      <h2 className="m-0 text-2xl font-bold tracking-[-0.02em]">Qué sigue</h2>
      <ol className="relative m-0 mt-6 grid list-none gap-6 p-0">
        <span aria-hidden="true" className="absolute bottom-6 left-[23px] top-6 w-1.5 rounded-full bg-en-raised" />
        {NEXT.map(([Icon, text, tone]) => (
          <li key={text} className="relative flex items-center gap-4 text-lg font-bold leading-snug">
            <span className={`grid size-13 shrink-0 place-items-center rounded-full text-en-ink ring-4 ring-en-surface ${tone}`}><Icon size={23} aria-hidden="true" /></span>
            {text}
          </li>
        ))}
      </ol>
      <div className="mt-8 grid gap-3">
        <Button to={ENGLISH_LANDING} variant="primary" size="lg" icon={Gamepad2} className="h-14 w-full">Jugar mientras tanto</Button>
        <a href={`https://wa.me/?text=${encodeURIComponent(invite)}`} target="_blank" rel="noopener noreferrer" className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-en-raised px-4 font-bold text-en-text no-underline shadow-[0_4px_0_var(--color-en-deep)] outline-none hover:bg-[#2a4d6f] focus-visible:ring-3 focus-visible:ring-en-text active:translate-y-1 active:shadow-none">
          <MessageCircle size={19} aria-hidden="true" />Invitar por WhatsApp
        </a>
      </div>
    </EntryShell>
  );
}
