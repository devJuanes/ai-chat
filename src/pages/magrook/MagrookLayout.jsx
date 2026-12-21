import { NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useAuth } from '../../lib/auth';
import { LogoutIcon } from '../../components/Icons';
import LoadingRing from '../../components/LoadingRing';
import BrandLogo from '../../components/BrandLogo';
import { applyPageTitle, magrookSectionTitle } from '../../lib/pageTitle';
import { WorkspaceProvider, useWorkspace } from '../../lib/workspace';
import { api } from '../../lib/api';
import { hasApp } from '../../lib/apps';
import {
  MAGROOK_ACERCA,
  MAGROOK_CHAT,
  MAGROOK_EXPLORAR,
  MAGROOK_FLUJO,
  MAGROOK_LOGIN,
  MAGROOK_SOPORTE,
  MAGROOK_TABLERO,
  magrookChatPath,
} from '../../lib/magrookPaths';
import './magrook.css';

function MenuIcon({ name }) {
  const common = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.8',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  };
  if (name === 'home') {
    return (
      <svg {...common}>
        <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z" />
      </svg>
    );
  }
  if (name === 'chat') {
    return (
      <svg {...common}>
        <path d="M5 6.5h14v9H9l-4 3.5V6.5Z" />
      </svg>
    );
  }
  if (name === 'compass') {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="8" />
        <path d="m14.8 9.2-1.6 4.6-4.6 1.6 1.6-4.6z" />
      </svg>
    );
  }
  if (name === 'board') {
    return (
      <svg {...common}>
        <rect x="4" y="5" width="16" height="14" rx="2" />
        <path d="M4 10h16M10 5v14" />
      </svg>
    );
  }
  if (name === 'about') {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="8" />
        <path d="M12 11v5M12 8h.01" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="8" />
      <path d="M9.2 9.2a2.8 2.8 0 0 1 5.4.9c0 1.9-2.7 2.2-2.7 4" />
      <path d="M12 17.2h.01" />
    </svg>
  );
}

function givenNames(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  return parts.slice(0, 2).join(' ') || 'Tú';
}

const MAIN = [
  { to: MAGROOK_TABLERO, label: 'Tablero', end: true, icon: 'board' },
  { to: magrookChatPath('new'), label: 'Conversar', icon: 'chat' },
  { to: MAGROOK_EXPLORAR, label: 'Explorar', icon: 'compass' },
  { to: MAGROOK_SOPORTE, label: 'Soporte', icon: 'help' },
];

const COMPANY = [{ to: MAGROOK_ACERCA, label: 'Acerca de', icon: 'about' }];

function MagrookShell() {
  const auth = useAuth();
  const location = useLocation();
  const ws = useWorkspace();
  const [open, setOpen] = useState(false);
  const section = magrookSectionTitle(location.pathname);

  useEffect(() => {
    if (!section) return;
    applyPageTitle(section, 'MaGrook');
  }, [section]);

  useEffect(() => {
    if (ws.modelId !== 'magrook') ws.setModelId('magrook');
  }, [ws.modelId, ws.setModelId]);

  useEffect(() => {
    const token = auth.getToken();
    if (!auth.user?.id || !token || hasApp(auth.profile, 'magrook')) return undefined;
    let stop = false;
    api('/api/me/apps', {
      token,
      method: 'POST',
      body: { app: 'magrook' },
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
      <div className="mg-app" style={{ display: 'grid', placeItems: 'center' }}>
        <LoadingRing />
      </div>
    );
  }

  if (!auth.user?.id || !auth.getToken()) {
    return (
      <Navigate
        to={MAGROOK_LOGIN}
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  const name = givenNames(auth.user?.name || auth.user?.email?.split('@')[0]);
  const flowEditor = location.pathname.startsWith(`${MAGROOK_FLUJO}/`);

  return (
    <div className="mg-app">
      {open ? (
        <button
          type="button"
          className="mg-scrim"
          aria-label="Cerrar menú"
          onClick={() => setOpen(false)}
        />
      ) : null}
      <aside className={`mg-aside${open ? ' open' : ''}`}>
        <NavLink to={MAGROOK_TABLERO} className="mg-brand" onClick={() => setOpen(false)}>
          <span className="mg-mark">
            <BrandLogo size={36} decorative />
          </span>
          <span>
            <span className="mg-word">MaGrook</span>
            <span className="mg-lema">Lee el partido.</span>
          </span>
        </NavLink>
        <nav className="mg-nav" aria-label="MaGrook">
          {MAIN.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                (link.to === magrookChatPath('new')
                  ? location.pathname.startsWith(MAGROOK_CHAT)
                  : link.to === MAGROOK_TABLERO
                    ? location.pathname === MAGROOK_TABLERO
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
          <p className="mg-nav-label">Empresa</p>
          {COMPANY.map((link) => (
            <NavLink key={link.to} to={link.to} onClick={() => setOpen(false)}>
              <MenuIcon name={link.icon} />
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="mg-aside-foot">
          <button
            type="button"
            className="mg-signout"
            onClick={() => auth.signOut({ redirectTo: MAGROOK_LOGIN })}
          >
            <LogoutIcon />
            <span>Cerrar sesión</span>
          </button>
          <NavLink to={MAGROOK_ACERCA} className="mg-user" onClick={() => setOpen(false)}>
            <span>{name}</span>
          </NavLink>
        </div>
      </aside>
      <div className="mg-main">
        {flowEditor ? (
          <button
            type="button"
            className="mg-head-menu"
            style={{ position: 'absolute', zIndex: 6, top: 10, left: 10 }}
            onClick={() => setOpen(true)}
            aria-label="Abrir menú"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        ) : (
          <header className="mg-head">
            <button
              type="button"
              className="mg-head-menu"
              onClick={() => setOpen(true)}
              aria-label="Abrir menú"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </button>
            <NavLink to={magrookChatPath('new')} className="mg-head-search" onClick={() => setOpen(false)}>
              ¿Qué partido quieres leer?
            </NavLink>
          </header>
        )}
        <div className="mg-main-body">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default function MagrookLayout() {
  return (
    <WorkspaceProvider>
      <MagrookShell />
    </WorkspaceProvider>
  );
}
