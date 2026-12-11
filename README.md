# Nuestros viajes

Una web para que una pareja (o cualquier grupo) planifique sus viajes del año y los recuerde después. Está pensada para usarse desde el teléfono, funciona sin conexión y se instala como app.

**Qué incluye**

- **Viajes** con portada, fechas, temática, clima en vivo y un "pase de abordar".
- **Itinerario** día a día, con ideas de lugares para visitar.
- **Gastos** con check de pagado, fecha de pago y pagos en cuotas repartidos en varios meses.
- **Lo que gastamos allá**: un presupuesto diario durante el viaje, con conversión de moneda.
- **Pendientes** antes, durante y después de cada viaje, con sugerencias según la temática.
- **Calendario** con los viajes, los pagos y las acciones de cada mes, y el total de gastos del mes.
- **Plan financiero** mes a mes: ingresos, gastos fijos y cómo queda el colchón con cada pago.
- **Álbum** de fotos y diario de cada viaje, y **mapa** con la ruta.
- **Plantillas** para crear viajes parecidos a otros que ya hicieron.
- **Tasas del día** (bolívar: BCV, Binance y Zelle; peso colombiano y otras monedas).
- **Sincronización** entre dos o más teléfonos: lo que uno cambia, el otro lo ve.

Todo empieza vacío. El nombre de la pareja, sus fotos y la ciudad de salida se cambian en **Ajustes**, y los viajes se crean con el botón **+**.

## Cómo está hecha

Es una web estática sin compilación: `index.html`, `app.js` y `styles.css`, más `data.js` con los datos iniciales. Se publica en **Cloudflare Pages**, y `publicar/_worker.js` añade tres servicios:

- `/api/tasas`: las tasas del día.
- `/api/sync/:espacio`: el plan compartido entre teléfonos (Cloudflare D1).
- `/api/foto/:espacio/:id/:tamaño`: las fotos compartidas (Cloudflare KV).

Sin el worker la web funciona igual, pero solo en el dispositivo y con menos tasas.

## Probarla en tu computadora

```
python -m http.server 8765
```

Luego abre http://localhost:8765.

## Publicarla en Cloudflare (Windows)

Necesitas una cuenta gratuita de Cloudflare y Node.js instalado.

1. Abre `configurar-cloudflare.ps1` y cambia `$Proyecto` por el nombre que quieras para tu web.
2. Haz doble clic en `configurar-cloudflare.cmd`. El script inicia sesión en Cloudflare, crea la base de datos y el almacén de fotos, y publica. Tu web queda en `https://<nombre>.pages.dev`.
3. Para publicar cambios más adelante, usa `publicar.cmd`.

`preparar.cmd` copia la web a la carpeta `publicar`, que es la que se sube.

Para compartir el plan entre teléfonos: **Ajustes → Crear nuestro espacio compartido → Enviar enlace**.

## Personalizar

- **Viajes iniciales**: puedes ponerlos en `data.js` (`trips`). Mira el formato en lo que guarda la web al exportar una copia de seguridad.
- **Portadas incluidas**: cada foto va en cuatro tamaños dentro de `assets/img/`: `nombre-p.jpg` (vertical, 1290×2240), `nombre-l.jpg` (horizontal, 2400×1500), `nombre-m.jpg` (1200×900) y `nombre-s.jpg` (480×480). En `data.js` se escribe `cover: 'assets/img/nombre'`.
- **Funcionamiento sin conexión**: después de cambiar archivos, sube el número de `VERSION` en `sw.js`.

## Créditos

Mapas © OpenStreetMap, imágenes satelitales © Esri, clima de Open-Meteo, tasas de DolarApi, Binance P2P, datos.gov.co y ExchangeRate-API. Foto de fondo: Punta Aguirre, Mochima (CC0).

## Licencia

MIT: puedes usarla, modificarla y compartirla libremente. Mira el archivo `LICENSE`.
