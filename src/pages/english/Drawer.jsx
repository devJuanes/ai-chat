import { useCallback, useEffect, useRef, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  BookOpen, ChevronRight, CircleHelp, ClipboardCheck, Compass, Flame, GraduationCap, Info, LogOut, Phone, Settings, Share2, Smartphone, Smile, Sparkles, X, Zap,
} from 'lucide-react';
import {
  ENGLISH_ACERCA, ENGLISH_AJUSTES, ENGLISH_AYUDA, ENGLISH_CURSOS, ENGLISH_HISTORIAS, ENGLISH_LLAMADA, ENGLISH_NINOS, ENGLISH_NIVEL, ENGLISH_PERFIL, LORI_LIVE_ENABLED,
} from '../../lib/englishPaths';
import { Avatar } from './Friends';
import { VerifiedBadge } from './ShareFriendsModal';
import { Soon } from './ui';

const GROUPS = [
  ['Aprender', [
    [ENGLISH_LLAMADA, 'Llamar a Lori', Phone, !LORI_LIVE_ENABLED ? 'call' : ''],
    [ENGLISH_HISTORIAS, 'Mini historias', BookOpen],
    [ENGLISH_NINOS, 'Para niños', Smile],
    // [ENGLISH_TUTOR, 'Tutor de gramática', MessagesSquare],
    [ENGLISH_NIVEL, 'Prueba de nivel', ClipboardCheck],
    [ENGLISH_CURSOS, 'Cursos', GraduationCap],
  ]],
  ['Tu cuenta', [
    [ENGLISH_AJUSTES, 'Ajustes', Settings],
    [ENGLISH_AYUDA, 'Ayuda', CircleHelp],
    [ENGLISH_ACERCA, 'Acerca de', Info],
  ]],
];
const ROW = 'flex h-12 w-full items-center gap-3.5 rounded-2xl px-3.5 text-left font-medium text-en-text no-underline outline-none transition-colors hover:bg-en-raised focus-visible:ring-3 focus-visible:ring-en-text';
const SLIDE = 260;

/** Menú lateral: entra y sale deslizándose desde la izquierda. Se cierra con Escape, tocando fuera o deslizando. */
export function Drawer({ profile, name, email, level, days, xp, verified, installed, onInstall, onShare, onClose, onGuide, onSoon, onSignOut }) {
  const ref = useRef(null);
  const [closing, setClosing] = useState(false);
  const after = useRef(null);
  const start = useRef(null);
  const navigate = useNavigate();
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  const close = useCallback((then) => {
    after.current = then || after.current;
    setClosing(true);
  }, []);
  useEffect(() => {
    if (!closing) return undefined;
    const timer = window.setTimeout(() => { onClose(); after.current?.(); }, SLIDE - 20);
    return () => window.clearTimeout(timer);
  }, [closing, onClose]);
  const go = (to) => (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    close(() => navigate(to));
  };

  return (
    <dialog
      ref={ref}
      aria-label="Menú"
      data-closing={closing || undefined}
      onCancel={(event) => { event.preventDefault(); close(); }}
      onClick={(event) => { if (event.target === event.currentTarget) close(); }}
      onTouchStart={(event) => { start.current = [event.touches[0].clientX, event.touches[0].clientY]; }}
      onTouchEnd={(event) => {
        const [x, y] = start.current || [0, 0];
        const end = event.changedTouches[0];
        if (x - end.clientX > 60 && Math.abs(end.clientY - y) < 60) close();
      }}
      className="en-drawer m-0 h-dvh max-h-none w-[min(340px,86vw)] max-w-none overflow-y-auto rounded-r-[32px] bg-en-surface p-0 font-en text-base text-en-text"
    >
      <div className="flex min-h-full flex-col px-4 pb-[max(20px,env(safe-area-inset-bottom))] pt-5">
        <div className="flex items-start justify-between">
          <Avatar profile={profile} size={76} />
          <button type="button" onClick={() => close()} aria-label="Cerrar menú" className="grid size-11 place-items-center rounded-2xl text-en-soft outline-none hover:bg-en-raised hover:text-en-text focus-visible:ring-3 focus-visible:ring-en-text"><X size={22} aria-hidden="true" /></button>
        </div>
        <b className="mt-3 flex items-center gap-2 text-2xl font-bold tracking-[-0.02em]"><span className="truncate">{name}</span>{verified ? <VerifiedBadge /> : null}</b>
        <span className="block truncate text-[15px] text-en-soft">{email}</span>
        <ul className="mt-4 flex flex-wrap gap-2 text-[15px] font-bold tabular-nums">
          <li className="flex items-center gap-1.5 rounded-xl bg-en-raised px-3 py-1.5"><Compass size={17} className="text-en-sky" aria-hidden="true" />{level}</li>
          <li className="flex items-center gap-1.5 rounded-xl bg-en-raised px-3 py-1.5"><Flame size={17} className="text-en-brand" aria-hidden="true" />{days} {days === 1 ? 'día' : 'días'}</li>
          <li className="flex items-center gap-1.5 rounded-xl bg-en-raised px-3 py-1.5"><Zap size={17} className="text-en-sun" aria-hidden="true" />{xp} puntos</li>
        </ul>
        <NavLink to={ENGLISH_PERFIL} onClick={go(ENGLISH_PERFIL)} className="mt-5 flex h-13 items-center justify-between rounded-2xl bg-en-sun px-4 font-bold text-en-ink no-underline outline-none hover:bg-[#ffc83d] focus-visible:ring-3 focus-visible:ring-en-text">Ver mi perfil<ChevronRight size={20} aria-hidden="true" /></NavLink>
        {GROUPS.map(([title, items]) => (
          <nav key={title} aria-label={title} className="mt-5">
            <h2 className="mb-1 px-3.5 text-[15px] font-bold text-en-soft">{title}</h2>
            {items.map(([to, label, Icon, soon]) => soon ? (
              <button key={to} type="button" onClick={() => close(() => onSoon?.(soon))} className={ROW}><Icon size={20} className="shrink-0 text-en-soft" aria-hidden="true" /><span>{label}</span><Soon className="ml-auto" /></button>
            ) : (
              <NavLink key={to} to={to} onClick={go(to)} className={({ isActive }) => `${ROW} ${isActive ? 'bg-en-raised !font-bold text-en-sun' : ''}`}><Icon size={20} className="shrink-0 text-en-soft" aria-hidden="true" />{label}</NavLink>
            ))}
            {title === 'Tu cuenta' ? <button type="button" className={ROW} onClick={() => close(onGuide)}><Sparkles size={20} className="shrink-0 text-en-soft" aria-hidden="true" />Cómo funciona</button> : null}
            {title === 'Tu cuenta' ? <button type="button" className={ROW} onClick={() => close(onShare)}><Share2 size={20} className="shrink-0 text-en-sun" aria-hidden="true" />Compartir con amigos</button> : null}
            {title === 'Tu cuenta' && !installed ? <button type="button" className={ROW} onClick={() => close(onInstall)}><Smartphone size={20} className="shrink-0 text-en-sun" aria-hidden="true" />Instalar app</button> : null}
          </nav>
        ))}
        <button type="button" className={`${ROW} mt-auto !text-en-bad`} onClick={() => close(onSignOut)}><LogOut size={20} className="shrink-0" aria-hidden="true" />Cerrar sesión</button>
      </div>
    </dialog>
  );
}
