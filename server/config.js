import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

dotenv.config({ path: path.join(root, '.env'), override: true, quiet: true });

function trim(v, fallback = '') {
  return (v ?? fallback).toString().trim();
}

/** Cuenta que envía los correos. */
const mailUser = trim(process.env.SMTP_USER);
/** El que ve la gente en las páginas y al que se responde. Vacío = SMTP_USER. */
const mailContact = trim(process.env.CONTACT_EMAIL) || mailUser;
/** De SMTP_FROM se toma el nombre; la dirección es siempre SMTP_USER, porque Zoho rechaza cualquier otra. */
const mailFromName = trim(process.env.SMTP_FROM).replace(/<[^>]*>/g, '').replace(/[\r\n"]/g, '').trim();

export const config = {
  root,
  port: Number(process.env.PORT || 8787),
  timezone: trim(process.env.APP_TIMEZONE, 'America/Bogota'),
  companyName: trim(process.env.COMPANY_NAME, 'Matu AI SaaS'),
  companyUrl: trim(process.env.COMPANY_URL, 'https://matubyte.com'),
  matudb: {
    url: trim(process.env.MATUDB_URL, 'https://db.matudb.com').replace(/\/$/, ''),
    projectId: trim(process.env.MATUDB_PROJECT_ID),
    apiKey: trim(process.env.MATUDB_API_KEY),
    serviceKey: trim(
      process.env.MATUDB_SERVICE_KEY || process.env.MATUDB_API_KEY
    ),
    schema: trim(process.env.MATUDB_SCHEMA, 'main'),
  },
  upstream: {
    apiKey: trim(process.env.UPSTREAM_API_KEY || process.env.MINIMAX_API_KEY),
    baseUrl: trim(
      process.env.UPSTREAM_BASE_URL,
      'https://api.minimax.io/v1'
    ).replace(/\/$/, ''),
    model: trim(process.env.UPSTREAM_MODEL, 'MiniMax-M3'),
    /** MiniMax image-01 (generación de imágenes en chat) */
    imageModel: trim(process.env.UPSTREAM_IMAGE_MODEL, 'image-01'),
  },
  /** MoneyPrinterTurbo (Imagine — generación de videos) */
  moneyPrinter: {
    baseUrl: trim(
      process.env.MONEYPRINTER_BASE_URL,
      'http://127.0.0.1:8080'
    ).replace(/\/$/, ''),
    /** URL pública para links de video (si vacío, usa baseUrl) */
    publicBaseUrl: trim(process.env.MONEYPRINTER_PUBLIC_URL).replace(
      /\/$/,
      ''
    ),
    apiKey: trim(process.env.MONEYPRINTER_API_KEY),
  },
  publicAppUrl: trim(
    process.env.PUBLIC_APP_URL,
    'http://127.0.0.1:5173'
  ).replace(/\/$/, ''),
  /** Subdominio EduCreator — educreator.matubyte.com */
  eduCreatorPublicUrl: trim(
    process.env.EDUCREATOR_PUBLIC_URL || process.env.VITE_EDUCREATOR_URL,
    'https://educreator.matubyte.com'
  ).replace(/\/$/, ''),
  /** Correo saliente (Zoho). */
  mail: {
    host: trim(process.env.SMTP_HOST, 'smtp.zoho.com'),
    port: Number(process.env.SMTP_PORT || 465),
    secure: trim(process.env.SMTP_SECURE, 'true') !== 'false',
    user: mailUser,
    contact: mailContact,
    // Zoho app passwords a veces vienen con espacios: se quitan al guardar.
    pass: trim(process.env.SMTP_PASS).replace(/\s+/g, ''),
    from: `"${mailFromName.includes('@') || !mailFromName ? 'Matu AI' : mailFromName}" <${mailUser}>`,
    alertTo: trim(process.env.SUPPORT_ALERT_EMAIL) || mailContact,
  },
  wompi: {
    publicKey: trim(process.env.WOMPI_PUBLIC_KEY),
    privateKey: trim(process.env.WOMPI_PRIVATE_KEY),
    integrity: trim(process.env.WOMPI_INTEGRITY),
    events: trim(process.env.WOMPI_EVENTS_SECRET),
  },
  /** Meta platform (WhatsApp / Messenger / Instagram) */
  meta: {
    appId: trim(process.env.META_APP_ID),
    appSecret: trim(process.env.META_APP_SECRET),
    verifyToken: trim(process.env.META_VERIFY_TOKEN),
    apiVersion: trim(process.env.META_API_VERSION, 'v21.0'),
    embeddedSignupConfigId: trim(process.env.META_EMBEDDED_SIGNUP_CONFIG_ID),
    tokenEncryptionKey: trim(process.env.META_TOKEN_ENCRYPTION_KEY),
  },
  /** API-Sports: 100 req/día por deporte (fútbol, baloncesto, hockey, NBA). */
  pexels: {
    apiKey: trim(process.env.PEXELS_API_KEY),
  },
  sports: {
    apiKey: trim(process.env.SPORTS_API_KEY),
    dailyLimit: Number(process.env.SPORTS_API_DAILY_LIMIT || 100),
    reserve: Number(process.env.SPORTS_API_RESERVE || 8),
    enabled: trim(process.env.SPORTS_SYNC_ENABLED, 'true') !== 'false',
    forecasts: trim(process.env.SPORTS_FORECAST_ENABLED, 'false') === 'true',
    forecastCap: Number(process.env.SPORTS_FORECAST_DAILY_CAP || 36),
  },
};
