# Gestión Restaurante

Prototipo navegable para operar costos, precios, inventario, egresos, pedidos y ventas.

## MVP incluido

- Tablero de pedidos con estados de entrega y pago.
- Alta rápida de pedidos con productos, cantidades y observaciones.
- Cobro dividido entre efectivo y transferencia.
- Navegación visual por los módulos administrativos.
- Persistencia local de pedidos en el navegador.

El proyecto es HTML, CSS y JavaScript sin dependencias para facilitar su publicación y posterior conexión con un backend.

## Configuración para GitHub

- Coloca el archivo `logo.png` dentro de `dist/` para reemplazar el símbolo provisional de la marca.
- Edita `APP_CONFIG.googleSheetsUrl` en `dist/app.js` y pega allí el enlace directo al Google Sheets que alojará las tablas.
- Si el enlace aún no se configura, el botón de Google Sheets queda deshabilitado para evitar un acceso incorrecto.
