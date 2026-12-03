# Manual de producción de Aethelyn Software

## Estado de la versión

**Estado de `v1.0.0`.** Pendiente de promoción y verificación en vivo. Registra aquí el SHA de `main`, el PR, la etiqueta, la fecha de lanzamiento, las URLs verificadas y los identificadores de despliegue al completar el procedimiento. GitHub registró un despliegue automático de `main` hacia la aplicación Fly.io `page-eeev-g`. Verifica el origen realmente asignado y controla ese disparador antes del merge. Confirma las tarifas del plan, región, almacenamiento y tráfico antes de crear recursos.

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

Usa el gestor del proveedor para los valores secretos y verifica TLS y el certificado de Neon. Una identidad de ejecución aislada solo necesitaría `CONNECT`, `USAGE`, `SELECT` e `INSERT` en `inquiries` y `SELECT` en `case_studies`. El release command comparte los secretos de la app de Fly.io. Limita ese rol al esquema de Aethelyn. Para separar la identidad propietaria del esquema, ejecuta un trabajo de migración autorizado con su propio entorno y selecciona esa estrategia antes de sustituir el release command. La API aplica un timeout de conexión de 3 segundos y un timeout de sentencia de 10 segundos.

El rewrite mantiene las peticiones del navegador en el mismo origen. Verifica también que el ingreso directo a Fly.io autoriza CORS solo para el dominio productivo de Vercel. Comprueba la identificación de IP tanto en Vercel → Fly.io como en el acceso directo antes de cambiar la confianza de Express en cabeceras de reenvío. El límite de diez consultas por IP cada quince minutos usa memoria por instancia. Configura un límite compartido antes de depender del mismo umbral con varias réplicas.

## Preparación y promoción

1. Verifica el repositorio y los proveedores. Confirma los disparadores de Vercel, Fly.io y GitHub antes de subir una rama, abrir un PR, fusionar o etiquetar. Desactiva las promociones automáticas de producción mientras se valida el flujo. Protege `main` con PR, checks requeridos, resolución de conversaciones y bloqueo de force-push y borrado. Asegura una vía de revisión viable para los mantenedores.
2. En CI, exige instalación reproducible, lint, tipos, tests, build, auditorías de dependencias y secretos, Compose e integración con PostgreSQL efímero. Revisa el resultado del commit candidato y el diff de infraestructura. Usa un entorno `production` de GitHub protegido si se automatiza la promoción. Entrega credenciales únicamente a ejecuciones aprobadas.
3. Comprueba el proyecto, la rama y el rol de Neon. Verifica el período de restauración, genera un backup cuando corresponda y ensaya una restauración separada. Comprueba destino, backup, compatibilidad con la versión anterior y SHA antes de ejecutar la migración.
4. Desde la raíz del repo, guarda `DATABASE_URL` en Fly.io mediante `fly secrets import --stage` con la entrada del gestor seguro. Usa `fly deploy --config fly.toml` con el SHA autorizado. Antes de actualizar las máquinas, Fly.io ejecuta `node apps/api/dist/db/migrate.js`. Verifica el código de salida, `schema_migrations` y los cuatro ejemplos del portafolio. La migración SQL carga los ejemplos de forma idempotente y revierte la transacción si falla.
5. Confirma que Fly.io construye el target final `api` y usa HTTPS, puerto interno 8080 y `GET /api/health` como comprobación de vida. Comprueba también `GET /api/ready` y `GET /api/case-studies` tras el arranque. El escalado automático permite detener todas las máquinas inactivas, por lo que la primera petición puede necesitar esperar al arranque.
6. En Vercel, vincula el proyecto con la raíz del monorepo, Node.js 22, npm y la salida `apps/web/dist`. Configura `FLY_API_ORIGIN` con el origen HTTPS aprobado. Exporta el mismo valor para el CLI local antes de ejecutar `vercel build` o `vercel deploy`, porque el CLI compila `vercel.ts` antes de leer la configuración remota. Guarda el dominio productivo exacto de Vercel en el secreto `CORS_ORIGIN` de Fly.io. Valida el frontend de verificación, la versión productiva y las cabeceras CORS antes de cerrar el lanzamiento.
7. Realiza la promoción autorizada. Registra SHA, PR, método de merge, resultado CI, etiqueta, URLs, certificados y los dos identificadores de despliegue. Crea la etiqueta una sola vez y solo para el SHA aprobado en `main`. Documenta qué automatización, si existe, observa la etiqueta.

## Pruebas y monitorización

Verifica `/api/health` y `/api/ready` a través del frontend y confirma una lista válida y bilingüe en `/api/case-studies`. Con autorización, registra un contacto sintético, comprueba HTTP 201, el UUID y la persistencia del registro exacto. El readiness comprueba lecturas. La prueba de contacto comprueba también el permiso de escritura.

Prueba navegación directa y recarga en Inicio, Nosotros, Servicios, Soluciones, Desarrollo móvil, Portafolio y Contacto. Verifica el cambio de idioma, el menú móvil, fuentes, recursos de marca y un 404 de imagen inexistente. Revisa consola, errores HTTP, TLS y cabeceras. Comprueba el enlace `https://wa.me/59177897724` sin abrir una conversación ni enviar mensajes.

Monitoriza por separado liveness y readiness, tasa de 5xx, latencia, CPU, memoria, conexiones a PostgreSQL, migraciones fallidas y errores de contacto. Configura alertas y asigna responsables antes de promover. En un incidente, registra el momento del cambio, SHA, proveedor y alcance. Usa logs sin credenciales ni contenido de consultas. Revoca y rota cualquier credencial expuesta en el proveedor y verifica que los consumidores usen la nueva versión.

## Recuperación

- **Frontend.** En Vercel, selecciona un despliegue anterior sano en el panel del proyecto y usa la acción de rollback disponible para el plan. Verifica de nuevo el rewrite, la versión servida, las rutas, el formulario y el estado de CI.
- **API.** En Fly.io, identifica la imagen de un despliegue sano y vuelve a desplegarla con `fly deploy --image` y la configuración correspondiente a esa versión. Comprueba antes la compatibilidad con el esquema y el efecto del release command. Comprueba después readiness y la escritura del contacto sintético autorizado.
- **Configuración.** Restaura por separado el último ajuste validado del proveedor, incluyendo origen de API, bindings, red y dominio. Corrige primero cualquier secreto comprometido. Confirma qué versión del runtime recibió el cambio.
- **Base de datos.** Ensaya primero una restauración a otra base. Verifica filas, permisos, migraciones y contactos posteriores al punto de recuperación. Usa recuperación a un punto en el tiempo o reconciliación explícita para los contactos más recientes. Evita revertir automáticamente el esquema durante un rollback de aplicación.

En Neon, verifica la ventana de restauración y ensaya la recuperación en otra rama antes de cambiar el destino productivo. Para copias lógicas autorizadas, usa una conexión directa, sin pooler, con `pg_dump -Fc` y restaura con `pg_restore --exit-on-error --no-owner --no-privileges` en una base separada. Proporciona la conexión mediante el gestor de secretos y restablece los permisos tras restaurar. Registra frecuencia, retención, cifrado, RPO y RTO del plan contratado. Asigna al responsable de base de datos la prueba periódica de restauración y al responsable de release la decisión de conmutación.

Para un dominio personalizado, añade el dominio real en Vercel, aplica solo los registros DNS que indique el proyecto y conserva los registros de correo. Verifica la propagación, la emisión y renovación del certificado y HTTPS antes de habilitar HSTS. Actualiza `CORS_ORIGIN` al dominio canónico que quedará en producción.
