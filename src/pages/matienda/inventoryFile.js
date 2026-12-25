/** El Excel del inventario: escribirlo bonito y leerlo de vuelta. Se carga solo cuando se usa, porque pesa. */
import writeExcelFile from 'write-excel-file/universal-single-thread';
import { readSheet } from 'read-excel-file/universal-single-thread';
import { WHOLE } from '../../core/matienda';
import { COLUMNS, STATE_NAMES, sheetRows } from '../../core/inventorySheet';

const LINE = { borderStyle: 'thin', borderColor: '#e6e6eb' };
const NUMBERS = new Set(['units', 'enter', 'price', 'cost', 'total', 'low']);
// Lo que se puede cambiar va sobre fondo claro; lo que calcula MaTienda, en gris.
const FILL = { units: '#fff4ec', enter: '#e9f8ee' };
const FIXED = new Set(['name', 'color', 'size', 'total', 'state']);
const STATE_LOOK = { hay: ['#dff5e6', '#12703a'], bajo: ['#fff0c9', '#8a5a00'], agotado: ['#fde3e5', '#b81424'], libre: ['#efeff3', '#5c5c66'] };
const TOP = 5;

/** La columna con la que reconocemos cada fila va escondida. */
const hideLast = { files: { transform: { 'xl/worksheets/sheet{id}.xml': { transformElementAttributes: (tag, attributes) => (tag === 'col' && Number(attributes.min) === COLUMNS.length ? { ...attributes, hidden: 1 } : attributes) } } } };

export async function inventoryFile(items, store) {
  const rows = sheetRows(items);
  const cash = WHOLE.has(store.currency) ? '"$" #,##0' : '"$" #,##0.00';
  const total = rows.reduce((sum, row) => sum + row.units, 0);
  const worth = rows.reduce((sum, row) => sum + row.total, 0);
  const number = (value) => value.toLocaleString('es-CO', { maximumFractionDigits: 0 });
  const date = new Date().toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' });
  const band = (value, look, height) => [{ value, type: String, columnSpan: COLUMNS.length - 1, alignVertical: 'center', height, ...look }];
  const cell = (key, row, index) => {
    const base = { ...LINE, alignVertical: 'center', height: 21, backgroundColor: FILL[key] || (index % 2 ? '#fafafc' : '#ffffff') };
    if (key === 'state') return { ...base, type: String, value: STATE_NAMES[row.state], align: 'center', fontWeight: 'bold', backgroundColor: STATE_LOOK[row.state][0], textColor: STATE_LOOK[row.state][1] };
    const value = row[key];
    const look = { ...base, ...(key === 'name' ? { fontWeight: 'bold' } : FIXED.has(key) ? { textColor: '#5c5c66' } : {}) };
    if (NUMBERS.has(key)) return { ...look, type: Number, value: value ?? undefined, align: 'right', format: ['price', 'cost', 'total'].includes(key) ? cash : '#,##0', ...(key === 'units' ? { fontWeight: 'bold' } : {}) };
    // Como texto: así Excel no daña los códigos largos ni toma un nombre por fórmula.
    return { ...look, type: String, value: value || undefined, format: '@' };
  };
  // Sin productos sale la plantilla con filas listas para llenar.
  const empty = Array.from({ length: 40 }, () => ({}));
  const data = [
    band(`Inventario de ${store.name}`, { fontSize: 20, fontWeight: 'bold', textColor: '#ffffff', backgroundColor: '#f55b0a' }, 40),
    band(rows.length ? `${date}   |   ${number(items.length)} ${items.length === 1 ? 'producto' : 'productos'}   |   ${number(total)} unidades   |   Valor total: $ ${number(worth)}` : `${date}   |   Escribe un producto en cada fila`, { fontSize: 12, fontWeight: 'bold', textColor: '#ffffff', backgroundColor: '#f55b0a' }, 24),
    band('Para actualizar: escribe en "Entran" lo que llegó, o corrige "Unidades". Los productos nuevos van en filas al final. Guarda y sube este archivo en Inventario.', { fontSize: 11, textColor: '#8f3300', backgroundColor: '#ffe9db' }, 24),
    [],
    COLUMNS.map(([key, title]) => ({ value: title, type: String, fontWeight: 'bold', textColor: '#ffffff', backgroundColor: key === 'enter' ? '#1a8f47' : key === 'units' ? '#d94c00' : '#17171b', align: key === 'state' ? 'center' : NUMBERS.has(key) ? 'right' : 'left', alignVertical: 'center', height: 28, ...LINE, borderColor: '#17171b' })),
    ...(rows.length ? rows : empty).map((row, index) => COLUMNS.map(([key]) => (key === 'state' && !row.state ? { ...LINE, type: String, value: undefined } : cell(key, row, index)))),
  ];
  return writeExcelFile(data, {
    sheet: 'Inventario', columns: COLUMNS.map(([, , width]) => ({ width })), orientation: 'landscape', stickyRowsCount: TOP, stickyColumnsCount: 1, showGridLines: false,
    ...(rows.length ? { autoFilter: { from: { row: TOP, column: 1 }, to: { row: TOP + rows.length, column: COLUMNS.length } } } : {}),
  }, { fontFamily: 'Calibri', fontSize: 11, features: [hideLast] }).toBlob();
}

export async function downloadInventory(items, store) {
  const blob = await inventoryFile(items, store);
  const day = new Date().toLocaleDateString('en-CA');
  const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: items.length ? `inventario-${store.slug}-${day}.xlsx` : 'plantilla-inventario.xlsx' });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 4000);
}

/** CSV de otro sistema: separado por punto y coma, coma o tabulación. */
export function readCsv(text) {
  const clean = text.replace(/^\ufeff/, '');
  const first = clean.slice(0, 2000);
  const by = [';', '\t', ','].sort((a, b) => first.split(b).length - first.split(a).length)[0];
  const rows = [[]];
  let cell = '';
  let quoted = false;
  const close = () => { rows.at(-1).push(cell === '' ? null : cell); cell = ''; };
  for (let index = 0; index < clean.length; index += 1) {
    const char = clean[index];
    if (quoted) { if (char !== '"') cell += char; else if (clean[index + 1] === '"') { cell += '"'; index += 1; } else quoted = false; }
    else if (char === '"' && !cell) quoted = true;
    else if (char === by) close();
    else if (char === '\n') { close(); rows.push([]); }
    else if (char !== '\r') cell += char;
  }
  close();
  return rows;
}

export async function readFile(file) {
  if (file.size > 5 * 1024 * 1024) throw new Error('El archivo es muy pesado. El máximo es 5 MB.');
  if (/\.(csv|txt)$/i.test(file.name)) {
    const bytes = await file.arrayBuffer();
    // Excel en Windows a veces guarda el CSV sin UTF-8 y se dañan las tildes.
    try { return readCsv(new TextDecoder('utf-8', { fatal: true }).decode(bytes)); } catch { return readCsv(new TextDecoder('windows-1252').decode(bytes)); }
  }
  if (!/\.xlsx$/i.test(file.name)) throw new Error('Ese archivo no es de Excel. Guárdalo como .xlsx e inténtalo de nuevo.');
  try { return await readSheet(await file.arrayBuffer()); } catch { throw new Error('No pudimos abrir el archivo. Ábrelo en Excel, guárdalo como .xlsx e inténtalo de nuevo.'); }
}
