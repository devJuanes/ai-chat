# Modelo de datos de MatuTrade

Archivo SQL: `database/matutrade_schema.sql`.  
Lo ejecutas tú en la consola de MatuDB. El servidor no lo corre.

Decisiones de esta fase:

- Tablas nuevas con prefijo `matutrade_`.
- El stack sigue en JavaScript.
- `public.plans` sigue siendo el catálogo de Matu AI.
- Los estados van en `TEXT` con `CHECK`, no en `ENUM`, para poder repetir el script.
- Las velas no se particionan.
- Los ids nuevos son `UUID`. `profiles.id` también es `UUID`.
- `matutrade_reads.user_id` y `matutrade_positions.user_id` siguen en `TEXT`, como hoy.

## Diagrama

```mermaid
erDiagram
  profiles ||--o| matutrade_user_profiles : tiene
  profiles ||--o{ matutrade_user_roles : tiene
  profiles ||--o{ matutrade_subscriptions : paga
  matutrade_plans ||--o{ matutrade_plan_features : limita
  matutrade_plans ||--o{ matutrade_subscriptions : asigna
  matutrade_brokers ||--o{ matutrade_broker_symbols : nombra
  matutrade_instruments ||--o{ matutrade_broker_symbols : se_llama
  matutrade_instruments ||--o{ matutrade_candles : tiene
  matutrade_instruments ||--o{ matutrade_traffic_light_states : pinta
  matutrade_strategies ||--o{ matutrade_strategy_versions : versiona
  matutrade_strategies ||--o{ matutrade_signals : emite
  matutrade_signals ||--o| matutrade_signal_outcomes : cierra
  matutrade_strategies ||--o{ matutrade_backtest_runs : prueba
  matutrade_backtest_runs ||--o{ matutrade_backtest_trades : guarda
  matutrade_backtest_runs ||--|| matutrade_backtest_stats : resume
  profiles ||--o{ matutrade_trade_plans : arma
  profiles ||--o{ matutrade_journal_trades : anota
  profiles ||--o{ matutrade_alerts : crea
  matutrade_alerts ||--o{ matutrade_alert_events : dispara
  profiles ||--o{ matutrade_notifications : recibe
  matutrade_learning_paths ||--o{ matutrade_lessons : contiene
  profiles ||--o| matutrade_onboarding_progress : avanza
  profiles ||--o{ matutrade_posts : publica
  matutrade_posts ||--o{ matutrade_comments : recibe
  profiles ||--o| matutrade_bot_configs : configura
  profiles ||--o{ matutrade_user_consents : acepta
```

## Módulos

**Usuarios.** `matutrade_user_profiles` guarda experiencia, capital, riesgo, zona horaria y modo aprendiz. `matutrade_user_roles` separa usuario, moderador y admin.

**Planes.** Gratis, Pro (COP 39.900) y Élite (COP 99.900), con límites de alertas, mercados y backtests. Pagos, facturas, cupones y referidos quedan listos; Wompi y Stripe todavía no están conectados.

**Mercado.** Brokers, instrumentos, símbolo por broker y desfase de precio. Las velas guardan OHLCV y si la vela ya cerró.

**Motor.** El semáforo guarda EMA 9/21/50/200, vector, ADX y ATR. Las señales solo se insertan, con hash encadenado. El resultado se escribe en `matutrade_signal_outcomes`.

**Backtest.** Cada corrida guarda costos, muestra dentro, fuera o forward, operaciones y estadísticas. La vista pública solo toma corridas sin usuario.

**Riesgo.** El plan exige stop del lado correcto. El lote en SQL es apoyo. El cálculo de la app será la fuente de verdad.

**Diario.** Operaciones manuales, CSV, práctica o MT5. La conexión MT5 guarda la investor password cifrada.

**Alertas.** Condición, canales, bandeja y horario de silencio.

**Academia.** Siete rutas, lecciones, glosario, simulador y paper trading nuevo. El libro actual `matutrade_positions` se conserva.

**Onboarding.** Siete pasos de primeros pasos, niveles, logros y racha.

**Comunidad, bot y legal.** Ideas con razonamiento obligatorio, palabras prohibidas, configuración del copiloto sin ejecución, consentimientos y bitácora inmutable.

## Tabla existente → cambio

| Tabla | Cambio |
|---|---|
| `profiles` | Sin cambio. Las tablas nuevas apuntan a `profiles.id`. |
| `plans` | Sin cambio. No se usa para Gratis / Pro / Élite. |
| `profile_apps` | Sin cambio. |
| `matutrade_reads` | Se agregan `timeframe` y `traffic_light`, vacíos hasta que el motor los llene. |
| `matutrade_positions` | Se agregan `stop_loss`, `take_profit` y `source` con valor `paper`. |

## Tabla nueva → para qué sirve

| Tabla | Uso |
|---|---|
| `matutrade_user_profiles` | Perfil de riesgo y preferencias |
| `matutrade_user_roles` | Rol dentro de MatuTrade |
| `matutrade_plans` | Gratis, Pro y Élite |
| `matutrade_plan_features` | Límites por plan |
| `matutrade_subscriptions` | Plan activo del usuario |
| `matutrade_payments` | Cobros |
| `matutrade_invoices` | Factura y referencia electrónica |
| `matutrade_coupons` | Cupones |
| `matutrade_referrals` | Referidos |
| `matutrade_brokers` | XM, Exness, IC Markets, Pepperstone |
| `matutrade_instruments` | Símbolo y especificación |
| `matutrade_broker_symbols` | Nombre del símbolo en cada broker |
| `matutrade_user_broker_offsets` | Desfase de precio |
| `matutrade_candles` | Velas |
| `matutrade_economic_events` | Calendario de noticias |
| `matutrade_market_sessions` | Sesiones |
| `matutrade_traffic_light_states` | Semáforo calculado |
| `matutrade_strategies` | Estrategias y estado |
| `matutrade_strategy_versions` | Parámetros y reglas |
| `matutrade_signals` | Señales inmutables |
| `matutrade_signal_outcomes` | Cierre de la señal |
| `matutrade_backtest_runs` | Corrida de backtest |
| `matutrade_backtest_trades` | Operaciones de la corrida |
| `matutrade_backtest_stats` | Resumen de la corrida |
| `matutrade_trade_plans` | Plan con entrada, stop, objetivo y lote |
| `matutrade_risk_rules` | Reglas de riesgo del usuario |
| `matutrade_daily_risk_usage` | Pérdida del día |
| `matutrade_journal_trades` | Diario |
| `matutrade_journal_tags` | Etiquetas |
| `matutrade_journal_trade_tags` | Etiquetas de cada operación |
| `matutrade_mt5_connections` | Conexión de solo lectura |
| `matutrade_csv_imports` | Importaciones CSV |
| `matutrade_alerts` | Alertas |
| `matutrade_alert_events` | Disparos |
| `matutrade_notification_channels` | Canales |
| `matutrade_devices` | Push y MatuTrade Tower |
| `matutrade_notifications` | Bandeja |
| `matutrade_quiet_hours` | Silencio |
| `matutrade_learning_paths` | Rutas |
| `matutrade_lessons` | Lecciones |
| `matutrade_quiz_questions` | Preguntas |
| `matutrade_quiz_options` | Opciones |
| `matutrade_lesson_progress` | Avance |
| `matutrade_quiz_attempts` | Intentos |
| `matutrade_glossary_terms` | Glosario |
| `matutrade_simulator_sessions` | Replay |
| `matutrade_paper_accounts` | Cuenta de práctica |
| `matutrade_paper_trades` | Operaciones de práctica nuevas |
| `matutrade_onboarding_progress` | Avance de primeros pasos |
| `matutrade_onboarding_steps` | Catálogo de los 7 pasos |
| `matutrade_user_levels` | Nivel |
| `matutrade_achievements` | Logros |
| `matutrade_user_achievements` | Logros ganados |
| `matutrade_user_streaks` | Racha |
| `matutrade_report_snapshots` | Reportes |
| `matutrade_data_exports` | Exportaciones |
| `matutrade_posts` | Ideas de la comunidad |
| `matutrade_comments` | Comentarios |
| `matutrade_reactions` | Reacciones |
| `matutrade_saved_posts` | Guardados |
| `matutrade_content_reports` | Reportes de contenido |
| `matutrade_moderation_actions` | Moderación |
| `matutrade_banned_words` | Palabras prohibidas |
| `matutrade_bot_configs` | Límites del copiloto |
| `matutrade_bot_actions` | Auditoría del bot |
| `matutrade_legal_documents` | Textos legales versionados |
| `matutrade_user_consents` | Aceptaciones |
| `matutrade_audit_logs` | Bitácora inmutable |
| `matutrade_app_settings` | Ajustes |
| `matutrade_feature_flags` | Banderas |
| `matutrade_announcements` | Novedades |
| `matutrade_feedback` | Comentarios de usuarios |
| `matutrade_watchlists` | Listas |
| `matutrade_watchlist_items` | Símbolos de cada lista |

## Cómo correrlo

1. Abre la consola SQL de MatuDB.
2. Pega `database/matutrade_schema.sql` completo.
3. Ejecuta. Si algo falla, el `BEGIN` deshace el bloque.
4. Vuelve a correrlo solo si terminó bien o si ya revertiste el error: el script es idempotente.

Si la consola no acepta `EXECUTE FUNCTION` en los triggers, cambia esa frase por `EXECUTE PROCEDURE` y vuelve a correr el script.

Si falla `CREATE EXTENSION pgcrypto`, la consola no dejó crear la extensión que usa el hash de las señales. En ese caso el script se detiene y no deja el esquema a medias, porque va en una transacción.

`matutrade_reads` y `matutrade_positions` se crean si todavía no existen y luego se amplían. `user_id` de esas dos tablas sigue en `TEXT`.

La vista del diario entrega aciertos, R promedio, resultado, drawdown y el mejor y peor mercado y hora de cada usuario.

## Tipos

El proyecto sigue en JavaScript. Los nombres de tablas, planes y estados están en `src/types/db.js`.
