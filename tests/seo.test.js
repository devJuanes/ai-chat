import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { LESSONS } from '../src/core/englishCurriculum.js';
import { ENGLISH_LESSONS, SEO_APPS, injectSeo, publicSeoPaths, seoFor } from '../src/core/seo.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const og = (out, name) => out.match(new RegExp(`<meta property="og:${name}" content="([^"]*)"`))?.[1];

test('cada aplicación tiene su título, su texto y su imagen', () => {
  const seen = { title: new Set(), description: new Set(), image: new Set() };
  for (const key of Object.keys(SEO_APPS)) {
    const seo = seoFor(key === 'matu' ? '/' : `/${key}`);
    assert.equal(seo.app, key);
    assert.ok(seo.title.length <= 65, `${key}: título de ${seo.title.length}`);
    assert.ok(seo.description.length >= 110 && seo.description.length <= 165, `${key}: descripción de ${seo.description.length}`);
    for (const field of Object.keys(seen)) seen[field].add(seo[field]);
    const file = readFileSync(new URL(`../public/og/${key}.jpg`, import.meta.url));
    assert.ok(file.length < 300_000, 'WhatsApp no muestra imágenes pesadas');
    assert.equal(file.readUInt16BE(0), 0xffd8, 'debe ser JPG');
  }
  for (const set of Object.values(seen)) assert.equal(set.size, Object.keys(SEO_APPS).length);
});

test('el HTML sale con las etiquetas de su aplicación y sin repetir', () => {
  const out = injectSeo(html, seoFor('/matuenglish'));
  assert.match(og(out, 'title'), /MatuEnglish$/);
  assert.equal(og(out, 'site_name'), 'MatuEnglish');
  assert.match(og(out, 'image'), /^https:\/\/ai\.matubyte\.com\/og\/matuenglish\.jpg/);
  assert.equal(og(out, 'url'), 'https://ai.matubyte.com/matuenglish');
  for (const tag of ['<title>', 'rel="canonical"', 'og:image"', 'name="description"', 'ld+json']) assert.equal(out.split(tag).length, 2, tag);
  // Se puede volver a cambiar: el servidor lo hace sobre el HTML ya compilado.
  assert.match(og(injectSeo(out, seoFor('/magrook')), 'title'), /MaGrook$/);
});

test('las rutas internas usan su aplicación y no se indexan', () => {
  assert.equal(seoFor('/edu/cursos/1').app, 'educreator');
  assert.equal(seoFor('/matutrade/radar').app, 'matutrade');
  assert.match(seoFor('/matuenglish/hoy').robots, /noindex/);
  assert.match(seoFor('/c/123').robots, /noindex/);
  for (const path of publicSeoPaths()) assert.match(seoFor(path).robots, /^index/, path);
});

test('un texto o una dirección no pueden meter código en la página', () => {
  const out = injectSeo(html, seoFor('/matutrade/blog/x"><script>', { title: '</script><script>alert(1)</script> $&' }));
  assert.ok(!out.includes('<script>'));
});

test('las lecciones que se anuncian son las que hay', () => {
  assert.equal(LESSONS.length, ENGLISH_LESSONS);
});
