const PASS_LETTER = /[A-Za-zÁÉÍÓÚÜáéíóúüñÑ]/;
const PASS_DIGIT = /\d/;
const PASS_SYMBOL = /[^A-Za-zÁÉÍÓÚÜáéíóúüñÑ0-9\s]/;

export function passwordChecks(value) {
  const password = String(value || '');
  return [
    { id: 'len', label: 'Mínimo 8 caracteres', ok: password.length >= 8 },
    { id: 'letter', label: 'Una letra', ok: PASS_LETTER.test(password) },
    { id: 'digit', label: 'Un número', ok: PASS_DIGIT.test(password) },
    { id: 'symbol', label: 'Un símbolo (!@#…)', ok: PASS_SYMBOL.test(password) },
  ];
}
