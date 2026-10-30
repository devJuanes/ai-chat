## Plataforma SaaS de automatización inteligente de procesos empresariales

Actúa como un arquitecto de software senior, ingeniero full-stack, especialista en sistemas distribuidos, automatización empresarial, inteligencia artificial y diseño de productos SaaS.

Tu misión es diseñar y desarrollar, una plataforma profesional de automatización de procesos inspirada en n8n, Make y Zapier, pero con identidad, arquitectura, experiencia de usuario y funcionalidades propias.

No quiero una copia visual de n8n. Quiero un producto comercial superior en experiencia de usuario, facilidad de uso, inteligencia artificial, gestión empresarial y capacidad de crecimiento.

La plataforma será desarrollada y comercializada por MatuByte S.A.S.

---

# 1. OBJETIVO PRINCIPAL

Construir una plataforma en la que cualquier persona o empresa pueda:

- Crear automatizaciones visualmente mediante nodos conectados.
- Conectar servicios externos mediante APIs, webhooks y aplicaciones.
- Automatizar tareas repetitivas.
- Crear asistentes y agentes de inteligencia artificial.
- Procesar información automáticamente.
- Ejecutar procesos empresariales complejos.
- Programar tareas para que se ejecuten en determinados horarios.
- Monitorear cada ejecución en tiempo real.
- Compartir automatizaciones con otros usuarios.
- Crear plantillas y comercializar flujos de trabajo.

El sistema debe funcionar como un motor de automatización real, no como una simulación visual.

# 2. IDENTIDAD Y EXPERIENCIA DE USUARIO

Nombre: MatuGrook.

Empresa: MatuByte S.A.S.

Idioma inicial: Español.

La experiencia debe transmitir confianza, productividad y control.

# 3. MÓDULOS PRINCIPALES

## 3.1. Dashboard

Crear un panel principal con:

- Total de automatizaciones.
- Automatizaciones activas.
- Ejecuciones realizadas.
- Ejecuciones exitosas.
- Ejecuciones fallidas.
- Tiempo ahorrado estimado.
- Actividad reciente.
- Consumo de recursos.
- Automatizaciones más utilizadas.
- Gráficas de rendimiento.
- Alertas y notificaciones.

Incluir un botón destacado para crear una automatización.

## 3.2. Workflow Builder — Editor visual

Este será el corazón.

Construir un editor visual de automatizaciones utilizando React Flow o su equivalente actual.

Debe ofrecer:

- Canvas infinito.
- Arrastrar y soltar nodos.
- Conectar nodos mediante líneas.
- Zoom y desplazamiento.
- Seleccionar, duplicar y eliminar nodos.
- Copiar y pegar nodos.
- Agrupar nodos.
- Deshacer y rehacer.
- Guardado automático.
- Ejecución manual.
- Ejecución de un nodo individual.
- Ejecución de un flujo completo.
- Visualización del estado de cada nodo.
- Panel de configuración contextual.
- Panel de resultados de ejecución.
- Minimap.
- Búsqueda de nodos.
- Validación de conexiones.
- Manejo de errores visual.

Cada nodo debe tener entradas, salidas, configuración, validaciones y una implementación real en el motor de ejecución.

El usuario debe poder seleccionar cualquier nodo y configurar sus propiedades sin salir del editor.

## 3.3. Sistema de nodos

Crear una arquitectura extensible de nodos basada en un registro central de tipos de nodos.

Cada nodo debe implementar un contrato común con:

- Identificador único.
- Nombre.
- Categoría.
- Icono.
- Descripción.
- Parámetros configurables.
- Entradas.
- Salidas.
- Validaciones.
- Función de ejecución.
- Manejo de errores.

Organizar los nodos por categorías.

### A. Disparadores (Triggers)

- Manual Trigger.
- Webhook Trigger.
- Schedule Trigger.
- Cron Trigger.
- HTTP Request Trigger.
- Email Trigger.
- Form Trigger.
- Database Trigger.
- Application Event Trigger.

### B. Lógica y condiciones

- IF.
- ELSE.
- Switch.
- Filter.
- Merge.
- Split.
- Loop.
- Iterator.
- Wait.
- Delay.
- Stop Workflow.
- Error Handler.

### C. Datos

- Set Variable.
- Get Variable.
- Transform Data.
- JSON Parser.
- JSON Formatter.
- CSV Parser.
- XML Parser.
- Text Formatter.
- Date Formatter.
- Math Operations.
- Array Operations.
- Data Mapping.

### D. Integraciones

- HTTP Request.
- REST API.
- GraphQL.
- Webhook.
- WebSocket.
- PostgreSQL.
- MySQL.
- MongoDB.
- Supabase.
- Google Sheets.
- Google Drive.
- Gmail.
- Slack.
- Telegram.
- Discord.
- WhatsApp Business Cloud API.
- Facebook.
- Instagram.
- Microsoft 365.

Las integraciones deben construirse progresivamente. No simular servicios que todavía no tengan conectividad implementada.

### E. Inteligencia artificial

- AI Agent.
- AI Chat Model.
- AI Text Generator.
- AI Classifier.
- AI Summarizer.
- AI Extractor.
- AI Translator.
- AI Embeddings.
- AI Memory.
- AI Tool.
- AI Decision Maker.
- AI Document Processor.

Los agentes deben poder utilizar herramientas y ejecutar acciones mediante permisos explícitos.

### F. Notificaciones

- Send Email.
- Send WhatsApp Message.
- Send Telegram Message.
- Send SMS.
- Send Push Notification.
- Send Webhook Response.

### G. Archivos

- Upload File.
- Download File.
- Read File.
- Generate PDF.
- Generate CSV.
- Generate Excel.
- Process Image.
- Process Document.

# 4. INTELIGENCIA ARTIFICIAL: Matu AI

Este módulo debe ser uno de los principales diferenciadores.

Crear un asistente integrado que permita describir una automatización utilizando lenguaje natural.

Ejemplo:

"Quiero que cuando un cliente complete un formulario, se guarde su información, se envíe un mensaje por WhatsApp, se registre en mi CRM y se notifique al equipo comercial".

La IA debe:

1. Comprender la solicitud.
2. Identificar los pasos necesarios.
3. Seleccionar los nodos disponibles.
4. Generar una estructura de workflow válida.
5. Configurar las conexiones entre nodos.
6. Mostrar una representación visual del flujo.
7. Permitir modificarlo mediante instrucciones.
8. Validar que las configuraciones sean correctas.
9. Solicitar credenciales cuando sean necesarias.
10. Permitir ejecutar una prueba antes de activar.

La IA no debe inventar integraciones ni asegurar que un flujo funciona sin haberlo validado.

Agregar un chat contextual dentro del editor.

Ejemplos de instrucciones:

- "Agrega una condición para clientes que deban más de $500.000".
- "Si el correo falla, intenta enviarlo nuevamente".
- "Agrega un retraso de 10 minutos".
- "Explícame qué hace este flujo".
- "Optimiza esta automatización".
- "Encuentra posibles errores".

# 5. MOTOR DE EJECUCIÓN

Esta es una parte crítica.

Desarrollar un motor backend que interprete y ejecute los workflows guardados.

No ejecutar las automatizaciones únicamente desde el navegador.

Características:

- Ejecución en segundo plano.
- Cola de trabajos.
- Ejecución secuencial y paralela.
- Control de dependencias entre nodos.
- Reintentos configurables.
- Timeouts.
- Manejo de errores.
- Logs detallados.
- Cancelación de ejecuciones.
- Control de concurrencia.
- Ejecución programada.
- Ejecuciones independientes.
- Persistencia de resultados.
- Recuperación de trabajos pendientes.
- Prevención de ejecuciones duplicadas.
- Idempotencia cuando corresponda.

Cada ejecución debe contar con:

- ID de ejecución.
- ID del workflow.
- Usuario propietario.
- Fecha de inicio.
- Fecha de finalización.
- Estado.
- Duración.
- Resultado.
- Errores.
- Datos de entrada y salida por nodo.

Estados:

- Pending.
- Running.
- Success.
- Failed.
- Cancelled.
- Waiting.

Implementar un sistema de versiones de workflows para que las ejecuciones en curso no cambien inesperadamente cuando un usuario edite el flujo.

# 6. GESTIÓN DE CREDENCIALES

Crear un administrador centralizado de credenciales.

Debe permitir:

- Guardar API Keys.
- OAuth 2.0.
- Tokens de acceso.
- Refresh Tokens.
- Credenciales de bases de datos.
- Credenciales de servicios externos.

Requisitos de seguridad:

- Cifrado de secretos en reposo.
- Clave maestra fuera de la base de datos.
- Nunca devolver secretos al frontend.
- Ocultar credenciales en logs.
- Permisos por usuario y organización.
- Rotación de claves.
- Auditoría de accesos.
- Separación de secretos por organización.

# 7. WEBHOOKS Y APIs

Crear un sistema completo de webhooks.

Cada automatización podrá generar una URL única para recibir eventos externos.

Ejemplo:

[https://api.matuflow.com/webhooks/identificador](https://api.matuflow.com/webhooks/identificador)

Funciones:

- GET, POST, PUT, PATCH.
- Validación de solicitudes.
- Autenticación por token o firma.
- Respuesta configurable.
- Procesamiento asíncrono.
- Registro de eventos recibidos.
- Protección contra abuso.
- Límites de solicitudes.
- Reintentos cuando corresponda.

Crear una API REST documentada para administrar:

- Workflows.
- Ejecuciones.
- Credenciales.
- Webhooks.
- Usuarios.
- Organizaciones.
- Integraciones.

# 8. MULTIEMPRESA Y MULTIUSUARIO

MatuFlow debe ser una plataforma SaaS multi-tenant.

Cada organización debe tener:

- Usuarios.
- Roles.
- Equipos.
- Automatizaciones.
- Credenciales.
- Integraciones.
- Historial.
- Consumo.
- Facturación.

Roles:

- Owner.
- Administrator.
- Developer.
- Editor.
- Viewer.

Implementar aislamiento estricto de datos entre organizaciones.

# 9. HISTORIAL Y OBSERVABILIDAD

Crear un módulo de ejecuciones donde sea posible:

- Consultar todas las ejecuciones.
- Filtrar por workflow.
- Filtrar por estado.
- Consultar fechas.
- Inspeccionar los nodos ejecutados.
- Consultar entradas y salidas.
- Identificar errores.
- Reintentar ejecuciones.
- Descargar logs.
- Comparar ejecuciones.

Agregar actualizaciones en tiempo real mediante WebSocket o SSE.

# 10. PLANTILLAS Y MARKETPLACE

Crear una biblioteca de automatizaciones listas para utilizar.

Categorías:

- Ventas.
- Marketing.
- Atención al cliente.
- Recursos humanos.
- Finanzas.
- Inventario.
- Comercio electrónico.
- Educación.
- Productividad.
- Inteligencia artificial.

Cada plantilla debe incluir:

- Nombre.
- Descripción.
- Imagen o vista previa.
- Nodos utilizados.
- Aplicaciones necesarias.
- Configuración requerida.
- Autor.
- Categoría.

Preparar un marketplace donde los usuarios puedan compartir, importar y posteriormente comercializar sus automatizaciones.

# 11. GESTIÓN DE PLANES Y MONETIZACIÓN

Construir una arquitectura preparada para diferentes planes:

**Free**

- Automatizaciones limitadas.
- Límite mensual de ejecuciones.
- Integraciones básicas.
- Historial limitado.

**Pro**

- Más ejecuciones.
- Mayor concurrencia.
- Integraciones avanzadas.
- Inteligencia artificial.
- Historial ampliado.

**Business**

- Equipos.
- Automatizaciones compartidas.
- Mayor capacidad.
- Agentes de IA.
- Administración empresarial.

**Enterprise**

- Infraestructura dedicada.
- Límites personalizados.
- Auditoría avanzada.
- Integraciones personalizadas.
- Soporte prioritario.

Todos los límites deben validarse en el backend, no únicamente en la interfaz.

Preparar facturación recurrente y registro de consumo.

# 13. SEGURIDAD

La plataforma debe contemplar:

- Autenticación segura.
- Gestión de sesiones.
- Protección CSRF cuando corresponda.
- Protección XSS.
- Prevención de SQL Injection.
- Rate limiting.
- Validación de entradas.
- Aislamiento multi-tenant.
- Control de permisos.
- Cifrado de credenciales.
- Protección SSRF en solicitudes HTTP.
- Bloqueo de acceso a direcciones privadas y metadatos de infraestructura.
- Límites de memoria y tiempo de ejecución.
- Aislamiento de código ejecutable de usuarios.
- Auditoría de acciones.

Nunca ejecutar código arbitrario de los usuarios directamente dentro del proceso principal del backend.

# 14. EXPERIENCIA DE NAVEGACIÓN

Crear las siguientes secciones:

1. Dashboard.
2. Mis automatizaciones.
3. Editor visual.
4. Plantillas.
5. Integraciones.
6. Credenciales.
7. Ejecuciones.
8. Webhooks.
9. Agentes de IA.
10. Marketplace.
11. Equipos.
12. Uso y consumo.
13. Configuración.
14. Documentación.

Incluir navegación intuitiva y una búsqueda global.

# 15. REGLAS IMPORTANTES DE DESARROLLO

No quiero que construyas un simple prototipo visual.

Quiero software funcional, con arquitectura real.

Reglas:

1. Primero analiza el repositorio y su estado actual.
2. No elimines funcionalidades existentes sin justificación.
3. Diseña la arquitectura antes de implementar.
4. Separa frontend, API, motor y workers.
5. Mantén estricto.
6. No utilices datos falsos para simular funcionalidades terminadas.
7. No crees botones que no hagan nada.
8. No dejes integraciones simuladas como si fueran funcionales.
9. Cada funcionalidad debe tener validación y manejo de errores.
10. Escribe pruebas para el motor de ejecución y los nodos.
11. Documenta cada módulo.
12. Evita archivos gigantes y código duplicado.
13. Implementa logs y observabilidad.
14. Mantén seguridad como requisito desde el comienzo.
15. No sacrifiques arquitectura por velocidad de desarrollo.

# 17. CRITERIOS DE ACEPTACIÓN

La primera versión funcional debe permitir realizar este escenario completo:

1. Un usuario crea una cuenta.
2. Ingresa a su dashboard.
3. Crea una automatización.
4. Agrega un Webhook Trigger.
5. Agrega un nodo Set Variable.
6. Agrega un nodo IF.
7. Agrega un nodo Send Email.
8. Conecta todos los nodos.
9. Configura los parámetros.
10. Guarda el workflow.
11. Activa la automatización.
12. Envía una solicitud real al webhook.
13. El motor procesa los datos.
14. Evalúa la condición.
15. Ejecuta el envío de correo si corresponde.
16. Guarda los resultados.
17. Muestra el estado de cada nodo en tiempo real.
18. Permite consultar el historial.

Este escenario debe funcionar de extremo a extremo.

# 18. INSTRUCCIÓN FINAL

Antes de escribir código, presenta:

- Arquitectura propuesta.
- Estructura de carpetas.
- Modelo de datos.
- Diagrama de componentes.
- Diseño del motor de ejecución.
- Estrategia de seguridad.
- Plan de implementación.

Después comienza a desarrollar el proyecto fase por fase.

No intentes construir todas las funcionalidades en una sola entrega.

Prioriza una primera versión sólida, funcional y comercializable. Cada fase debe quedar implementada, probada y documentada antes de avanzar a la siguiente.

**Tu objetivo no es entregar una demostración. Tu objetivo es construir las bases de un producto SaaS real que MatuByte pueda comercializar, mantener y escalar.**
