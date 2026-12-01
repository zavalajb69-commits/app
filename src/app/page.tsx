import Image from "next/image";
import Link from "next/link";
import Catalog from "@/components/Catalog";
import { getOrigin, qrDataUrl } from "@/lib/qr";
import { getPhotoVersions, getSettings } from "@/lib/store";
import { fmtMoney, fmtTime } from "@/lib/util";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [settings, origin, photos] = await Promise.all([getSettings(), getOrigin(), getPhotoVersions()]);
  const qr = await qrDataUrl(origin, 240);
  const expressBy = new Date(Date.now() + settings.expressMinutes * 60_000);

  return (
    <div className="space-y-12">
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 to-brand-400 p-6 text-white sm:p-10">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">
          <span className="size-2 animate-pulse rounded-full bg-lime-300" /> Abierto ahora · 24 horas
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
          ¿Se te olvidó? <br />
          Llegamos hoy, a cualquier hora.
        </h1>
        <p className="mt-3 max-w-xl text-lg text-brand-50">
          Pide en 2 minutos, sin crear cuenta. Si pides ahora, tus flores llegan <strong>antes de las {fmtTime(expressBy)}</strong>
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href="#catalogo" className="btn bg-white text-brand-700 hover:bg-brand-50">
            Ver arreglos
          </a>
          <Link href="/rastrear" className="btn border border-white/50 bg-transparent hover:bg-white/10">
            Rastrear mi pedido
          </Link>
        </div>
      </section>

      <section id="catalogo" className="scroll-mt-20 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-2xl font-bold">Elige tu arreglo</h2>
          <p className="text-sm muted">
            Entrega exprés {fmtMoney(settings.expressFeeCents)} · programada {fmtMoney(settings.deliveryFeeCents)}
          </p>
        </div>
        <Catalog photos={photos} />
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {[
          ["1", "Elige", "Escoge el arreglo y escribe el mensaje de la tarjeta."],
          ["2", "Dinos cuándo", `Exprés en ~${settings.expressMinutes} min o en el horario que prefieras, de día o de noche.`],
          ["3", "Sigue tu pedido", "Te damos un QR y un enlace para ver cuándo sale y cuándo se entrega."],
        ].map(([n, t, d]) => (
          <div key={n} className="card">
            <span className="grid size-8 place-items-center rounded-full bg-brand-600 text-sm font-bold text-white">{n}</span>
            <h3 className="mt-3 font-semibold">{t}</h3>
            <p className="text-sm muted">{d}</p>
          </div>
        ))}
      </section>

      <section className="card flex flex-col items-center gap-6 sm:flex-row">
        <Image src={qr} alt="Código QR para abrir la florería en el celular" width={160} height={160} unoptimized className="rounded-xl" />
        <div className="space-y-2 text-center sm:text-left">
          <h2 className="text-xl font-bold">Tenla siempre a la mano</h2>
          <p className="muted">
            Escanea el código con la cámara y agrega la florería a tu pantalla de inicio. La próxima vez que se te olvide una fecha,
            estamos a un toque.
          </p>
          <Link href="/qr" className="btn-ghost">
            Imprimir cartel con QR
          </Link>
        </div>
      </section>
    </div>
  );
}
