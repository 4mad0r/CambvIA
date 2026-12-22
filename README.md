# CambvIA · EcomVolution — Landing

Landing en **HTML** con **Meta (Facebook) Pixel** y **Calendly**.

## Cómo funciona

Las páginas (`index.html`, `privacidad.html`, `aviso-legal.html`, `404.html`) son **HTML normales**: puedes abrirlas con doble clic o subirlas tal cual a cualquier hosting. Usan archivos ya compilados:

```
assets/
├─ css/styles.css   ← generado desde src/styles/main.css (Tailwind CSS 4)
├─ js/main.js       ← generado desde src/main.ts + src/lib/*.ts (TypeScript)
├─ fonts/           ← IBM Plex Sans auto-alojada
└─ img/             ← tus imágenes (img/logo/: símbolo de CambvIA en SVG y PNG)
```

**Solo necesitas recompilar si cambias clases de Tailwind en los HTML, el CSS o el TypeScript.** Requisito: Node.js 22 o superior.

```bash
npm install
npm run dev     # http://localhost:5173, recompila CSS y JS al guardar (refresca el navegador)
npm run build   # comprueba tipos y genera assets/ minificados. Ejecútalo antes de publicar
```

> Tailwind solo incluye en `styles.css` las clases que encuentra en los HTML. Si añades una clase nueva y no la ves aplicada, ejecuta `npm run dev` o `npm run build`.

## Configuración (en el `<body>` de cada HTML)

```html
<body data-pixel-id="123456789" data-youtube-id="dQw4w9WgXcQ">
```

| Atributo | Descripción |
|---|---|
| `data-pixel-id` | ID del Meta Pixel. Vacío = desactivado |
| `data-youtube-id` | ID del vídeo del hero. Vacío = placeholder |

El dominio `https://www.cambvia.com` aparece en los `<head>`, en `sitemap.xml` y en `robots.txt`: cámbialo si es otro.

## Colores de marca

| Uso | Color | Clase Tailwind |
|---|---|---|
| Fondo | `#FFFFFF` | `bg-paper` |
| Resalte | `#D20C54` | `bg-accent`, `text-accent` |
| Cajas | `#E5F6FF` | `bg-box` |
| Texto y negro de marca | `#0B0B0C` | `text-ink`, `bg-ink` |

Botones: `btn-primary`, `btn-outline`, `btn-dark`.

## Logo y formas

- **Logo:** clase `cambvia-logo` (en `src/styles/main.css`, del paquete de marca). El símbolo es un SVG en línea y el texto «Cambv**IA**» usa IBM Plex Sans 600. Variantes:
  - `cambvia-logo--header`: cabecera.
  - `cambvia-logo--footer`: pie, con el lema «Tecnología y marketing digital».
  - `cambvia-logo--dark`: sobre fondo oscuro.

  `font-size` escala todo el logo.
- **Normas:** símbolo de 16 px como mínimo y logo completo de 120 px de ancho como mínimo. Alrededor, deja un espacio igual al lado del cuadrado rosa. No deformes, gires ni cambies los colores.
- **Formas de la web:** solo las del símbolo, el arco y el cuadrado. Los puntos, los iconos de verificación, el botón de play y los «+» son cuadrados. El símbolo aparece como marca de agua en el hero y en el CTA final. No se usan círculos ni formas geométricas decorativas.
- **Favicons** (en la raíz): `favicon.svg`, `favicon.ico` (16 y 32 px), `favicon-16.png`, `favicon-32.png`, `apple-touch-icon.png` (180 px) e `icon-512.png`.

## Integraciones

### Meta Pixel (`src/lib/pixel.ts`)
- Solo se carga si el usuario **acepta las cookies** (banner `#cookie-banner`). Es obligatorio en la UE.
- Eventos: `PageView`, `VideoPlay`, `CalendlyPopupOpen`, `CalendlyDateSelected` y **`Schedule`**, que se envía al confirmar la reserva. Usa `Schedule` como conversión en Ads Manager.

### Calendly (código oficial)
Hay dos integraciones, las dos con el evento `https://calendly.com/angelalopam/llamada-de-demostracion`:

1. **Inline embed** en `index.html`, sección `#reservar`, entre `<!-- Calendly inline widget begin -->` y `end`.
   - La caja tiene 680 px de ancho máximo. A ese ancho Calendly ocupa todo el espacio sin márgenes grises.
   - `data-resize="true"` ajusta la altura al contenido, así que la caja encaja exacta con el widget.
   - El ajuste solo funciona con la web servida por `http://` o `https://` (`npm run dev` o el hosting). Abriendo el archivo con doble clic se queda en 700 px.
2. **Popup** en el botón "Agenda tu llamada" de la cabecera de todas las páginas (`Calendly.initPopupWidget`). Si Calendly aún no ha cargado, el enlace abre el calendario en otra pestaña.
   - Necesita `widget.css` en el `<head>`. `src/styles/main.css` incluye un arreglo (`iframe { display:block }`) para que ese CSS no rompa el ajuste de altura del inline.

Para cambiar de evento, sustituye la URL en el `data-url` del inline y en el botón "Agenda tu llamada" de cada página.

**Cookies:** Calendly muestra su propio aviso de cookies dentro del widget y del popup. El banner de la web gestiona solo el Pixel de Meta.

**Pixel:** `src/lib/calendly.ts` envía `CalendlyPopupOpen`, `CalendlyDateSelected` y **`Schedule`** (reserva confirmada).

### Vídeo (`src/lib/video.ts`)
- Muestra una "fachada" con la miniatura: YouTube solo se carga al pulsar play.
- Usa `youtube-nocookie.com`.

## Secciones de `index.html`
1. Cabecera
2. Hero con vídeo
3. Calendly
4. Logos de clientes
5. Proceso en 3 pasos
6. Resultados
7. Quiénes somos
8. Testimonios
9. Partners
10. FAQ
11. CTA final
12. Pie

En móvil hay además una barra con el botón de reserva fija abajo.

## Pendiente antes de publicar
- [ ] Logos reales de clientes (sección "El growth partner de confianza para").
- [ ] Cifras reales en "Resultados" (ahora `XX`).
- [ ] Testimonios reales, con permiso del cliente.
- [ ] Foto del equipo en "Quiénes somos".
- [ ] Logos oficiales de partners (Klaviyo, Shopify…).
- [ ] URLs de redes sociales en el pie.
- [ ] `og-image.png` en la raíz (1200×630), la imagen que se ve al compartir el enlace.
- [ ] Revisar con un profesional `privacidad.html` y `aviso-legal.html` (son plantillas).

## Despliegue
Ejecuta `npm run build` y sube al hosting los `.html`, `sitemap.xml`, `robots.txt`, los favicons de la raíz y la carpeta `assets/`. Sirve Netlify, Vercel, Cloudflare Pages o cualquier hosting estático. No hace falta subir `src/`, `scripts/` ni `node_modules/`.
