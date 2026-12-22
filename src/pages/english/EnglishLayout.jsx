import { NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import {
  AudioLines, BookOpen, CircleHelp, ClipboardCheck, Compass, Flame, Headphones,
  Info, LayoutDashboard, LogOut, MessagesSquare, Settings,
} from 'lucide-react';
import { useAuth } from '../../lib/auth';
import BrandLogo from '../../components/BrandLogo';
import { applyPageTitle } from '../../lib/pageTitle';
import { streakInfo, todayGoal } from '../../core/englishDashboard';
import {
  ENGLISH_ACERCA, ENGLISH_AJUSTES, ENGLISH_AYUDA, ENGLISH_HABLAR,
  ENGLISH_HOY, ENGLISH_LOGIN, ENGLISH_NIVEL, ENGLISH_REPASO, ENGLISH_RUTA, ENGLISH_TUTOR,
} from '../../lib/englishPaths';
import { useEnglishProgress } from './useEnglishProgress';
import { Bar, Button, Modal, Notice, Spinner, WeekDots } from './ui';

const NAV = [
  { to: ENGLISH_HOY, label: 'Dashboard', icon: LayoutDashboard },
  { to: ENGLISH_RUTA, label: 'Estudiar', icon: Compass },
  { to: ENGLISH_REPASO, label: 'Practicar', icon: Headphones },
  { to: ENGLISH_HABLAR, label: 'Hablar', icon: AudioLines },
  { to: ENGLISH_TUTOR, label: 'Tutor', icon: MessagesSquare },
];
const MENU = [
  { to: ENGLISH_NIVEL, label: 'Prueba de nivel', icon: ClipboardCheck },
  { to: ENGLISH_AJUSTES, label: 'Ajustes', icon: Settings },
  { to: ENGLISH_AYUDA, label: 'Ayuda', icon: CircleHelp },
  { to: ENGLISH_ACERCA, label: 'Acerca de', icon: Info },
];
const POPOVER = 'absolute right-0 top-13 z-30 rounded-2xl border border-en-line bg-en-surface shadow-[0_16px_40px_rgba(0,0,0,0.4)]';
const MENU_ROW = 'flex h-11 w-full items-center gap-3 rounded-lg px-3 font-medium text-en-text no-underline outline-none transition-colors hover:bg-en-raised focus-visible:ring-3 focus-visible:ring-en-text';

function Guide({ onClose, onStart, initial }) {
  return (
    <Modal title={initial ? 'Te damos la bienvenida' : 'Cómo funciona MatuEnglish'} onClose={onClose}>
      <ul className="mt-4 grid gap-4">
        {[
          [Compass, 'Estudia en orden', 'Cada lección abre la siguiente. Cierras A1 y se abre A2.'],
          [Headphones, 'Practica jugando', 'Desliza, arma parejas y escucha las palabras que ya viste.'],
          [AudioLines, 'Habla', 'Escucha la frase, dila y mira qué se entendió.'],
        ].map(([Icon, title, text]) => (
          <li key={title} className="flex gap-3.5">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-en-raised text-en-sun"><Icon size={21} aria-hidden="true" /></span>
            <span><b className="block font-bold">{title}</b><span className="text-[15px] text-en-soft">{text}</span></span>
          </li>
        ))}
      </ul>
      <div className="mt-7 grid gap-3">
        <Button variant="primary" size="lg" onClick={onStart}>{initial ? 'Ya sé algo: hacer la prueba' : 'Hacer la prueba de nivel'}</Button>
        <Button size="lg" onClick={onClose}>{initial ? 'Empiezo desde cero' : 'Entendido'}</Button>
      </div>
    </Modal>
  );
}

function StreakModal({ data, onClose }) {
  const { days, doneToday, week } = streakInfo(data);
  const goal = todayGoal(data);
  return (
    <Modal title={days ? `Racha de ${days} ${days === 1 ? 'día' : 'días'}` : 'Sin racha todavía'} onClose={onClose}>
      <p className="text-en-soft">
        {doneToday ? 'Hoy ya cumpliste. Vuelve mañana para sumar otro día.'
          : days ? 'Practica hoy para no perderla.' : 'Cierra una lección o termina una ronda de práctica para empezarla.'}
      </p>
      <div className="mt-6"><WeekDots week={week} /></div>
      <div className="mt-6 flex items-baseline justify-between gap-3">
        <span className="font-bold">Meta de hoy</span>
        <span className="tabular-nums text-en-soft">{goal.xp} de {goal.goal} puntos</span>
      </div>
      <Bar value={goal.percent} label="Meta de hoy" tone={goal.done ? 'bg-en-ok' : 'bg-en-brand'} className="mt-2" />
      {data.bestStreak ? <p className="mt-5 text-en-soft">Tu mejor racha: <b className="text-en-text">{data.bestStreak} {data.bestStreak === 1 ? 'día' : 'días'}</b></p> : null}
      <Button to={ENGLISH_REPASO} variant="primary" size="lg" className="mt-6 w-full" onClick={onClose}>Practicar ahora</Button>
    </Modal>
  );
}

function Shell({ auth }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { data, error, reload } = useEnglishProgress();
  const guideKey = `matuenglish-guide-${auth.user.id}`;
  const [streakOpen, setStreakOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [guideSeen, setGuideSeen] = useState(() => Boolean(sessionStorage.getItem(guideKey)));
  // El menú abierto queda atado a la ruta: al navegar se cierra solo.
  const [menu, setMenu] = useState({ name: '', path: '' });
  const openMenu = menu.path === location.pathname ? menu.name : '';
  const toggle = (name) => setMenu({ name: openMenu === name ? '' : name, path: location.pathname });
  const mainRef = useRef(null);
  const actionsRef = useRef(null);

  useEffect(() => {
    const section = [...NAV, ...MENU].find((item) => item.to === location.pathname)?.label;
    applyPageTitle(section || (location.pathname.includes('/leccion/') ? 'Lección' : ''), 'MatuEnglish');
    mainRef.current?.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    if (!openMenu) return undefined;
    const close = (event) => {
      if (event.type === 'keydown' ? event.key === 'Escape' : !actionsRef.current?.contains(event.target)) {
        setMenu({ name: '', path: '' });
      }
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', close);
    };
  }, [openMenu]);

  const initial = Boolean(data) && !data.onboarding?.completed;
  const showGuide = guideOpen || (initial && !guideSeen && location.pathname !== ENGLISH_NIVEL && !location.pathname.includes('/leccion/'));
  const closeGuide = () => {
    sessionStorage.setItem(guideKey, '1');
    setGuideSeen(true);
    setGuideOpen(false);
  };
  const name = String(auth.user.name || auth.user.email?.split('@')[0] || 'Tú').split(/\s+/).slice(0, 2).join(' ');
  const { days } = streakInfo(data || {});
  // Lecciones y rondas ocupan toda la pantalla, sin menús que distraigan.
  const focus = location.pathname.includes('/leccion/') || new URLSearchParams(location.search).has('modo');
  const letter = name.slice(0, 1).toUpperCase();

  return (
    <div className="flex h-dvh flex-col bg-en-bg font-en text-base text-en-text">
      {focus ? null : <header className="relative z-20 shrink-0 bg-en-deep">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-4 px-4 sm:px-6">
          <NavLink to={ENGLISH_HOY} className="flex items-center gap-2 text-en-text no-underline">
            <BrandLogo size={32} decorative />
            <span className="text-lg font-bold tracking-[-0.02em]">MatuEnglish</span>
          </NavLink>
          <nav aria-label="Navegación principal" className="mx-auto hidden h-full items-center gap-1 lg:flex">
            {NAV.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end
                className={({ isActive }) => `flex h-10 items-center gap-2 rounded-xl px-3.5 text-[15px] font-bold no-underline outline-none transition-colors focus-visible:ring-3 focus-visible:ring-en-text ${
                  isActive ? 'bg-en-raised text-en-sun' : 'text-en-soft hover:bg-en-surface hover:text-en-text'
                }`}
              >
                <Icon size={18} aria-hidden="true" />{label}
              </NavLink>
            ))}
          </nav>
          <div ref={actionsRef} className="ml-auto flex items-center gap-2 lg:ml-0">
            <button
              type="button"
              disabled={!data}
              onClick={() => setStreakOpen(true)}
              aria-label={`Racha de ${days} ${days === 1 ? 'día' : 'días'}`}
              title="Tu racha"
              className="flex h-11 items-center gap-1.5 rounded-xl bg-en-surface px-3 text-[17px] font-bold tabular-nums outline-none transition-colors hover:bg-en-raised focus-visible:ring-3 focus-visible:ring-en-text"
            >
              <Flame size={23} aria-hidden="true" className={days ? 'fill-en-sun text-en-brand' : 'text-en-soft'} />
              {data ? days : '–'}
            </button>
            <div className="relative">
              <button
                type="button"
                onClick={() => toggle('user')}
                aria-expanded={openMenu === 'user'}
                aria-label="Menú de cuenta"
                className="grid size-11 place-items-center rounded-xl bg-en-sun text-[17px] font-bold text-en-ink outline-none transition-colors hover:bg-[#ffc83d] focus-visible:ring-3 focus-visible:ring-en-text"
              >{letter}</button>
              {openMenu === 'user' ? (
                <div className={`${POPOVER} w-[270px] p-2`}>
                  <div className="mb-2 border-b border-en-line px-3 pb-3 pt-2">
                    <b className="block truncate font-bold">{name}</b>
                    <span className="block truncate text-sm text-en-soft">{auth.user.email}</span>
                  </div>
                  {MENU.map(({ to, label, icon: Icon }) => (
                    <NavLink key={to} to={to} className={MENU_ROW}><Icon size={18} className="text-en-soft" aria-hidden="true" />{label}</NavLink>
                  ))}
                  <button type="button" className={MENU_ROW} onClick={() => { toggle('user'); setGuideOpen(true); }}>
                    <BookOpen size={18} className="text-en-soft" aria-hidden="true" />Cómo funciona
                  </button>
                  <button type="button" className={`${MENU_ROW} mt-2 text-en-bad`} onClick={() => auth.signOut({ redirectTo: ENGLISH_LOGIN })}>
                    <LogOut size={18} aria-hidden="true" />Cerrar sesión
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </header>}

      <main ref={mainRef} className="min-h-0 flex-1 overflow-y-auto">
        <div className={focus ? 'mx-auto flex min-h-full max-w-2xl flex-col px-4 pt-4 sm:px-6 sm:pt-6' : 'mx-auto max-w-[1200px] px-4 pb-14 pt-6 sm:px-6 sm:pt-8'}>
          {error && !data ? (
            <div className="mb-6">
              <Notice action={<Button size="sm" onClick={() => reload().catch(() => {})}>Reintentar</Button>}>{error}</Notice>
            </div>
          ) : null}
          <Outlet />
        </div>
      </main>

      {focus ? null : <nav aria-label="Navegación principal" className="grid shrink-0 grid-cols-5 bg-en-deep pb-[env(safe-area-inset-bottom)] lg:hidden">
        {NAV.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end
            className={({ isActive }) => `grid h-16 content-center justify-items-center gap-1 text-[13px] no-underline ${isActive ? 'font-bold text-en-sun' : 'font-medium text-en-soft'}`}
          >
            <Icon size={22} aria-hidden="true" />{label}
          </NavLink>
        ))}
      </nav>}
      {streakOpen && data ? <StreakModal data={data} onClose={() => setStreakOpen(false)} /> : null}
      {showGuide ? <Guide onClose={closeGuide} onStart={() => { closeGuide(); navigate(ENGLISH_NIVEL); }} initial={initial} /> : null}
    </div>
  );
}

export default function EnglishLayout() {
  const auth = useAuth();
  const location = useLocation();
  if (auth.loading) return <div className="grid h-dvh place-items-center bg-en-bg"><Spinner /></div>;
  if (!auth.user?.id || !auth.getToken()) {
    return <Navigate to={ENGLISH_LOGIN} replace state={{ from: `${location.pathname}${location.search}` }} />;
  }
  return <Shell key={auth.user.id} auth={auth} />;
}
