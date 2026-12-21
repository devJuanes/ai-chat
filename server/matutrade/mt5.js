// Habla con el MetaTrader 5 abierto en este mismo computador.
// La contraseña se queda en el terminal: aquí no se guarda.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const script = path.join(root, 'scripts', 'mt5_bridge.py');
const venvPython = path.join(root, '.venv-mt5', 'Scripts', 'python.exe');

let queue = Promise.resolve();

function pythonBin() {
  if (process.env.MT5_PYTHON) return process.env.MT5_PYTHON;
  if (fs.existsSync(venvPython)) return venvPython;
  return 'py';
}

function callBridge(payload) {
  const run = () => new Promise((resolve, reject) => {
    if (process.platform !== 'win32') {
      reject(Object.assign(new Error('La orden a MetaTrader 5 sale desde el computador donde está abierto el terminal.'), { status: 503 }));
      return;
    }
    if (!fs.existsSync(script)) {
      reject(Object.assign(new Error('Falta el puente de MetaTrader 5.'), { status: 500 }));
      return;
    }
    const bin = pythonBin();
    const args = bin === 'py' ? ['-3.14', script] : [script];
    const child = spawn(bin, args, { windowsHide: true });
    let out = '';
    let err = '';
    const timer = setTimeout(() => {
      child.kill();
      reject(Object.assign(new Error('MetaTrader 5 tardó demasiado en responder.'), { status: 504 }));
    }, 20000);
    child.stdout.on('data', (chunk) => { out += chunk; });
    child.stderr.on('data', (chunk) => { err += chunk; });
    child.on('error', () => {
      clearTimeout(timer);
      reject(Object.assign(new Error('No encontré Python para hablar con MetaTrader 5. Ejecuta npm run mt5:setup.'), { status: 503 }));
    });
    child.on('close', () => {
      clearTimeout(timer);
      try {
        const json = JSON.parse(out || '{}');
        if (!json.ok) {
          reject(Object.assign(new Error(json.error || 'MetaTrader 5 no pudo completar la orden.'), { status: 409 }));
          return;
        }
        resolve(json);
      } catch {
        const missing = /No module named 'MetaTrader5'|ENOENT/i.test(err);
        reject(Object.assign(new Error(missing
          ? 'Falta el puente de MetaTrader 5. Ejecuta npm run mt5:setup.'
          : 'MetaTrader 5 no devolvió una respuesta clara.'), { status: 503 }));
      }
    });
    child.stdin.end(JSON.stringify(payload));
  });
  const next = queue.then(run, run);
  queue = next.catch(() => {});
  return next;
}

export function mt5Status() {
  return callBridge({ action: 'status' });
}

export function mt5Preview(order) {
  return callBridge({ action: 'preview', ...order });
}

export function mt5Open(order) {
  return callBridge({ action: 'open', ...order });
}
