# Manual de producción de Aethelyn Software

## Estado de la versión

**Estado LIVE · `v1.0.0` · 3 de diciembre de 2026.** Se desplegó el commit `42acfe701c43abfddb7ba06cf3d78779a35e3c96` del [PR #2](https://github.com/aethelynsoftware-glitch/Page/pull/2).

| Servicio | URL o identificador comprobado |
| --- | --- |
| Frontend | [aethelyn-software.vercel.app](https://aethelyn-software.vercel.app/) · `dpl_EYkDokLytFEGMzgwSBXVZDG8GzE1` |
| API Fly.io | [page-eeev-g.fly.dev](https://page-eeev-g.fly.dev/api/health) · imagen `deployment-01M8YGP7XRZCYAJMNABEVZMRRC` |
| Readiness | [Directa en Fly.io](https://page-eeev-g.fly.dev/api/ready) · [A través de Vercel](https://aethelyn-software.vercel.app/api/ready) |
| GitHub Actions | [CI en main](https://github.com/aethelynsoftware-glitch/Page/actions/runs/47167520755) · [Despliegue de API](https://github.com/aethelynsoftware-glitch/Page/actions/runs/47167701855) |

Se verificaron liveness y readiness con HTTP 200, los cuatro casos del portafolio, el origen CORS exacto, las rutas en escritorio y móvil y los enlaces de WhatsApp. El formulario devolvió HTTP 201 por Vercel y el UUID coincidió con una sola fila de Neon marcada como prueba sintética. Queda pendiente documentar la política de retención y restauración de Neon para la operación continua.

## Arquitectura

```mermaid
flowchart LR
  User[Navegador] -->|HTTPS| Web[Vercel React y CDN]
  Web -->|Rewrite HTTPS /api| API[Fly.io Express]
  API -->|PostgreSQL con TLS| DB[(Neon)]
  Job[Release command de Fly.io] -->|PostgreSQL con TLS| DB
  CI[GitHub Actions] -->|Verificación del candidato| Review[Revisión y promoción manual]
```

Vercel sirve el frontend desde `apps/web/dist`, mantiene la navegación SPA y reenvía `/api` a Fly.io. El frontend usa rutas relativas. La API conserva `GET /api/health`, `GET /api/ready`, `GET /api/case-studies` y `POST /api/inquiries`. Las consultas se guardan en Neon PostgreSQL. El contrato devuelve `confirmation_sent: false`.

## Lanzamiento del panel del 3 de diciembre de 2026

El [PR #4](https://github.com/aethelynsoftware-glitch/Page/pull/4) se fusionó con el commit `e0105e5cf795c67acfd4647e1e28a88a4727a346`. El [CI de main](https://github.com/aethelynsoftware-glitch/Page/actions/runs/47208071736) y [Deploy API](https://github.com/aethelynsoftware-glitch/Page/actions/runs/47208364748) finalizaron correctamente. Fly ejecutó el release command que aplica las migraciones pendientes, incluida `003_admin_auth.sql`.

| Verificación en producción | Resultado |
| --- | --- |
| [Fly.io health](https://page-eeev-g.fly.dev/api/health) | HTTP 200 |
| [Fly.io ready](https://page-eeev-g.fly.dev/api/ready) | HTTP 200 |
| [API administrativa en Fly.io](https://page-eeev-g.fly.dev/api/admin/stats) sin sesión | HTTP 401 |
| [API administrativa a través de Vercel](https://aethelyn-software.vercel.app/api/admin/stats) sin sesión | HTTP 401 |
| [Inicio de sesión en Vercel](https://aethelyn-software.vercel.app/admin/login) | HTTP 404 en la última comprobación. Publicación del frontend pendiente de confirmar. |

El contenedor arranca la API y el alta administrativa queda a cargo del operador. Usa la imagen publicada y los secretos ya cargados en Fly.io.

```bash
fly ssh console -a page-eeev-g -u node -C 'node /app/apps/api/dist/admin/seed.js'
```

La ejecución de la semilla queda pendiente de confirmación. Una vez publicada la versión de Vercel, comprueba `/admin/login`, la cabecera `X-Robots-Tag` y el acceso con la cuenta inicializada.

## Configuración

| Variable | Dónde se usa | Requisito |
| --- | --- | --- |
| `DATABASE_URL` | Fly.io, API y release command | Obligatoria y secreta. Usa el endpoint directo de la rama de Neon autorizada, sin `-pooler`, con TLS `sslmode=verify-full`. El rol de este flujo debe poder aplicar las migraciones de la aplicación. |
| `NODE_ENV` | API | `production` en el contenedor de la API. |
| `PORT` | API | Fly.io fija 8080. Tiene prioridad en producción cuando está presente. |
| `API_PORT` | API y proxy local de Vite | Opcional. Puerto local y valor de respaldo 3000. |
| `API_HOST` | API | Escucha en `0.0.0.0` en producción y en `127.0.0.1` en desarrollo por defecto. |
| `TRUST_PROXY_HOPS` | API | Opcional. Conserva el valor seguro por defecto, 0, hasta verificar el ingreso. Compose usa 1 con Nginx en su red privada. |
| `CORS_ORIGIN` | Fly.io | Origen HTTPS exacto del frontend productivo, sin barra final. Autoriza CORS para ese origen. |
| `FLY_API_ORIGIN` | Configuración de despliegue de Vercel | Origen HTTPS de Fly.io sin ruta, query, fragmento ni credenciales. |
| `API_PROXY_TARGET` | Vite local | Opcional. Destino del proxy local. |
| `POSTGRES_PASSWORD`, `DB_PORT`, `WEB_PORT` | Compose local | Contraseña local y puertos de host. |
| `COMPOSE_PROJECT_NAME` | Compose local y QA | Opcional. Separa imágenes, contenedores y volúmenes de otros proyectos. |

Usa el gestor del proveedor para los valores secretos y verifica TLS y el certificado de Neon. Si separas la identidad de ejecución de la que aplica migraciones, concede `CONNECT` y `USAGE` sobre el destino y limita los permisos de tablas al panel y al sitio. La API usa `SELECT` en `case_studies` y `SELECT` e `INSERT` en `inquiries`. El panel añade actualizaciones y borrado en `inquiries`, CRUD en `case_studies`, lectura y actualización en `admin_users`, inserción, lectura y actualización en `admin_sessions` y `refresh_tokens`, lectura, inserción, actualización y borrado en `admin_login_limits`, e inserción y lectura en `admin_audit_logs`. El trabajo de inicialización necesita insertar en `admin_users`. El release command comparte los secretos de la app de Fly.io. Para separar la identidad propietaria del esquema, ejecuta las migraciones en un trabajo autorizado con su propio entorno antes de sustituir el release command. La API aplica un timeout de conexión de 3 segundos y un timeout de sentencia de 10 segundos.

El rewrite mantiene las peticiones del navegador en el mismo origen. Verifica también que el ingreso directo a Fly.io autoriza CORS solo para el dominio productivo de Vercel. Comprueba la identificación de IP tanto en Vercel → Fly.io como en el acceso directo antes de cambiar la confianza de Express en cabeceras de reenvío. El límite de diez consultas por IP cada quince minutos usa memoria por instancia. Configura un límite compartido antes de depender del mismo umbral con varias réplicas.

### Variables del panel `/admin`

| Variable | Dónde se usa | Requisito |
| --- | --- | --- |
| `ADMIN_EMAIL` | Secretos de Fly.io para inicializar la cuenta | Correo válido de la cuenta administrativa. El comando lo normaliza. |
| `ADMIN_INITIAL_PASSWORD` | Secretos de Fly.io para inicializar la cuenta | Contraseña temporal de al menos 12 caracteres y hasta 72 bytes UTF-8. Retírala después de confirmar la activación. |
| `JWT_SECRET` | Secretos de Fly.io | Clave aleatoria de al menos 32 bytes para firmar JWT de acceso y derivar CSRF. |
| `JWT_REFRESH_SECRET` | Secretos de Fly.io | Clave aleatoria de al menos 32 bytes para el HMAC de los tokens de renovación. |
| `AUDIT_IP_HMAC_SECRET` | Secretos de Fly.io | Clave aleatoria de al menos 32 bytes para el HMAC de las IP de auditoría y las claves del limitador. |
| `TOTP_ENCRYPTION_KEY` | Secretos de Fly.io | Obligatoria con TOTP. Usa 32 bytes aleatorios expresados como 64 caracteres hexadecimales. Consérvala mientras existan cuentas que usen ese cifrado. |
| `ADMIN_TOTP_SECRET` | Secretos de Fly.io para el alta de TOTP | Opcional. Secreto Base32 aleatorio de 32 a 64 caracteres, provisionado también en el autenticador. Retíralo tras completar y verificar el alta. |
| `ADMIN_ORIGIN` | Entorno de ejecución de Fly.io | Origen HTTPS exacto del frontend autorizado, sin ruta ni barra final. Cada entorno aislado tiene su propio origen. |
| `ADMIN_PROXY_SECRET` | Secretos de Fly.io y variable sensible de Vercel | El mismo valor aleatorio de al menos 32 bytes en ambos lados del mismo entorno. Usa valores distintos entre preview y producción. Vercel lo usa en el middleware de rutas del panel. |
| `ADMIN_TRUST_PROXY` | Entorno de ejecución de Fly.io | El modo `fly` se activa automáticamente en producción de Fly.io con `FLY_APP_NAME`. Reserva `development` para los entornos locales de confianza. |

Genera por separado `JWT_SECRET`, `JWT_REFRESH_SECRET`, `AUDIT_IP_HMAC_SECRET` y `ADMIN_PROXY_SECRET`. Usa los gestores de secretos del proveedor y evita copiar valores a Git, chats, logs o argumentos visibles. El workflow `Deploy API` usa `FLY_API_TOKEN` desde GitHub Actions para publicar el candidato de `main`. [Secretos de Fly.io](https://docs.fly.io/apps/secrets) · [Variables sensibles de Vercel](https://vercel.com/docs/environment-variables/sensitive-environment-variables)

El navegador llama al mismo dominio mediante `/api/auth/*` y `/api/admin/*`. El middleware de Vercel firma la IP que obtiene de `X-Vercel-Forwarded-For` o del primer valor válido de `X-Forwarded-For`. Fly acepta esa atribución cuando identifica su edge y la firma coincide dentro de la ventana de un minuto. Para acceso directo, o si falta la firma válida, usa `Fly-Client-IP` y después la IP del socket. El límite administrativo persiste en PostgreSQL y admite hasta cinco intentos por IP cada quince minutos, con un bloqueo adicional por cuenta. Auditoría y limitador derivan valores HMAC distintos de la IP. [Cabeceras de Vercel](https://vercel.com/docs/headers/request-headers) · [Cabeceras de Fly.io](https://docs.fly.io/networking/request-headers)

## Preparación y promoción

1. Verifica el repositorio y los proveedores. Confirma los disparadores de Vercel, Fly.io y GitHub antes de subir una rama, abrir un PR, fusionar o etiquetar. Desactiva las promociones automáticas de producción mientras se valida el flujo. Protege `main` con PR, checks requeridos, resolución de conversaciones y bloqueo de force-push y borrado. Asegura una vía de revisión viable para los mantenedores.
2. En CI, exige instalación reproducible, lint, tipos, tests, build, auditorías de dependencias y secretos, Compose e integración con PostgreSQL efímero. Revisa el resultado del commit candidato y el diff de infraestructura. Usa un entorno `production` de GitHub protegido si se automatiza la promoción. Entrega credenciales únicamente a ejecuciones aprobadas.
3. Comprueba el proyecto, la rama y el rol de Neon. Verifica el período de restauración, genera un backup cuando corresponda y ensaya una restauración separada. Comprueba destino, backup, compatibilidad con la versión anterior y SHA antes de ejecutar la migración.
4. Configura `DATABASE_URL` en el gestor de secretos de Fly.io. Tras un push a `main`, GitHub Actions despliega el SHA exacto que superó CI mediante `flyctl deploy --local-only -a page-eeev-g`, con `FLY_API_TOKEN` de GitHub Actions. Antes de actualizar las máquinas, Fly.io ejecuta `node apps/api/dist/db/migrate.js`. Verifica el código de salida, `schema_migrations` y los cuatro ejemplos del portafolio. La migración SQL carga los ejemplos de forma idempotente y revierte la transacción si falla.
5. El runner de GitHub construye el target final `api`. Fly.io usa HTTPS, 512 MB por máquina, el puerto interno 8080 y `GET /api/health` como comprobación de vida. Comprueba también `GET /api/ready` y `GET /api/case-studies` tras el arranque. El escalado automático permite detener todas las máquinas inactivas, por lo que la primera petición puede necesitar esperar al arranque.
6. En Vercel, usa la raíz del monorepo para resolver los workspaces de npm, Node.js 22 y la salida `apps/web/dist`. Configura `FLY_API_ORIGIN=https://page-eeev-g.fly.dev` al compilar `vercel.ts`. Si el proceso de carga requiere JSON, genera `vercel.json` desde esa configuración y úsalo como único archivo de configuración en el paquete de fuentes. Incluye `proxy.ts` en ambos casos. Configura `CORS_ORIGIN=https://aethelyn-software.vercel.app` en Fly.io y vuelve a verificar el proxy y CORS.
7. Realiza la promoción autorizada. Registra SHA, PR, método de merge, resultado CI, etiqueta, URLs, certificados y los dos identificadores de despliegue. Crea la etiqueta una sola vez y solo para el SHA aprobado en `main`. Documenta qué automatización, si existe, observa la etiqueta.

### Activación del panel

1. Verifica el CI del SHA de `feat/secure-admin-panel` y prueba la cadena real Vercel → Fly en una preview autorizada con una app de Fly y una rama de Neon aisladas. Usa datos sintéticos y el origen exacto de la preview. Confirma la atribución con dos redes de salida distintas y comprueba que generan valores HMAC y límites independientes aunque compartan el proxy. Verifica también el tráfico directo a Fly mediante el fallback documentado.
2. Espera la autorización explícita de producción antes de fusionar o aplicar cambios a sus recursos. Tras la autorización, prepara los secretos de Fly para la publicación aprobada y configura la variable sensible `ADMIN_PROXY_SECRET` en el entorno Production de Vercel. Fly admite `--stage` para preparar secretos hasta el siguiente despliegue. [Preparación de secretos de Fly.io](https://docs.fly.io/flyctl/cmd/fly_secrets_set)
3. Fusiona el SHA aprobado bajo los controles de `main`. Comprueba en GitHub Actions que `Deploy API` verificó el SHA vigente, que se aplicó `003_admin_auth.sql` y que `/api/health` y `/api/ready` devuelven HTTP 200.
4. Una vez aplicada la migración, inicializa la cuenta dentro de la imagen publicada. Ejecuta `fly ssh console -a page-eeev-g -u node -C 'node /app/apps/api/dist/admin/seed.js'` desde un acceso autorizado a Fly. El comando usa los secretos de la máquina. Desde un checkout autorizado con dependencias de desarrollo, el equivalente es `npm run admin:seed`. Volver a ejecutar el seed para el mismo correo cambia la contraseña y revoca las sesiones de esa cuenta. [Consola de Fly.io](https://docs.fly.io/flyctl/cmd/fly_ssh_console)
5. Publica el frontend aprobado de Vercel con `FLY_API_ORIGIN` y el middleware `proxy.ts` del mismo candidato. Verifica `/admin/login`, la sesión y las cabeceras de las rutas de administración. Cambia la contraseña temporal. Después del alta, retira `ADMIN_INITIAL_PASSWORD` y, si se usó, `ADMIN_TOTP_SECRET` coordinando la actualización de las máquinas. Conserva `TOTP_ENCRYPTION_KEY` mientras la cuenta use TOTP.

## Pruebas y monitorización

Verifica `/api/health` y `/api/ready` a través del frontend y confirma una lista válida y bilingüe en `/api/case-studies`. Con autorización, registra un contacto sintético, comprueba HTTP 201, el UUID y la persistencia del registro exacto. El readiness comprueba lecturas. La prueba de contacto comprueba también el permiso de escritura.

Prueba navegación directa y recarga en Inicio, Nosotros, Servicios, Soluciones, Desarrollo móvil, Portafolio y Contacto. Verifica el cambio de idioma, el menú móvil, fuentes, recursos de marca y un 404 de imagen inexistente. Revisa consola, errores HTTP, TLS y cabeceras. Comprueba el enlace `https://wa.me/59177897724` sin abrir una conversación ni enviar mensajes.

En el entorno aislado, comprueba `401` al consultar la API administrativa sin sesión, `403` al mutar sin CSRF y `429` al superar el límite de login. Comprueba en el navegador las cookies `HttpOnly`, `Secure` y `SameSite=Strict`, las cabeceras `Cache-Control: no-store`, CSP y `X-Robots-Tag`, y que una consulta con texto que parece HTML se presenta como texto. Verifica que el portafolio público excluye borradores y que las acciones administrativas aparecen en auditoría. Usa la revocación global solo con cuentas de prueba durante esta validación.

En local o CI, usa `ADMIN_INTEGRATION_DATABASE_URL` para apuntar a un PostgreSQL efímero en loopback con permiso para crear un esquema de pruebas. Después de `npm run build`, ejecuta `node --experimental-strip-types --test apps/api/test/admin-*.integration.mjs`. La prueba de navegador usa Chrome y permite elegir un binario local con `ADMIN_TEST_BROWSER_BIN`.

Monitoriza por separado liveness y readiness, tasa de 5xx, latencia, CPU, memoria, conexiones a PostgreSQL, migraciones fallidas y errores de contacto. Configura alertas y asigna responsables antes de promover. En un incidente, registra el momento del cambio, SHA, proveedor y alcance. Usa logs sin credenciales ni contenido de consultas. Revoca y rota cualquier credencial expuesta en el proveedor y verifica que los consumidores usen la nueva versión.

## Recuperación

- **Frontend.** En Vercel, selecciona un despliegue anterior sano en el panel del proyecto y usa la acción de rollback disponible para el plan. Verifica de nuevo el rewrite, la versión servida, las rutas, el formulario y el estado de CI.
- **API.** En Fly.io, identifica la imagen de un despliegue sano y vuelve a desplegarla con `fly deploy --image` y la configuración correspondiente a esa versión. Comprueba antes la compatibilidad con el esquema y el efecto del release command. Comprueba después readiness y la escritura del contacto sintético autorizado.
- **Configuración.** Restaura por separado el último ajuste validado del proveedor, incluyendo origen de API, bindings, red y dominio. Corrige primero cualquier secreto comprometido. Confirma qué versión del runtime recibió el cambio.
- **Base de datos.** Ensaya primero una restauración a otra base. Verifica filas, permisos, migraciones y contactos posteriores al punto de recuperación. Usa recuperación a un punto en el tiempo o reconciliación explícita para los contactos más recientes. Evita revertir automáticamente el esquema durante un rollback de aplicación.

En Neon, verifica la ventana de restauración y ensaya la recuperación en otra rama antes de cambiar el destino productivo. Para copias lógicas autorizadas, usa una conexión directa, sin pooler, con `pg_dump -Fc` y restaura con `pg_restore --exit-on-error --no-owner --no-privileges` en una base separada. Proporciona la conexión mediante el gestor de secretos y restablece los permisos tras restaurar. Registra frecuencia, retención, cifrado, RPO y RTO del plan contratado. Asigna al responsable de base de datos la prueba periódica de restauración y al responsable de release la decisión de conmutación.

Para un dominio personalizado, añade el dominio real en Vercel, aplica solo los registros DNS que indique el proyecto y conserva los registros de correo. Verifica la propagación, la emisión y renovación del certificado y HTTPS antes de habilitar HSTS. Actualiza `CORS_ORIGIN` al dominio canónico que quedará en producción.
