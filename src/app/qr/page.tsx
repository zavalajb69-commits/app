import Image from "next/image";
import PrintButton from "@/components/PrintButton";
import { getOrigin, qrDataUrl } from "@/lib/qr";
import { APP_NAME } from "@/lib/util";

export const metadata = { title: "Cartel con QR" };
export const dynamic = "force-dynamic";

// Cartel para imprimir y pegar en el mostrador, cafeterías, oficinas, hospitales, etc.
export default async function Page() {
  const origin = await getOrigin();
  const qr = await qrDataUrl(origin, 600);
  return (
    <div className="mx-auto max-w-md space-y-4">
      <div className="card space-y-5 py-10 text-center print:border-0 print:shadow-none">
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-600">{APP_NAME}</p>
        <h1 className="text-3xl font-extrabold">Flores a domicilio 24 horas</h1>
        <p className="text-lg muted">Escanea con la cámara de tu celular</p>
        <Image src={qr} alt="Código QR de la florería" width={300} height={300} unoptimized className="mx-auto" />
        <p className="font-mono text-sm break-all">{origin.replace(/^https?:\/\//, "")}</p>
        <ul className="mx-auto max-w-xs space-y-1 text-left text-sm">
          <li>✓ Abierto las 24 horas, los 365 días</li>
          <li>✓ Entrega exprés el mismo día, incluso de noche</li>
          <li>✓ Pide sin crear cuenta y sigue tu pedido</li>
        </ul>
      </div>
      {origin.includes("localhost") && (
        <p className="no-print error">
          Este QR apunta a localhost y no abrirá en un celular. En producción se usa la dirección pública (o define PUBLIC_URL).
        </p>
      )}
      <div className="no-print text-center">
        <PrintButton />
      </div>
    </div>
  );
}
