# Manual de producción de Aethelyn Software

## Estado de la versión

La versión objetivo es `v1.0.0-production`. El punto de partida auditado es `6b9060716bd9d16b4c1fb33605636ba8ea0ff801`. Registra el SHA de `main` que apruebe CI, el PR, la etiqueta y los identificadores de despliegue antes de promover la versión. Las URLs de Vercel, Railway y el dominio personalizado quedan pendientes de provisionamiento y verificación. Los costes dependen del plan, región, almacenamiento y tráfico elegidos. El responsable de infraestructura debe comprobarlos antes de crear recursos.

## Arquitectura

```mermaid
flowchart LR
  User[Navegador] -->|HTTPS| Web[Vercel React y CDN]
  Web -->|Rewrite HTTPS /api| API[Railway Express]
  API -->|Red privada| DB[(Railway PostgreSQL)]
  Job[Migraciones autorizadas] -->|Red privada| DB
  CI[GitHub Actions] -->|Verificación del candidato| Review[Revisión y promoción manual]
```

Vercel sirve el frontend desde `apps/web/dist`, mantiene la navegación SPA y reenvía `/api` a Railway. El frontend usa rutas relativas. La API conserva `GET /api/health`, `GET /api/ready`, `GET /api/case-studies` y `POST /api/inquiries`. Las consultas se guardan en PostgreSQL. El contrato devuelve `confirmation_sent: false`.

## Configuración

| Variable | Dónde se usa | Requisito |
| --- | --- | --- |
| `DATABASE_URL` | API y ejecución de migraciones | Obligatoria y secreta. Usa una referencia privada diferente para cada rol. |
| `NODE_ENV` | API | `production` en el contenedor de la API. |
| `PORT` | API | Puerto asignado por Railway y prioridad en producción cuando está presente. |
| `API_PORT` | API y proxy local de Vite | Opcional. Puerto local y valor de respaldo 3000. |
| `API_HOST` | API | Escucha en `0.0.0.0` en producción y en `127.0.0.1` en desarrollo por defecto. |
| `TRUST_PROXY_HOPS` | API | Opcional. Conserva el valor seguro por defecto, 0, hasta verificar el ingreso. Compose usa 1 con Nginx en su red privada. |
| `RAILWAY_API_ORIGIN` | Configuración de despliegue de Vercel | Origen HTTPS real de Railway sin ruta, query, fragmento ni credenciales. |
| `API_PROXY_TARGET` | Vite local | Opcional. Destino del proxy local. |
| `POSTGRES_PASSWORD`, `DB_PORT`, `WEB_PORT` | Compose local | Contraseña local y puertos de host. PostgreSQL productivo se configura mediante Railway. |
| `COMPOSE_PROJECT_NAME` | Compose local y QA | Opcional. Separa imágenes, contenedores y volúmenes de otros proyectos. |

Usa el gestor del proveedor para los valores secretos. Mantén PostgreSQL en red privada y verifica el modo TLS y la validación de certificados que aplique al servicio provisionado. La API necesita `CONNECT`, `USAGE`, `SELECT` e `INSERT` en `inquiries` y `SELECT` en `case_studies`. Usa una identidad propietaria del esquema para las migraciones. La API aplica un timeout de conexión de 3 segundos y un timeout de sentencia de 10 segundos.

Con el rewrite del mismo origen el navegador no requiere cabeceras CORS. Antes de autorizar tráfico, comprueba la identificación de IP en Vercel → Railway y el acceso directo a Railway, incluyendo la confianza efectiva en cabeceras de reenvío. Conserva el límite de diez consultas por IP cada quince minutos. La memoria del proceso limita por instancia. Valida una sola réplica inicialmente y configura un límite compartido en el ingreso antes de depender del mismo umbral con varias réplicas.

## Preparación y promoción

1. Verifica el repositorio y los proveedores. Confirma los disparadores de Vercel, Railway y GitHub antes de subir una rama, abrir un PR, fusionar o etiquetar. Desactiva las promociones automáticas de producción mientras se valida el flujo. Protege `main` con PR, checks requeridos, resolución de conversaciones y bloqueo de force-push y borrado. Asegura una vía de revisión viable para los mantenedores.
2. En CI, exige instalación reproducible, lint, tipos, tests, build, auditorías de dependencias y secretos, Compose e integración con PostgreSQL efímero. Revisa el resultado del commit candidato y el diff de infraestructura. Usa un entorno `production` de GitHub protegido si se automatiza la promoción. Entrega credenciales únicamente a ejecuciones aprobadas.
3. Tras autorización explícita, configura el servicio de PostgreSQL, los roles, los backups y la red privada. Ensaya una restauración separada. Comprueba destino, backup, compatibilidad con la versión anterior y SHA antes de autorizar la migración.
4. En Railway, configura el servicio privado de migraciones con la raíz del repositorio y `/infra/railway.migrate.toml`. Desactiva su autodespliegue y deja el servicio sin dominio público. Ejecuta el mismo SHA previsto para la API. Railway ejecuta `node apps/api/dist/db/migrate.js` con la identidad de migración y sin reinicio automático. Comprueba el código de salida, `schema_migrations` y los cuatro ejemplos del portafolio. La ejecución repetida es idempotente. Un error revierte la transacción. Para cambios futuros usa una migración compatible con ambas versiones antes de eliminar columnas o contratos.
5. En el servicio API de Railway, usa la raíz del repositorio y `/railway.toml` con la identidad de ejecución. Desactiva el autodespliegue y confirma que Docker construye el target final `api`. Railway espera hasta 120 segundos a que responda `/api/ready`. Comprueba el candidato con una réplica y obtén su origen HTTPS real.
6. En Vercel, usa la raíz del monorepo, Node.js 22, npm y la salida `apps/web/dist`. Configura `RAILWAY_API_ORIGIN` con el destino de la API aprobado en el entorno de Vercel que corresponda. Para ejecutar el CLI, exporta el mismo valor en el proceso local antes de `vercel build` o `vercel deploy`, incluida la variante precompilada. El CLI compila `vercel.ts` antes de leer la configuración del proyecto. Valida el frontend de verificación antes de promoverlo. Conserva el despliegue anterior de ambos proveedores.
7. Realiza la promoción autorizada. Registra SHA, PR, método de merge, resultado CI, etiqueta, URLs, certificados y los dos identificadores de despliegue. Crea la etiqueta una sola vez y solo para el SHA aprobado en `main`. Documenta qué automatización, si existe, observa la etiqueta.

## Pruebas y monitorización

Verifica `/api/health` y `/api/ready` a través del frontend y confirma una lista válida y bilingüe en `/api/case-studies`. Con autorización, registra un contacto sintético, comprueba HTTP 201, el UUID y la persistencia del registro exacto. El readiness comprueba lecturas. La prueba de contacto comprueba también el permiso de escritura.

Prueba navegación directa y recarga en Inicio, Nosotros, Servicios, Soluciones, Desarrollo móvil, Portafolio y Contacto. Verifica el cambio de idioma, el menú móvil, fuentes, recursos de marca y un 404 de imagen inexistente. Revisa consola, errores HTTP, TLS y cabeceras. Comprueba el enlace `https://wa.me/59177897724` sin abrir una conversación ni enviar mensajes.

Monitoriza por separado liveness y readiness, tasa de 5xx, latencia, CPU, memoria, conexiones a PostgreSQL, migraciones fallidas y errores de contacto. Configura alertas y asigna responsables antes de promover. En un incidente, registra el momento del cambio, SHA, proveedor y alcance. Usa logs sin credenciales ni contenido de consultas. Revoca y rota cualquier credencial expuesta en el proveedor y verifica que los consumidores usen la nueva versión.

## Recuperación

- **Frontend.** En Vercel, selecciona un despliegue anterior sano en el panel del proyecto y usa la acción de rollback disponible para el plan. Verifica de nuevo el rewrite, la versión servida, las rutas, el formulario y el estado de CI.
- **API.** En Railway, recupera un despliegue anterior aprobado desde el historial del servicio según los controles disponibles de la cuenta. Comprueba antes la compatibilidad con el esquema actual y después la readiness y la escritura de un contacto sintético autorizado.
- **Configuración.** Restaura por separado el último ajuste validado del proveedor, incluyendo origen de API, bindings, red y dominio. Corrige primero cualquier secreto comprometido. Confirma qué versión del runtime recibió el cambio.
- **Base de datos.** Ensaya primero una restauración a otra base. Verifica filas, permisos, migraciones y contactos posteriores al punto de recuperación. Usa recuperación a un punto en el tiempo o reconciliación explícita para los contactos más recientes. Evita revertir automáticamente el esquema durante un rollback de aplicación.

Para copias lógicas autorizadas, usa `pg_dump -Fc` y restaura con `pg_restore --exit-on-error --no-owner --no-privileges` en una base separada. Proporciona la conexión mediante el gestor de secretos y restablece los permisos tras restaurar. Registra frecuencia, retención, cifrado, RPO y RTO del plan contratado. Asigna al responsable de base de datos la prueba periódica de restauración y al responsable de release la decisión de conmutación.

Para un dominio personalizado, añade el dominio real en Vercel, aplica solo los registros DNS que indique el proyecto y conserva los registros de correo. Verifica la propagación, la emisión y renovación del certificado y HTTPS antes de habilitar HSTS en una política adecuada al dominio. La API pública utilizada por el rewrite conserva un origen distinto. PostgreSQL permanece privado.
