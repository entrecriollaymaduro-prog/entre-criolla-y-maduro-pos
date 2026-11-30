# Gestión Restaurante

Aplicación web operativa para costos, precios, inventario, egresos, pedidos y ventas.

## Funcionalidad

- Tablero de pedidos con estados de entrega y pago.
- Alta rápida de pedidos con productos, cantidades y observaciones.
- Cobro dividido entre efectivo y transferencia.
- Navegación responsive para celular, tablet y computador.
- Lectura y escritura de pedidos, ventas, inventario, costos, precios y egresos en Google Sheets.
- Confirmación de cobros que genera ventas en la hoja `VENTAS`.
- Caché local únicamente como respaldo cuando la conexión está temporalmente caída.

El proyecto se publica como HTML, CSS y JavaScript. La persistencia real se realiza mediante el Web App de Google Apps Script incluido en `apps-script/Code.gs`.

## Configuración para GitHub

- Coloca el archivo `logo.png` dentro de `dist/` para reemplazar el símbolo provisional de la marca.
- `APP_CONFIG.googleSheetsUrl` en `dist/app.production.js` ya apunta a la base oficial.
- Configura `APP_CONFIG.googleSheetsApiUrl` con la URL de implementación del Web App de Apps Script.

## Conectar Google Sheets

1. Abre el Google Sheets oficial y entra en **Extensiones → Apps Script**.
2. Copia el contenido de `apps-script/Code.gs` en el editor y guarda el proyecto.
3. Selecciona **Implementar → Nueva implementación → Aplicación web**.
4. Ejecutar como: tu cuenta. Para una página pública, selecciona **Cualquiera**; si la información es privada, usa una capa de autenticación antes de abrir el sitio públicamente.
5. Copia la URL que termina en `/exec` y pégala en `googleSheetsApiUrl` dentro de `dist/app.production.js`.
6. Sube nuevamente el contenido de `dist/` a GitHub Pages.

La hoja debe conservar las pestañas y encabezados del Excel organizado: `COSTOS_VARIABLES`, `COSTOS_FIJOS`, `PRODUCCION`, `PRECIOS`, `INVENTARIO`, `EGRESOS`, `PEDIDOS` y `VENTAS`.
