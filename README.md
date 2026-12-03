# Aethelyn Software

Sitio corporativo bilingüe con cinco rutas públicas y un formulario de contacto que guarda las consultas en PostgreSQL.

| Ubicación | Responsabilidad |
| --- | --- |
| `apps/web` | React, TypeScript, Vite y Tailwind CSS. Contiene las páginas, los textos en español e inglés y los recursos de marca. |
| `apps/api` | Express y TypeScript. Valida y registra consultas. Contiene el repositorio PostgreSQL y las migraciones SQL. |
| `packages/shared` | Esquemas Zod, tipos y constantes del contrato entre navegador y API. |
| `infra/nginx.conf` | Sirve la aplicación y dirige `/api/` al backend en el mismo origen. |

## Ejecutar con Docker

Con Docker y el complemento Compose, ejecuta desde la raíz:

```sh
docker compose up --build --detach --wait
```

Abre [el sitio local](http://127.0.0.1:8080). Compose levanta PostgreSQL, aplica las migraciones y comprueba que la API pueda consultar la base antes de iniciar la web. `docker compose down` detiene los servicios y conserva el volumen de datos. `WEB_PORT` y `DB_PORT` permiten cambiar los puertos locales.

Si el puerto `5432` ya está ocupado, asigna otro puerto para PostgreSQL:

```sh
DB_PORT=55433 docker compose up --build --detach --wait
```

La web seguirá disponible en `http://127.0.0.1:8080`. Si también está ocupado el puerto `8080`, puedes cambiar ambos; en este ejemplo abre `http://127.0.0.1:8081`:

```sh
DB_PORT=55433 WEB_PORT=8081 docker compose up --build --detach --wait
```

Usa los mismos valores de `DB_PORT` y `WEB_PORT` al ejecutar `docker compose down`, o guárdalos en el archivo `.env` de la raíz para no repetirlos.

## Desarrollo con recarga automática

Usa Node.js 22.12 o posterior, npm y Docker para PostgreSQL. Copia `.env.example` a `.env`. Si cambias las credenciales o el puerto de PostgreSQL, actualiza también `DATABASE_URL`.

```sh
npm ci
docker compose up -d --wait db
npm run db:migrate
```

Ejecuta en terminales separadas:

```sh
npm run dev:api
npm run dev
```

Vite sirve el frontend en [localhost:5173](http://localhost:5173) y reenvía `/api` al puerto de la API. Reinicia los procesos de desarrollo cuando cambies el esquema compartido para que ambos consuman la versión recién compilada.

## API

| Método y ruta | Comportamiento |
| --- | --- |
| `GET /api/health` | Comprueba que el proceso HTTP responde. |
| `GET /api/ready` | Devuelve `200` si puede leer el portafolio y la tabla de consultas, o `503` si la base o el esquema no están disponibles. |
| `GET /api/case-studies` | Lista las demostraciones bilingües del portafolio, agrupables por línea de servicio. La migración `002_case_studies.sql` carga los ejemplos iniciales. |
| `POST /api/inquiries` | Acepta JSON con `name`, `email` y `message`. `company`, `service` y `budget` son opcionales. Devuelve `201` con el identificador de una consulta registrada. |

El portafolio público está en `/work`. El enlace `/case-studies` también lleva al portafolio. Los registros iniciales son demostraciones de capacidades de Aethelyn.

La API limita el formulario a diez intentos por dirección IP cada quince minutos por instancia. El sitio confirma el registro en pantalla. El contrato conserva el campo `confirmation_sent` con valor `false` porque esta implementación guarda la consulta sin enviar correo.

Las consultas se revisan desde una conexión autorizada a PostgreSQL. Para revisar la actividad reciente en el entorno local:

```sh
docker compose exec db psql -U aethelyn -d aethelyn \
  -c 'SELECT id, created_at, service FROM inquiries ORDER BY created_at DESC LIMIT 20;'
```

## Verificación y despliegue

```sh
npm run lint
npm run typecheck
npm test
npm run build
docker compose config --quiet
```

La compilación web queda en `apps/web/dist`. El Dockerfile produce dos imágenes con los destinos `web` y `api`. En un despliegue, inyecta `DATABASE_URL` mediante el gestor de secretos, ejecuta `node apps/api/dist/db/migrate.js` con credenciales de migración y espera a que `/api/ready` responda antes de habilitar tráfico. La cuenta de la API requiere `SELECT` e `INSERT` en `inquiries` y `SELECT` en `case_studies`. Configura TLS en el punto de entrada y mantén PostgreSQL y la API en la red privada.

La configuración de Nginx incluida se dirige a `api:3000` en la red de Compose y pasa una sola dirección de cliente a Express. Si usas otro ingreso, adapta el proxy y `TRUST_PROXY_HOPS` a la topología real. Con varias réplicas, aplica el límite compartido en el ingreso si necesitas mantener el mismo máximo por IP.

### Despliegue en Vercel

`vercel.json` configura dos servicios: `api` (Express) y `web` (Vite). El rewrite público `/api/(.*)` dirige las llamadas del navegador a la API; el rewrite final `/(.*)` dirige el resto a la web. Ambos servicios construyen desde el workspace npm de la raíz para incluir `packages/shared`. La API no llama a otro servicio de la aplicación, por lo que no necesita un binding.

Configura `DATABASE_URL` como variable de entorno de Vercel para la API y aplica las migraciones a la base de datos antes de enviar tráfico. Ajusta también `TRUST_PROXY_HOPS` a la topología del ingreso para que Express identifique correctamente la IP cliente al aplicar el límite de consultas. La base de datos PostgreSQL debe ser accesible desde Vercel; no forma parte de estos servicios.

La copia recuperada queda en el primer commit como referencia. Los compilados se regeneran durante la construcción y están excluidos del árbol de trabajo versionado.

## Privacidad antes de publicar

Los archivos `.env`, claves privadas, bases de datos locales, copias y registros están excluidos por `.gitignore`. `.env.example` contiene únicamente valores de ejemplo para desarrollo local; nunca guardes credenciales reales en él ni en el código del navegador. Usa un gestor de secretos para producción.

Antes de hacer push, revisa `git status` y los cambios preparados con `git diff --cached`. Git sigue incluyendo archivos que ya estaban versionados aunque después se añadan a `.gitignore`, y un secreto eliminado del último commit puede seguir en el historial. Si alguna credencial real se subió o quedó en un commit, revócala o rótala y revisa el historial antes de publicarlo.

El acceso de colaboradores se administra en GitHub, en la configuración de acceso del repositorio. Un repositorio privado limita quién puede verlo; verifica también las invitaciones pendientes y los permisos de equipos u organizaciones. La autoría de los commits no controla el acceso.
