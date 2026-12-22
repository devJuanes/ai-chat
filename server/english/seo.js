const ORIGIN = 'https://ai.matubyte.com';

export function englishMetaFor(pathname) {
  const path = String(pathname || '').replace(/\/$/, '') || '/';
  if (path === '/matuenglish/login') {
    return {
      title: 'Entrar · MatuEnglish',
      description: 'Entra a MatuEnglish con tu cuenta. Si aún no tienes esta app, regístrate aquí.',
      path,
    };
  }
  if (path === '/matuenglish/registro') {
    return {
      title: 'Crear cuenta · MatuEnglish',
      description: 'Regístrate en MatuEnglish. Si ya tienes cuenta Matubyte, actívala con el mismo correo.',
      path,
    };
  }
  if (path !== '/matuenglish') return null;
  return {
    title: 'Aprende inglés con ruta, voz y tutor · MatuEnglish',
    description: 'MatuEnglish es la app de Matubyte para aprender inglés desde cero o subir de nivel. Prueba de nivel, lecciones cortas, repaso, práctica oral y tutor. Hecha para hispanohablantes en Colombia.',
    keywords: 'MatuEnglish, aprender inglés, curso de inglés, inglés A1, inglés B1, práctica oral, tutor de inglés, Matubyte, Colombia',
    path,
  };
}

export function injectEnglishHtml(html, meta) {
  if (!meta) return html;
  const url = `${ORIGIN}${meta.path}`;
  const title = escapeHtml(meta.title);
  const desc = escapeHtml(meta.description);
  let out = html.replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`);
  out = out.replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/, `<meta name="description" content="${desc}" />`);
  out = out.replace(/<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${url}" />`);
  out = out.replace(/<meta property="og:title"\s+content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${title}" />`);
  out = out.replace(/<meta property="og:description"\s+content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${desc}" />`);
  out = out.replace(/<meta property="og:url"\s+content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${url}" />`);
  if (meta.keywords) {
    const keywords = escapeHtml(meta.keywords);
    out = out.replace(/<meta\s+name="keywords"\s+content="[^"]*"\s*\/?>/, `<meta name="keywords" content="${keywords}" />`);
  }
  const ld = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: meta.title,
    description: meta.description,
    url,
    inLanguage: 'es-CO',
  });
  return out.replace('</head>', `<script type="application/ld+json">${ld}</script></head>`);
}

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
