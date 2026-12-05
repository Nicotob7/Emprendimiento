# Guiglass – sitio web

Sitio estático (HTML, CSS y JavaScript sin dependencias ni proceso de compilación). Se publica subiendo la carpeta tal cual a cualquier hosting.

## Estructura

```
index.html            Página de inicio (contenido y SEO)
css/tokens.css        Colores, tipografías y medidas de la marca
css/base.css          Reset, tipografía base y accesibilidad
css/components.css    Componentes y secciones
js/main.js            Formulario → WhatsApp y año del pie
js/tracking.js        Eventos de conversión para Google Tag Manager
assets/img/servicios  Fotos de las 3 tarjetas principales
assets/img/trabajos   Fotos de "Trabajos realizados"
assets/img/logos      Logo Guiglass y Glasstech
assets/img/og-*.jpg   Imagen al compartir en redes (1200×630)
assets/icons          Íconos del sitio (favicon.ico en la raíz)
robots.txt, sitemap.xml
_config.yml           Excluye README y MANUAL-GTM del sitio publicado (GitHub Pages)
src/                  Imágenes del sitio anterior, temporales (ver Lanzamiento)
```

## Cómo editar

- **Colores o tipografías:** solo en `css/tokens.css`.
- **Textos:** directamente en `index.html`, dentro de cada sección.
- **Agregar un trabajo:** copiar un `<li class="work">` en la sección `#trabajos`, cambiar imagen, `alt`, título y detalle (comuna · material). La línea de detalle es opcional.
- **Agregar testimonios:** en la sección `#trabajos` de `index.html`, copiar un `<figure class="testimonial">` completo dentro de `.grid--testimonials` y cambiar texto, nombre, servicio y comuna. Solo opiniones reales y autorizadas.
- **Teléfono y correo:** buscar `56979978485` y `ventas@guiglass.cl` en `index.html` (el formulario usa el atributo `data-whatsapp`). El formulario no pide teléfono: el cliente escribe desde su propio WhatsApp.

## Imágenes (buenas prácticas)

- Formato WebP, con dos tamaños por foto (`-480`/`-960` en servicios, `-360`/`-720` en trabajos) y `srcset`.
- Siempre indicar `width`, `height` y un `alt` descriptivo. Usar `loading="lazy"` salvo en imágenes que aparecen al abrir la página.
- Para fotos nuevas, convertir a WebP (calidad ~78) antes de subirlas.

## Pendientes antes de publicar

- Completar comuna y medidas de los trabajos que aún no las tienen.
- Agregar más testimonios reales y precios "desde" cuando estén definidos.
- Confirmar la autorización de Glasstech para usar su nombre y logo.
- Revisar los datos de LocalBusiness (JSON-LD) en `index.html`; agregar dirección si corresponde.
- Probar el formulario en celular y en escritorio.
- Pasar la página por Lighthouse y un validador HTML.

## Decisiones de diseño

- Toda decisión de contenido y estructura se toma según lo que necesita el cliente final.
- Fuentes desde Google Fonts con `display=swap`. Si se requiere privacidad o más velocidad, se pueden alojar localmente.

## Medición (Google Tag Manager)

El sitio carga el contenedor **GTM-MV4SX6QH**, el mismo que ya usaba guiglass.cl. `js/tracking.js` envía estos eventos al `dataLayer`:

| Evento | Cuándo ocurre |
|---|---|
| `whatsapp_click` | Clic en cualquier enlace a WhatsApp (incluye `link_location` y `link_text`) |
| `email_click` | Clic en el correo |
| `quote_form_submit` | Envío del formulario (incluye `service`) |
| `glasstech_click` | Clic en el enlace a Glasstech |

Pasos en GTM: revisar qué etiquetas tiene hoy el contenedor (evitar duplicar la de Google Analytics), crear un activador de "Evento personalizado" por cada evento y marcar `whatsapp_click` y `quote_form_submit` como eventos clave en GA4.

## Lanzamiento y cambio de sitio

1. Respaldar el sitio actual (archivos y carpeta `src/`).
2. Probar la nueva versión en una dirección de prueba con `<meta name="robots" content="noindex">` y sin cargar GTM de producción. Quitar el `noindex` al lanzar.
3. El sitio anterior tenía una sola URL (`/`), así que no hay páginas que redirigir. Las imágenes viejas (`/src/img/...`, `/src/icon.jpg`) conviene mantenerlas unas semanas por si algún perfil o buscador las usa. Pasado ese plazo, eliminar la carpeta `src/`.
4. Elegir una sola versión del dominio (con o sin `www`) y redirigir la otra con 301. Forzar HTTPS.
5. Verificar el dominio en Google Search Console, enviar `sitemap.xml` y revisar la cobertura a los pocos días.
6. Crear o completar el perfil de Google Business y enlazarlo con el sitio.
