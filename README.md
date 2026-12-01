# Flores Último Minuto — florería 24 horas (prototipo)

Web app para una florería abierta las 24 horas, pensada para **pedidos de último momento**: el cliente elige un
arreglo, escribe el mensaje de la tarjeta y lo recibe en ~90 minutos o en el horario que elija, de día o de noche.
**Los pagos son simulados: no se cobra nada.**

## Funciones

- Catálogo con filtro por ocasión (amor, cumpleaños, disculpas, condolencias…).
- Pedido en una sola página y **sin crear cuenta**: entrega exprés o por horario (ventanas de 2 h durante las próximas 24 h),
  dirección, mensaje de tarjeta (con sugerencias y opción anónima) y datos de contacto.
- Precio, costo de envío y hora de entrega se recalculan en el servidor.
- Página de seguimiento `/pedido/<número>` con estado, QR y botón para compartir por WhatsApp; búsqueda en `/rastrear`.
- Panel `/admin` para la florería: pedidos ordenados por hora de entrega, avisos de atrasados, botones para avanzar el estado
  (recibido → preparando → en camino → entregado) y costos de envío. El primer usuario registrado en `/registro` es admin.
- Cartel imprimible con QR en `/qr`; se puede instalar en el celular (PWA).

## Desarrollo local

Requiere Node.js 20 o más reciente.

```powershell
npm install
npm run dev
```

Abre http://localhost:3000. Sin `DATABASE_URL` se usa PGlite (Postgres embebido) en `./data`, sin Docker.
Las variables están en `.env.example`. El catálogo está en `src/lib/catalog.ts`.

## Despliegue en Render

`render.yaml` define el web service y la base PostgreSQL (**New → Blueprint** en Render).
Define `PUBLIC_URL` con la dirección final para que los QR apunten al dominio correcto.

## Pendiente para producción

Fotos reales de los arreglos, pasarela de pago real, zonas de cobertura por código postal, avisos por WhatsApp o SMS
al cliente y control de inventario.

## Fotos

Cada arreglo muestra, en este orden: la foto que suba la florería desde `/admin` → una foto de referencia → su ilustración.
Las fotos de referencia en `public/fotos/` son de dominio público (CC0 o marca de dominio público), obtenidas con
[Openverse](https://openverse.org). No muestran los arreglos reales de la florería: conviene reemplazarlas por fotos propias.

| Arreglo | Fuente | Licencia |
|---|---|---|
| Docena de rosas rojas | [WordPress Photo Directory](https://wordpress.org/photos/photo/3976af714f/) | CC0 1.0 |
| Caja de 24 rosas | [StockSnap](https://stocksnap.io/photo/box-pink-GIWDYUAVTC) | CC0 1.0 |
| Ramo de girasoles | [Flickr](https://www.flickr.com/photos/41284017@N08/8425085741) | Dominio público |
| Tulipanes en florero | [rawpixel](https://www.rawpixel.com/image/5907212/photo-image-background-flower-public-domain) | CC0 1.0 |
| Arreglo mixto primavera | [rawpixel](https://www.rawpixel.com/image/6037127/photo-image-background-flower-public-domain) | CC0 1.0 |
| Orquídea en maceta | [WordPress Photo Directory](https://wordpress.org/photos/photo/9746abb8cb/) | CC0 1.0 |
| Rosas con globo y chocolates | [StockSnap](https://stocksnap.io/photo/box-red-KTXVUK1OWR) | CC0 1.0 |
| Arreglo de condolencias | [rawpixel](https://www.rawpixel.com/image/5965535/bouquet-roses-and-white-lilies) | CC0 1.0 |
