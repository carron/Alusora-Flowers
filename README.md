# ALUSORA — Balloon Décor & Event Styling

Proyecto completo para Cloudflare Workers, Static Assets, D1 y Resend. La única versión pública activa está en `public/`; el Worker activo es `src/index.js`.

## Catálogo

| Diseño | Precio inicial (CAD) |
|---|---:|
| Little Pop | $59 |
| Balloon Columns | $110 el par |
| 3 FT Garland | $80 |
| 4 FT Garland | $100 |
| 6–8 FT Garland | $200 |
| Balloon & Bloom (Half Arch) | $225 |
| Holiday Photo Corner | $225 |
| Holiday Balloon Columns | $110 el par |

Ocho diseños incluyen dos fotografías conceptuales de IA en paletas elegantes, con flechas de navegación y una vista sobre fondo blanco con precio. Little Pop conserva el mismo diseño de seis globos y base floral con listón en ambas fotografías. Las imágenes de producto de Balloon Columns y Holiday Balloon Columns muestran el par completo. Los precios son iniciales, no reservas ni totales definitivos. Los accesorios y servicios adicionales se cotizan por separado. Las fotos ambientadas de las guirnaldas muestran proporciones aproximadas: mesa de 6 pies para las guirnaldas de 3 y 4 pies, y fondo de aproximadamente 7 pies para la de 6–8 pies, decorado únicamente en la esquina superior.

## Código limpio

- Los siete diseños retirados ya no existen en el HTML, las opciones del formulario ni el mapa de paquetes del Worker.
- Se eliminaron el frontend duplicado `web/`, el Worker no utilizado `src/worker.js`, el antiguo catálogo floral `src/catalog.js`, el instalador y overlay `alusora-catalog/`, los scripts generadores de imágenes, la demostración independiente, imágenes huérfanas, reglas CSS del configurador floral y el workflow de publicación Python a PyPI.
- Se retiraron los endpoints públicos `/api/request-bouquet` y `/api/inventory` y la lógica de reserva de tallos del configurador eliminado. Las rutas de administración y la consulta de solicitudes históricas siguen disponibles. El inventario de flores sigue siendo una función activa del panel privado; no se eliminó sin autorización.
- `wrangler.jsonc`, `package.json`, `package-lock.json`, `migrations/0001_initial.sql`, los controles de administración y la configuración de seguridad se conservan. No se borran datos de D1 ni se requiere una migración nueva. Los precios iniciales se guardan en centavos en `subtotal_cents`; para columnas corresponde al precio de un par, y el correo identifica esa unidad.

## Ejecutar y desplegar

1. Haz una copia de seguridad del repositorio actual. Extrae el ZIP de actualización conservando sus rutas.
2. Copia únicamente los archivos modificados o nuevos del ZIP sobre la versión limpia del repositorio, con el `public/style.css` actualizado para mostrar imágenes completas. No elimines los demás archivos del proyecto. Conserva `.git`, los secretos locales y `.dev.vars`. Revisa `git status` y `git diff --stat` antes de confirmar cambios.
3. Usa Node.js 22 o una versión compatible con Wrangler:
   ```sh
   npm ci
   npm test
   npm run dev
   ```
4. Comprueba que el formulario, filtros y precios se ven correctamente. El Worker necesita el binding DB y el secreto RESEND_API_KEY en su entorno; para el panel privado, ADMIN_PASSWORD y SESSION_SECRET. Mantén los valores ya configurados en Cloudflare. No crees otra base de datos ni apliques migraciones remotas por esta limpieza.
5. Después de revisar los cambios, usa tu flujo habitual de despliegue desde GitHub o `npm run deploy`. Confirma que una solicitud de prueba llega al correo y aparece en el panel de administración.

## Validación

Las 13 pruebas de Node pasaron, incluidas las cotizaciones con envío simulado a Resend. Se verificó en Chromium la lógica de los ocho carruseles, los cinco filtros, las imágenes, el ancho de pantalla y la selección de cotización en vistas de 1440 y 390 píxeles, mediante HTML/JS local con API simulada. No se realizó despliegue ni una prueba contra D1/Resend de producción.
