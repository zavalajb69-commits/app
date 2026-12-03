import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductImage from "@/components/ProductImage";
import CopyButton from "@/components/CopyButton";
import StatusSteps from "@/components/StatusSteps";
import { getProduct } from "@/lib/catalog";
import { basePath } from "@/lib/embed";
import { getOrigin, qrDataUrl } from "@/lib/qr";
import { getOrder, getPhotoVersions } from "@/lib/store";
import { fmtDateTime, fmtMoney, prettyCode, shortName, statusLabel } from "@/lib/util";

export const metadata = { title: "Mi pedido", robots: { index: false } };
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
  const o = await getOrder(code);
  if (!o) notFound();

  const product = getProduct(o.product_id);
  const [photos, base] = await Promise.all([getPhotoVersions(), basePath()]);
  const url = `${await getOrigin()}/pedido/${o.code}`;
  const qr = await qrDataUrl(url, 280);
  const share = `Mi pedido de flores ${prettyCode(o.code)} (${o.product_name}). Síguelo aquí: ${url}`;

  return (
    <div className="mx-auto max-w-xl space-y-4">
      {nuevo && (
        <div className="rounded-2xl bg-brand-600 p-5 text-white">
          <p className="text-lg font-bold">¡Pedido confirmado! 🌸</p>
          <p className="text-sm text-brand-50">Guarda este enlace o el QR para seguir tu entrega.</p>
        </div>
      )}

      <div className="card space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm muted">Pedido</p>
            <p className="font-mono text-xl font-bold">{prettyCode(o.code)}</p>
          </div>
          <span className="pill">{statusLabel(o.status)}</span>
        </div>
        <StatusSteps status={o.status} />

        <div className="flex items-center gap-3 rounded-xl bg-stone-100 p-3 dark:bg-stone-800">
          <span className={`grid size-20 shrink-0 place-items-center overflow-hidden rounded-xl bg-gradient-to-br text-3xl ${product?.gradient ?? ""}`}>
            {product ? <ProductImage product={product} version={photos[product.id]} artPadding="p-1" /> : <span aria-hidden>💐</span>}
          </span>
          <div>
            <p className="font-semibold">{o.product_name}</p>
            <p className="text-sm muted">{o.window_label}</p>
          </div>
        </div>

        <dl className="divide-y divide-stone-200 text-sm dark:divide-stone-800">
          {[
            ["Para", shortName(o.recipient_name)],
            ["Dónde", `${o.colonia}, C.P. ${o.zip}`],
            ["Entrega a más tardar", fmtDateTime(o.deliver_by)],
            ["Tarjeta", o.card_message ? `“${o.card_message}”${o.anonymous ? " (anónimo)" : ""}` : "Sin mensaje"],
            ["Arreglo", fmtMoney(o.price_cents, o.currency)],
            [o.express ? "Entrega exprés" : "Entrega programada", fmtMoney(o.delivery_fee_cents, o.currency)],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 py-2">
              <dt className="shrink-0 muted">{k}</dt>
              <dd className="text-right font-medium">{v}</dd>
            </div>
          ))}
          <div className="flex justify-between gap-4 py-3 text-base">
            <dt className="font-semibold">Total (pago simulado)</dt>
            <dd className="font-bold">{fmtMoney(o.total_cents, o.currency)}</dd>
          </div>
        </dl>
        <p className="text-xs muted">Última actualización: {fmtDateTime(o.updated_at)} · Recarga la página para ver cambios</p>
      </div>

      <div className="card flex flex-col items-center gap-4 text-center">
        <h2 className="text-lg font-bold">Sigue tu pedido desde el celular</h2>
        <Image src={qr} alt="Código QR de seguimiento del pedido" width={200} height={200} unoptimized className="rounded-xl" />
        <div className="no-print grid w-full gap-2 sm:grid-cols-2">
          <a className="btn bg-[#1f8f4e] hover:bg-[#187a42]" href={`https://wa.me/?text=${encodeURIComponent(share)}`} target="_blank" rel="noopener noreferrer">
            Compartir por WhatsApp
          </a>
          <CopyButton text={url} label="Copiar enlace" />
        </div>
      </div>

      <div className="no-print text-center">
        <Link href={base ? `${base}#catalogo` : "/#catalogo"} className="btn-ghost">
          Pedir otro arreglo
        </Link>
      </div>
    </div>
  );
}
