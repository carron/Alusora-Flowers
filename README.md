# ALUSORA — Balloon Décor & Event Styling

Proyecto completo para Cloudflare Workers, Static Assets, D1 y Resend. La única versión pública activa está en `public/`; el Worker activo es `src/index.js`.

## Catálogo

| Diseño | Precio inicial (CAD) |
|---|---:|
| Little Pop | Cotización personalizada |
| Balloon Columns | $110 cada una / $200 el par |
| 3 FT Garland | $80 |
| 4 FT Garland | $100 |
| 6–8 FT Garland | $200 |
| Balloon & Bloom (Half Arch) | $225 |
| Holiday Photo Corner | Cotización personalizada |
| Holiday Balloon Columns | $110 cada una / $200 el par |

Seis diseños incluyen dos fotografías conceptuales de IA en paletas elegantes, con flechas de navegación y una vista sobre fondo blanco con precio. Los precios son iniciales, no reservas ni totales definitivos. Los accesorios y servicios adicionales se cotizan por separado. Los dos diseños que no se solicitaron modificar conservan su imagen y cotización personalizada.

## Código limpio

- Los siete diseños retirados ya no existen en el HTML, las opciones del formulario ni el mapa de paquetes del Worker.
- Se eliminaron el frontend duplicado `web/`, el Worker no utilizado `src/worker.js`, el antiguo catálogo floral `src/catalog.js`, el instalador y overlay `alusora-catalog/`, los scripts generadores de imágenes, la demostración independiente, imágenes huérfanas, reglas CSS del configurador floral y el workflow de publicación Python a PyPI.
- Se retiraron los endpoints públicos `/api/request-bouquet` y `/api/inventory` y la lógica de reserva de tallos del configurador eliminado. Las rutas de administración y la consulta de solicitudes históricas siguen disponibles. El inventario de flores sigue siendo una función activa del panel privado; no se eliminó sin autorización.
- `wrangler.jsonc`, `package.json`, `package-lock.json`, `migrations/0001_initial.sql`, los controles de administración y la configuración de seguridad se conservan. No se borran datos de D1 ni se requiere una migración nueva. Los precios iniciales se guardan en centavos en `subtotal_cents`; para columnas corresponde al precio de una unidad, y el correo informa también el precio por par.

## Ejecutar y desplegar

1. Haz una copia de seguridad del repositorio actual. Extrae este ZIP en una carpeta nueva.
2. Sustituye los archivos **versionados** de la copia de trabajo por el contenido del proyecto limpio. No te limites a copiar encima: elimina también los archivos antiguos que no están en este ZIP. Conserva `.git`, los secretos locales, `.dev.vars` y cualquier configuración de producción externa al ZIP. Revisa `git status` y `git diff --stat` antes de confirmar cambios.
3. Usa Node.js 22 o una versión compatible con Wrangler:
   ```sh
   npm ci
   npm test
   npm run dev
   ```
4. Comprueba que el formulario, filtros y precios se ven correctamente. El Worker necesita el binding DB y el secreto RESEND_API_KEY en su entorno; para el panel privado, ADMIN_PASSWORD y SESSION_SECRET. Mantén los valores ya configurados en Cloudflare. No crees otra base de datos ni apliques migraciones remotas por esta limpieza.
5. Después de revisar los cambios, usa tu flujo habitual de despliegue desde GitHub o `npm run deploy`. Confirma que una solicitud de prueba llega al correo y aparece en el panel de administración.

## Validación

Las nueve pruebas de Node pasaron, incluido un envío simulado a Resend. Se verificó en Chromium la lógica de los seis carruseles, los cinco filtros, las imágenes, el ancho de pantalla y la selección de cotización en vistas de 1440 y 390 píxeles, mediante HTML/JS local con API simulada. No se realizó despliegue ni una prueba contra D1/Resend de producción.
