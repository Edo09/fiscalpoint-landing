# FiscalPoint — Landing page

Landing comercial de **FiscalPoint**, facturación electrónica e-CF con cumplimiento DGII para República Dominicana. Construida con **Vite + React + TypeScript**.

## Requisitos

- Node.js 18+ (recomendado 20+)

## Empezar

```bash
npm install
npm run dev
```

Abre la URL que imprime Vite (por defecto `http://localhost:5173`).

## Scripts

| Comando                | Descripción                                                                 |
| ---------------------- | --------------------------------------------------------------------------- |
| `npm run dev`          | Servidor de desarrollo con HMR                                              |
| `npm run build`        | Type-check + optimización de imágenes + build cliente + **prerender (SSG)** |
| `npm run build:client` | Build sólo del cliente (sin prerender), para depurar                       |
| `npm run optimize:img` | Regenera favicons, logo e imágenes optimizadas desde `assets-src/`          |
| `npm run preview`      | Sirve el build de `dist/` localmente                                        |

### Build SEO (prerender)

`npm run build` genera HTML estático: tras el build del cliente, `vite build --ssr
src/entry-server.tsx` produce un bundle de servidor (en `dist-ssr/`, ignorado por git) y
`scripts/prerender.mjs` inyecta el HTML renderizado + el JSON-LD (Schema.org) dentro de
`dist/index.html`. El cliente luego **hidrata** ese HTML — mismo diseño y comportamiento,
pero el contenido y los datos estructurados ya están en el código fuente para buscadores y
vistas previas (WhatsApp/Facebook). Los datos estructurados se generan desde `src/seo.ts`.

## Estructura

```text
fiscalpoint-app/
├─ assets-src/           Imágenes originales (fuente para optimize:img; no se publican)
├─ public/assets/        Logo e imágenes optimizadas (generadas) servidas al cliente
├─ src/
│  ├─ components/        Una sección por archivo (Nav, Hero, Planes, …)
│  │  └─ icons.tsx       Íconos SVG (Lucide-style) tipados
│  ├─ data.ts            Contenido y datos de contacto (un solo lugar)
│  ├─ styles.css         Tokens del sistema de diseño Fiscalo + estilos
│  ├─ App.tsx            Composición de la página
│  └─ main.tsx           Punto de entrada
└─ index.html
```

## Personalizar

- **Contenido / contacto:** edita `src/data.ts` (WhatsApp, teléfono, correo, planes, FAQ, testimonios).
- **Colores y tipografía:** variables CSS en `:root` dentro de `src/styles.css` (tokens del sistema Fiscalo).
- **Imágenes:** reemplaza los archivos en `public/assets/`.
- **Formulario de demo:** `src/components/Contacto.tsx` → `handleSubmit` (conéctalo a tu backend o servicio de correo).

> Los testimonios son de muestra; sustitúyelos por clientes reales.

## Blog (SEO)

El blog vive en `/blog` y `/blog/:slug`, más páginas de categoría en
`/blog/categoria/:cat`. Cada ruta se **prerenderiza a HTML estático** con su
propio `<title>`, meta, canonical, Open Graph y JSON-LD (`BlogPosting` +
`BreadcrumbList`). Se genera `sitemap.xml` y un feed RSS en `/blog/rss.xml`.

**Escribir un artículo:**

1. Crea `src/posts/mi-slug.md` (el nombre del archivo es el slug de la URL).
2. Completa el frontmatter YAML: `title`, `description`, `date`, `updated`,
   `author`, `category`, `tags`, `coverAlt`, `draft`. La portada (`cover`) se
   genera automáticamente con la marca; opcional indicar una propia.
3. `npm run posts` (o `npm run dev` / `npm run build`, que lo ejecutan solo).

`draft: true` excluye el post del build, del sitemap y del RSS. El contenido y
las portadas se generan a `src/content/posts.generated.ts` y `public/assets/blog/`
(ambos ignorados por git; se regeneran en cada build).

## Clientes (carrusel)

La sección "Nuestros clientes" muestra los logos de `CLIENTES` (`src/data.ts`) en un
carrusel que se desplaza solo. Se pausa con el mouse, con el teclado o con el botón
"Pausar"; si el visitante pide "reducir movimiento" queda quieto y se puede deslizar.

**Agregar un cliente:**

1. Guarda el logo en `assets-src/clients/` con nombre en minúsculas y guiones (el
   *slug*): `mi-cliente.png` (también `.jpg`, `.jpeg` o `.webp`). Si ya es una imagen
   terminada de proporción 2:1 (por ejemplo un banner oscuro), llámala
   `mi-cliente.tile.jpg` y llenará todo el recuadro.
2. Agrega una línea a `CLIENTES` en `src/data.ts`:
   `{ name: 'Mi Cliente', logo: 'mi-cliente' }`. Si el slug no existe, TypeScript falla
   al compilar.
3. `npm run dev` o `npm run build` regenera los recuadros (WebP 600×300, con el hash en
   el nombre) en `public/assets/clients/`, carpeta generada e ignorada por git. Para
   reemplazar un logo, sobrescribe su archivo en `assets-src/clients/`: el hash nuevo
   evita que se quede en caché.

`npm test` corre las pruebas del generador de recuadros (`scripts/client-tile.test.mjs`).
