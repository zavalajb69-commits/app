import Image from "next/image";
import Link from "next/link";
import QuoteCalculator from "@/components/QuoteCalculator";
import { getOrigin, qrDataUrl } from "@/lib/qr";

export default async function Home() {
  const origin = await getOrigin();
  const qr = await qrDataUrl(origin, 240);

  return (
    <div className="space-y-12">
      <section className="space-y-3">
        <span className="pill">EE. UU. → México</span>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
          Más pesos para tu familia,
          <br className="hidden sm:block" /> menos comisiones para ti.
        </h1>
        <p className="max-w-2xl text-lg muted">
          Envía a una cuenta bancaria o para retirar en efectivo en miles de tiendas. Sabes desde el principio cuánto llega.
        </p>
      </section>

      <QuoteCalculator />

      <section className="grid gap-4 sm:grid-cols-3">
        {[
          ["1", "Cotiza", "Escribe cuánto quieres enviar y ve al instante cuánto recibe."],
          ["2", "Elige quién recibe", "Depósito a su CLABE o retiro en efectivo con referencia y código QR."],
          ["3", "Comparte el QR", "Mándale el comprobante por WhatsApp para que siga su envío."],
        ].map(([n, t, d]) => (
          <div key={n} className="card">
            <span className="grid size-8 place-items-center rounded-full bg-emerald-700 text-sm font-bold text-white">{n}</span>
            <h3 className="mt-3 font-semibold">{t}</h3>
            <p className="text-sm muted">{d}</p>
          </div>
        ))}
      </section>

      <section className="card flex flex-col items-center gap-6 sm:flex-row">
        <Image src={qr} alt="Código QR para abrir la app en el celular" width={160} height={160} unoptimized className="rounded-xl" />
        <div className="space-y-2 text-center sm:text-left">
          <h2 className="text-xl font-bold">Ábrelo en tu celular</h2>
          <p className="muted">
            Escanea el código con la cámara y agrega la app a tu pantalla de inicio. No necesitas descargar nada.
          </p>
          <Link href="/qr" className="btn-ghost">
            Imprimir cartel con QR
          </Link>
        </div>
      </section>
    </div>
  );
}
