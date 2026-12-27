import { NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AudioLines, Compass, Flame, Headphones, LayoutDashboard, MessageCircle } from 'lucide-react';
import { useAuth } from '../../lib/auth';
import BrandLogo from '../../components/BrandLogo';
import { applyPageTitle } from '../../lib/pageTitle';
import { streakInfo, todayGoal } from '../../core/englishDashboard';
import { STUDY_BRAND } from '../../core/courses';
import {
  ENGLISH_ACERCA, ENGLISH_AJUSTES, ENGLISH_AYUDA, ENGLISH_CHAT, ENGLISH_CURSOS, ENGLISH_HABLAR, ENGLISH_HISTORIAS, ENGLISH_NINOS,
  ENGLISH_HOY, ENGLISH_LLAMADA, ENGLISH_LOGIN, ENGLISH_NIVEL, ENGLISH_PERFIL, ENGLISH_REPASO, ENGLISH_RUTA, ENGLISH_TUTOR, LORI_LIVE_ENABLED, isFocusPath,
} from '../../lib/englishPaths';
import { Drawer } from './Drawer';
import { FeatureSoonModal } from './FeatureSoonModal';
import { Avatar } from './Friends';
import { InstallPwaModal } from './InstallPwaModal';
import { ShareFriendsModal } from './ShareFriendsModal';
import { setSpeechToken } from './speech';
import { useEnglishProgress } from './useEnglishProgress';
import { useEnglishPwa } from './useEnglishPwa';
import { Bar, Button, Modal, Notice, Spinner, WeekDots } from './ui';

const NAV = [
  { to: ENGLISH_HOY, label: 'Dashboard', icon: LayoutDashboard },
  { to: ENGLISH_RUTA, label: 'Estudiar', icon: Compass },
  { to: ENGLISH_REPASO, label: 'Practicar', icon: Headphones },
  { to: ENGLISH_HABLAR, label: 'Hablar', icon: AudioLines },
  ...(LORI_LIVE_ENABLED ? [{ to: ENGLISH_CHAT, label: 'Chat', icon: MessageCircle }] : []),
];
const TITLES = {
  [ENGLISH_CURSOS]: 'Cursos', [ENGLISH_NIVEL]: 'Prueba de nivel', [ENGLISH_AJUSTES]: 'Ajustes', [ENGLISH_AYUDA]: 'Ayuda', [ENGLISH_ACERCA]: 'Acerca de',
  [ENGLISH_PERFIL]: 'Mi perfil', [ENGLISH_TUTOR]: 'Tutor', [ENGLISH_LLAMADA]: 'Llamada con Lori', [ENGLISH_CHAT]: 'Chat',
};

function Guide({ onClose, onStart, initial }) {
  return (
    <Modal title={initial ? 'Te damos la bienvenida' : `Cómo funciona ${STUDY_BRAND}`} onClose={onClose}>
      <ul className="mt-4 grid gap-4">
        {[
          [Compass, 'Estudia en orden', 'Cada lección abre la siguiente. Sin errores ganas tres estrellas.'],
          [Headphones, 'Practica jugando', 'Juegos, mini historias y una sección para niños.'],
          [AudioLines, 'Habla', 'Llama a Lori, conversa en inglés y mira tus correcciones.'],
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
  const [drawer, setDrawer] = useState(false);
  const [soonFeature, setSoonFeature] = useState(null);
  const [installModal, setInstallModal] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [pwaDismissed, setPwaDismissed] = useState(() => {
    try { return localStorage.getItem('matuenglish-pwa-dismissed') === '1'; } catch { return false; }
  });
  const pwa = useEnglishPwa();
  const closeDrawer = useCallback(() => setDrawer(false), []);
  const closeInstall = useCallback(() => {
    setInstallModal(false);
    setPwaDismissed(true);
    try { localStorage.setItem('matuenglish-pwa-dismissed', '1'); } catch { /* noop */ }
  }, []);
  const mainRef = useRef(null);

  useEffect(() => {
    const section = NAV.find((item) => item.to === location.pathname)?.label || TITLES[location.pathname];
    applyPageTitle(section || (location.pathname.includes('/leccion/') ? 'Lección' : location.pathname.startsWith(ENGLISH_HISTORIAS) ? 'Mini historias' : location.pathname.startsWith(ENGLISH_NINOS) ? 'Para niños' : ''), STUDY_BRAND);
    // La ruta se ubica sola en la lección actual.
    if (location.pathname !== ENGLISH_RUTA) mainRef.current?.scrollTo(0, 0);
  }, [location.pathname]);

  const initial = Boolean(data) && !data.onboarding?.completed;
  const showGuide = guideOpen || (initial && !guideSeen && location.pathname !== ENGLISH_NIVEL && !location.pathname.includes('/leccion/'));
  const closeGuide = () => {
    sessionStorage.setItem(guideKey, '1');
    setGuideSeen(true);
    setGuideOpen(false);
  };
  const name = String(data?.profile?.name || auth.user.name || auth.user.email?.split('@')[0] || 'Tú').split(/\s+/).slice(0, 2).join(' ');
  const { days } = streakInfo(data || {});
  // Lecciones y rondas ocupan toda la pantalla, sin menús que distraigan.
  const focus = isFocusPath(location.pathname, location.search);
  const wide = /\/(historias|ninos)\//.test(location.pathname);
  const showInstall = installModal || (!pwa.installed && !pwaDismissed && !focus && !showGuide && !drawer && !streakOpen && !soonFeature && !shareOpen && Boolean(data) && location.pathname === ENGLISH_HOY);

  return (
    <div className="flex h-dvh flex-col bg-en-bg font-en text-base text-en-text">
      {focus ? null : <header className="relative z-20 shrink-0 bg-en-deep">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-3 px-3 sm:px-6">
          <button type="button" onClick={() => setDrawer(true)} aria-haspopup="dialog" aria-expanded={drawer} aria-label="Abrir menú y perfil" className="rounded-full outline-none ring-2 ring-en-raised transition-transform hover:scale-105 focus-visible:ring-3 focus-visible:ring-en-text active:scale-95"><Avatar profile={data?.profile} size={44} /></button>
          <NavLink to={ENGLISH_HOY} className="flex items-center gap-2 text-en-text no-underline">
            <BrandLogo size={32} decorative />
            <span className="text-lg font-bold tracking-[-0.02em]">{STUDY_BRAND}</span>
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
          <div className="ml-auto flex items-center gap-2 lg:ml-0">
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
          </div>
        </div>
      </header>}

      <main ref={mainRef} className="min-h-0 flex-1 overflow-y-auto">
        <div className={focus ? `mx-auto flex min-h-full flex-col px-2.5 pt-2.5 sm:px-6 sm:pt-6 ${wide ? 'max-w-5xl' : 'max-w-2xl'}` : 'mx-auto max-w-[1200px] px-2.5 pb-6 pt-3 sm:px-6 sm:pb-14 sm:pt-8'}>
          {error && !data ? (
            <div className="mb-6">
              <Notice action={<Button size="sm" onClick={() => reload().catch(() => {})}>Reintentar</Button>}>{error}</Notice>
            </div>
          ) : null}
          <Outlet />
        </div>
      </main>

      {focus ? null : <nav aria-label="Navegación principal" className={`grid shrink-0 ${NAV.length === 4 ? 'grid-cols-4' : 'grid-cols-5'} bg-en-deep pb-[env(safe-area-inset-bottom)] lg:hidden`}>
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
      {drawer ? <Drawer profile={data?.profile} name={name} email={auth.user.email} level={data?.level || 'A1'} days={days} xp={data?.xp || 0} verified={Boolean(data?.referral?.verified)} installed={pwa.installed} onInstall={() => setInstallModal(true)} onShare={() => setShareOpen(true)} onClose={closeDrawer} onGuide={() => setGuideOpen(true)} onSoon={setSoonFeature} onSignOut={() => auth.signOut({ redirectTo: ENGLISH_LOGIN })} /> : null}
      {streakOpen && data ? <StreakModal data={data} onClose={() => setStreakOpen(false)} /> : null}
      {showGuide ? <Guide onClose={closeGuide} onStart={() => { closeGuide(); navigate(ENGLISH_NIVEL); }} initial={initial} /> : null}
      {soonFeature ? <FeatureSoonModal feature={soonFeature} onClose={() => setSoonFeature(null)} /> : null}
      {shareOpen ? <ShareFriendsModal token={auth.getToken()} onClose={() => { setShareOpen(false); reload().catch(() => {}); }} /> : null}
      {showInstall ? <InstallPwaModal isIos={pwa.isIos} onInstall={pwa.install} onClose={closeInstall} /> : null}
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
  setSpeechToken(auth.getToken());
  return <Shell key={auth.user.id} auth={auth} />;
}
