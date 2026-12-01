import Image from "next/image";
import { notFound } from "next/navigation";
import StatusSteps from "@/components/StatusSteps";
import { qrDataUrl } from "@/lib/qr";
import { getTransfer, shortName } from "@/lib/transfers";
import { fmtMXN, prettyCode, transferStatus } from "@/lib/util";

export const metadata = { title: "Seguimiento de envío", robots: { index: false } };
export const dynamic = "force-dynamic";

// Página pública para quien recibe: solo datos mínimos (sin montos en USD ni datos del remitente).
export default async function Page({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const t = await getTransfer(code);
  if (!t) notFound();
  const status = transferStatus(t.created_at, t.method);
  const ready = status.key === "done";
  const pickupQr = t.method === "cash" && t.payout_ref ? await qrDataUrl(t.payout_ref, 260) : null;

  return (
    <div className="mx-auto max-w-md space-y-4">
      <div className="card space-y-5 text-center">
        <p className="text-sm muted">Envío {prettyCode(t.code)}</p>
        <h1 className="text-2xl font-bold">Hola, {shortName(t.r_name)}</h1>
        <p>
          Te enviaron <span className="block text-4xl font-extrabold text-emerald-800 dark:text-emerald-300">{fmtMXN(t.receive_centavos / 100)}</span>
        </p>
        <StatusSteps status={status} method={t.method} />
        <p className="rounded-xl bg-stone-100 p-3 text-sm dark:bg-stone-800">
          {t.method === "bank"
            ? ready
              ? `El dinero ya está en tu cuenta ${t.bank} terminación ${t.clabe?.slice(-4)}.`
              : `Lo depositaremos en tu cuenta ${t.bank} terminación ${t.clabe?.slice(-4)}.`
            : ready
              ? `Ya puedes retirarlo en cualquier ${t.cash_network}.`
              : `Pronto podrás retirarlo en ${t.cash_network}. Esta página se actualiza al recargarla.`}
        </p>
      </div>

      {pickupQr && (
        <div className="card space-y-3 text-center">
          <h2 className="text-lg font-bold">Para retirar en {t.cash_network}</h2>
          <p className="text-sm muted">Muestra este código en caja junto con tu identificación oficial (INE o pasaporte).</p>
          <Image src={pickupQr} alt="Código QR de retiro" width={220} height={220} unoptimized className="mx-auto rounded-xl" />
          <p className="font-mono text-2xl font-bold tracking-widest">{t.payout_ref}</p>
          {!ready && <p className="pill bg-amber-100 text-amber-900 dark:bg-amber-900 dark:text-amber-100">Aún no está listo para retirar</p>}
        </div>
      )}
    </div>
  );
}
