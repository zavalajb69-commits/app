# Envío Directo — envíos de dinero EE. UU. → México (prototipo)

Web app para enviar dólares a México por **depósito bancario (CLABE/SPEI)** o **retiro en efectivo**, con
cotizador en vivo, comparador de precios y códigos QR. **Los pagos son simulados: no se mueve dinero real.**

## Funciones

- Cotizador con tipo de cambio en vivo (open.er-api.com) y comparación con otras empresas (valores de referencia).
- Registro y entrada con correo o teléfono.
- Envío en 4 pasos: monto → quién recibe (CLABE validada, banco detectado, o punto de retiro) → pago simulado → confirmar.
- Comprobante con QR de seguimiento y botón para compartir por WhatsApp.
- Página pública `/r/<folio>` para quien recibe, con referencia y QR de retiro en efectivo.
- Cartel imprimible con QR de la app en `/qr`; instalable en el celular (PWA).
- Panel `/admin`: comisiones, margen cambiario, límites y estadísticas. El primer usuario registrado es admin.

## Desarrollo local

Requiere Node.js 20 o más reciente.

```powershell
npm install
npm run dev
```

Abre http://localhost:3000. Sin `DATABASE_URL` se usa PGlite (Postgres embebido) en `./data`, sin Docker.
Las variables están documentadas en `.env.example`.

## Despliegue en Render

`render.yaml` define el web service y la base PostgreSQL. En Render: **New → Blueprint** y elige este repo.
Agrega `PUBLIC_URL` con la dirección final para que los QR apunten al dominio correcto.

## Antes de mover dinero real

Hace falta un socio de pagos con licencias (MSB ante FinCEN, licencias estatales de transmisor de dinero),
verificación de identidad (KYC), controles AML y verificar las tarifas reales de la competencia.
