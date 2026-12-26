/** MaTienda: reglas que valen igual en el navegador y en el servidor. Los precios van en centavos. */

/** Cómo vende cada tienda. */
export const MODES = {
  catalogo: { name: 'Solo catálogo', text: 'La gente mira tus productos y te escribe. No hay carrito.' },
  cotizacion: { name: 'Cotizaciones', text: 'La gente arma su lista y te pide precio. Tú respondes.' },
  venta: { name: 'Venta en línea', text: 'La gente compra: elige productos, entrega y forma de pago.' },
};

/** Permisos que el administrador combina como quiera para cada persona. */
export const PERMISSIONS = {
  productos: { name: 'Productos', text: 'Crear y editar productos, fotos y categorías' },
  borrar: { name: 'Borrar productos', text: 'Eliminar productos para siempre' },
  inventario: { name: 'Inventario', text: 'Cambiar existencias y ver los movimientos' },
  pedidos: { name: 'Pedidos', text: 'Ver y atender pedidos y cotizaciones, con los datos del cliente' },
  mensajes: { name: 'Mensajes', text: 'Leer y responder a los clientes' },
  resenas: { name: 'Reseñas', text: 'Mostrar u ocultar calificaciones' },
  tienda: { name: 'Mi tienda', text: 'Cambiar logo, colores, contacto, envíos y modo de venta' },
  pagos: { name: 'Pagos', text: 'Cambiar las formas de pago' },
  billetera: { name: 'Billetera', text: 'Ver el saldo y los pagos en línea. Retirar solo lo hace el dueño' },
  equipo: { name: 'Equipo', text: 'Invitar personas y cambiar sus permisos' },
};
export const ALL_PERMISSIONS = Object.keys(PERMISSIONS);

/** Puntos de partida al invitar. Después se ajusta permiso por permiso. */
export const ROLES = {
  catalogo: { name: 'Catálogo', permissions: ['productos'] },
  bodega: { name: 'Bodega', permissions: ['inventario'] },
  ventas: { name: 'Ventas', permissions: ['pedidos', 'mensajes'] },
  admin: { name: 'Administración', permissions: ALL_PERMISSIONS },
};

export function parsePermissions(value) {
  const list = Array.isArray(value) ? value : String(value || '').split(',');
  return ALL_PERMISSIONS.filter((id) => list.includes(id));
}

export const BADGES = {
  nuevo: { name: 'Nuevo', tone: 'orange' },
  popular: { name: 'Popular', tone: 'blue' },
  top: { name: 'Más vendido', tone: 'green' },
  ultimas: { name: 'Últimas unidades', tone: 'red' },
};
export const GENDERS = { '': 'Sin especificar', mujer: 'Mujer', hombre: 'Hombre', unisex: 'Unisex', ninos: 'Niños' };
export const PRODUCT_STATUS = { activo: 'Publicado', borrador: 'Borrador', archivado: 'Archivado' };

/** Estados de un pedido y a cuáles puede pasar desde cada uno. */
export const ORDER_STATUS = {
  nuevo: { name: 'Nuevo', tone: 'orange', next: ['confirmado', 'cancelado'], client: 'La tienda ya recibió tu solicitud.' },
  confirmado: { name: 'Confirmado', tone: 'blue', next: ['preparando', 'enviado', 'entregado', 'cancelado'], client: 'Tu pedido está confirmado.' },
  preparando: { name: 'Preparando', tone: 'blue', next: ['enviado', 'entregado', 'cancelado'], client: 'Están preparando tu pedido.' },
  enviado: { name: 'Enviado', tone: 'violet', next: ['entregado', 'cancelado'], client: 'Tu pedido va en camino.' },
  entregado: { name: 'Entregado', tone: 'green', next: [], client: 'Tu pedido fue entregado.' },
  cancelado: { name: 'Cancelado', tone: 'red', next: [], client: 'El pedido fue cancelado.' },
};
export const canMove = (from, to) => Boolean(ORDER_STATUS[from]?.next.includes(to));

export const PAYMENT_STATUS = { pendiente: 'Pago pendiente', pagado: 'Pagado', rechazado: 'Pago rechazado', devuelto: 'Pago devuelto' };

/** Formas de pago. En línea se paga antes de crear el pedido; las otras dos se arreglan con la tienda. */
export const PAY_METHODS = {
  landapay: { name: 'Pago en línea', text: 'Tarjeta, PSE, Nequi y Bancolombia', hint: '' },
  contraentrega: { name: 'Contra entrega', text: 'Pagas al recibir', hint: 'Ej: solo en Cali y con efectivo' },
  acordar: { name: 'Acordar con la tienda', text: 'La tienda te escribe para coordinar', hint: 'Ej: te escribimos en menos de una hora' },
};

/** Lo que cobra la pasarela por cada pago, según landapay.co: porcentaje, valor fijo en centavos e IVA sobre los dos. */
export const ONLINE_FEE = { rate: 0.0267, fixed: 75000, tax: 0.19 };
export const onlineFee = (cents) => Math.round((cents * ONLINE_FEE.rate + ONLINE_FEE.fixed) * (1 + ONLINE_FEE.tax));
/** Con qué pagó el cliente en la pasarela. */
export const ONLINE_METHODS = { card: 'Tarjeta', nequi: 'Nequi', bancolombia_transfer: 'Bancolombia', pse: 'PSE' };
/** A dónde se envían los retiros. bank: además pide el banco. */
export const PAYOUT_KINDS = {
  nequi: { name: 'Nequi' },
  breb: { name: 'Bre-B' },
  daviplata: { name: 'Daviplata' },
  ahorros: { name: 'Cuenta de ahorros', bank: true },
  // Ya no se ofrece; se deja para leer cuentas guardadas antes.
  corriente: { name: 'Cuenta corriente', bank: true, old: true },
};
/** Tipos de llave de Bre-B. */
export const BREB_KEYS = {
  celular: { name: 'Celular', hint: '3001234567' },
  documento: { name: 'Cédula', hint: 'Sin puntos' },
  correo: { name: 'Correo', hint: 'ana@correo.com' },
  alfanumerica: { name: 'Llave @', hint: '@ana123' },
};
/** 2.5 → "2,5 %", con espacio que no se parte. */
export const rateText = (rate) => `${String(rate).replace('.', ',')}\u00a0%`;
/** Comisión de MaTienda en centavos, redondeada a pesos. rate: 2 es 2 %. */
export const feeOf = (cents, rate) => Math.round((cents * (Number(rate) || 0)) / 10000) * 100;
export const PAYOUT_STATUS = { pendiente: 'En camino', pagado: 'Enviado', rechazado: 'Rechazado' };
export const BANKS = ['Bancolombia', 'Davivienda', 'Banco de Bogotá', 'BBVA Colombia', 'Banco de Occidente', 'Banco Popular', 'Banco AV Villas', 'Banco Caja Social', 'Banco Agrario', 'Scotiabank Colpatria', 'Itaú', 'Banco GNB Sudameris', 'Banco Falabella', 'Banco Pichincha', 'Bancoomeva', 'Banco W', 'Bancamía', 'Mibanco', 'Banco Serfinanza', 'Nu', 'Lulo Bank', 'RappiPay'];

/** Monedas: nombre, bandera y países donde se usa (el primero da el nombre que sale debajo). */
export const CURRENCIES = {
  COP: { name: 'Peso colombiano', flag: 'CO', place: 'Colombia', countries: ['CO'] },
  USD: { name: 'Dólar', flag: 'US', place: 'Estados Unidos, Ecuador, Panamá y El Salvador', countries: ['US', 'EC', 'PA', 'SV', 'PR'] },
  MXN: { name: 'Peso mexicano', flag: 'MX', place: 'México', countries: ['MX'] },
  PEN: { name: 'Sol peruano', flag: 'PE', place: 'Perú', countries: ['PE'] },
  CLP: { name: 'Peso chileno', flag: 'CL', place: 'Chile', countries: ['CL'] },
  ARS: { name: 'Peso argentino', flag: 'AR', place: 'Argentina', countries: ['AR'] },
  EUR: { name: 'Euro', flag: 'EU', place: 'España y otros países de Europa', countries: ['ES', 'PT', 'FR', 'IT', 'DE', 'IE', 'NL', 'BE', 'AT', 'FI', 'GR'] },
  BRL: { name: 'Real brasileño', flag: 'BR', place: 'Brasil', countries: ['BR'] },
  BOB: { name: 'Boliviano', flag: 'BO', place: 'Bolivia', countries: ['BO'] },
  CRC: { name: 'Colón costarricense', flag: 'CR', place: 'Costa Rica', countries: ['CR'] },
  DOP: { name: 'Peso dominicano', flag: 'DO', place: 'República Dominicana', countries: ['DO'] },
  GTQ: { name: 'Quetzal', flag: 'GT', place: 'Guatemala', countries: ['GT'] },
  HNL: { name: 'Lempira', flag: 'HN', place: 'Honduras', countries: ['HN'] },
  PYG: { name: 'Guaraní', flag: 'PY', place: 'Paraguay', countries: ['PY'] },
  UYU: { name: 'Peso uruguayo', flag: 'UY', place: 'Uruguay', countries: ['UY'] },
};
export const currencyOf = (iso) => Object.keys(CURRENCIES).find((id) => CURRENCIES[id].countries.includes(iso));
/** Símbolo que va antes del precio: $, S/, €. */
export const currencySign = (currency) => new Intl.NumberFormat('es-CO', { style: 'currency', currency, currencyDisplay: 'narrowSymbol' }).formatToParts(0).find((part) => part.type === 'currency').value;
export const WHOLE = new Set(['COP', 'CLP', 'ARS', 'CRC', 'PYG']);

export function money(cents, currency = 'COP') {
  const value = Number(cents || 0) / 100;
  const digits = WHOLE.has(currency) && Number.isInteger(value) ? 0 : 2;
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency, currencyDisplay: 'narrowSymbol', minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value).replace(/\u00a0/g, ' ');
}

/**
 * De lo que escribe la persona a centavos. En pesos sin decimales "45.900" son cuarenta y cinco mil;
 * en las demás monedas el último punto o coma con uno o dos dígitos es el decimal. null si no es un precio.
 */
export function toCents(value, currency = 'COP') {
  if (typeof value === 'number') return Number.isFinite(value) && value >= 0 ? Math.round(value * 100) : null;
  const raw = String(value ?? '').replace(/[^\d.,-]/g, '');
  if (!raw || raw.includes('-') || !/\d/.test(raw)) return null;
  const decimal = raw.match(/[.,](\d{1,2})$/);
  const whole = (decimal ? raw.slice(0, decimal.index) : raw).replace(/\D/g, '') || '0';
  const cents = Number(whole) * 100 + (decimal ? Number(decimal[1].padEnd(2, '0')) : 0);
  if (!Number.isSafeInteger(cents) || cents > 1e13) return null;
  return WHOLE.has(currency) ? Math.round(cents / 100) * 100 : cents;
}

/** Descuento en porcentaje, o 0 si el precio anterior no es mayor. */
export function discount(price, before) {
  const now = Number(price || 0);
  const old = Number(before || 0);
  return old > now && now > 0 ? Math.round((1 - now / old) * 100) : 0;
}

const RESERVED = new Set(['admin', 'api', 'app', 'matienda', 'matubyte', 'login', 'soporte', 'ayuda', 'nueva', 'pago', 'pagos', 'www']);
export function slugify(value, max = 40) {
  return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, max).replace(/-+$/, '');
}
export const slugOk = (slug) => /^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/.test(slug) && !RESERVED.has(slug);

export const colorOk = (value) => /^#[0-9a-f]{6}$/i.test(String(value || ''));

export function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
/** Blanco si se lee bien (contraste de 4,5 o más) sobre el color de la tienda; si no, negro. */
export function inkOn(hex) {
  if (!colorOk(hex)) return '#ffffff';
  const light = luminance(hex);
  return 1.05 / (light + 0.05) >= 4.5 ? '#ffffff' : '#111111';
}

/** Agotado, bajo o disponible. Sin control de inventario siempre hay. */
export function stockState({ track_stock: track, stock, low_stock: low }) {
  if (!track) return 'libre';
  if (Number(stock) <= 0) return 'agotado';
  return Number(stock) <= Number(low || 0) ? 'bajo' : 'hay';
}

export const MAX_UNITS = 99;
export function shippingFor(store, subtotal, delivery) {
  if (delivery !== 'envio') return 0;
  return freeShipping(store, subtotal) ? 0 : Number(store.shipping_fee || 0);
}
/** Gratis solo si la tienda lo ofrece. Si no cobra nada y tampoco lo ofrece, el envío se acuerda. */
export const freeShipping = (store, subtotal) => Boolean(store.shipping_free) || (Number(store.free_shipping_from) > 0 && subtotal >= Number(store.free_shipping_from));

/* ---------- Código del pedido ---------- */

export const CODE_CHARS = '23456789ABCDEFGHJKMNPQRSTVWXYZ';
export const cleanCode = (value) => String(value || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
/** 7K4P9XQ2 → 7K4P-9XQ2 */
export const showCode = (value) => { const code = cleanCode(value); return code.length > 4 ? `${code.slice(0, 4)}-${code.slice(4)}` : code; };

/* ---------- Franja de avisos ---------- */

export const PERK_ICONS = { chat: 'WhatsApp', recoger: 'Tienda', envio: 'Envío', pago: 'Pago seguro', cupon: 'Cupón', promo: 'Anuncio', regalo: 'Regalo', reloj: 'Horario', cambio: 'Cambios', corazon: 'Corazón' };
export const MAX_PERKS = 6;
/** Los avisos que salen solos. Nunca prometen envío gratis: eso lo escribe la tienda si lo ofrece. */
export function defaultPerks(store) {
  const methods = store.methods?.map((item) => item.id) || Object.entries(store.pay_methods || {}).filter(([, item]) => item.on).map(([id]) => id);
  return [
    store.promo_text ? { icon: 'promo', text: store.promo_text } : null,
    store.whatsapp ? { icon: 'chat', text: 'Te atendemos por WhatsApp' } : null,
    store.pickup_on && store.address ? { icon: 'recoger', text: 'Recoge en la tienda' } : null,
    store.mode === 'venta' && methods.includes('contraentrega') ? { icon: 'pago', text: 'Pagas al recibir' } : store.mode === 'cotizacion' ? { icon: 'pago', text: 'Cotiza sin compromiso' } : null,
    store.coupons ? { icon: 'cupon', text: 'Aceptamos cupones' } : null,
    ...(['venta', 'cotizacion'].includes(store.mode) ? [{ icon: 'corazon', text: 'Pide sin crear cuenta' }, { icon: 'reloj', text: 'Mira cómo va tu pedido en vivo' }] : []),
  ].filter(Boolean).slice(0, 4);
}

/** Productos de muestra (scripts/matienda-demo.mjs): se ven y se piden, pero no salen en buscadores. */
export const isSample = (id) => String(id).startsWith('demo-');

export const emailOk = (value) => String(value || '').length <= 160 && /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/.test(String(value || ''));

/** Teléfono en formato internacional, solo dígitos (573001234567), o '' si no sirve. Sin indicativo se asume Colombia. */
export function cleanWhatsapp(value) {
  const raw = String(value || '').trim();
  const digits = raw.replace(/\D/g, '').replace(/^00/, '');
  if (!/^(\+|00)/.test(raw) && /^3\d{9}$/.test(digits)) return `57${digits}`;
  // Un número de Colombia siempre tiene diez dígitos después del 57.
  if (digits.startsWith('57') && digits.length !== 12) return '';
  return /^[1-9]\d{9,14}$/.test(digits) ? digits : '';
}
export const whatsappUrl = (phone, text = '') => `https://wa.me/${phone}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

export const storePath = (slug) => `/t/${slug}`;
/** Dirección propia de cada categoría: /t/tienda/c/zapatos. */
export const categoryLink = (category) => category.link || slugify(category.name, 60) || category.id;
export const categoryPath = (slug, category) => `/t/${slug}/c/${categoryLink(category)}`;
/** Pone el enlace a cada categoría. Si dos quedan iguales ("Niños" y "Ninos"), la segunda usa su id. */
export function linkCategories(list) {
  const used = new Set();
  return list.map((item) => { const link = categoryLink({ name: item.name, id: item.id }); const mine = used.has(link) ? item.id : link; used.add(mine); return { ...item, link: mine }; });
}
export const categoryOf = (list, link) => list.find((item) => item.link === link) || list.find((item) => item.id === link) || null;
/** Recibe el producto (sale con su nombre) o solo su id, que también abre. */
export const productPath = (slug, product) => `/t/${slug}/p/${typeof product === 'string' ? product : product.link || product.id}`;

/* ---------- Mensajes de WhatsApp. Los *asteriscos* salen en negrita; el enlace va de último y trae la foto. ---------- */

export const askMessage = (store, product, { variant = '', price = null, url }) => [
  `Hola, ${store.name}. Me interesa este producto:`, '',
  `*${product.name}*`, variant ? `Opción: ${variant}` : null, price === null ? null : `Precio: ${money(price, store.currency)}`, '',
  '¿Está disponible?', '', url,
].filter((line) => line !== null).join('\n');
export const orderMessage = (hello, order, currency, url) => [
  hello, '', `*${order.kind === 'cotizacion' ? 'Cotización' : 'Pedido'} ${showCode(order.code)}*`,
  ...(order.items || []).slice(0, 6).map((item) => `${item.quantity} × ${item.name}${item.variant ? ` (${item.variant})` : ''}`),
  (order.items || []).length > 6 ? `y ${order.items.length - 6} más` : null,
  order.blind || !order.total ? null : `Total: ${money(order.total, currency)}`, '', url,
].filter((line) => line !== null).join('\n');
/** A dónde vuelve el cliente después de pagar en línea. */
export const payPath = (slug, token) => `/t/${slug}/pago/${token}`;
export const orderPath = (slug, token) => `/t/${slug}/pedido/${token}`;
/** Buscar un pedido sin cuenta: número y correo o celular. */
export const purchasesPath = (slug) => `/t/${slug}/compras`;

/** Modos que puede elegir la tienda. "inventario" no tiene página pública. */
export const USES = { ...MODES, inventario: { name: 'Solo inventario', text: 'Llevas tus existencias y tus costos. No hay página pública.' } };

/** Etiqueta sobre la foto: una de las listas o la que escriba la tienda. */
export const badgeOf = (value) => BADGES[value] || (value ? { name: String(value), tone: 'violet' } : null);

/**
 * Qué se pregunta según el tipo de producto. `size` es cómo se llama la segunda opción (talla, capacidad…);
 * `color` y `gender` dicen si aplican; `specs` son características sugeridas. Todo se puede cambiar.
 */
export const KINDS = {
  ropa: { name: 'Ropa', color: true, size: 'Talla', packs: [['XS', 'S', 'M', 'L', 'XL'], ['28', '30', '32', '34', '36'], ['Única']], gender: true, materials: ['Algodón', 'Poliéster', 'Lino', 'Licra', 'Denim'], care: 'Ej: lavar con agua fría', specs: ['Horma', 'Largo', 'Estampado'] },
  calzado: { name: 'Calzado', color: true, size: 'Talla', packs: [['35', '36', '37', '38', '39', '40'], ['38', '39', '40', '41', '42', '43']], gender: true, materials: ['Cuero', 'Sintético', 'Gamuza', 'Lona', 'Goma'], care: 'Ej: limpiar con un paño húmedo', specs: ['Suela', 'Altura del tacón', 'Horma'] },
  accesorios: { name: 'Accesorios', color: true, size: 'Medida', packs: [['Pequeño', 'Mediano', 'Grande']], gender: true, materials: ['Cuero', 'Acero', 'Plata', 'Silicona', 'Madera'], care: 'Ej: guardar en un lugar seco', specs: ['Dimensiones', 'Peso', 'Garantía'] },
  tecnologia: { name: 'Tecnología', color: true, size: 'Capacidad', packs: [['64 GB', '128 GB', '256 GB', '512 GB']], specs: ['Modelo', 'Garantía', 'Batería', 'Conexión', 'Compatible con'] },
  comida: { name: 'Comida', size: 'Tamaño', packs: [['Personal', 'Mediano', 'Familiar']], specs: ['Ingredientes', 'Porciones', 'Conservación', 'Alérgenos'] },
  belleza: { name: 'Belleza', color: true, size: 'Presentación', packs: [['30 ml', '60 ml', '120 ml', '250 ml']], specs: ['Modo de uso', 'Ingredientes', 'Tipo de piel', 'Vencimiento'] },
  hogar: { name: 'Hogar', color: true, size: 'Medida', packs: [['Pequeño', 'Mediano', 'Grande']], materials: ['Madera', 'Cerámica', 'Vidrio', 'Metal', 'Algodón'], care: 'Ej: limpiar con un paño seco', specs: ['Dimensiones', 'Peso', 'Requiere armado'] },
  libros: { name: 'Libros', size: 'Formato', packs: [['Tapa blanda', 'Tapa dura', 'Digital']], specs: ['Autor', 'Editorial', 'Páginas', 'Idioma', 'ISBN'] },
  otro: { name: 'Otro', color: true, size: 'Opción', packs: [], materials: ['Madera', 'Plástico', 'Metal'], specs: ['Dimensiones', 'Peso', 'Garantía'] },
};
const flat = (value) => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const GUESS = [
  ['libros', /\blibro|novela|cuaderno|agenda|revista|comic/], ['tecnologia', /celular|telefono|iphone|samsung|xiaomi|audifono|parlante|cargador|cable|tablet|computador|portatil|teclado|mouse|smartwatch|usb|tecnolog|\baudio|soporte para/],
  ['calzado', /tenis|zapat|botas?\b|sandalia|tacon|calzado|chancla/], ['belleza', /crema|champu|serum|perfume|labial|maquillaje|esmalte|locion|belleza|\bpiel\b|cabello/],
  ['comida', /hamburg|pizza|arepa|torta|postre|cafe\b|jugo|almuerzo|empanada|comida|galleta|bebida|platos/], ['accesorios', /bols|morral|gorra|collar|anillo|arete|pulsera|reloj|cinturon|billetera|gafas|joya|accesorio/],
  ['hogar', /lampara|cojin|sabana|taza|matera|planta|cortina|silla|mesa\b|hogar|cocina|decoracion/], ['ropa', /camis|buzo|pantal|jean|vestido|falda|chaqueta|short|blusa|ropa|hoodie|body\b|sueter/],
];
/** Tipo de producto según su nombre o categoría, o '' si no se sabe. */
export const guessKind = (...words) => { const text = flat(words.join(' ')); return GUESS.find(([, rule]) => rule.test(text))?.[0] || ''; };
export const kindOf = (id) => KINDS[id] || KINDS.otro;
/** Cómo se llama la segunda opción de un producto. */
export const sizeName = (product) => product?.size_name || (Object.hasOwn(KINDS, product?.kind || '') ? KINDS[product.kind].size : 'Talla');

/** Código a partir del nombre: "Soporte para reloj" y 7 dan SOP-REL-007. */
export function skuFrom(name, number = 1) {
  const words = flat(name).replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((word) => word.length > 2 && !['para', 'con', 'los', 'las', 'del', 'una', 'por'].includes(word));
  return [...words.slice(0, 2).map((word) => word.slice(0, 3).toUpperCase()), String(number).padStart(3, '0')].join('-');
}

export const COUPON_KINDS = { porcentaje: 'Porcentaje', valor: 'Valor fijo', envio: 'Envío gratis' };
export const couponCode = (value) => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20);
/** Cuánto descuenta un cupón. Nunca más que lo que se paga. */
export function couponValue(coupon, subtotal, shipping) {
  if (!coupon) return 0;
  if (coupon.kind === 'envio') return shipping;
  return Math.min(subtotal, coupon.kind === 'porcentaje' ? Math.round((subtotal * coupon.amount) / 10000) * 100 : coupon.amount);
}

/** Fondos de los banners que arma la tienda. `ink` es el color del texto: siempre se lee sobre la parte donde va. */
export const BANNER_THEMES = {
  fuego: { name: 'Fuego', from: '#c62f4b', to: '#f58457', ink: '#ffffff' },
  sol: { name: 'Sol', from: '#ffd96a', to: '#ffb45c', ink: '#1d1400' },
  rosa: { name: 'Rosa', from: '#b63a74', to: '#f28db4', ink: '#ffffff' },
  uva: { name: 'Uva', from: '#5a43b0', to: '#a58bea', ink: '#ffffff' },
  cielo: { name: 'Cielo', from: '#2a5cb8', to: '#67aeee', ink: '#ffffff' },
  menta: { name: 'Menta', from: '#0d6b58', to: '#5cc4a2', ink: '#ffffff' },
  noche: { name: 'Noche', from: '#1d2440', to: '#4d5690', ink: '#ffffff' },
};
export const MAX_BANNERS = 8;
/** A dónde lleva un banner: '' (nada), 'ofertas', 'vendidos', 'cat:<id>' o 'prod:<id>'. */
export const bannerLinkOk = (value) => /^(?:|ofertas|vendidos|(?:cat|prod):[\w-]{1,60})$/.test(String(value ?? ''));
export function bannerHref(slug, link) {
  const [kind, id] = String(link || '').split(':');
  if (kind === 'prod' && id) return productPath(slug, id);
  if (kind === 'cat' && id) return `${storePath(slug)}?categoria=${id}`;
  return kind === 'ofertas' || kind === 'vendidos' ? `${storePath(slug)}?ver=${kind}` : '';
}
export const isOffer = (product) => product.price !== null && discount(product.price, product.compare_price) > 0;

/* ---------- Centro de ayuda ---------- */

/** mine: cómo lo lee quien pidió ayuda. name: cómo lo ve la administración. */
export const TICKET_STATUS = {
  abierto: { name: 'Por responder', mine: 'Recibido', tone: 'yellow' },
  proceso: { name: 'En revisión', mine: 'En revisión', tone: 'blue' },
  respondido: { name: 'Respondido', mine: 'Te respondimos', tone: 'violet' },
  resuelto: { name: 'Resuelto', mine: 'Resuelto', tone: 'green' },
};
export const TICKET_TOPICS = {
  contacto: 'Contacto e información',
  empezar: 'Crear o configurar mi tienda',
  productos: 'Productos e inventario',
  pedidos: 'Pedidos y clientes',
  pagos: 'Pagos, billetera y retiros',
  cuenta: 'Mi cuenta y mi equipo',
  error: 'Algo no funciona',
  compra: 'Compré en una tienda',
  otro: 'Otro tema',
};
