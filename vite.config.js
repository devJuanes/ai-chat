import { readFileSync } from 'node:fs'
import { parse } from 'dotenv'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { injectSeo, seoFor } from './src/core/seo.js'

const FRAME_ANCESTORS =
  "frame-ancestors 'self' https://sizor.online https://*.sizor.online http://localhost:5173 http://127.0.0.1:5173 http://localhost:3000 http://127.0.0.1:3000"

/**
 * Vite publica en el navegador toda variable VITE_*. Una clave de servidor con ese
 * prefijo queda a la vista de cualquiera. Ninguna clave de MatuDB va al navegador
 * (la "pública" también ejecuta SQL): el frontend solo habla con nuestro API.
 */
const SERVER_ONLY = /MATUDB|SERVICE|SECRET|PRIVATE|PASSWORD|PASS$|TOKEN/i

function dropServerSecrets() {
  return {
    name: 'drop-server-secrets',
    enforce: 'pre',
    configResolved(config) {
      for (const key of Object.keys(config.env)) {
        if (SERVER_ONLY.test(key)) delete config.env[key]
      }
    },
  }
}

function readEnv() {
  try {
    return parse(readFileSync(new URL('./.env', import.meta.url)))
  } catch {
    return {}
  }
}

/** Correo que muestran las páginas: CONTACT_EMAIL o, si falta, SMTP_USER. */
function contactEmail() {
  return {
    name: 'contact-email',
    configResolved(config) {
      config.env.VITE_CONTACT_EMAIL = (readEnv().CONTACT_EMAIL || readEnv().SMTP_USER || '').trim()
    },
  }
}

/**
 * Puerto del API, leído del .env igual que en server/config.js. No se usa process.env.PORT:
 * quien arranca Vite puede poner ahí el puerto de la web, y el proxy se llamaría a sí mismo.
 */
const apiPort = () => readEnv().PORT || '8787'

/** Llena el bloque de SEO del index.html. En producción el servidor lo cambia en cada página. */
function seoHead() {
  return {
    name: 'seo-head',
    transformIndexHtml: (html, ctx) => injectSeo(html, seoFor((ctx.originalUrl || '/').split('?')[0])),
  }
}

export default defineConfig(() => {

  return {
    plugins: [dropServerSecrets(), contactEmail(), seoHead(), react(), tailwindcss()],
    preview: {
      headers: {
        'Content-Security-Policy': FRAME_ANCESTORS,
      },
    },
    server: {
      // Visible en la red local (celular, otro equipo). El API sigue solo en 127.0.0.1, detrás del proxy.
      host: true,
      port: 5173,
      headers: {
        'Content-Security-Policy': FRAME_ANCESTORS,
      },
      proxy: {
        '/api': {
          target: `http://127.0.0.1:${apiPort()}`,
          changeOrigin: true,
        },
      },
    },
  }
})
