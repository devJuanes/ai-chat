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
    tag: 'Automatización',
    blurb: 'Canvas de flujos: disparo, filtro, IA y HTTP.',
    extra: 'Webhooks, logs, nodos MaGrook.',
    href: '/grok',
    from: '/grok',
    color: '#ff5a1f',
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
  if (path.startsWith('/grok') || path.includes('magrook')) return 'magrook';
  return 'matu';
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
  if (Array.isArray(profile?.apps)) return profile.apps;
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
