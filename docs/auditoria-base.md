# Auditoría base de MatuTrade

Fecha: 20 de diciembre de 2026.  
Alcance: repositorio `ai-chat`, antes de construir la plataforma descrita en `docs/matuTrade/Requerimientos.md`.  
Regla de esta fase: no se modificó código de la aplicación. Este documento es el entregable de la Fase 0.

## 1. Stack actual

| Pieza | Qué hay hoy |
|---|---|
| Framework | React 19.2 (`react` y `react-dom` ^19.2.8) |
| Lenguaje | JavaScript con JSX. No hay archivos `.ts` ni `.tsx` en `src/`. |
| Router | `react-router-dom` ^7.18, rutas declaradas en `src/App.jsx` |
| Estado | Context de React: `src/lib/auth.jsx` y `src/lib/workspace.jsx`. No hay Redux, Zustand ni React Query. |
| Estilos | Tailwind CSS 4.3 vía `@tailwindcss/vite`, más CSS propio por producto (`src/styles/landing.css`, `src/pages/matutrade/matutrade.css`) |
| UI | Componentes propios. `lucide-react` está instalado. No hay librería de formularios ni de tablas de datos. |
| Gráficos | No hay TradingView Lightweight Charts. |
| Autenticación | MatuDB Auth. El navegador guarda la sesión en `localStorage` (`matu_ai_session`). El servidor valida el JWT. |
| Base de datos | MatuDB, dialecto PostgreSQL, cliente `@devjuanes/matuclient` ^2.3. El servidor usa la service key. |
| API | Express 5 en `server/index.js`, puerto 8787. Vite hace proxy de `/api`. |
| Build | Vite 8. `npm run dev` levanta API y frontend. `npm run build` genera `dist/`. |
| Pruebas | `node --test`. Hoy solo existe `tests/magrook-engine.test.js`. No hay Vitest. |
| Hosting | El sitio público es `matubyte.com`. El servidor Express también sirve el estático en producción. No hay configuración de Vercel, Railway ni similar en el repo. |
| Correo | Nodemailer con SMTP. |
| PDF | `jspdf` ya está en dependencias. |

Faltan, respecto a los requerimientos: TypeScript, `decimal.js`, Vitest, Lightweight Charts, `driver.js`, Wompi y Stripe.

## 2. Estructura y convenciones

```
src/
  App.jsx                 rutas
  pages/                  pantallas
  pages/matutrade/        app autenticada de MatuTrade
  pages/magrook/          producto hermano, mismo patrón
  pages/edu/              EduCreator
  components/             piezas compartidas
  lib/                    auth, api, rutas, catálogo de apps
  styles/landing.css      landings de marketing
server/
  index.js                Express
  auth.js                 sesión, perfiles, planes de Matu AI
  db.js                   getDb() y newId()
  matutrade/              API actual de MatuTrade
docs/
  schema.sql              esquema base de Matu AI
  migrations/             migraciones SQL sueltas
  models/                 prompts de los modelos
  matuTrade/Requerimientos.md
```

Convenciones que ya se usan:

- Pantallas en PascalCase: `MatuTradeHome.jsx`.
- Rutas y helpers en camelCase: `matutradePaths.js`.
- CSS de producto con prefijo: `.mt-`, `.mg-`.
- Tablas nuevas con prefijo de producto cuando pueden chocar: `matutrade_reads`, `edu_courses`, `mg_workflows`.
- IDs generados en el servidor con `newId()` (`crypto.randomUUID()`).
- El cliente de datos filtra con `.eq()` antes de `.update()` o `.delete()`.
- Textos de interfaz en español.

La carpeta `database/` pedida por los requerimientos todavía no existe.

## 3. Rutas y pantallas

### MatuTrade hoy

| Ruta | Pantalla | Qué hacer |
|---|---|---|
| `/matutrade` | Landing | Adaptar textos, menú, secciones y aviso de riesgo. Conservar el video del hero. |
| `/login?from=/matutrade/mesa` | Login con marca MatuTrade | Reutilizar. |
| `/register?from=/matutrade/mesa` | Registro con marca MatuTrade | Reutilizar. |
| `/matutrade/mesa` | Mesa del día: precio, variación, lectura con sesgo y porcentaje | Adaptar hacia el Radar. No borrar la mesa mientras el Radar no la reemplace. |
| `/matutrade/libro` | Libro de práctica | Adaptar hacia diario / paper trading. |
| `/matutrade/conversar/:id` | Chat con el modelo MatuTrade | Reutilizar. |
| `/matutrade/explorar` | Atajos al chat | Reutilizar o absorber en Ayuda. |
| `/matutrade/soporte` | Soporte | Reutilizar como base del centro de ayuda. |
| `/matutrade/acerca` | Acerca de | Adaptar con la advertencia de riesgo. |

### Faltan

Radar completo, gráfico, planificador, alertas, estrategias, diario con CSV, reportes, bienvenida, academia, comunidad, planes de MatuTrade, admin de MatuTrade, `/mercados/:symbol`, sitemap específico y PWA.

### Otras rutas del mismo repo

Matu AI (`/`, `/c/:id`, `/precios`, `/admin`), EduCreator (`/edu`, `/educreator`) y MaGrook (`/magrook`). No forman parte de este trabajo, salvo no romperlas.

## 4. Componentes reutilizables

| Pieza | Uso |
|---|---|
| `MarketingShell` | Cabecera y pie de la landing de MatuTrade |
| `MatuTradeLayout` | Shell autenticado: lateral, menú móvil, salida |
| `BrandLogo`, `LoadingRing`, `Icons` | Marca y carga |
| `SeoHead` | Título, descripción, JSON-LD |
| `ChatArea` | Conversación |
| `NeedApp` | Activación de la app en la cuenta |
| `DataTable` | Tabla genérica de Matu AI; se puede revisar antes de crear otra |
| `NotificationBell` | Campana existente de Matu AI; no es la bandeja de MatuTrade |
| Clases `.mt-btn`, `.mt-form`, `.mt-card`, `.mt-kpi` | Botones, formularios y tarjetas de la app actual |

No hay componentes base de terminal financiera: semáforo, precio tabular, aviso de riesgo ni herramienta de posición.

## 5. Base de datos

Motor: **MatuDB**, con SQL de PostgreSQL (`TIMESTAMPTZ`, `NUMERIC`, `CREATE TABLE IF NOT EXISTS`, `ON CONFLICT DO NOTHING`). El esquema base está en `docs/schema.sql`. Las migraciones posteriores viven en `docs/migrations/` y varias se aplican al arrancar el servidor con `db.rpc(sql)`.

### Tablas que ya existen y hay que respetar

| Tabla | Para qué | Relación con MatuTrade |
|---|---|---|
| `profiles` | Usuario. `id UUID` = id de MatuDB Auth | Toda tabla nueva de usuario debe apuntar a `profiles.id` |
| `organizations` | Espacio de la cuenta. `plan_id` | El plan actual es el de tokens de Matu AI |
| `plans` | `free`, `pro`, `team` de Matu AI, con límites de mensajes y tokens | **No reutilizar esta tabla** para Gratis / Pro / Élite de MatuTrade |
| `profile_apps` | Apps activas por usuario, incluido `matutrade` | Se conserva |
| `conversations`, `messages` | Chat | El chat de MatuTrade ya las usa |
| `matutrade_reads` | Lecturas diarias con sesgo y `confidence` | Ampliar o dejar como histórico. No borrar |
| `matutrade_positions` | Libro de práctica | Base del paper trading. No borrar |

`matutrade_reads.user_id` y `matutrade_positions.user_id` son `TEXT`, mientras `profiles.id` es `UUID`. Las tablas nuevas deben usar el tipo de `profiles.id` y, si se enlazan, documentar esa diferencia.

No hay ORM, Prisma, Drizzle ni Knex. El SQL completo se entrega igual, y la aplicación seguirá creando o comprobando el esquema al arrancar, como ya hace `server/matutrade/schema.js`.

### Límites del dialecto a confirmar en la Fase 1

- Si MatuDB acepta `CREATE TYPE`, triggers, vistas, `COMMENT ON` y row level security.
- Si una transacción `BEGIN` / `COMMIT` corre completa por `rpc` o solo en la consola SQL.
- Si hay particionado de tablas. Si no lo hay, `candles` queda sin partición y se dice en el modelo de datos.

Mientras no se confirme, el SQL nuevo debe ser PostgreSQL idempotente y ejecutable en la consola de MatuDB, igual que las migraciones actuales.

## 6. Autenticación

1. El usuario entra o se registra con MatuDB (`src/lib/matudb.js`, `src/lib/auth.jsx`).
2. El navegador envía `Authorization: Bearer <access_token>`.
3. `server/auth.js` decodifica el JWT y, cuando puede, confirma el usuario con MatuDB.
4. `ensureWorkspace` carga o crea `profiles` y `organizations`.
5. El id de usuario es `profiles.id`, el mismo id de MatuDB Auth.

Las tablas nuevas de MatuTrade se enlazan a ese id. El rol de admin actual de Matu AI no equivale todavía a `user_roles` de MatuTrade.

Al entrar a `/matutrade/mesa`, el layout activa la app `matutrade` en la cuenta. Eso se conserva.

## 7. Brechas y riesgos

1. **Choque de planes.** `plans` ya es el catálogo de Matu AI. Los planes Gratis, Pro y Élite de MatuTrade necesitan tablas propias, por ejemplo `matutrade_plans`, para no cambiar precios ni límites del chat.
2. **Choque de producto.** La mesa actual entrega un porcentaje de lectura generado por el modelo. Los requerimientos prohíben porcentajes de acierto que no salgan de backtest o forward test. La landing todavía dice “sesgo y porcentaje” y “top de 70%”.
3. **El prompt de MatuTrade** (`docs/models/MatuTrade.md`) pide sesgo y porcentaje. Hay que alinearlo con semáforo, riesgo y transparencia, sin borrar el chat.
4. **JavaScript frente a TypeScript estricto.** El repo entero es JavaScript. Pasar solo MatuTrade a TypeScript es posible, pero cambia el build. Hay que decidirlo antes de la Fase 2.
5. **Pruebas.** El criterio del lote (EURUSD, lote 0.05) pide Vitest y cobertura alta. Hoy el proyecto prueba con `node --test`.
6. **Datos de mercado.** Hay precio y variación de 24 h (Binance, FX y Yahoo). No hay velas OHLCV guardadas, ni EMA, ATR, ADX ni semáforo.
7. **Dinero.** El libro usa `Number` y `NUMERIC` sin precisión explícita. Los cálculos nuevos deben ir en `NUMERIC` y `decimal.js`.
8. **Diseño.** La app actual usa radio grande, sombras duras y la paleta crema/verde de la landing. Los requerimientos piden terminal financiera, radio máximo 6 px y verde/rojo solo para dirección o resultado.
9. **Pagos.** No hay Wompi ni Stripe. Los planes de `/precios` son de Matu AI.
10. **Secretos.** La service key de MatuDB vive solo en el servidor. Cualquier clave de MT5, Telegram o pagos debe seguir ese mismo límite.
11. **Alcance.** Los 18 pasos cubren academia, comunidad, pagos, admin y bot. Conviene aprobar el orden y no abrir el paso siguiente sin confirmación, como pide el documento.
12. **No borrar.** Mesa, libro, chat, landing, video y tablas `matutrade_*` se quedan. Lo nuevo se suma o adapta.

## 8. Plan de trabajo

Sigue el orden de los requerimientos. Cada fase espera confirmación.

| Fase | Entrega | Archivos principales |
|---|---|---|
| 0 | Esta auditoría | `docs/auditoria-base.md` |
| 1 | SQL completo, modelo de datos y tipos | `database/matutrade_schema.sql`, `docs/modelo-datos.md`, tipos del esquema. Prefijo `matutrade_` donde choque con tablas actuales. Sin tocar `plans` de Matu AI. |
| 2 | Tokens y componentes base, sin reemplazar la landing ni el shell de golpe | CSS y componentes de MatuTrade |
| 3 | Núcleo: lote, indicadores, semáforo y estrategias, con pruebas | lógica pura y el caso EURUSD lote 0.05 |
| 4 | Velas: Binance para cripto, proveedor de forex y modo demo | `server/matutrade/` |
| 5 | Bienvenida, perfil de riesgo y consentimientos | pantallas nuevas sobre el layout actual |
| 6 | Gráfico y herramienta de posición | |
| 7 | Planificador y copiar a MT5 | |
| 8 | Radar, conviviendo con la mesa hasta que el Radar la cubra | |
| 9 a 17 | Alertas, diario, reportes, tutorial, estrategias, academia, planes, comunidad y admin | |
| 18 | Landing, SEO y PWA. El video del hero se queda. | `src/pages/MatuTradeLanding.jsx` |

Decisiones que necesito antes de la Fase 1:

1. ¿Las tablas nuevas usan prefijo `matutrade_` para no chocar con `plans`, `posts` u otras tablas futuras?
2. ¿MatuTrade se escribe en TypeScript, como piden los requerimientos, o se mantiene JavaScript como el resto del repo, con pruebas en `node --test`?
3. ¿La Fase 1 se ejecuta solo como archivo SQL para la consola de MatuDB, o también debe aplicarse al arrancar el servidor?

La Fase 0 queda cerrada. No empiezo el SQL ni la app hasta tu aprobación.
