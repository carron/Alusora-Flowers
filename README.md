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

## Publicación corregida: 2026-12-08-r3

El archivo `public/index.html` visible en GitHub durante la revisión seguía mostrando el catálogo de 12 diseños. Este proyecto incluye la versión integrada de ocho diseños y evita depender de los ZIP parciales anteriores. `wrangler.jsonc` publica `./public` y ejecuta `./src/index.js`; `web/` y `alusora-catalog/` no son carpetas de publicación activas.

1. Abre o clona tu repositorio `carron/Alusora-Flowers` en la rama de producción (normalmente `main`). Guarda una copia o crea una rama de respaldo.
2. Extrae este ZIP **en la raíz del repositorio**, de forma que `public/`, `src/`, `tests/`, `scripts/`, `package.json` y `wrangler.jsonc` estén al mismo nivel. No crees otra carpeta de proyecto dentro del repositorio. Sustituye los archivos correspondientes. Conserva `.git`, `.dev.vars`, cualquier archivo de entorno privado y los secretos del Worker. El archivo `ARCHIVOS_ELIMINADOS.txt` identifica el código/las imágenes antiguos que ya no son necesarios; revisa antes de retirar archivos de Git. No borres workflows nuevos que hayas configurado específicamente para publicar en Cloudflare.
3. Ejecuta desde esa raíz, con Node.js 22:
   ```sh
   npm ci
   npm test
   npm run dev
   ```
   Comprueba el catálogo en la URL local que imprime Wrangler. Detén el servidor con Ctrl+C.
4. Revisa `git status`, añade los cambios, crea un commit y súbelo a la rama de producción. Si usas Workers Builds, en el Worker `alusora-flowers` verifica que el repositorio conectado sea `carron/Alusora-Flowers`, la rama de producción sea `main` (o la que realmente utilices), el directorio raíz sea `/` y el deploy command sea `npx wrangler deploy`. Comprueba que el último despliegue corresponde al commit recién subido y está activo. Si no usas despliegues automáticos, publica desde esa misma raíz con `npm run deploy` (requiere sesión de Cloudflare y permiso de despliegue).
5. En la zona de `alusoraflowers.com`, si tienes reglas personalizadas de caché, evita que almacenen la página HTML principal y `/api/*`. Si la web sigue mostrando contenido antiguo tras un despliegue correcto, purga la caché del sitio en Cloudflare y recarga con Ctrl+F5. Las imágenes del catálogo usan rutas nuevas y el HTML, JS y CSS tienen reglas de revalidación. No se han alterado los bindings ni las migraciones.
6. Confirma que ambos archivos de diagnóstico son accesibles desde tu dominio:
   - `https://alusoraflowers.com/release.json` — versión del frontend y huellas de las 16 imágenes.
   - `https://alusoraflowers.com/api/version` — versión del Worker; debe indicar `2026-12-08-r3` y `packageCount: 8`.
   Desde la raíz puedes hacer la comprobación integral de HTML, imágenes, CSS, JS y API con:
   ```sh
   node scripts/verify-deployment.mjs https://alusoraflowers.com
   ```
   Si falla el HTML y el API, revisa el despliegue y la asociación del dominio con el Worker. Si el API es nuevo pero el HTML es antiguo, revisa la caché y la carpeta de assets. Si solo fallan imágenes, revisa la subida de `public/assets/catalog-2026-12-08-r3/`; si Cloudflare aplica transformaciones automáticas de imágenes, una diferencia de hash puede ser una transformación y no necesariamente un archivo incorrecto.
7. Envía una solicitud de prueba real una vez publicado. Verifica correo y panel administrativo. Mantén los secretos `RESEND_API_KEY`, `ADMIN_PASSWORD`, `SESSION_SECRET` y la configuración de seguridad existentes. No necesitas crear otra base de datos ni ejecutar migraciones remotas nuevas.

## Validación

Las 15 pruebas de Node pasan, incluidas las cotizaciones con D1/Resend simulados y las comprobaciones de versión. También se verificaron las 22 comprobaciones HTTP del script de diagnóstico con un servidor local de prueba. La publicación en la cuenta de Cloudflare y el dominio real no se han verificado: no se dispone de acceso a la cuenta ni al dominio desde el entorno de trabajo.
