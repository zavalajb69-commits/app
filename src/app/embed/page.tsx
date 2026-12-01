import Catalog from "@/components/Catalog";
import { getPhotoVersions, getSettings } from "@/lib/store";
import { fmtMoney, fmtTime } from "@/lib/util";

export const metadata = { title: "Pedir flores", robots: { index: false } };
export const dynamic = "force-dynamic";

// Catálogo para incrustar en la página web de la florería (sin encabezado, pie ni portada propios).
export default async function Page() {
  const [settings, photos] = await Promise.all([getSettings(), getPhotoVersions()]);
  const expressBy = new Date(Date.now() + settings.expressMinutes * 60_000);
  return (
    <section id="catalogo" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-brand-50 px-4 py-3 text-sm">
        <p>
          <span className="mr-1 inline-block size-2 animate-pulse rounded-full bg-lime-500 align-middle" />
          <strong>Abierto 24 horas.</strong> Si pides ahora, llega antes de las {fmtTime(expressBy)}.
        </p>
        <p className="muted">
          Exprés {fmtMoney(settings.expressFeeCents)} · programada {fmtMoney(settings.deliveryFeeCents)}
        </p>
      </div>
      <Catalog photos={photos} base="/embed" />
    </section>
  );
}
