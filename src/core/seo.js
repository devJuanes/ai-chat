/**
 * SEO de cada aplicación. Es la única fuente: la usan el servidor (lo que leen WhatsApp,
 * Facebook y Google), Vite al compilar y SeoHead en el navegador.
 *
 * Las imágenes de /public/og se generan con `npm run og`. Si cambian, sube OG_VERSION:
 * WhatsApp y Facebook guardan la imagen por su dirección.
 */
import { MODELS_PUBLIC, absoluteUrl } from '../lib/site.js';

const OG_VERSION = 2;
/** Íconos de la pestaña que trae index.html. Una app puede tener los suyos (icon, touchIcon). */
const ICON = '/favicon-sm.png';
const TOUCH_ICON = '/apple-touch-sm.png';
const ROBOTS = { index: 'index,follow,max-image-preview:large', none: 'noindex,nofollow' };

/** Total de lecciones que se anuncia. Una prueba lo compara con el curso. */
export const ENGLISH_LESSONS = 400;

export const SEO_APPS = {
  matu: {
    name: 'Matu AI',
    title: 'Chat con IA para tu negocio, diseño y ventas · Matu AI',
    description: 'Chat de Matubyte con modelos propios para negocio, marketing, e-commerce, diseño web y programación. Crea agentes para WhatsApp e Instagram. Empieza gratis.',
    keywords: 'Matu AI, Matubyte, IA para negocios, chat con IA en español, IA marketing, IA e-commerce, IA diseño web, chatbot WhatsApp, IA Colombia',
    imageAlt: 'Matu AI: chat con IA para tu negocio',
    themeColor: '#f4ed36',
    category: 'BusinessApplication',
  },
  educreator: {
    name: 'EduCreator',
    title: 'Crea tu curso con IA y certifícate · EduCreator',
    description: 'Di qué quieres aprender y EduCreator arma el curso con IA: módulos, videos y quiz. Estudia con horario, comparte en comunidad y termina con certificado.',
    keywords: 'EduCreator, crear cursos con IA, cursos con inteligencia artificial, aula de estudio, quiz, certificado online, comunidad de aprendizaje, Edu Coins, Matubyte, cursos online Colombia',
    imageAlt: 'EduCreator: crea tu curso con IA y certifícate',
    themeColor: '#a78bdc',
    category: 'EducationalApplication',
  },
  magrook: {
    name: 'MaGrook',
    title: 'Pronósticos deportivos: fútbol, NBA y hockey · MaGrook',
    description: 'Lee el partido antes de que empiece: tablero del día, pick y porcentaje de fútbol, NBA y hockey. Si falta un dato, MaGrook lo dice. Sin vender certeza.',
    keywords: 'MaGrook, pronósticos deportivos, pronósticos de fútbol, pronósticos NBA, hockey, picks, probabilidad, Matubyte, Colombia',
    imageAlt: 'MaGrook: pronósticos deportivos de fútbol, NBA y hockey',
    themeColor: '#ff5a1f',
    category: 'SportsApplication',
  },
  matutrade: {
    name: 'MatuTrade',
    title: 'Semáforo, lote y riesgo en forex, oro y cripto · MatuTrade',
    description: 'Lee forex, oro, índices, cripto y acciones con un semáforo de reglas públicas. Calcula lote y stop, crea alertas y lleva tu diario. No es broker.',
    keywords: 'MatuTrade, semáforo de trading, calcular lote forex, stop loss, EURUSD, XAUUSD, MetaTrader 5, trading Colombia, Matubyte',
    imageAlt: 'MatuTrade: semáforo, lote y riesgo para leer el mercado',
    themeColor: '#0b1f17',
    category: 'FinanceApplication',
  },
  matuenglish: {
    name: 'MatuEnglish',
    title: 'Aprende inglés desde cero, de A1 a B2 · MatuEnglish',
    description: `Aprende inglés con ${ENGLISH_LESSONS} lecciones cortas, juegos, mini historias y una sección para niños. Chatea y habla con Lori, que te corrige en español.`,
    keywords: 'MatuEnglish, aprender inglés, curso de inglés, inglés desde cero, inglés A1, inglés B2, inglés para niños, practicar inglés hablando, Matubyte, Colombia',
    imageAlt: 'MatuEnglish: aprende inglés desde cero con Lori',
    themeColor: '#0f1f33',
    category: 'EducationalApplication',
  },
  matienda: {
    name: 'MaTienda',
    title: 'Catálogo digital y tienda en línea con QR · MaTienda',
    description: 'Crea tu catálogo digital en minutos: sube productos, controla el inventario, comparte tu enlace o tu QR y recibe pedidos y cotizaciones en un solo lugar.',
    keywords: 'MaTienda, catálogo digital, tienda en línea, catálogo con QR, vender por WhatsApp, control de inventario, tienda virtual, pedidos en línea, Matubyte, Colombia',
    imageAlt: 'MaTienda: tu catálogo digital con enlace, QR y pedidos',
    icon: '/matienda-icon.png',
    touchIcon: '/matienda-touch.png',
    themeColor: '#f3f2ef',
    category: 'BusinessApplication',
  },
};

/** Páginas públicas con texto propio. El título lleva después el nombre de su aplicación. */
const PAGES = {
  '/productos': ['Productos de Matubyte', 'Matu AI, EduCreator, MaGrook, MatuTrade, MatuEnglish y MaTienda: activa la que necesites con la misma cuenta de Matubyte.'],
  '/acerca': ['Quiénes hacen Matu AI', 'MatByte S.A.S. (Matubyte) desarrolla Matu AI en Colombia: chat con modelos propios para negocio, diseño, comercio y agentes.'],
  '/contacto': ['Contacto', 'Escríbele a Matubyte, el equipo de Matu AI, por correo o por WhatsApp al +57 333 277 1764.'],
  '/modelos': ['Modelos de IA por sector', 'Conoce los modelos de Matu AI: negocio, estrategia, diseño web, ingeniería, e-commerce, marketing, deportes, educación y agentes MatuBot.'],
  '/precios': ['Precios: Gratis, Pro y Team', 'Planes de Matu AI: gratis para empezar, Pro por 29 dólares al mes y Team por 99 dólares al mes. Chat con modelos propios.'],
  '/privacidad': ['Política de privacidad', 'Cómo trata Matu AI, producto de MatByte S.A.S., los datos de tu cuenta, tus chats y tu uso.'],
  '/terminos': ['Términos y condiciones', 'Términos de uso de Matu AI, servicio de MatByte S.A.S.: cuenta, planes, uso aceptable y responsabilidad.'],
  '/login': ['Iniciar sesión', 'Entra a Matu AI, el chat de Matubyte con modelos propios para negocio, diseño y agentes.'],
  '/register': ['Crear cuenta gratis', 'Crea tu cuenta gratis en Matu AI, el chat de Matubyte con modelos propios.'],
  '/educreator/login': ['Iniciar sesión', 'Entra a EduCreator con tu cuenta de Matubyte. Crea cursos, estudia y certifícate.'],
  '/educreator/registro': ['Crear cuenta', 'Crea tu cuenta de Matubyte y entra a EduCreator: cursos con IA, aula y certificado.'],
  '/edu/validar': ['Validar certificado', 'Comprueba con su código si un certificado de EduCreator es auténtico.'],
  '/magrook/login': ['Iniciar sesión', 'Entra a MaGrook con tu cuenta de Matubyte. Tablero, pick y porcentaje.'],
  '/magrook/registro': ['Crear cuenta', 'Crea tu cuenta de Matubyte y entra a MaGrook, el software de pronósticos deportivos.'],
  '/matutrade/login': ['Iniciar sesión', 'Entra a MatuTrade con tu cuenta de Matubyte. Radar, semáforo y planificador de riesgo.'],
  '/matutrade/registro': ['Crear cuenta', 'Crea tu cuenta de Matubyte y entra a MatuTrade, el software de lectura de mercados.'],
  '/matutrade/glosario': ['Glosario de trading', 'Términos de trading explicados en español: lote, stop, semáforo y riesgo.'],
  '/matutrade/blog': ['Blog', 'Notas de MatuTrade sobre riesgo, semáforo y lectura del mercado.'],
  '/matuenglish/login': ['Iniciar sesión', 'Entra a MatuEnglish y sigue donde ibas: lecciones, juegos y conversación con Lori.'],
  '/matuenglish/lista-de-espera': ['Lista de espera', 'Aparta tu lugar en MatuEnglish: lecciones cortas, juegos y conversación con Lori para aprender inglés desde cero. Te avisamos cuando puedas entrar.'],
  '/matienda/login': ['Iniciar sesión', 'Entra a MaTienda con tu cuenta de Matubyte: productos, inventario, pedidos y mensajes de tu tienda.'],
  '/matienda/ayuda': ['Ayuda y contacto', 'Respuestas sobre tu tienda, pedidos, pagos y retiros en MaTienda. También puedes abrir un caso o escribirnos por WhatsApp o correo.'],
  '/matienda/terminos': ['Términos y condiciones', 'Reglas para vender y comprar con MaTienda en Colombia: cuentas, pagos en línea, retiros, comisiones, devoluciones y cierre de tiendas.'],
  '/matienda/privacidad': ['Política de privacidad', 'Qué datos usa MaTienda de tiendas, equipos y clientes, para qué, con quién se comparten y cómo pedir que se corrijan o se borren.'],
  '/matienda/registro': ['Crear cuenta gratis', 'Crea tu cuenta y abre tu catálogo digital en MaTienda: productos, inventario, enlace, QR y pedidos.'],
};

const LANDINGS = { '/': 'matu', '/educreator': 'educreator', '/magrook': 'magrook', '/matutrade': 'matutrade', '/matuenglish': 'matuenglish', '/matienda': 'matienda' };

const cleanPath = (pathname) => String(pathname || '/').replace(/\/+$/, '') || '/';

export function seoAppFor(pathname) {
  const root = cleanPath(pathname).split('/')[1];
  if (root === 'edu' || root === 'educreator') return 'educreator';
  if (root === 'grok') return 'magrook';
  if (root === 't') return 'matienda';
  return SEO_APPS[root] ? root : 'matu';
}

/** Páginas indexables que no dependen de la base de datos. */
export function publicSeoPaths() {
  const pages = Object.keys(PAGES).filter((path) => !/login$/.test(path));
  return [...Object.keys(LANDINGS), ...pages, ...MODELS_PUBLIC.map((model) => `/modelos/${model.id}`)];
}

/**
 * Datos de SEO de una ruta. `page` reemplaza el texto cuando la página lo trae
 * (un artículo o un mercado): { title, description, keywords, image, imageAlt, type, noindex }.
 * Las tiendas de MaTienda pasan además `site`: el nombre que va en lugar del de la aplicación.
 */
export function seoFor(pathname, page = {}) {
  const path = cleanPath(pathname);
  const key = seoAppFor(path);
  const app = SEO_APPS[key];
  const model = path.startsWith('/modelos/') ? MODELS_PUBLIC.find((item) => path === `/modelos/${item.id}`) : null;
  const known = PAGES[path]
    || (model && [`${model.name}: ${model.niche}`, `${model.name} by Matubyte: ${model.summary}`])
    || (path.startsWith('/edu/validar/') && PAGES['/edu/validar'])
    || (path.startsWith('/s/') && ['Chat compartido', 'Conversación compartida desde Matu AI.']);
  const title = page.title || known?.[0];
  const open = Boolean(LANDINGS[path] || PAGES[path] || model || page.title);
  return {
    app: key,
    name: page.site || app.name,
    title: page.site ? page.title : title ? `${title} · ${app.name}` : app.title,
    description: page.description || known?.[1] || app.description,
    keywords: page.keywords || app.keywords,
    image: (page.image?.startsWith('/') ? absoluteUrl(page.image) : page.image) || `${absoluteUrl(`/og/${key}.jpg`)}?v=${OG_VERSION}`,
    imageAlt: page.imageAlt || app.imageAlt,
    // `sized`: la imagen es una tarjeta nuestra de 1200 × 630.
    ownImage: Boolean(page.image) && !page.sized,
    extra: page.extra || [],
    jsonLd: page.jsonLd || null,
    themeColor: page.themeColor || app.themeColor,
    type: page.type || 'website',
    robots: page.noindex || !open ? ROBOTS.none : ROBOTS.index,
    url: absoluteUrl(path),
    category: LANDINGS[path] ? app.category : null,
    icon: page.icon || app.icon || ICON,
    touchIcon: page.touchIcon || app.touchIcon || TOUCH_ICON,
  };
}

const escapeHtml = (value) =>
  String(value ?? '').replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);

/** [atributo, nombre, contenido] de cada etiqueta meta. */
export function seoMetas(seo) {
  return [
    ['name', 'description', seo.description],
    ['name', 'keywords', seo.keywords],
    ['name', 'author', 'MatByte S.A.S. · Matubyte'],
    ['name', 'application-name', seo.name],
    ['name', 'apple-mobile-web-app-title', seo.name],
    ['name', 'theme-color', seo.themeColor],
    ['name', 'robots', seo.robots],
    ['property', 'og:type', seo.type],
    ['property', 'og:locale', 'es_CO'],
    ['property', 'og:site_name', seo.name],
    ['property', 'og:title', seo.title],
    ['property', 'og:description', seo.description],
    ['property', 'og:url', seo.url],
    ['property', 'og:image', seo.image],
    // Las medidas solo se saben de nuestras imágenes.
    ...(seo.ownImage ? [] : [
      ['property', 'og:image:type', 'image/jpeg'],
      ['property', 'og:image:width', '1200'],
      ['property', 'og:image:height', '630'],
    ]),
    ['property', 'og:image:alt', seo.imageAlt],
    ...seo.extra,
    ['name', 'twitter:card', 'summary_large_image'],
    ['name', 'twitter:title', seo.title],
    ['name', 'twitter:description', seo.description],
    ['name', 'twitter:image', seo.image],
    ['name', 'twitter:image:alt', seo.imageAlt],
  ];
}

export function renderSeo(seo) {
  const ld = seo.jsonLd || {
    '@context': 'https://schema.org',
    '@type': seo.category ? 'SoftwareApplication' : seo.type === 'article' ? 'Article' : 'WebPage',
    name: seo.category ? seo.name : seo.title,
    ...(seo.type === 'article' ? { headline: seo.title } : null),
    ...(seo.category ? { applicationCategory: seo.category, operatingSystem: 'Web' } : null),
    description: seo.description,
    url: seo.url,
    image: seo.image,
    inLanguage: 'es-CO',
    publisher: { '@type': 'Organization', name: 'MatByte S.A.S.', url: 'https://matubyte.com' },
  };
  return [
    `<title>${escapeHtml(seo.title)}</title>`,
    `<link rel="canonical" href="${escapeHtml(seo.url)}" />`,
    ...seoMetas(seo).map(([attr, name, content]) => `<meta ${attr}="${name}" content="${escapeHtml(content)}" />`),
    `<script type="application/ld+json" id="matu-jsonld">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`,
  ].join('\n    ');
}

const BLOCK = /<!--seo-->[\s\S]*?<!--\/seo-->/;

/** Cambia el bloque de SEO del index.html por el de esta página. */
export function injectSeo(html, seo) {
  return html.replace(BLOCK, () => `<!--seo-->\n    ${renderSeo(seo)}\n    <!--/seo-->`)
    .replace(`href="${ICON}"`, () => `href="${escapeHtml(seo.icon || ICON)}"`)
    .replace(`href="${TOUCH_ICON}"`, () => `href="${escapeHtml(seo.touchIcon || TOUCH_ICON)}"`);
}
