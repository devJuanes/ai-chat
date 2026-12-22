/** Configuración pública del sitio — SEO, marca y contenido marketing */

export const SITE = {
  productName: 'Matu AI',
  productLegal: 'Matu AI SaaS',
  companyName: 'MatByte S.A.S.',
  companyShort: 'Matubyte',
  companyCountry: 'Colombia',
  domain: 'matubyte.com',
  url:
    (typeof import.meta !== 'undefined' &&
      import.meta.env?.VITE_SITE_URL) ||
    (typeof import.meta !== 'undefined' &&
      import.meta.env?.VITE_COMPANY_URL) ||
    'https://matubyte.com',
  appUrl:
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_APP_URL) ||
    null,
  /** Subdominio de EduCreator (educreator.matubyte.com) */
  eduCreatorUrl:
    (typeof import.meta !== 'undefined' &&
      import.meta.env?.VITE_EDUCREATOR_URL) ||
    'https://educreator.matubyte.com',
  email: 'hola@matubyte.com',
  contactEmail: 'contacto@matubyte.com',
  supportEmail: 'contacto@matubyte.com',
  whatsapp: '+573332771764',
  whatsappDisplay: '+57 333 277 1764',
  whatsappUrl: 'https://wa.me/573332771764',
  locale: 'es_CO',
  lang: 'es',
  twitter: '@matubyte',
  themeColor: '#f4ed36',
  sameAs: [
    'https://matubyte.com',
    'https://www.linkedin.com/company/matubyte',
  ],
};

export const MODELS_PUBLIC = [
  {
    id: 'matu',
    name: 'Matu',
    tag: 'Flagship',
    niche: 'Negocio general',
    body: 'Copiloto diario: decisiones claras, copy preciso y planes accionables.',
    search: ['IA para negocios', 'asistente de ventas', 'copiloto SaaS'],
    color: '#f8c1ba',
    ink: '#1a1a1a',
    summary:
      'Tu asistente de día a día para el negocio. Te ayuda a pensar, escribir y decidir sin rodeos.',
    points: [
      'Redacta mensajes, propuestas y textos listos para enviar.',
      'Ordena ideas de pricing, oferta y go-to-market.',
      'Sirve cuando necesitas claridad rápida, no un ensayo largo.',
    ],
    cta: 'chat',
  },
  {
    id: 'vo0',
    name: 'VO0',
    tag: 'Relámpago',
    niche: 'Respuestas rápidas',
    body: 'Respuestas y borradores en segundos.',
    search: ['IA rápida', 'borrador de email IA'],
    color: '#b5c995',
    ink: '#1a1a1a',
    summary:
      'Cuando necesitas algo ya: un reply, un borrador corto, una idea en segundos.',
    points: [
      'Ideal para soporte, DMs y correos cortos.',
      'Mantiene el tono y va al grano.',
      'Perfecto para iterar sin fricción.',
    ],
    cta: 'chat',
  },
  {
    id: 'vo5',
    name: 'VO5',
    tag: 'Estrategia',
    niche: 'Estrategia profunda',
    body: 'Estrategia profunda: unit economics, escenarios y roadmaps.',
    search: ['IA estrategia', 'análisis de negocio IA'],
    color: '#f9cc73',
    ink: '#1a1a1a',
    summary:
      'Para decisiones gordas: escenarios, números y planes que sí se pueden seguir.',
    points: [
      'Compara caminos y aclara trade-offs.',
      'Ayuda a armar roadmaps sin relleno.',
      'Útil cuando el equipo necesita una mirada más profunda.',
    ],
    cta: 'chat',
  },
  {
    id: 'matu-apex',
    name: 'Matu Forge',
    tag: '3 en 1',
    niche: 'Ingeniería · ventas · ops',
    body: 'Ingeniero de producto, estratega comercial y operador.',
    search: ['IA operaciones', 'IA para startups'],
    color: '#ac4f98',
    ink: '#f9f5f2',
    summary:
      'Une lo técnico, lo comercial y lo operativo en un solo copiloto para ejecutar.',
    points: [
      'Arma playbooks y SOPs que el equipo puede seguir.',
      'Conecta ventas con operaciones sin perder el hilo.',
      'Pensado para startups y equipos que mueven varias frentes a la vez.',
    ],
    cta: 'chat',
  },
  {
    id: 'matu-dev-3-5',
    name: 'Matu Dev 3.5',
    tag: 'UI elite',
    niche: 'Diseño web · frontend',
    body: 'Diseño web y UI engineering, con demos HTML en el chat.',
    search: ['IA diseño web', 'IA frontend', 'generar landing IA'],
    color: '#f4ed36',
    ink: '#1a1a1a',
    summary:
      'Diseña interfaces y landings con gusto — y las ves en preview dentro del chat.',
    points: [
      'Landings, dashboards y piezas de producto.',
      'Menos UI genérica, más presencia de marca.',
      'Ideal para designers y founders que entregan a clientes.',
    ],
    cta: 'chat',
  },
  {
    id: 'matu-space-ultra',
    name: 'Matu Space Ultra',
    tag: 'Frontier',
    niche: 'Ingeniería · agentes',
    body: 'Razonamiento, ingeniería de software y ejecución de agente.',
    search: ['IA programación', 'agente de código', 'IA ingeniería'],
    color: '#8584bd',
    ink: '#f9f5f2',
    summary:
      'El motor más capaz para problemas de producto y sistemas: pensar, revisar y avanzar con rigor.',
    points: [
      'Ayuda a ordenar arquitectura y decisiones de producto.',
      'Útil para debug y revisión de trabajo complejo.',
      'Para equipos que necesitan profundidad, no solo un borrador.',
    ],
    cta: 'chat',
  },
  {
    id: 'matu-commerce',
    name: 'Matu Commerce',
    tag: 'Revenue',
    niche: 'E-commerce · CRM',
    body: 'E-commerce, CRM y operaciones de ingresos.',
    search: ['IA e-commerce', 'IA CRM', 'IA ventas online'],
    color: '#c94245',
    ink: '#f9f5f2',
    summary:
      'Enfocado en vender más: precios, embudo, retención y acciones de revenue.',
    points: [
      'Audita embudos y prioriza lo que mueve ingreso.',
      'Ayuda con fichas, pricing y recuperación de carritos.',
      'Hecho para tiendas y equipos comerciales.',
    ],
    cta: 'chat',
  },
  {
    id: 'matu-marketing',
    name: 'Matu Marketing',
    tag: 'Growth',
    niche: 'Growth · copy',
    body: 'Marketing, growth, copy y adquisición.',
    search: ['IA marketing', 'IA copywriting', 'IA growth'],
    color: '#61609a',
    ink: '#f9f5f2',
    summary:
      'Growth y copy orientados a leads y ventas, no a likes.',
    points: [
      'Ángulos de ads, ofertas y CTAs listos para probar.',
      'Calendarios y piezas de adquisición.',
      'Enfocado en resultados medibles.',
    ],
    cta: 'chat',
  },
  {
    id: 'matu-sports-pro',
    name: 'MatuSports Pro',
    tag: 'Deportes',
    niche: 'Analítica · pronósticos',
    body: 'Analítica deportiva, pronósticos y valor esperado.',
    search: [
      'IA pronósticos deportivos',
      'analítica deportiva',
      'valor esperado apuestas',
    ],
    color: '#1b6b3a',
    ink: '#f9f5f2',
    summary:
      'Motor cuantitativo para estimar probabilidades, compararlas con el mercado y decidir con el riesgo a la vista.',
    points: [
      'xG, ratings, forma y contexto antes de cualquier pick.',
      'Probabilidad, valor esperado y tamaño de posición.',
      'Sin certezas: limita la confianza cuando faltan datos.',
    ],
    cta: 'chat',
  },
  {
    id: 'edu-creator',
    name: 'EduCreator',
    tag: 'Educación',
    niche: 'Cursos · aula',
    body: 'Aprende con horario: armas el curso con IA, estudias y sales con certificado.',
    search: [
      'crear cursos con IA',
      'aprender con horario',
      'EduCreator',
      'calendario de estudio',
    ],
    color: '#b5c995',
    ink: '#1a1a1a',
    summary:
      'Dices qué quieres aprender. EduCreator arma el curso, le pones hora y lo estudias hasta el certificado.',
    points: [
      'Módulos, lecciones, material y videos a partir de tu tema.',
      'Quiz al cierre de cada módulo.',
      'Horario, aviso 15 minutos antes y certificado al terminar.',
    ],
    cta: 'edu',
  },
  {
    id: 'magrook',
    name: 'MaGrook',
    tag: 'Pronósticos',
    niche: 'Fútbol · NBA · hockey',
    body: 'Lee el partido: tablero del día, pick y porcentaje. Sin vender certeza.',
    search: ['MaGrook', 'pronósticos deportivos', 'picks', 'fútbol', 'NBA'],
    color: '#ff5a1f',
    ink: '#f9f5f2',
    summary:
      'Software de pronósticos deportivos de Matubyte. Tablero, pick y porcentaje. Si falta dato, lo dice.',
    points: [
      'Tablero del día con fútbol, NBA, baloncesto y hockey.',
      'Pick con porcentaje. Top del día son 70% o más.',
      'Conversas el partido si quieres el porqué. El tablero es la base.',
    ],
    cta: 'magrook',
  },
  {
    id: 'matutrade',
    name: 'MatuTrade',
    tag: 'Mercados',
    niche: 'Forex · oro · cripto · acciones',
    body: 'Semáforo, lote y riesgo para leer el mercado. No es broker.',
    search: ['MatuTrade', 'semáforo trading', 'calcular lote', 'forex', 'oro', 'cripto'],
    color: '#1f7a4d',
    ink: '#f9f5f2',
    summary:
      'Software de Matubyte para leer forex, oro, índices, cripto y acciones. Semáforo, planificador de lote y diario. No es broker.',
    points: [
      'Radar con precio, variación y semáforo por temporalidad.',
      'Planificador de stop, objetivo y lote según tu capital.',
      'Alertas, diario y academia. Sin porcentaje inventado.',
    ],
    cta: 'matutrade',
  },
  {
    id: 'matuenglish',
    name: 'MatuEnglish',
    tag: 'Inglés',
    niche: 'A1 · A2 · B1 · B2',
    body: 'Prueba de nivel, lecciones cortas, voz y tutor. En español.',
    search: ['MatuEnglish', 'aprender inglés', 'inglés A1', 'práctica oral'],
    color: '#e85d04',
    ink: '#f9f5f2',
    summary:
      'App de Matubyte para aprender inglés. Prueba de nivel, lecciones de A1 a B2, repaso, práctica oral y tutor.',
    points: [
      'Prueba de nivel y ruta de lecciones cortas.',
      'Repaso de vocabulario y práctica con micrófono.',
      'Tutor que corrige en español. Sin certificado oficial.',
    ],
    cta: 'matuenglish',
  },
  {
    id: 'matu-bot-3-5',
    name: 'MatuBot 3.5',
    tag: 'Agentes',
    niche: 'Ventas · WhatsApp · atención',
    body: 'Chatbot de ventas y atención: califica leads y avanza la conversación.',
    search: [
      'chatbot WhatsApp',
      'agente Instagram',
      'bot Messenger Meta',
    ],
    color: '#0f7a3a',
    ink: '#f9f5f2',
    summary:
      'Motor de conversación comercial para ventas, atención al cliente y calificación de leads en WhatsApp, Instagram y Messenger.',
    points: [
      'Entiende qué busca la persona antes de vender.',
      'Califica leads y trabaja objeciones en la conversación.',
      'Avanza la venta o la atención con un tono profesional.',
    ],
    cta: 'bots',
  },
];

export function getModelPublic(id) {
  return MODELS_PUBLIC.find((m) => m.id === id) || null;
}

export const PLANS_PUBLIC = [
  {
    id: 'free',
    name: 'Gratis',
    price: '$0',
    period: 'para siempre',
    highlight: false,
    features: [
      'Tokens por modelo (chat ≠ MatuBot)',
      'Modelos flagship y de nicho',
      'Proyectos y chats',
      'Ideal para probar Matu AI',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$29',
    period: '/ mes',
    highlight: true,
    features: [
      'Cuotas altas por modelo',
      'VO5 y todos los modelos',
      'Más tokens Meta / MatuBot',
      'Para freelancers y founders',
    ],
  },
  {
    id: 'team',
    name: 'Team',
    price: '$99',
    period: '/ mes',
    highlight: false,
    features: [
      'Tokens ilimitados por modelo',
      'Capacidad de equipo',
      'MatuBot sin tope práctico',
      'Para operaciones en crecimiento',
    ],
  },
];

export const TESTIMONIALS = [
  {
    quote:
      'Pasamos de borradores eternos a propuestas listas en minutos. Matu se siente hecho para cerrar, no para charlar.',
    name: 'Camila Restrepo',
    role: 'CEO',
    company: 'Nexo Legal',
    sector: 'Servicios profesionales',
  },
  {
    quote:
      'Matu Commerce nos ayudó a rearmar el funnel y el CRM. Menos intuición, más acciones que sí mueven revenue.',
    name: 'Diego Vargas',
    role: 'Head of Growth',
    company: 'TiendaAndina',
    sector: 'E-commerce',
  },
  {
    quote:
      'Con Matu Dev 3.5 sacamos landings que no parecen “de IA”. El preview en el chat cambió cómo entregamos a clientes.',
    name: 'Laura Méndez',
    role: 'Product Designer',
    company: 'Studio Norte',
    sector: 'Diseño / producto',
  },
  {
    quote:
      'VO0 es nuestro atajo diario: replies de soporte y correos sin perder el tono de marca.',
    name: 'Andrés Quintero',
    role: 'Customer Success',
    company: 'PayFlow Latam',
    sector: 'Fintech',
  },
  {
    quote:
      'Matubyte construyó algo sectorizado. No es un chat genérico: es un stack de modelos para operar el negocio.',
    name: 'Valentina Cruz',
    role: 'COO',
    company: 'Atlas Ops',
    sector: 'Operaciones',
  },
  {
    quote:
      'El plan Pro es honestamente económico frente a lo que usábamos. Matu Forge nos armó SOPs que el equipo sí sigue.',
    name: 'Julián Pardo',
    role: 'Founder',
    company: 'Ruta SaaS',
    sector: 'Startups',
  },
];

export const FAQ = [
  {
    q: '¿Qué es Matu AI?',
    a: 'Matu AI es el chat de Matubyte: modelos propios para negocio, estrategia, diseño web, e-commerce, marketing, ingeniería, deportes y educación, más MatuBot 3.5 para WhatsApp, Instagram y Messenger.',
  },
  {
    q: '¿Quién desarrolla Matu AI?',
    a: 'Lo desarrolla MatByte S.A.S. (Matubyte) en Colombia. Matu AI SaaS es nuestro producto; más info en matubyte.com y soporte en contacto@matubyte.com.',
  },
  {
    q: '¿En qué se diferencia de un chat genérico?',
    a: 'El catálogo es Matu, VO0, VO5, Matu Forge, Matu Dev 3.5, Matu Space Ultra, Matu Commerce, Matu Marketing, MatuSports Pro, EduCreator, MaGrook, MatuTrade, MatuEnglish y MatuBot 3.5 para agentes de WhatsApp, Instagram y Messenger.',
  },
  {
    q: '¿Hay plan gratis?',
    a: 'Sí. Free incluye cuota de tokens por modelo (el chat Matu no comparte tope con MatuBot de WhatsApp). Pro ($29) y Team ($99) suben capacidad. Empiezas gratis y escalas cuando lo necesites.',
  },
  {
    q: '¿Puedo usarlo para landings, tablas y exports?',
    a: 'Sí. El chat renderiza Markdown, tablas con CSV/Excel y preview HTML. Ideal con Matu Dev 3.5 para landings y piezas listas para entregar a clientes.',
  },
  {
    q: '¿Puedo conectar WhatsApp, Instagram y Messenger?',
    a: 'Sí. MatuBot 3.5 atiende WhatsApp, Instagram y Messenger: responde, califica leads y puede pasar el caso a tu equipo.',
  },
];

export const PUBLIC_PATHS = [
  { path: '/', priority: '1.0', changefreq: 'weekly' },
  { path: '/acerca', priority: '0.8', changefreq: 'monthly' },
  { path: '/educreator', priority: '0.9', changefreq: 'weekly' },
  { path: '/magrook', priority: '0.9', changefreq: 'weekly' },
  { path: '/matutrade', priority: '0.9', changefreq: 'weekly' },
  { path: '/matuenglish', priority: '0.9', changefreq: 'weekly' },
  { path: '/matuenglish/login', priority: '0.4', changefreq: 'monthly' },
  { path: '/matuenglish/registro', priority: '0.5', changefreq: 'monthly' },
  { path: '/contacto', priority: '0.7', changefreq: 'monthly' },
  { path: '/precios', priority: '0.9', changefreq: 'weekly' },
  { path: '/modelos', priority: '0.9', changefreq: 'weekly' },
  ...MODELS_PUBLIC.map((m) => ({
    path: `/modelos/${m.id}`,
    priority: '0.7',
    changefreq: 'monthly',
  })),
  { path: '/privacidad', priority: '0.4', changefreq: 'yearly' },
  { path: '/terminos', priority: '0.4', changefreq: 'yearly' },
  { path: '/login', priority: '0.5', changefreq: 'monthly' },
  { path: '/register', priority: '0.8', changefreq: 'monthly' },
];

export function absoluteUrl(path = '/') {
  const base = SITE.url.replace(/\/$/, '');
  if (!path || path === '/') return `${base}/`;
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}

export function defaultDescription() {
  return `Matu AI SaaS by Matubyte: chat con modelos propios para negocio, growth, e-commerce, diseño web, ingeniería, deportes y agentes MatuBot. Plan gratis.`;
}
