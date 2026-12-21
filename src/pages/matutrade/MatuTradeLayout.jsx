import { NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import {
  BadgePercent,
  Bell,
  BookOpen,
  Bot,
  Moon,
  Sun,
  Calculator,
  ChartCandlestick,
  ChartColumn,
  CircleHelp,
  Compass,
  FlaskConical,
  GraduationCap,
  Info,
  LayoutGrid,
  LifeBuoy,
  MessageCircle,
  NotebookPen,
  Radar,
  Settings,
  Shield,
  Users,
  Waypoints,
} from 'lucide-react';
import { useAuth } from '../../lib/auth';
import SignalWatch from './SignalWatch';
import { LogoutIcon } from '../../components/Icons';
import LoadingRing from '../../components/LoadingRing';
import BrandLogo from '../../components/BrandLogo';
import { applyPageTitle, matutradeSectionTitle } from '../../lib/pageTitle';
import { WorkspaceProvider, useWorkspace } from '../../lib/workspace';
import { api } from '../../lib/api';
import { hasApp } from '../../lib/apps';
import {
  MATUTRADE_ACERCA,
  MATUTRADE_ALERTS,
  MATUTRADE_CHAT,
  MATUTRADE_CHART,
  MATUTRADE_JOURNAL,
  MATUTRADE_LIBRO,
  MATUTRADE_LOGIN,
  MATUTRADE_MESA,
  MATUTRADE_PLAN,
  MATUTRADE_RADAR,
  MATUTRADE_WELCOME,
  matutradeChatPath,
} from '../../lib/matutradePaths';
import './matutrade.css';
import './terminal.css';
import SymbolSearch from './SymbolSearch';
import { prefetchDesk, primeDesk } from './deskHooks';

const ICONS = {
  radar: Radar,
  chart: ChartCandlestick,
  plan: Calculator,
  alerts: Bell,
  journal: NotebookPen,
  strategies: Waypoints,
  academy: GraduationCap,
  simulator: FlaskConical,
  reports: ChartColumn,
  community: Users,
  plans: BadgePercent,
  settings: Settings,
  bot: Bot,
  desk: LayoutGrid,
  book: BookOpen,
  chat: MessageCircle,
  explore: Compass,
  help: CircleHelp,
  support: LifeBuoy,
  about: Info,
  admin: Shield,
};

function MenuIcon({ name }) {
  const Icon = ICONS[name] || CircleHelp;
  return <Icon size={18} strokeWidth={2.1} aria-hidden="true" />;
}

function givenNames(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  return parts.slice(0, 2).join(' ') || 'Tú';
}

const MAIN = [
  { to: MATUTRADE_RADAR, label: 'Radar', end: true, icon: 'radar' },
  { to: MATUTRADE_CHART, label: 'Gráfico', icon: 'chart' },
  { to: MATUTRADE_PLAN, label: 'Plan', icon: 'plan' },
  { to: MATUTRADE_ALERTS, label: 'Alertas', icon: 'alerts' },
  { to: MATUTRADE_JOURNAL, label: 'Diario', icon: 'journal' },
  { to: '/matutrade/estrategias', label: 'Estrategias', icon: 'strategies' },
  { to: '/matutrade/academia', label: 'Academia', icon: 'academy' },
  { to: '/matutrade/simulador', label: 'Simulador', icon: 'simulator' },
  { to: '/matutrade/reportes', label: 'Reportes', icon: 'reports' },
  { to: '/matutrade/comunidad', label: 'Comunidad', icon: 'community' },
  { to: '/matutrade/planes', label: 'Planes', icon: 'plans' },
  { to: '/matutrade/ajustes', label: 'Ajustes', icon: 'settings' },
  // Bot y Mesa ocultos (QL-119): Bot sigue en preparación y Mesa repite Mercados.
  // { to: '/matutrade/bot', label: 'Bot', icon: 'bot' },
  // { to: MATUTRADE_MESA, label: 'Mesa', icon: 'desk' },
  { to: MATUTRADE_LIBRO, label: 'Libro', icon: 'book' },
  // Conversar oculto por ahora (no aplica a este módulo).
  // { to: matutradeChatPath('new'), label: 'Conversar', icon: 'chat' },
  // Explorar oculto hasta rediseñarlo.
  // { to: MATUTRADE_EXPLORAR, label: 'Explorar', icon: 'explore' },
  { to: '/matutrade/ayuda', label: 'Ayuda y soporte', icon: 'help' },
  { to: '/matutrade/admin', label: 'Administración', icon: 'admin' },
];

const COMPANY = [{ to: MATUTRADE_ACERCA, label: 'Acerca de', icon: 'about' }];

function readTheme() {
  try { return localStorage.getItem('mt-theme') === 'claro' ? 'claro' : 'oscuro'; } catch { return 'oscuro'; }
}

function saveTheme(value) {
  const theme = value === 'claro' ? 'claro' : 'oscuro';
  try { localStorage.setItem('mt-theme', theme); } catch { /* sin almacenamiento */ }
  return theme;
}

function MatuTradeShell() {
  const auth = useAuth();
  const location = useLocation();
  const ws = useWorkspace();
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState(readTheme);
  const themeUser = useRef(null);

  useEffect(() => {
    const onTheme = (event) => setTheme(event.detail === 'claro' ? 'claro' : 'oscuro');
    window.addEventListener('mt-theme', onTheme);
    return () => window.removeEventListener('mt-theme', onTheme);
  }, []);
  const [consentGate, setConsentGate] = useState('pending');
  const [isAdmin, setIsAdmin] = useState(false);
  const [bell, setBell] = useState({ unread: 0, notices: [], open: false });
  const section = matutradeSectionTitle(location.pathname);

  useEffect(() => {
    if (!section) return;
    applyPageTitle(section, 'MatuTrade');
  }, [section]);

  useEffect(() => {
    if (ws.modelId !== 'matutrade') ws.setModelId('matutrade');
  }, [ws.modelId, ws.setModelId]);

  useEffect(() => {
    const token = auth.getToken();
    if (!auth.user?.id || !token) return undefined;
    let stop = false;
    setConsentGate((prev) => (prev === 'ok' ? 'ok' : 'pending'));
    api('/api/matutrade/desk/profile', { token })
      .then((json) => {
        if (stop) return;
        primeDesk('/desk/profile', json);
        prefetchDesk(token, ['/desk/risk', '/desk/alerts', '/desk/journal', '/desk/strategies', '/desk/billing', '/desk/academy', '/desk/community']);
        if (json?.profile?.theme && themeUser.current !== auth.user.id) {
          themeUser.current = auth.user.id;
          setTheme(saveTheme(json.profile.theme));
        }
        const consents = Array.isArray(json?.consents) ? json.consents : [];
        setConsentGate(consents.length < 3 ? 'welcome' : 'ok');
        setIsAdmin(Boolean(json?.isAdmin));
      })
      .catch(() => {
        if (!stop) setConsentGate('ok');
      });
    return () => {
      stop = true;
    };
  }, [auth.user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Campana: al entrar y cada minuto, no en cada cambio de pantalla.
  useEffect(() => {
    const token = auth.getToken();
    if (!token) return undefined;
    let stop = false;
    const poll = () => {
      if (document.hidden) return;
      api('/api/matutrade/desk/alerts', { token })
        .then((json) => {
          if (stop) return;
          primeDesk('/desk/alerts', json);
          setBell((prev) => ({ ...prev, unread: json.unread || 0, notices: json.notices || [] }));
        })
        .catch(() => {});
    };
    poll();
    const id = setInterval(poll, 60_000);
    return () => {
      stop = true;
      clearInterval(id);
    };
  }, [auth.user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return undefined;
    navigator.serviceWorker.register('/matutrade-sw.js').catch(() => {});
    const manifest = document.querySelector('link[rel="manifest"]');
    if (manifest) manifest.setAttribute('href', '/matutrade.webmanifest');
    return undefined;
  }, []);

  useEffect(() => {
    const token = auth.getToken();
    if (!auth.user?.id || !token || hasApp(auth.profile, 'matutrade')) return undefined;
    let stop = false;
    api('/api/me/apps', {
      token,
      method: 'POST',
      body: { app: 'matutrade' },
    })
      .then((json) => {
        if (stop || !json?.apps) return;
        auth.setProfile((prev) => (prev ? { ...prev, apps: json.apps } : prev));
      })
      .catch(() => {});
    return () => {
      stop = true;
    };
  }, [auth]);

  if (auth.loading) {
    return (
      <div className="mt-app" style={{ display: 'grid', gridTemplateColumns: '1fr', placeItems: 'center' }}>
        <LoadingRing />
      </div>
    );
  }

  if (!auth.user?.id || !auth.getToken()) {
    return (
      <Navigate
        to={MATUTRADE_LOGIN}
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  if (consentGate === 'welcome' && location.pathname !== MATUTRADE_WELCOME) {
    return <Navigate to={MATUTRADE_WELCOME} replace />;
  }

  const name = givenNames(auth.user?.name || auth.user?.email?.split('@')[0]);

  return (
    <div className="mt-app" data-theme={theme}>
      <SignalWatch token={auth.getToken()} />
      {open ? (
        <button
          type="button"
          className="mt-scrim"
          aria-label="Cerrar menú"
          onClick={() => setOpen(false)}
        />
      ) : null}
      <aside className={`mt-aside${open ? ' open' : ''}`}>
        <NavLink to={MATUTRADE_RADAR} className="mt-brand" onClick={() => setOpen(false)}>
          <span className="mt-mark">
            <BrandLogo size={36} decorative />
          </span>
          <span>
            <span className="mt-word">MatuTrade</span>
            <span className="mt-lema">Lee el mercado.</span>
          </span>
        </NavLink>
        <nav className="mt-nav" aria-label="MatuTrade">
          {MAIN.filter((link) => link.to !== '/matutrade/admin' || isAdmin).map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                (link.to === matutradeChatPath('new')
                  ? location.pathname.startsWith(MATUTRADE_CHAT)
                  : link.to === MATUTRADE_MESA
                    ? location.pathname === MATUTRADE_MESA
                    : isActive)
                  ? 'is-on'
                  : undefined
              }
              onClick={() => setOpen(false)}
            >
              <MenuIcon name={link.icon} />
              {link.label}
            </NavLink>
          ))}
          <p className="mt-nav-label">Empresa</p>
          {COMPANY.map((link) => (
            <NavLink key={link.to} to={link.to} onClick={() => setOpen(false)}>
              <MenuIcon name={link.icon} />
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-aside-foot">
          <button
            type="button"
            className="mt-signout"
            onClick={() => auth.signOut({ redirectTo: MATUTRADE_LOGIN })}
          >
            <LogoutIcon />
            <span>Cerrar sesión</span>
          </button>
          <NavLink to={MATUTRADE_ACERCA} className="mt-user" onClick={() => setOpen(false)}>
            <span>{name}</span>
          </NavLink>
        </div>
      </aside>
      <div className="mt-main">
        <header className="mt-head">
          <button
            type="button"
            className="mt-head-menu"
            onClick={() => setOpen(true)}
            aria-label="Abrir menú"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
          <SymbolSearch />
          <button
            type="button"
            className="mt-head-btn mt-theme-btn"
            onClick={() => {
              const next = saveTheme(theme === 'claro' ? 'oscuro' : 'claro');
              setTheme(next);
              const token = auth.getToken();
              if (token) api('/api/matutrade/desk/profile', { token }).then((json) => api('/api/matutrade/desk/profile', { token, method: 'PUT', body: { ...(json.profile || {}), theme: next } })).catch(() => {});
            }}
            aria-label={theme === 'claro' ? 'Cambiar a tema oscuro' : 'Cambiar a tema claro'}
            title={theme === 'claro' ? 'Tema oscuro' : 'Tema claro'}
          >
            {theme === 'claro' ? <Moon size={16} /> : <Sun size={16} />}
          </button>
          <div className="mt-bell">
            <button
              type="button"
              className="mt-head-btn"
              aria-label="Avisos"
              aria-expanded={bell.open}
              onClick={() => {
                setBell((prev) => ({ ...prev, open: !prev.open }));
                const token = auth.getToken();
                if (token) api('/api/matutrade/desk/notices/read', { token, method: 'POST' }).then(() => setBell((prev) => ({ ...prev, unread: 0 }))).catch(() => {});
              }}
            >
              <Bell size={16} />
              {bell.unread ? <em>{bell.unread}</em> : null}
            </button>
            {bell.open ? (
              <div className="mt-bell-pop">
                {(bell.notices || []).slice(0, 6).map((item) => (
                  <p key={item.id}><b>{item.title}</b><span>{item.body}</span></p>
                ))}
                {!bell.notices?.length ? <p>No hay avisos nuevos.</p> : null}
                <NavLink to={MATUTRADE_ALERTS} onClick={() => setBell((prev) => ({ ...prev, open: false }))}>Ver bandeja</NavLink>
              </div>
            ) : null}
          </div>
        </header>
        <div className="mt-main-body">
          <Outlet />
        </div>
        <nav className="td-bottom" aria-label="Principal">
          <NavLink to={MATUTRADE_RADAR}><MenuIcon name="radar" />Radar</NavLink>
          <NavLink to={MATUTRADE_CHART}><MenuIcon name="chart" />Gráfico</NavLink>
          <NavLink to={MATUTRADE_PLAN}><MenuIcon name="plan" />Plan</NavLink>
          <NavLink to={MATUTRADE_ALERTS}><MenuIcon name="alerts" />Alertas</NavLink>
          <NavLink to={MATUTRADE_JOURNAL}><MenuIcon name="journal" />Diario</NavLink>
        </nav>
      </div>
    </div>
  );
}

export default function MatuTradeLayout() {
  return (
    <WorkspaceProvider>
      <MatuTradeShell />
    </WorkspaceProvider>
  );
}
