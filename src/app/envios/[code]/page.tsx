import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import CopyButton from "@/components/CopyButton";
import StatusSteps from "@/components/StatusSteps";
import { requireUser } from "@/lib/auth";
import { getOrigin, qrDataUrl } from "@/lib/qr";
import { getTransfer, shortName } from "@/lib/transfers";
import { fmtMXN, fmtUSD, prettyCode, transferStatus } from "@/lib/util";

export const metadata = { title: "Comprobante" };
export const dynamic = "force-dynamic";

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ nuevo?: string }>;
}) {
  const { code } = await params;
  const { nuevo } = await searchParams;
  const user = await requireUser(`/envios/${code}`);
  const t = await getTransfer(code);
  if (!t || t.user_id !== user.id) notFound();

  const status = transferStatus(t.created_at, t.method);
  const trackUrl = `${await getOrigin()}/r/${t.code}`;
  const qr = await qrDataUrl(trackUrl, 280);
  const mxn = fmtMXN(t.receive_centavos / 100);
  const msg =
    `Hola ${shortName(t.r_name)}, te envié ${mxn}` +
    (t.method === "cash" ? ` para retirar en ${t.cash_network}. Referencia: ${t.payout_ref}.` : ` a tu cuenta ${t.bank}.`) +
    ` Sigue tu envío aquí: ${trackUrl}`;

  return (
    <div className="mx-auto max-w-xl space-y-4">
      {nuevo && (
        <div className="rounded-2xl bg-emerald-700 p-5 text-white">
          <p className="text-lg font-bold">¡Envío creado!</p>
          <p className="text-sm text-emerald-50">Comparte el código QR o el enlace con quien recibe.</p>
        </div>
      )}

      <div className="card space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm muted">Folio</p>
            <p className="font-mono text-xl font-bold">{prettyCode(t.code)}</p>
          </div>
          <span className="pill">{status.label}</span>
        </div>
        <StatusSteps status={status} method={t.method} />

        <dl className="divide-y divide-stone-200 text-sm dark:divide-stone-800">
          {[
            ["Recibe", t.r_name],
            [
              "Destino",
              t.method === "bank" ? `${t.bank} · CLABE ****${t.clabe?.slice(-4)}` : `Retiro en ${t.cash_network}${t.state ? ` (${t.state})` : ""}`,
            ],
            ["Enviaste", fmtUSD(t.send_cents / 100)],
            ["Comisión", fmtUSD(t.fee_cents / 100)],
            ["Total pagado", fmtUSD((t.send_cents + t.fee_cents) / 100)],
            ["Tipo de cambio", `1 USD = ${t.rate.toFixed(4)} MXN`],
            ["Fecha", new Date(t.created_at).toLocaleString("es-MX", { dateStyle: "long", timeStyle: "short" })],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 py-2">
              <dt className="muted">{k}</dt>
              <dd className="text-right font-medium">{v}</dd>
            </div>
          ))}
          <div className="flex justify-between gap-4 py-3 text-base">
            <dt className="font-semibold">Llega a México</dt>
            <dd className="font-bold text-emerald-800 dark:text-emerald-300">{mxn}</dd>
          </div>
        </dl>

        {t.method === "cash" && (
          <div className="rounded-xl bg-stone-100 p-4 text-center dark:bg-stone-800">
            <p className="text-sm muted">Referencia de retiro</p>
            <p className="font-mono text-2xl font-bold tracking-widest">{t.payout_ref}</p>
            <p className="text-xs muted">Quien recibe la presenta con su identificación oficial.</p>
          </div>
        )}
      </div>

      <div className="card flex flex-col items-center gap-4 text-center">
        <h2 className="text-lg font-bold">QR para quien recibe</h2>
        <Image src={qr} alt="Código QR de seguimiento del envío" width={220} height={220} unoptimized className="rounded-xl" />
        <p className="text-sm muted">Al escanearlo ve el estado de su dinero{t.method === "cash" ? " y el código para retirarlo" : ""}.</p>
        <div className="no-print grid w-full gap-2 sm:grid-cols-2">
          <a
            className="btn bg-[#1f8f4e] hover:bg-[#187a42]"
            href={`https://wa.me/${t.r_phone ? `52${t.r_phone}` : ""}?text=${encodeURIComponent(msg)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Compartir por WhatsApp
          </a>
          <CopyButton text={trackUrl} label="Copiar enlace" />
        </div>
      </div>

      <div className="no-print flex justify-center gap-2">
        <Link href="/envios" className="btn-ghost">
          Mis envíos
        </Link>
        <Link href="/enviar" className="btn-ghost">
          Enviar otra vez
        </Link>
      </div>
    </div>
  );
}
