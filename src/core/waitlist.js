/** Lista de espera: las mismas reglas valen en el formulario y en el servidor. */

/** [código, país, indicativo] */
export const COUNTRIES = [
  ['CO', 'Colombia', '57'],
  ['AR', 'Argentina', '54'],
  ['BO', 'Bolivia', '591'],
  ['CL', 'Chile', '56'],
  ['CR', 'Costa Rica', '506'],
  ['EC', 'Ecuador', '593'],
  ['SV', 'El Salvador', '503'],
  ['ES', 'España', '34'],
  ['US', 'Estados Unidos', '1'],
  ['GT', 'Guatemala', '502'],
  ['HN', 'Honduras', '504'],
  ['MX', 'México', '52'],
  ['NI', 'Nicaragua', '505'],
  ['PA', 'Panamá', '507'],
  ['PY', 'Paraguay', '595'],
  ['PE', 'Perú', '51'],
  ['DO', 'República Dominicana', '1'],
  ['UY', 'Uruguay', '598'],
  ['VE', 'Venezuela', '58'],
];

/** Deja el número en formato internacional (+573001234567) o '' si no sirve. */
export function cleanPhone(value, country = 'CO') {
  const code = COUNTRIES.find(([id]) => id === country)?.[2];
  if (!code) return '';
  const raw = String(value || '').trim();
  let digits = raw.replace(/\D/g, '');
  if (/^(\+|00)/.test(raw)) {
    digits = digits.replace(/^00/, '');
    if (!digits.startsWith(code)) return '';
    digits = digits.slice(code.length);
  } else if (country === 'CO' && digits.length === 12 && digits.startsWith('57')) {
    digits = digits.slice(2);
  }
  const ok = country === 'CO' ? /^3\d{9}$/.test(digits) : /^\d{7,11}$/.test(digits);
  return ok ? `+${code}${digits}` : '';
}

export function checkWaitlist({ name, email, phone, country } = {}) {
  const values = {
    name: String(name || '').replace(/\s+/g, ' ').trim(),
    email: String(email || '').trim().toLowerCase(),
    phone: cleanPhone(phone, country),
  };
  const errors = {};
  if (values.name.length < 2 || values.name.length > 80 || !/\p{L}/u.test(values.name)) errors.name = 'Escribe tu nombre.';
  if (values.email.length > 160 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email)) errors.email = 'Revisa el correo. Debe verse como ana@correo.com.';
  if (!values.phone) errors.phone = !country || country === 'CO' ? 'Escribe los 10 números de tu celular. Empieza por 3.' : 'Revisa el número de WhatsApp.';
  return { values, errors, ok: !Object.keys(errors).length };
}
