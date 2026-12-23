import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { it } from 'node:test';

const files = (dir) => readdirSync(dir, { withFileTypes: true, recursive: true })
  .filter((item) => item.isFile() && /\.(jsx?|mjs|css|html)$/.test(item.name))
  .map((item) => join(item.parentPath, item.name));

it('el correo de la empresa sale del .env y no está escrito en el código', () => {
  const found = [...['server', 'src', 'shared'].flatMap(files), 'vite.config.js', 'index.html', 'public/llms.txt']
    .filter((file) => /(contacto|soporte|hola)@(matubyte|devjuanes)\.com/i.test(readFileSync(file, 'utf8')));
  assert.deepEqual(found, []);
});
