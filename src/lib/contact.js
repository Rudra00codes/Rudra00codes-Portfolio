// Char-code obfuscated email parts so plain-text email/mailto strings never appear in the JS bundle or initial DOM.
const LOCAL_CODES = [114, 117, 100, 114, 97, 49, 55, 49, 50, 50, 48, 48, 53];
const DOMAIN_CODES = [103, 109, 97, 105, 108, 46, 99, 111, 109];
const SCHEME_CODES = [109, 97, 105, 108, 116, 111, 58];

const decode = (codes) => String.fromCharCode(...codes);

export function openObfuscatedMailto({ subject = '', body = '' } = {}) {
  const address = `${decode(LOCAL_CODES)}${String.fromCharCode(64)}${decode(DOMAIN_CODES)}`;
  const params = [];
  if (subject) params.push(`subject=${encodeURIComponent(subject)}`);
  if (body) params.push(`body=${encodeURIComponent(body)}`);
  const query = params.length > 0 ? `?${params.join('&')}` : '';
  window.location.href = `${decode(SCHEME_CODES)}${address}${query}`;
}
