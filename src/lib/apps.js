export const APPS = [
  {
    id: 'matu',
    name: 'Matu AI',
    tag: 'Chat y agentes',
    blurb: 'Copiloto, modelos y agentes para operar el negocio.',
    extra: 'Chats, copy, WhatsApp, CRM.',
    href: '/c/new',
    from: '/c/new',
    color: '#8584bd',
    ink: '#f9f5f2',
  },
  {
    id: 'edu',
    name: 'EduCreator',
    tag: 'Aula',
    blurb: 'Pides el tema, armas el curso y sales con certificado.',
    extra: 'Módulos, quiz, horario, diploma.',
    href: '/edu',
    from: '/edu',
    color: '#b5c995',
    ink: '#1a1a1a',
  },
  {
    id: 'magrook',
    name: 'MaGrook',
    tag: 'Pronósticos',
    blurb: 'Tablero del día, pick y porcentaje. Fútbol, NBA y hockey.',
    extra: 'Top del día, conversar el partido.',
    href: '/magrook/tablero',
    from: '/magrook/tablero',
    color: '#ff5a1f',
    ink: '#fff',
  },
  {
    id: 'matutrade',
    name: 'MatuTrade',
    tag: 'Mercados',
    blurb: 'Mesa del día, sesgo y porcentaje. Cripto, divisas y acciones.',
    extra: 'Lectura, libro de práctica, conversar.',
    href: '/matutrade/mesa',
    from: '/matutrade/mesa',
    color: '#1f7a4d',
    ink: '#fff',
  },
  {
    id: 'matuenglish',
    name: 'MatuEnglish',
    tag: 'Inglés',
    blurb: 'Prueba de nivel, lecciones cortas, voz y tutor.',
    extra: 'A1 a B2, repaso y práctica oral.',
    href: '/matuenglish/hoy',
    from: '/matuenglish/hoy',
    color: '#e85d04',
    ink: '#fff',
  },
  {
    id: 'matienda',
    name: 'MaTienda',
    tag: 'Catálogo y ventas',
    blurb: 'Sube tus productos, comparte tu enlace o tu QR y recibe pedidos.',
    extra: 'Inventario, pedidos, pagos y equipo.',
    href: '/matienda/panel',
    from: '/matienda/panel',
    color: '#1a1a1a',
    ink: '#fff',
  },
];

export function parseAppId(value) {
  const id = String(value || '')
    .trim()
    .toLowerCase();
  return APPS.some((app) => app.id === id) ? id : 'matu';
}

export function appFromPath(from) {
  const path = String(from || '');
  if (path.startsWith('/edu') || path.includes('educreator')) return 'edu';
  if (path.startsWith('/grok') || path.startsWith('/magrook') || path.includes('magrook'))
    return 'magrook';
  if (path.startsWith('/matutrade') || path.includes('matutrade')) return 'matutrade';
  if (path.startsWith('/matuenglish') || path.includes('matuenglish')) return 'matuenglish';
  if (path.startsWith('/matienda')) return 'matienda';
  return 'matu';
}

export function appLoginPath(id) {
  const app = parseAppId(id);
  if (app === 'edu') return '/educreator/login';
  if (app === 'magrook') return '/magrook/login';
  if (app === 'matutrade') return '/matutrade/login';
  if (app === 'matuenglish') return '/matuenglish/login';
  if (app === 'matienda') return '/matienda/login';
  return '/login';
}

export function appRegisterPath(id) {
  const app = parseAppId(id);
  if (app === 'edu') return '/educreator/registro';
  if (app === 'magrook') return '/magrook/registro';
  if (app === 'matutrade') return '/matutrade/registro';
  if (app === 'matuenglish') return '/matuenglish/lista-de-espera';
  if (app === 'matienda') return '/matienda/registro';
  return '/register';
}

export function appHomePath(id) {
  return getApp(id).href;
}

export function getApp(id) {
  const parsed = parseAppId(id);
  return APPS.find((app) => app.id === parsed) || APPS[0];
}

export function parseAppsList(raw) {
  const list = Array.isArray(raw)
    ? raw
    : String(raw || '').split(/[,\s]+/);
  const next = [];
  for (const item of list) {
    const id = String(item || '')
      .trim()
      .toLowerCase();
    if (!APPS.some((app) => app.id === id) || next.includes(id)) continue;
    next.push(id);
  }
  return next;
}

export function readApps(profile) {
  if (Array.isArray(profile?.apps)) return parseAppsList(profile.apps);
  if (typeof profile?.apps === 'string' && profile.apps.trim()) return parseAppsList(profile.apps);
  return null;
}

export function hasApp(profile, id) {
  const apps = readApps(profile);
  if (!apps) return false;
  return apps.includes(parseAppId(id));
}

export function passwordRules(value) {
  const password = String(value || '');
  return [
    {
      id: 'length',
      ok: password.length >= 8,
      label: 'Al menos 8 caracteres',
    },
    {
      id: 'letter',
      ok: /[A-Za-zÁÉÍÓÚÜáéíóúüñÑ]/.test(password),
      label: 'Una letra',
    },
    {
      id: 'number',
      ok: /\d/.test(password),
      label: 'Un número',
    },
    {
      id: 'symbol',
      ok: /[^A-Za-zÁÉÍÓÚÜáéíóúüñÑ0-9\s]/.test(password),
      label: 'Un símbolo (!@#…)',
    },
  ];
}

export function passwordReady(value) {
  return passwordRules(value).every((rule) => rule.ok);
}
