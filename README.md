# Aethelyn Software

Copia del frontend publicado en [la vista previa de Emergent](https://aethelyn-services--45uex93t.preview.emergentagent.com/).

| Página | Ruta | Código fuente |
| --- | --- | --- |
| Inicio | `/` | `src/pages/Home.jsx` |
| Servicios | `/services` | `src/pages/Services.jsx` |
| Casos de estudio | `/work` | `src/pages/Work.jsx` |
| Nosotros | `/about` | `src/pages/About.jsx` |
| Contacto | `/contact` | `src/pages/Contact.jsx` |

El código React y los CSS originales se recuperaron del mapa de código fuente publicado. También se incluyen los componentes compartidos, el contenido en español e inglés, las imágenes, las fuentes y el favicon. La carpeta `publicacion/` conserva el JavaScript servido por Emergent y su mapa.

## Ver la copia local

Desde la carpeta `Aethelyn-Software`, ejecuta lo siguiente y visita [http://localhost:8000](http://localhost:8000).

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

En Windows, puedes usar `py` en lugar de `python`. La carpeta `dist/` incluye el frontend compilado y una entrada para cada ruta.

## Editar el frontend

Usa Node.js 22.12 o posterior y ejecuta lo siguiente.

```sh
npm ci
npm run dev
```

La configuración de Vite y el manifiesto npm se reconstruyeron para esta copia. Vite usa los CSS extraídos del compilado en `estilos-compilados/`. Las fuentes CSS previas a Tailwind se conservan en `src/App.css` y `src/index.css`; para que un cambio de estilo surta efecto de inmediato en esta copia, edita los archivos en `estilos-compilados/`. Usa `npm run build` para generar una nueva distribución y configura el servidor de destino para que las rutas de la aplicación devuelvan `index.html`.

El backend y la base de datos quedan fuera del ZIP porque la vista previa solo distribuye el frontend. El formulario de contacto requiere un servidor compatible con `POST /api/inquiries`. Para conectarlo, copia `.env.example` a `.env.local`, establece `REACT_APP_BACKEND_URL` y vuelve a compilar.
