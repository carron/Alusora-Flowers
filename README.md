# ALUSORA — actualización del catálogo de globos (8 diciembre 2026)

## Alcance y limitación

El código de la versión actualmente desplegada no estuvo accesible desde el entorno de trabajo. El repositorio público consultado muestra un README del prototipo de florería con Python/SQLite; la versión de globos guardada anteriormente tampoco se pudo extraer. Este ZIP es una **capa de actualización de frontend independiente**, no una copia ni un commit del repositorio. No cambia `wrangler.jsonc`, D1, Resend, rutas, secretos ni el Worker. No elimina registros del backend ni modifica filtros, formularios o precios del API. La integración real necesita revisión contra el código vigente.

## Vista previa

Extrae el ZIP. Abre `preview.html` (Chrome, Edge o Firefox). Verás únicamente los seis paquetes afectados. Las seis tarjetas usan fotos nuevas de IA en tonos elegantes, tanto en la vista ambientada como en la vista de producto. Para conservar excepcionalmente las fotos anteriores, usa keepOriginalEventImages: true en ALUSORA_CATALOG_CONFIG. El resto del sitio no está incluido. Usa las flechas o puntos para cambiar entre la foto ambientada y la foto del producto con precio. No hay rotación automática.

## Cambios

El script reconoce los títulos exactos (sin distinguir mayúsculas y minúsculas) en encabezados H2–H5. Remueve del DOM Organic Garland, Celebration Arch, The Statement Moment, Corporate Pop, Christmas Posada Arch, Corporate Holiday Glow y Winter Wonderland, cuando encuentra una tarjeta individual reconocible. Conserva y actualiza Balloon & Bloom, Balloon Columns y Holiday Balloon Columns. Inserta las tres guirnaldas nuevas en la cuadrícula de Organic Garland o Balloon & Bloom. No cambia otros paquetes.

| Paquete | Precio inicial (CAD) |
|---|---:|
| Balloon & Bloom (Half Arch) | $225 |
| Balloon Columns | $110 cada una; $200 el par |
| Holiday Balloon Columns | $110 cada una; $200 el par |
| 3 FT Garland | $80 |
| 4 FT Garland | $100 |
| 6–8 FT Garland | $200 |

Precios transcritos de las tres referencias. Se asumió CAD por operar en Canadá. El precio por columna se aplica también a la versión de Navidad. No se afirma que se incluyan montaje, envío, impuestos, mobiliario, backdrop, flores o accesorios adicionales. Confirmar alcances comerciales antes de publicar. Paletas: champán, marfil, rosa empolvado, salvia y dorado; en Navidad, verde bosque y burdeos. Todas las imágenes de producto tienen fondo blanco y una versión con precio legible; todas las fotos son ilustrativas de IA, no trabajos reales realizados por ALUSORA. 

## Instalar de forma segura

1. Trabaja en una rama nueva de **la copia que actualmente publica Cloudflare**, no necesariamente el repositorio antiguo. Identifica el directorio de archivos estáticos de `wrangler.jsonc` (`assets.directory` o el directorio usado por tu configuración).
2. Extrae este ZIP en una carpeta aparte. Ejecuta, desde esa carpeta, `python apply_update.py "RUTA/AL/INDEX.html"` (en Windows también `py apply_update.py "RUTA\\AL\\INDEX.html"`). Usa la ruta al HTML real. El script hace una copia de respaldo `.before-alusora`, copia el directorio `alusora-catalog` junto a index.html e inserta dos referencias, sin reemplazar el documento entero. También puedes copiar ese directorio y agregar manualmente `<link rel="stylesheet" href="./alusora-catalog/catalog.css">` en head y `<script src="./alusora-catalog/catalog.js" defer></script>` antes de cerrar body.
3. Si la estructura HTML usa otros selectores, configura **antes** del script `window.ALUSORA_CATALOG_CONFIG = {cardSelector: '.SELECTOR_REAL_DE_TARJETA', gridSelector: '.SELECTOR_REAL_DE_CUADRICULA', quoteHref: '#ID_REAL_DEL_FORMULARIO'}`; los valores son ejemplos, no selectores verificados. Puedes marcar los contenedores de catálogo con `data-alusora-catalog-grid` y las tarjetas con `data-alusora-card`. Usa solamente la cuadrícula de All Designs para `gridSelector`, no las de otras categorías. El overlay trata de encontrar automáticamente el formulario de cotización; si no encuentra uno, las nuevas tarjetas usan el correo de ALUSORA. Los enlaces de cotización existentes se conservan.
4. Prueba el proyecto local. Revisa el filtro All Designs y las categorías, precio en cada tarjeta, las dos fotos sin recortes, controles de teclado y móvil, y que la cotización llegue correctamente a la API. Si el contenedor de la imagen tiene altura fija, ajusta su CSS para alojar el carrusel completo. Si la web se genera desde una lista JS/JSON o `/api/catalog`, edita además la fuente original de datos y sus categorías (esta capa no altera esas fuentes). Verifica los precios y servicios de la API antes de publicar.
5. No despliegues si hay discrepancias. En el proyecto vigente ejecuta las pruebas de tu configuración (por ejemplo, `npm test` si existe) y despliega con el procedimiento habitual de Cloudflare Workers (`npm run deploy` si está configurado). No sustituyas `wrangler.jsonc` ni migres D1 por estos cambios. No subas el respaldo HTML al directorio público.

## Archivos

- `preview.html`: demostración funcional independiente de las seis tarjetas.
- `apply_update.py`: instalador opcional de la capa frontend, sin dependencias externas.
- `alusora-catalog/catalog.js`: actualización por títulos, precios, carruseles y tres tarjetas nuevas.
- `alusora-catalog/catalog.css`: estilos de controles y tarjetas, sin librerías externas.
- `alusora-catalog/images/`: 18 WebP (producto, producto con precio y ejemplo ambientado por paquete).

## Reversión

Elimina las dos referencias HTML y la carpeta `alusora-catalog`, o restaura el respaldo `.before-alusora`. Verifica en una rama de prueba. Si necesitas que se actualice el catálogo de origen y se validen los filtros y la API, hace falta el ZIP de la versión que contiene el código del sitio actual.

## Validación realizada

Se comprobó la sintaxis JavaScript y la vista previa de los seis carruseles. No se validó contra el sitio real ni su API.
