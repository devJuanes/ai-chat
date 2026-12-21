## ROL

Actúa como **ingeniero full-stack senior y arquitecto de bases de datos**. Vas a trabajar **sobre una aplicación que ya existe**: **no la empieces de cero, no borres nada y no rompas lo que ya funciona**. Toda la interfaz y la documentación van en **español (Colombia)**.

## CONTEXTO DEL PRODUCTO

**MatuTrade** (de MatuByte S.A.S.) es una plataforma web de **análisis técnico, alertas, gestión de riesgo y educación en trading** (forex, metales, índices, cripto y acciones). Eslogan: **"Opera con criterio, no con corazonadas."**

Nació al analizar un producto que se vende en redes, **"Vector FX"**: un indicador de 4 medias móviles exponenciales más un "vector" de temporalidad mayor, que pinta el mercado como un **semáforo** (verde = sube, rojo = baja, dorado = esperar), y que promete "80 % de asertividad" sin mostrar ningún historial. MatuTrade hace **lo mismo, pero transparente y mejor**:

1. **Semáforo de tendencia** con reglas públicas (sección "Motor" de abajo).
2. **Señales con entrada, Stop Loss, Take Profit y lote calculado** según el riesgo del usuario.
3. **Estadísticas reales** de cada estrategia: backtest + forward test **inmutable**, con pérdidas incluidas. **Nunca** se inventan porcentajes de acierto.
4. **Planificador** que entrega los valores listos para copiar en MetaTrader 5, corrigiendo la diferencia de precio entre el broker y el gráfico.
5. **Alertas** (in-app, web push, correo, Telegram, webhook al dispositivo ESP32 "MatuTrade Tower").
6. **Diario de trading**, **reportes**, **academia**, **simulador**, **comunidad** y, más adelante, un **bot copiloto** con límites de riesgo.
7. **Bienvenida, tutorial guiado y seguimiento** para usuarios nuevos.
8. **Planes**: Gratis, Pro y Élite.

**Principios no negociables:** transparencia, riesgo primero (1 % por defecto, nada de señales sin SL), el usuario decide, cero promesas de rentabilidad, advertencia de riesgo visible y protección de datos (Ley 1581 de 2012, Colombia). La app es una **herramienta de análisis y educación**: **no** administra dinero de terceros ni da asesoría personalizada.

---

## FASE 0 — AUDITORÍA DE LO QUE YA EXISTE (obligatoria, antes de escribir código)

Revisa el repositorio completo y entrégame un informe `docs/auditoria-base.md` con:

1. **Stack actual:** framework (React, versión), router, gestor de estado, estilos (Tailwind, versión), librerías UI, autenticación, cliente de base de datos u ORM, build, hosting.
2. **Estructura de carpetas** y convenciones de nombres que ya se usan.
3. **Rutas y pantallas existentes** (incluida la landing actual), indicando cuáles se reutilizan, cuáles se adaptan y cuáles faltan.
4. **Componentes reutilizables** existentes (botones, inputs, tablas, layouts, shells).
5. **Base de datos actual:** motor y dialecto (PostgreSQL, MySQL, MatuDB u otro), tablas, columnas, relaciones, índices, migraciones y seeds existentes. **El SQL nuevo debe respetar el dialecto, las convenciones y las tablas que ya existen.** Si el proyecto usa MatuDB, sigue su dialecto. Si no hay base de datos, asume **PostgreSQL 16** y dilo.
6. **Autenticación actual** (Firebase, Supabase, JWT propio…) y cómo se identifica al usuario, para enlazar las tablas nuevas con ese ID.
7. **Brechas y riesgos:** qué choca con lo que vamos a construir.
8. **Plan de trabajo propuesto** con fases, siguiendo el "ORDEN DE TRABAJO" de abajo.

**Detente al terminar la Fase 0 y espera mi aprobación.**

---

## ENTREGABLE PRINCIPAL — ARCHIVO SQL COMPLETO

Crea **`database/matutrade_schema.sql`**: un **único archivo SQL completo** con todo lo que necesita la aplicación, pensado para ejecutarse **sobre la base de datos actual sin romperla**.

### Reglas del SQL

1. **No borrar ni recrear** tablas existentes. Las tablas que ya existen se **amplían** con `ALTER TABLE … ADD COLUMN IF NOT EXISTS` (o el equivalente del dialecto). Las nuevas se crean con `CREATE TABLE IF NOT EXISTS`.
2. **Idempotente:** se puede ejecutar varias veces sin error (usa `IF NOT EXISTS`, `CREATE OR REPLACE`, `ON CONFLICT DO NOTHING` en los seeds, o lo equivalente).
3. **Envuelto en una transacción** y organizado en secciones numeradas y comentadas en español:
   `0. Extensiones y tipos` · `1. Usuarios y perfil` · `2. Planes y suscripciones` · `3. Brokers e instrumentos` · `4. Velas y datos de mercado` · `5. Motor: semáforo, estrategias y señales` · `6. Backtesting` · `7. Planificador y gestión de riesgo` · `8. Diario y conexión MT5` · `9. Alertas y notificaciones` · `10. Academia y simulador` · `11. Onboarding y seguimiento` · `12. Reportes` · `13. Comunidad y moderación` · `14. Bot copiloto` · `15. Legal, consentimientos y auditoría` · `16. Configuración y feature flags` · `17. Vistas` · `18. Funciones y triggers` · `19. Índices` · `20. Seguridad por filas (si el motor la soporta)` · `21. Datos semilla (seeds)`.
4. **Llaves primarias** UUID (o el tipo que ya use el proyecto). Columnas `created_at` y `updated_at` con zona horaria (UTC) y un trigger que mantenga `updated_at`.
5. **Dinero, precios y lotes** en `NUMERIC` con precisión explícita, por ejemplo `NUMERIC(20,8)`. **Nunca** `FLOAT`.
6. **Llaves foráneas** con `ON DELETE` definido según el caso; `CHECK` para rangos, por ejemplo `risk_pct BETWEEN 0.1 AND 3`; `UNIQUE` donde corresponda.
7. **Tipos enumerados** (o tablas catálogo) para: estado del semáforo (`green`, `red`, `gold`), dirección (`buy`, `sell`), tipo de orden (`market`, `buy_limit`, `sell_limit`, `buy_stop`, `sell_stop`), temporalidad (`1m`, `5m`, `15m`, `1h`, `4h`, `1d`, `1w`), estado de señal (`open`, `tp`, `sl`, `cancelled`, `expired`), plan (`free`, `pro`, `elite`), clase de activo, canal de notificación, rol de usuario (`user`, `moderator`, `admin`), estado de la estrategia (`verified`, `review`, `retired`).
8. **Comentarios** (`COMMENT ON TABLE/COLUMN`) en español en las tablas y columnas clave.
9. **Seeds incluidos** al final del mismo archivo.

### Tablas mínimas requeridas

Ajusta los nombres a las convenciones del proyecto. Enlaza con la tabla de usuarios existente si la hay.

**1. Usuarios y perfil**
- `user_profiles`: nivel de experiencia, capital, moneda, % de riesgo, pérdida diaria máxima %, broker, zona horaria (por defecto America/Bogota), idioma, tema, modo aprendiz.
- `user_roles`.

**2. Planes y suscripciones**
- `plans`, `plan_features` (límites por plan: alertas activas, mercados, backtests/día, etc.), `subscriptions`, `payments`, `invoices` (con referencia de facturación electrónica), `coupons`, `referrals`.

**3. Brokers e instrumentos**
- `brokers`, `instruments` (símbolo, clase, tamaño del contrato, tamaño del pip/punto, valor del pip por lote, lote mínimo, paso de lote, decimales, sesiones), `broker_symbols` (ej. `ETHUSD` en XM, `ETHUSDm` en Exness), `user_broker_offsets` (desfase de precio por usuario y símbolo).

**4. Datos de mercado**
- `candles`: instrumento, temporalidad, timestamp, OHLCV, bandera `is_closed`, PK compuesta; particionada por tiempo si el motor lo permite.
- `economic_events` (calendario de noticias de alto impacto).
- `market_sessions`.

**5. Motor**
- `traffic_light_states`: instrumento, temporalidad, ts, estado, EMA 9/21/50/200, vector HTF, ADX, ATR.
- `strategies`, `strategy_versions` (parámetros JSON + reglas en texto).
- `signals`: **append-only**, con `prev_hash` y `hash` encadenados. **Trigger que bloquee UPDATE y DELETE**, salvo el cierre controlado del resultado mediante una tabla aparte `signal_outcomes`.

**6. Backtesting**
- `backtest_runs` (parámetros, costos: spread, comisión, deslizamiento, periodo, muestra in/out), `backtest_trades`, `backtest_stats` (operaciones, % de aciertos, factor de beneficio, expectativa en R, drawdown máximo, peor racha, curva de capital).

**7. Planificador y riesgo**
- `trade_plans` (entrada, SL, TP, lote calculado, riesgo USD, R:R, valores ajustados al broker, checklist cumplida), `risk_rules`, `daily_risk_usage`.

**8. Diario y MT5**
- `journal_trades` (fuente `manual`/`mt5`/`paper`/`csv`, ticket externo, resultado USD, múltiplo R, estrategia, emoción, notas, captura, si siguió el plan), `journal_tags`, `journal_trade_tags`.
- `mt5_connections`: método, login, servidor, **secreto cifrado** (solo *investor password*; nunca la contraseña maestra), estado, última sincronización.
- `csv_imports`.

**9. Alertas y notificaciones**
- `alerts` (tipo, condición JSON, canales, activa), `alert_events`.
- `notification_channels` / `devices` (web push, Telegram chat_id, webhook, MatuTrade Tower con código de emparejamiento), `notifications` (bandeja in-app, leída/no leída), `quiet_hours`.

**10. Academia y simulador**
- `learning_paths`, `lessons` (slug, contenido, campos SEO, plan requerido), `quiz_questions`, `quiz_options`, `lesson_progress`, `quiz_attempts`, `glossary_terms`, `simulator_sessions`, `paper_accounts`, `paper_trades`.

**11. Onboarding y seguimiento**
- `onboarding_progress` (pasos de "Primeros pasos" completados, tours vistos, modo aprendiz, fechas), `user_levels` / `achievements`, `user_streaks`.

**12. Reportes**
- `report_snapshots` (semanal y mensual por usuario, JSON con métricas), `data_exports`.

**13. Comunidad**
- `posts` (mercado, dirección, niveles, razonamiento obligatorio, imagen, resultado automático), `comments`, `reactions`, `saved_posts`, `content_reports`, `moderation_actions`, `banned_words`.

**14. Bot copiloto**
- `bot_configs` (modo `copilot`/`auto`, riesgo máximo, pérdida diaria máxima, operaciones máximas por día, símbolos y horarios permitidos, `kill_switch`), `bot_actions` (auditoría de cada decisión).

**15. Legal y auditoría**
- `user_consents` (términos, privacidad, advertencia de riesgo; con versión y fecha), `legal_documents` (versiones), `audit_logs` (inmutable).

**16. Configuración**
- `app_settings`, `feature_flags`, `announcements` / novedades, `feedback`, `watchlists`, `watchlist_items`.

### Vistas

- `v_strategy_public_stats`: estadísticas públicas por estrategia, mercado y temporalidad; backtest y forward test por separado.
- `v_user_journal_stats`: % de aciertos, R promedio, resultado, drawdown y mejor/peor mercado y horario por usuario.
- `v_user_onboarding_status`: % completado de "Primeros pasos".
- `v_active_alerts_by_market`: para que el motor evalúe una vez por mercado y no por usuario.

### Funciones y triggers

- `set_updated_at()`.
- Hash encadenado y bloqueo de UPDATE/DELETE en `signals` y `audit_logs`.
- `calc_lot_size(instrument_id, risk_usd, sl_distance)`, devuelto con `NUMERIC` y redondeado al paso de lote del instrumento. **La fuente de verdad del cálculo es el código TypeScript con pruebas**; la función SQL es de apoyo o validación.
- Validación: en una compra, `sl < entry < tp`; en una venta, `tp < entry < sl`.
- Cumplimiento del límite diario de pérdida.

### Seeds

- **Planes** Gratis / Pro (COP 39.900) / Élite (COP 99.900) con sus límites.
- **Brokers:** XM, Exness, IC Markets, Pepperstone.
- **~40 instrumentos** con especificaciones reales: EURUSD, GBPUSD, USDJPY, USDCAD, AUDUSD, NZDUSD, EURGBP, XAUUSD, US30, NAS100, BTCUSD, ETHUSD, SOLUSD, etc.
- **Estrategias:** `trend-traffic-light`, `ema-pullback`, `atr-breakout`, `london-open`, con estado `review` hasta que se validen.
- **7 rutas de aprendizaje** con títulos de lecciones, **~40 términos del glosario**, los **7 pasos de "Primeros pasos"**, palabras prohibidas en la comunidad ("garantizado", "señales VIP", "deposita"…) y la versión 1 de los documentos legales.

### Junto al SQL, entrega también

- `docs/modelo-datos.md`: diagrama entidad-relación en **Mermaid** + explicación por módulo + tabla **"tabla existente → cambio aplicado"** y **"tabla nueva → para qué sirve"**.
- Los **tipos TypeScript** generados o escritos a mano que reflejen el esquema (`src/types/db.ts`).
- Si el proyecto ya usa migraciones (Prisma, Drizzle, Supabase, Knex…), **también** la migración equivalente en su formato. El archivo `.sql` completo se entrega de todas formas.

---

## MOTOR — REGLAS EXACTAS (para el código y los seeds)

Solo se usan **velas cerradas** (sin repintado).

**Semáforo:** EMA 9, 21, 50 y 200 en la temporalidad operativa (TF).
- **Abanico alcista:** EMA9 > EMA21 > EMA50 > EMA200 y pendiente de la EMA50 > 0 (comparada con hace 5 velas). El bajista es el opuesto.
- **Vector de temporalidad mayor (HTF):** 5m/15m → 1h; 1h → 4h; 4h → D; D → W. Alcista si el cierre HTF > EMA50 HTF y la EMA21 HTF > EMA50 HTF.
- **Verde** = abanico alcista + vector alcista. **Rojo** = abanico bajista + vector bajista. **Dorado** = cualquier otro caso.
- **Filtro de lateralidad:** si ADX(14) < 18 o (EMA9 − EMA50) / ATR(14) < 0.5 → **Dorado**.

**Pullback** (con semáforo verde o rojo): el precio toca la zona EMA21–EMA50 y la vela cierra del lado de la tendencia. SL = el más amplio entre el swing de las últimas 10 velas ± 0.2×ATR y 1.5×ATR. TP = 2R.

**Breakout:** dorado → verde/rojo después de ≥ 12 velas de rango (ancho < 3×ATR), con una vela que cierra fuera del rango y cuerpo > 0.6×ATR. SL en el lado opuesto del rango o 1.5×ATR. TP = 2R.

**London Open (15m):** rango asiático de 7 p. m. a 2 a. m., hora de Colombia; ruptura entre 2 y 5 a. m. a favor del vector de 1h. SL = 50 % del rango. TP = 2R. Cierre forzado a las 11 a. m.

**Riesgo común:**
- Riesgo por operación definido por el usuario (1 % por defecto, máximo 3 %).
- Máximo 2 posiciones en mercados correlacionados (correlación de 60 días > 0.7).
- Pausa sugerida tras 3 pérdidas seguidas.
- Sin señales de forex el viernes después de las 3 p. m. (hora de Colombia) ni 30 minutos antes o después de una noticia de alto impacto.

**Fórmula del lote:** `lote = riesgo_USD ÷ (distancia_SL_en_pips × valor_del_pip_por_lote)`, redondeado **hacia abajo** al paso de lote del instrumento. Cálculos con `decimal.js`.

**Criterio de prueba:** capital 1.000 USD, riesgo 1 %, EURUSD, compra, entrada 1.07000 y SL 1.06800 → **lote 0.05**, pérdida 10.00 USD; con TP 1.07400 → ganancia 20.00 USD y R:R 2.0.

---

## FUNCIONALIDADES A CONSTRUIR (sobre la base actual)

| # | Módulo | Qué debe hacer |
|---|---|---|
| 1 | **Radar** | Tabla de mercados: precio, variación, semáforo por temporalidad, ATR %, sesión activa, filtros, listas de seguimiento y tarjeta "Hoy no hay operación clara". |
| 2 | **Gráfico** | TradingView Lightweight Charts (con su atribución), velas coloreadas por el semáforo, EMAs, ATR, RSI, volumen, **herramienta de posición** arrastrable (entrada, SL, TP, R:R, USD en riesgo), dibujos guardados y panel "Lectura del mercado" en lenguaje simple. |
| 3 | **Planificador** | Calcula el lote; valida "en una compra el SL va debajo"; perfil de broker con desfase; tarjeta **"Copiar a MT5"** (tipo de orden, volumen, SL, TP, botón AZUL Buy o ROJO Sell, precios sin separador de miles); checklist previa; límite diario de pérdida. |
| 4 | **Alertas** | Cambio de semáforo, precio cruza un nivel, señal de estrategia, cerca de SL/TP, noticia próxima. Canales: in-app, web push, correo, Telegram, webhook/MatuTrade Tower. Horario de silencio. |
| 5 | **Estrategias** | Fichas con reglas y estadísticas reales (backtest vs. forward test por separado), backtest personalizado por plan y regla de "Verificada". |
| 6 | **Diario** | Registro manual, importación CSV de MT5, sincronización MT5 de solo lectura (fase posterior), emociones, etiquetas y detector de malos hábitos. |
| 7 | **Reportes** | Semanal y mensual, por estrategia y mercado, de disciplina; exportar PDF, CSV y JSON. |
| 8 | **Bienvenida y tutorial** | 3 diapositivas, configuración en 4 pasos (experiencia, mercados, capital, % de riesgo + aceptación de riesgo), **tour guiado por pantalla** (driver.js) que se puede repetir desde "Ayuda", lista **"Primeros pasos"** con barra de progreso, **modo aprendiz** de 14 días, "?" con definición en cada término técnico, estados vacíos con acción, centro de ayuda y niveles de progreso. |
| 9 | **Academia** | Rutas, lecciones MDX/BD, quizzes, glosario, simulador Replay y paper trading. |
| 10 | **Comunidad** | Ideas con gráfico y razonamiento obligatorio, comentarios, reportes, moderación y filtro de palabras prohibidas. |
| 11 | **Planes y pagos** | Gratis / Pro / Élite, *feature flags* por plan, Wompi (Colombia) + Stripe (internacional), referidos y cupones. |
| 12 | **Admin** | Usuarios, contenido, estrategias, moderación, métricas (MRR, conversión, churn), anuncios y auditoría. |
| 13 | **Landing y SEO** | Ajustar la landing existente (ver abajo), páginas pre-renderizadas, metadatos, JSON-LD, sitemap y páginas `/mercados/:symbol`. |
| 14 | **Bot copiloto** | **Solo dejar el modelo de datos y las interfaces.** No implementar la ejecución todavía. |

### Ajustes a la landing actual

- Cambiar los textos ambiguos por: *"MatuTrade te dice cuándo el mercado está a favor, cuánto arriesgar y si tu estrategia de verdad funciona."*
- **Quitar cualquier porcentaje de acierto** que no salga de la base de datos.
- Menú: **Cómo funciona · Mercados · Aprender · Precios · Ayuda**.
- Agregar las secciones "Cómo funciona en 3 pasos", "Estrategias con números reales", "Precios", "Preguntas frecuentes" y el **footer con la advertencia de riesgo**.
- **Mantener el video del hero.**

---

## DISEÑO (respetar en todo lo nuevo)

Estilo **terminal financiera**. Usa los tokens existentes del proyecto si los hay; si no, estos:

| Token | Oscuro | Claro |
|---|---|---|
| bg | `#0B0E13` | `#F7F8FA` |
| surface | `#12161D` | `#FFFFFF` |
| surface-2 | `#1A1F28` | `#EEF1F5` |
| border | `#252B36` | `#D9DEE6` |
| text | `#E6E9EF` | `#0F141B` |
| muted | `#8A93A3` | `#5B6575` |
| bull (verde) | `#16C784` | `#0E9F6E` |
| bear (rojo) | `#EA3943` | `#D62D37` |
| gold (dorado) | `#F0B90B` | `#C99400` |
| brand | (el color de marca actual de la landing) | |

- **Tipografía:** Inter para la interfaz; JetBrains Mono con `tabular-nums` para precios.
- **Radio máximo 6 px**, bordes de 1 px, **sin** degradados decorativos, glassmorphism, sombras grandes ni emojis.
- El verde y el rojo **solo** significan sube/baja o ganancia/pérdida, siempre acompañados de ▲ ▼ ●.
- **Mobile-first** (360 px), modo claro y oscuro, WCAG 2.2 AA.

---

## REGLAS DE CÓDIGO

- TypeScript estricto. Dinero y lotes con `decimal.js`. Lógica pura en `src/core` con pruebas Vitest (cobertura ≥ 90 % en riesgo e indicadores).
- Las fechas se guardan en UTC y se muestran en la zona del usuario.
- Acceso a datos mediante **repositorios o servicios**, nunca desde los componentes.
- **Ningún secreto en el frontend.** Las credenciales de MT5, cifradas.
- **No inventar estadísticas:** todo número de rendimiento sale del backtester o de la base de datos.
- Advertencia de riesgo en cada pantalla con señales o estadísticas.
- Reutiliza los componentes y patrones existentes antes de crear nuevos.
- Commits pequeños por módulo, con mensaje en español.

---

## ORDEN DE TRABAJO

1. **Fase 0:** auditoría + plan. **Esperar aprobación.**
2. **SQL completo** (`database/matutrade_schema.sql`) + `docs/modelo-datos.md` + tipos TS. **Esperar aprobación.**
3. Tokens de diseño + componentes base (ajustados a lo existente).
4. `src/core`: calculadora de lote, indicadores, semáforo y estrategias, con pruebas.
5. Proveedores de datos de mercado (Binance para cripto; Twelve Data u otro para forex; modo demo).
6. Bienvenida + configuración + perfil + consentimientos.
7. Gráfico + herramienta de posición.
8. Planificador + "Copiar a MT5".
9. Radar.
10. Alertas y notificaciones.
11. Diario + reportes.
12. Tutorial guiado + "Primeros pasos" + ayuda contextual.
13. Estrategias y backtesting.
14. Academia + simulador.
15. Planes, pagos y feature flags.
16. Comunidad + moderación.
17. Admin.
18. Landing + SEO + PWA + pruebas E2E.

**En cada paso:**
- Antes de empezar, lista qué vas a hacer y qué archivos vas a tocar.
- Al terminar, muestra cómo probarlo y qué quedó pendiente.
- **No avances al siguiente paso sin mi confirmación.**

**Empieza ahora por la Fase 0.**