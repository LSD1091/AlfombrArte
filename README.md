# Trufing · web

Web estática de alfombras hechas a mano por encargo. HTML, CSS y JavaScript sin frameworks ni build step, alojada en GitHub Pages. Las solicitudes de encargo se guardan en Supabase.

## Estructura

```
index.html               Inicio
catalogo.html            Catálogo filtrable (lee data/catalogo.json)
alfombras/<id>/          Fichas de alfombra (generadas con tools/generar.ps1)
alfombras-con-logo.html  Página para negocios (búsqueda «alfombra con logo»)
alfombras-infantiles.html Página para familias (búsqueda «alfombra infantil personalizada»)
alfombra.html            Redirige los enlaces antiguos alfombra.html?id=<id>
tu-diseno.html           Diseño propio + formulario
encargar.html            Formulario de encargo (?tipo=…&modelo=<id>)
gracias.html             Confirmación tras enviar
como-trabajamos.html     Proceso, plazos, materiales, cuidados, envío, FAQ
sobre-nosotros.html
contacto.html
legal/                   Aviso legal, privacidad, cookies, condiciones de venta (BORRADORES)
404.html                 Página de error de GitHub Pages
css/styles.css           Estilos de todo el sitio
js/main.js               Script de todo el sitio (menú, catálogo, ficha, formulario)
js/config.js             URL de Supabase, clave publicable, plazo de respuesta, flags de fases 2-3
data/catalogo.json       Las alfombras del catálogo
fonts/                   Fraunces y Figtree (autoalojadas)
img/catalogo/<id>/       Fotos de cada alfombra
supabase/migrations/     SQL aplicado en Supabase (copia de referencia)
tools/servidor.ps1       Servidor local para pruebas
tools/generar.ps1        Genera fichas, tarjetas estáticas y sitemap desde el catálogo
tools/cambiar-dominio.ps1 Pasa la web a un dominio propio en un paso
tools/dominio.txt        URL pública actual (la usan los dos scripts)
sitemap.xml, robots.txt, .nojekyll
```

## Probar en local

`fetch` no funciona abriendo los archivos con doble clic, así que hace falta un servidor. En Windows, sin instalar nada:

```bash
powershell -ExecutionPolicy Bypass -File tools/servidor.ps1
```

Y abre http://localhost:8080. (Si tienes Python: `python -m http.server 8080`.)

## Añadir una alfombra al catálogo

1. **Fotos.** Crea la carpeta `img/catalogo/<id>/` (el `id` en minúsculas, sin espacios ni tildes, p. ej. `bosque-azul`). Por cada foto, guarda dos versiones WebP con proporción **4:5** (vertical):
   - `1-800.webp` (800 × 1000 px) y `1-1600.webp` (1600 × 2000 px)
   - `2-800.webp`, `2-1600.webp` para la segunda foto, etc.

   Para convertir y redimensionar puedes usar https://squoosh.app (formato WebP, calidad 75-80).

2. **Datos.** Abre `data/catalogo.json`, copia un bloque de `alfombras` y edítalo:

   ```json
   {
     "id": "bosque-azul",
     "nombre": "Bosque azul",
     "categoria": "hechas",
     "descripcion": "Texto que aparece en la ficha.",
     "fotos": [
       { "archivo": "1", "alt": "Alfombra Bosque azul en un dormitorio" },
       { "archivo": "2", "alt": "Detalle del relieve" }
     ],
     "medidas": [{ "ancho": 120, "largo": 170 }],
     "formas": ["rectangular"],
     "colores": [{ "nombre": "Azul noche", "hex": "#1f2a44" }],
     "precio_desde": 420,
     "destacada": false
   }
   ```

   - `categoria`: `idea`, `hechas` o `inspiracion`.
   - `formas`: cualquiera de `rectangular`, `redonda`, `irregular`. En redondas, pon `ancho` = `largo` (es el diámetro).
   - `precio_desde`: número o `null` si no quieres mostrar precio.
   - `destacada: true` la muestra en Inicio (salen las 3 primeras destacadas).
   - Mientras `fotos` esté vacío (`[]`) se muestra un placeholder; el bloque `placeholder` solo sirve para eso y puedes borrarlo cuando tengas fotos.
   - Cuidado con las comas: cada bloque va separado por una coma, y el último no lleva coma detrás. Si el catálogo deja de cargar, pega el archivo en https://jsonlint.com para ver el error.

3. **Generar las páginas.** Ejecuta:

   ```bash
   powershell -ExecutionPolicy Bypass -File tools/generar.ps1
   ```

   Crea o actualiza `alfombras/<id>/` (la ficha, que Google puede leer sin JavaScript), las tarjetas de Catálogo e Inicio y `sitemap.xml`. Hazlo **siempre** que cambies `data/catalogo.json`; no edites a mano esos archivos generados.

4. Sube los cambios a GitHub (ver abajo). En un par de minutos estará publicada.

## Sustituir las fotos generales (placeholders)

Cada hueco lleva encima un comentario `<!-- FOTO: … -->` que describe qué foto va ahí. Sustituye el `<div class="foto foto--placeholder …">` por:

```html
<div class="foto" style="--ar: 4/5">
  <img src="img/portada-800.webp"
       srcset="img/portada-800.webp 800w, img/portada-1600.webp 1600w"
       sizes="(min-width: 52rem) 50vw, 100vw"
       alt="Descripción de la foto" width="800" height="1000" loading="lazy" decoding="async">
</div>
```

En la foto principal de Inicio usa `loading="eager"` (es lo primero que se ve). Añade también `img/og-portada.jpg` (1200 × 630) para cuando se comparta la web en redes.

## Antes de publicar: placeholders pendientes

Busca en todo el proyecto `[` y `TU-USUARIO`:

- `lsd1091.github.io/AlfombrArte` → tu URL real (en todas las páginas, `sitemap.xml` y `robots.txt`).
- `[EMAIL DE CONTACTO]`, `[TITULAR]`, `[NIF]`, teléfono, Instagram, dirección, horario.
- Técnica y materiales reales (Cómo trabajamos), envío y métodos de pago.
- Textos de Sobre nosotros y cifras.
- **Testimonios**: los de Inicio son de ejemplo (etiqueta «Ejemplo»). Sustitúyelos por opiniones reales con permiso o elimina la sección. No publiques testimonios inventados.
- **Páginas legales**: son borradores. Revisión profesional obligatoria, en especial desistimiento, señal, garantía y transferencias internacionales de datos.
- Borra en Supabase la solicitud de prueba («Prueba Desarrollo»).

## Desplegar en GitHub Pages

1. Crea un repositorio en GitHub llamado `alfombrarte` (público; Pages gratis requiere repo público en cuentas gratuitas).
2. Sube el contenido de esta carpeta a la rama `main`:

   ```bash
   git init
   git add .
   git commit -m "Primera versión de la web"
   git branch -M main
   git remote add origin https://github.com/LSD1091/AlfombrArte.git
   git push -u origin main
   ```
3. En GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, rama `main`, carpeta `/ (root)`. Guarda.
4. En 1-2 minutos la web estará en `https://trufing.es/`.
5. Cada vez que hagas `git push`, se vuelve a publicar sola.

**Dominio propio.** Cuando compres el dominio (p. ej. `trufing.es`):

1. Ejecuta `powershell -ExecutionPolicy Bypass -File tools/cambiar-dominio.ps1 -Dominio trufing.es`. Cambia todas las URL absolutas (canonical, Open Graph, datos estructurados, sitemap, robots), crea el archivo `CNAME`, pone `<base href="/">` en `404.html` y regenera las fichas.
2. Haz commit y push.
3. En GitHub: **Settings → Pages → Custom domain**, escribe el dominio y marca **Enforce HTTPS** cuando esté disponible.
4. En tu proveedor de dominio, crea los registros DNS que indica GitHub: cuatro registros `A` del dominio raíz a `185.199.108.153`, `185.199.109.153`, `185.199.110.153` y `185.199.111.153`, y un `CNAME` de `www` a `lsd1091.github.io`.
5. Da de alta el dominio en Google Search Console (ver «Posicionamiento») y envía el sitemap.

La carpeta `capturas/` y `.claude/` están en `.gitignore` y no se publican.

## Ver las solicitudes

En https://supabase.com/dashboard → proyecto **AlfombrArte**:

- **Table Editor → solicitudes**: todas las solicitudes. La columna `estado` empieza en `nueva`; puedes cambiarla a mano (`en_revision`, `presupuestada`, `aceptada`…). Las columnas `presupuesto_cents`, `senal_cents`, `notas_internas`, etc. son para tu uso interno.
- **Storage → imagenes-clientes**: las imágenes, en una carpeta con el mismo `id` de la solicitud (`imagen_path`).

### Aviso por email

Cada solicitud nueva envía un email con todos los datos (y un enlace a la imagen, válido 7 días). Responder a ese email escribe directamente al cliente.

- Funciona así: trigger `solicitudes_aviso_email` → Edge Function `aviso-solicitud` (`supabase/functions/aviso-solicitud/`) → Resend.
- Secretos en **Supabase → Edge Functions → Secrets**:
  - `RESEND_API_KEY` (obligatorio).
  - `AVISO_DESTINO`: a qué email llegan los avisos. Si no existe, `lsd1091@gmail.com`.
  - `AVISO_REMITENTE`: desde qué dirección se envían. Si no existe, `Trufing <avisos@trufing.es>`.
- **Cambiar el email que recibe los avisos**: crea el secreto `AVISO_DESTINO` con la nueva dirección. No hace falta tocar código. El dominio trufing.es está verificado en Resend (región Irlanda) desde el 2026-12-01 con los registros DNS `resend._domainkey` (TXT), `send` y `rsend` (CNAME) y `_dmarc` (TXT) en DonDominio: no los borres o los avisos dejarán de salir.
- El email de contacto que aparece en la web es independiente: cambiarlo no afecta a los avisos.
- Si un aviso no llega: **Edge Functions → aviso-solicitud → Logs**, o en SQL `select * from net._http_response order by created desc limit 5;`.

### Que el proyecto no se pause

El plan gratuito pausa el proyecto tras ~7 días sin uso (y entonces el formulario falla). La tarea `.github/workflows/latido-supabase.yml` llama a la función `latido()` cada 3 días para evitarlo. Si falla, GitHub avisa por email; reactiva el proyecto en el panel de Supabase y lánzala a mano en **Actions → Latido Supabase → Run workflow**.

### Seguridad

- En la web solo está la **clave publicable** (`js/config.js`). Nunca pongas ahí la `service_role`.
- El rol anónimo solo puede **insertar** solicitudes (y solo las columnas del cliente) y **subir** imágenes JPG/PNG/WebP de hasta 10 MB. No puede leer, modificar, borrar ni sobrescribir nada. Comprobado el 2026-11-01.
- El campo oculto `web` del formulario es un honeypot: si viene relleno, se muestra la confirmación pero no se envía nada.

## Fases 2 y 3 (preparado, no implementado)

**Fase 2 — señal con Stripe Payment Links.** Al aceptar un presupuesto, crea en Stripe un Payment Link con el importe de la señal y pégalo en la columna `stripe_payment_link` de la solicitud; guarda los importes en `presupuesto_cents` / `senal_cents` y cambia `estado` a `presupuestada`. No requiere cambios en la web.

**Fase 3 — Checkout desde la web.**
- `supabase/functions/` (vacío): aquí irán una Edge Function `crear-checkout` (recibe el id de la solicitud, calcula el importe en el servidor y crea la sesión de Stripe Checkout) y un `webhook-stripe` que marque `senal_pagada_at` / `pago_final_at` y actualice `estado`. Ambas usan la `service_role` en el servidor, nunca en el navegador.
- `js/config.js → pagos` tiene los flags (`activo`, `edgeFunctionCheckout`) para activar el botón de pago.
- La tabla ya tiene `estado`, importes y `stripe_checkout_session_id` (único). El panel interno necesitará usuarios autenticados de Supabase y políticas RLS de lectura/edición para el rol `authenticated` restringidas a los administradores.

## Posicionamiento (SEO)

Ya hecho en la web:

- Una página estática por alfombra (`alfombras/<id>/`) con título, descripción, canonical, Open Graph y datos estructurados `Product` y `BreadcrumbList`.
- Tarjetas del catálogo e Inicio en el HTML (Google ve los enlaces sin ejecutar JavaScript).
- Páginas para búsquedas concretas, con preguntas frecuentes marcadas como `FAQPage`:
  - `alfombras-con-logo.html` y `alfombras-infantiles.html`.
  - `alfombras-mascotas.html` («alfombra de mi perro/gato»).
  - `precios.html` («cuánto cuesta una alfombra personalizada»). **La tabla de precios «desde» está en este archivo**: si cambiáis precios, editadla ahí y revisad que los «desde» del catálogo (`precio_desde` en `data/catalogo.json`) no queden por debajo.
  - `alfombras-tufting-zaragoza.html` (búsquedas locales).
  - `que-es-el-tufting.html` (guía; capta búsquedas generales de «tufting»).
- `Organization` en Inicio, `sitemap.xml` completo y `robots.txt`.
- Imágenes WebP con `srcset`, medidas y `alt` descriptivos.

Pendiente (lo tenéis que hacer vosotros):

1. Hecho el 2026-12-01: dominio trufing.es, Search Console (propiedad de dominio, sitemap enviado) y Perfil de Empresa en Google (Fabricante de alfombras + Tienda de alfombras, zona Zaragoza y España, sin dirección ni teléfono públicos). Falta que Google verifique el perfil.
2. **Search Console**: revisad cada semana **Páginas** (qué se indexa) y **Rendimiento** (qué búsquedas os traen).
3. **Reseñas** en el Perfil de Empresa: pedid una a cada cliente.
4. **Datos registrales** (Registro Mercantil de Zaragoza: tomo, folio, hoja) en el aviso legal; CIF y domicilio ya están.
5. **Redes sociales**: cuando haya Instagram o TikTok, añádelos en `sameAs` del JSON-LD de `index.html` y en el pie.
6. **Fotos reales** del taller (Cómo trabajamos y Sobre nosotros), de alfombras de mascotas y más fotos y medidas en cada alfombra.
