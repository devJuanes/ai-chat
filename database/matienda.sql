-- ============================================================
-- MaTienda: catálogo digital y ventas
-- El servidor crea estas tablas solo al arrancar (server/matienda/schema.js lee este archivo).
-- También se puede ejecutar en el SQL console de MatuDB. No borra datos.
-- Los precios van en centavos. user_id es profiles.id (misma cuenta Matubyte).
-- Cada instrucción termina en punto y coma al final de la línea.
-- ============================================================

CREATE TABLE IF NOT EXISTS matienda_stores (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  owner_id TEXT NOT NULL,
  name TEXT NOT NULL,
  tagline TEXT NOT NULL DEFAULT '',
  about TEXT NOT NULL DEFAULT '',
  logo TEXT NOT NULL DEFAULT '',
  cover TEXT NOT NULL DEFAULT '',
  color TEXT NOT NULL DEFAULT '#cf4500',
  email TEXT NOT NULL DEFAULT '',
  whatsapp TEXT NOT NULL DEFAULT '',
  instagram TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  currency TEXT NOT NULL DEFAULT 'COP',
  mode TEXT NOT NULL DEFAULT 'cotizacion' CHECK (mode IN ('catalogo', 'cotizacion', 'venta')),
  show_prices BOOLEAN NOT NULL DEFAULT TRUE,
  show_stock BOOLEAN NOT NULL DEFAULT TRUE,
  reviews_on BOOLEAN NOT NULL DEFAULT TRUE,
  published BOOLEAN NOT NULL DEFAULT TRUE,
  delivery_on BOOLEAN NOT NULL DEFAULT TRUE,
  pickup_on BOOLEAN NOT NULL DEFAULT TRUE,
  shipping_fee BIGINT NOT NULL DEFAULT 0,
  free_shipping_from BIGINT NOT NULL DEFAULT 0,
  -- {"nequi": {"on": true, "text": "300 123 4567"}}
  pay_methods TEXT NOT NULL DEFAULT '{}',
  wompi_public TEXT NOT NULL DEFAULT '',
  -- Secretos cifrados (AES-256-GCM). Nunca salen del servidor.
  wompi_integrity_enc TEXT NOT NULL DEFAULT '',
  wompi_events_enc TEXT NOT NULL DEFAULT '',
  last_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Equipo. El dueño también tiene su fila. permissions: 'productos,inventario'
CREATE TABLE IF NOT EXISTS matienda_members (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL REFERENCES matienda_stores(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  name TEXT NOT NULL DEFAULT '',
  role_name TEXT NOT NULL DEFAULT '',
  permissions TEXT NOT NULL DEFAULT '',
  -- Hasta cuándo leyó las notificaciones.
  seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (store_id, user_id)
);
CREATE INDEX IF NOT EXISTS matienda_members_user_idx ON matienda_members (user_id);

-- Invitaciones. Solo se guarda la huella del enlace, no el enlace.
CREATE TABLE IF NOT EXISTS matienda_invites (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL REFERENCES matienda_stores(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role_name TEXT NOT NULL DEFAULT '',
  permissions TEXT NOT NULL DEFAULT '',
  token_hash TEXT NOT NULL UNIQUE,
  invited_by TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (store_id, email)
);

CREATE TABLE IF NOT EXISTS matienda_categories (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL REFERENCES matienda_stores(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  position INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (store_id, name)
);

CREATE TABLE IF NOT EXISTS matienda_products (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL REFERENCES matienda_stores(id) ON DELETE CASCADE,
  category_id TEXT REFERENCES matienda_categories(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  sku TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  materials TEXT NOT NULL DEFAULT '',
  care TEXT NOT NULL DEFAULT '',
  brand TEXT NOT NULL DEFAULT '',
  gender TEXT NOT NULL DEFAULT '',
  badge TEXT NOT NULL DEFAULT '',
  price BIGINT NOT NULL DEFAULT 0 CHECK (price >= 0),
  compare_price BIGINT NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'activo' CHECK (status IN ('activo', 'borrador', 'archivado')),
  track_stock BOOLEAN NOT NULL DEFAULT TRUE,
  -- Con variantes es la suma de todas.
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  low_stock INTEGER NOT NULL DEFAULT 5,
  -- ["/api/matienda/img/….jpg"]: la primera es la portada.
  images TEXT NOT NULL DEFAULT '[]',
  views INTEGER NOT NULL DEFAULT 0,
  sold INTEGER NOT NULL DEFAULT 0,
  rating_avg NUMERIC(3, 2) NOT NULL DEFAULT 0,
  rating_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS matienda_products_store_idx ON matienda_products (store_id, status, created_at);

-- Una fila por combinación de color y talla. price NULL = el del producto.
CREATE TABLE IF NOT EXISTS matienda_variants (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL,
  product_id TEXT NOT NULL REFERENCES matienda_products(id) ON DELETE CASCADE,
  color TEXT NOT NULL DEFAULT '',
  color_hex TEXT NOT NULL DEFAULT '',
  size TEXT NOT NULL DEFAULT '',
  price BIGINT CHECK (price >= 0),
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  image TEXT NOT NULL DEFAULT '',
  position INTEGER NOT NULL DEFAULT 0,
  UNIQUE (product_id, color, size)
);

-- Historial de inventario: quién, cuánto y por qué.
CREATE TABLE IF NOT EXISTS matienda_stock_moves (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL REFERENCES matienda_stores(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL,
  variant_id TEXT,
  label TEXT NOT NULL DEFAULT '',
  delta INTEGER NOT NULL,
  reason TEXT NOT NULL DEFAULT '',
  order_id TEXT,
  user_name TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS matienda_stock_moves_idx ON matienda_stock_moves (store_id, created_at);

-- token es la llave del cliente para ver su pedido sin cuenta.
CREATE TABLE IF NOT EXISTS matienda_orders (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL REFERENCES matienda_stores(id) ON DELETE CASCADE,
  number INTEGER NOT NULL,
  token TEXT NOT NULL UNIQUE,
  kind TEXT NOT NULL DEFAULT 'pedido' CHECK (kind IN ('pedido', 'cotizacion')),
  status TEXT NOT NULL DEFAULT 'nuevo',
  -- TRUE mientras las unidades de este pedido están descontadas del inventario.
  stock_taken BOOLEAN NOT NULL DEFAULT FALSE,
  payment_method TEXT NOT NULL DEFAULT '',
  payment_status TEXT NOT NULL DEFAULT 'pendiente',
  payment_ref TEXT NOT NULL DEFAULT '',
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL DEFAULT '',
  customer_phone TEXT NOT NULL DEFAULT '',
  delivery TEXT NOT NULL DEFAULT 'envio',
  city TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  currency TEXT NOT NULL DEFAULT 'COP',
  subtotal BIGINT NOT NULL DEFAULT 0,
  shipping BIGINT NOT NULL DEFAULT 0,
  total BIGINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (store_id, number)
);
CREATE INDEX IF NOT EXISTS matienda_orders_store_idx ON matienda_orders (store_id, created_at);

-- Copia del producto al momento de comprar: si luego cambia el precio, el pedido no.
CREATE TABLE IF NOT EXISTS matienda_order_items (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES matienda_orders(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL,
  variant_id TEXT,
  name TEXT NOT NULL,
  variant TEXT NOT NULL DEFAULT '',
  image TEXT NOT NULL DEFAULT '',
  price BIGINT NOT NULL DEFAULT 0,
  quantity INTEGER NOT NULL CHECK (quantity > 0)
);
CREATE INDEX IF NOT EXISTS matienda_order_items_idx ON matienda_order_items (order_id);

-- Chat de cada pedido y sus cambios de estado. author: 'cliente', 'tienda' o 'sistema'.
CREATE TABLE IF NOT EXISTS matienda_messages (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL REFERENCES matienda_stores(id) ON DELETE CASCADE,
  order_id TEXT NOT NULL REFERENCES matienda_orders(id) ON DELETE CASCADE,
  author TEXT NOT NULL,
  author_name TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS matienda_messages_order_idx ON matienda_messages (order_id, created_at);
CREATE INDEX IF NOT EXISTS matienda_messages_store_idx ON matienda_messages (store_id, author, read_at);

-- permission: solo la ve quien tenga ese permiso.
CREATE TABLE IF NOT EXISTS matienda_notifications (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL REFERENCES matienda_stores(id) ON DELETE CASCADE,
  permission TEXT NOT NULL,
  kind TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  link TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS matienda_notifications_idx ON matienda_notifications (store_id, created_at);

-- visitor: huella de quien califica. Una reseña por persona y producto.
CREATE TABLE IF NOT EXISTS matienda_reviews (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL REFERENCES matienda_stores(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL REFERENCES matienda_products(id) ON DELETE CASCADE,
  visitor TEXT NOT NULL,
  name TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL DEFAULT '',
  verified BOOLEAN NOT NULL DEFAULT FALSE,
  hidden BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (product_id, visitor)
);
CREATE INDEX IF NOT EXISTS matienda_reviews_store_idx ON matienda_reviews (store_id, created_at);

-- Visitas a la tienda por día.
CREATE TABLE IF NOT EXISTS matienda_visits (
  store_id TEXT NOT NULL REFERENCES matienda_stores(id) ON DELETE CASCADE,
  day DATE NOT NULL,
  visits INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (store_id, day)
);

-- ---------- Segunda versión: solo agrega, no cambia lo guardado ----------

-- Tienda que solo lleva inventario: no tiene página pública.
ALTER TABLE matienda_stores ADD COLUMN IF NOT EXISTS inventory_only BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE matienda_stores ADD COLUMN IF NOT EXISTS trade TEXT NOT NULL DEFAULT '';
ALTER TABLE matienda_stores ADD COLUMN IF NOT EXISTS rating_avg NUMERIC(3, 2) NOT NULL DEFAULT 0;
ALTER TABLE matienda_stores ADD COLUMN IF NOT EXISTS rating_count INTEGER NOT NULL DEFAULT 0;

-- kind: tipo de producto (ropa, tecnologia…). size_name: cómo se llama la segunda opción. specs: [["Garantía", "1 año"]]
ALTER TABLE matienda_products ADD COLUMN IF NOT EXISTS kind TEXT NOT NULL DEFAULT '';
ALTER TABLE matienda_products ADD COLUMN IF NOT EXISTS size_name TEXT NOT NULL DEFAULT '';
ALTER TABLE matienda_products ADD COLUMN IF NOT EXISTS specs TEXT NOT NULL DEFAULT '[]';
-- Inventario avanzado. Nada de esto sale a la tienda pública.
ALTER TABLE matienda_products ADD COLUMN IF NOT EXISTS cost BIGINT NOT NULL DEFAULT 0;
ALTER TABLE matienda_products ADD COLUMN IF NOT EXISTS supplier TEXT NOT NULL DEFAULT '';
ALTER TABLE matienda_products ADD COLUMN IF NOT EXISTS place TEXT NOT NULL DEFAULT '';
ALTER TABLE matienda_products ADD COLUMN IF NOT EXISTS barcode TEXT NOT NULL DEFAULT '';

ALTER TABLE matienda_orders ADD COLUMN IF NOT EXISTS discount BIGINT NOT NULL DEFAULT 0;
ALTER TABLE matienda_orders ADD COLUMN IF NOT EXISTS coupon TEXT NOT NULL DEFAULT '';
ALTER TABLE matienda_messages ADD COLUMN IF NOT EXISTS image TEXT NOT NULL DEFAULT '';
ALTER TABLE matienda_members ADD COLUMN IF NOT EXISTS last_seen TIMESTAMPTZ;

-- Lo que la tienda ya escribió una vez: marcas, materiales, tallas, colores… Se sugiere en el próximo producto.
CREATE TABLE IF NOT EXISTS matienda_options (
  store_id TEXT NOT NULL REFERENCES matienda_stores(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  value TEXT NOT NULL,
  extra TEXT NOT NULL DEFAULT '',
  used_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (store_id, kind, value)
);

-- amount: porcentaje (10) o valor en centavos.
CREATE TABLE IF NOT EXISTS matienda_coupons (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL REFERENCES matienda_stores(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  kind TEXT NOT NULL,
  amount BIGINT NOT NULL DEFAULT 0,
  min_total BIGINT NOT NULL DEFAULT 0,
  max_uses INTEGER NOT NULL DEFAULT 0,
  uses INTEGER NOT NULL DEFAULT 0,
  once BOOLEAN NOT NULL DEFAULT FALSE,
  ends_at TIMESTAMPTZ,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (store_id, code)
);

-- Reseñas de la tienda. Las de productos están en matienda_reviews.
CREATE TABLE IF NOT EXISTS matienda_store_reviews (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL REFERENCES matienda_stores(id) ON DELETE CASCADE,
  visitor TEXT NOT NULL,
  name TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL DEFAULT '',
  verified BOOLEAN NOT NULL DEFAULT FALSE,
  hidden BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (store_id, visitor)
);

-- Quién hizo qué en el panel.
CREATE TABLE IF NOT EXISTS matienda_activity (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL REFERENCES matienda_stores(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL,
  user_name TEXT NOT NULL DEFAULT '',
  kind TEXT NOT NULL,
  body TEXT NOT NULL,
  link TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS matienda_activity_idx ON matienda_activity (store_id, created_at);

-- Navegadores que reciben avisos aunque la pestaña esté cerrada.
CREATE TABLE IF NOT EXISTS matienda_push (
  endpoint TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  data TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS matienda_push_user_idx ON matienda_push (user_id);

-- ---------- Portada de la tienda ----------

-- Carrusel: [{"id", "kind": "foto"|"diseno", "image", "title", "text", "button", "link", "theme", "product"}]
ALTER TABLE matienda_stores ADD COLUMN IF NOT EXISTS banners TEXT NOT NULL DEFAULT '[]';
-- Frase de la franja de arriba, y hasta cuándo van las ofertas (NULL = sin contador).
ALTER TABLE matienda_stores ADD COLUMN IF NOT EXISTS promo_text TEXT NOT NULL DEFAULT '';
ALTER TABLE matienda_stores ADD COLUMN IF NOT EXISTS offers_end TIMESTAMPTZ;

-- ---------- Avisos, envío y código del pedido ----------

-- Franja de arriba: [{"icon", "text"}]. Vacío = los que salen solos de los ajustes.
ALTER TABLE matienda_stores ADD COLUMN IF NOT EXISTS perks TEXT NOT NULL DEFAULT '';
-- Envío gratis solo si la tienda lo dice. Sin valor y sin esto, el envío se acuerda.
ALTER TABLE matienda_stores ADD COLUMN IF NOT EXISTS shipping_free BOOLEAN NOT NULL DEFAULT FALSE;
-- Código que ve el cliente. El número consecutivo es solo para la tienda.
ALTER TABLE matienda_orders ADD COLUMN IF NOT EXISTS code TEXT NOT NULL DEFAULT '';
UPDATE matienda_orders SET code = UPPER(SUBSTR(TRANSLATE(REPLACE(gen_random_uuid()::text, '-', ''), '01', 'hk'), 1, 8)) WHERE code = '';
CREATE UNIQUE INDEX IF NOT EXISTS matienda_orders_code_idx ON matienda_orders (code) WHERE code <> '';
ALTER TABLE matienda_order_items ADD COLUMN IF NOT EXISTS sku TEXT NOT NULL DEFAULT '';

-- Enlace del producto con su nombre: /t/tienda/p/cargador-rapido-usb-c. Los enlaces viejos con el id siguen abriendo.
ALTER TABLE matienda_products ADD COLUMN IF NOT EXISTS link TEXT NOT NULL DEFAULT '';
UPDATE matienda_products p SET link = n.base || CASE WHEN n.turn > 1 OR EXISTS (SELECT 1 FROM matienda_products o WHERE o.store_id = p.store_id AND o.link = n.base) THEN '-' || SUBSTR(MD5(p.id), 1, 5) ELSE '' END FROM (SELECT id, base, ROW_NUMBER() OVER (PARTITION BY store_id, base ORDER BY created_at, id) AS turn FROM (SELECT id, store_id, created_at, COALESCE(NULLIF(TRIM(BOTH '-' FROM LEFT(TRIM(BOTH '-' FROM REGEXP_REPLACE(TRANSLATE(LOWER(name), 'áéíóúüñ', 'aeiouun'), '[^a-z0-9]+', '-', 'g')), 60)), ''), 'producto') AS base FROM matienda_products WHERE link = '') s) n WHERE n.id = p.id AND p.link = '';
CREATE UNIQUE INDEX IF NOT EXISTS matienda_products_link_idx ON matienda_products (store_id, link) WHERE link <> '';

-- Lo que costaba el producto al venderlo. En 0 (ventas viejas o sin costo) se usa el costo actual del producto.
ALTER TABLE matienda_order_items ADD COLUMN IF NOT EXISTS cost BIGINT NOT NULL DEFAULT 0;

-- ---------- Pago en línea con Landa Pay y billetera ----------
-- El dinero entra a la cuenta de la plataforma (LANDAPAY_* en .env). Aquí queda cuánto es de cada tienda.
-- live = FALSE son pagos de prueba: nunca se mezclan con los reales. Sin REFERENCES: las cuentas quedan aunque se borre la tienda.

-- Enlaces de pago creados para cada pedido. Con ellos se sabe de quién es cada pago.
CREATE TABLE IF NOT EXISTS matienda_pay_links (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL,
  order_id TEXT NOT NULL,
  amount BIGINT NOT NULL,
  url TEXT NOT NULL,
  live BOOLEAN NOT NULL DEFAULT FALSE,
  open BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS matienda_pay_links_order_idx ON matienda_pay_links (order_id);

-- id es el del pago en Landa Pay: el mismo pago no se anota dos veces. net: lo que queda tras su comisión (NULL = aún no se sabe).
CREATE TABLE IF NOT EXISTS matienda_payments (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL,
  order_id TEXT NOT NULL,
  order_number INTEGER NOT NULL DEFAULT 0,
  customer TEXT NOT NULL DEFAULT '',
  amount BIGINT NOT NULL,
  net BIGINT,
  method TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL CHECK (status IN ('aprobado', 'devuelto')),
  live BOOLEAN NOT NULL DEFAULT FALSE,
  paid_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS matienda_payments_idx ON matienda_payments (store_id, live, paid_at);

-- Retiros. La cuenta se guarda cifrada y copiada: si la tienda la cambia después, este retiro no.
CREATE TABLE IF NOT EXISTS matienda_payouts (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL,
  store_name TEXT NOT NULL DEFAULT '',
  amount BIGINT NOT NULL CHECK (amount > 0),
  status TEXT NOT NULL DEFAULT 'pendiente' CHECK (status IN ('pendiente', 'pagado', 'rechazado')),
  account_enc TEXT NOT NULL,
  account_label TEXT NOT NULL DEFAULT '',
  person TEXT NOT NULL DEFAULT '',
  person_email TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT '',
  live BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  done_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS matienda_payouts_idx ON matienda_payouts (store_id, live, created_at);
-- Un retiro a la vez por tienda: así dos toques seguidos no sacan el mismo saldo dos veces.
CREATE UNIQUE INDEX IF NOT EXISTS matienda_payouts_one_idx ON matienda_payouts (store_id, live) WHERE status = 'pendiente';

ALTER TABLE matienda_stores ADD COLUMN IF NOT EXISTS payout_enc TEXT NOT NULL DEFAULT '';
ALTER TABLE matienda_stores ADD COLUMN IF NOT EXISTS payout_label TEXT NOT NULL DEFAULT '';

-- Compras que esperan el pago en línea. Todavía no son pedidos: la tienda no las ve ni descuentan existencias.
-- id y token pasan al pedido cuando el pago se aprueba. data: el pedido y sus productos tal como se cobraron.
CREATE TABLE IF NOT EXISTS matienda_checkouts (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL REFERENCES matienda_stores(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'abierto' CHECK (status IN ('abierto', 'rechazado')),
  reason TEXT NOT NULL DEFAULT '',
  data TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS matienda_checkouts_age_idx ON matienda_checkouts (created_at);

-- Con qué pagó en la pasarela: card, nequi, pse o bancolombia_transfer.
ALTER TABLE matienda_orders ADD COLUMN IF NOT EXISTS paid_with TEXT NOT NULL DEFAULT '';
UPDATE matienda_orders o SET paid_with = p.method FROM matienda_payments p WHERE o.paid_with = '' AND p.id = o.payment_ref AND p.method <> '';

-- Comisiones de MaTienda, en porcentaje: 2 es 2 %. Vacío o 0 = no se cobra. Una sola fila; también se cambia en /matienda/retiros.
-- sale_rate: de cada venta en línea. payout_rate: de cada retiro.
CREATE TABLE IF NOT EXISTS matienda_config (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  sale_rate NUMERIC(5, 2) CHECK (sale_rate BETWEEN 0 AND 50),
  payout_rate NUMERIC(5, 2) CHECK (payout_rate BETWEEN 0 AND 50),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
-- A quién se le avisa que hay un retiro por pagar. Vacío: SUPPORT_ALERT_EMAIL del .env.
ALTER TABLE matienda_config ADD COLUMN IF NOT EXISTS alert_email TEXT NOT NULL DEFAULT '';
INSERT INTO matienda_config (id) VALUES (1) ON CONFLICT (id) DO NOTHING;
-- Lo que se cobró en cada movimiento, con el porcentaje de ese día: si la comisión cambia, lo de antes no.
ALTER TABLE matienda_payments ADD COLUMN IF NOT EXISTS fee BIGINT NOT NULL DEFAULT 0;
ALTER TABLE matienda_payments ADD COLUMN IF NOT EXISTS fee_rate NUMERIC(5, 2) NOT NULL DEFAULT 0;
ALTER TABLE matienda_payouts ADD COLUMN IF NOT EXISTS fee BIGINT NOT NULL DEFAULT 0;
ALTER TABLE matienda_payouts ADD COLUMN IF NOT EXISTS fee_rate NUMERIC(5, 2) NOT NULL DEFAULT 0;

-- Notificaciones que cada persona ya abrió, una por una. Las de antes de matienda_members.seen_at también cuentan como leídas.
CREATE TABLE IF NOT EXISTS matienda_notification_reads (
  member_id TEXT NOT NULL REFERENCES matienda_members(id) ON DELETE CASCADE,
  notification_id TEXT NOT NULL REFERENCES matienda_notifications(id) ON DELETE CASCADE,
  read_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (member_id, notification_id)
);

-- Centro de ayuda de MaTienda. Cada caso tiene su enlace secreto (token): con él escribe quien lo abrió, con cuenta o sin ella.
-- status: abierto (falta responder), proceso (en revisión), respondido (falta que lea o conteste) o resuelto.
CREATE TABLE IF NOT EXISTS matienda_tickets (
  id TEXT PRIMARY KEY,
  number BIGSERIAL,
  token TEXT NOT NULL UNIQUE,
  user_id TEXT NOT NULL DEFAULT '',
  store_id TEXT NOT NULL DEFAULT '',
  store_name TEXT NOT NULL DEFAULT '',
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  topic TEXT NOT NULL DEFAULT 'otro',
  subject TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'abierto' CHECK (status IN ('abierto', 'proceso', 'respondido', 'resuelto')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS matienda_tickets_user_idx ON matienda_tickets (user_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS matienda_tickets_status_idx ON matienda_tickets (status, updated_at DESC);

-- author: cliente (quien pide ayuda), equipo (MaTienda) o sistema (cambios de estado).
CREATE TABLE IF NOT EXISTS matienda_ticket_messages (
  id TEXT PRIMARY KEY,
  ticket_id TEXT NOT NULL REFERENCES matienda_tickets(id) ON DELETE CASCADE,
  author TEXT NOT NULL CHECK (author IN ('cliente', 'equipo', 'sistema')),
  author_name TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  image TEXT NOT NULL DEFAULT '',
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS matienda_ticket_messages_idx ON matienda_ticket_messages (ticket_id, created_at);

-- Título y texto para Google y WhatsApp. Vacío = el automático (src/core/matiendaSeo.js).
ALTER TABLE matienda_stores ADD COLUMN IF NOT EXISTS seo_title TEXT NOT NULL DEFAULT '';
ALTER TABLE matienda_stores ADD COLUMN IF NOT EXISTS seo_text TEXT NOT NULL DEFAULT '';
