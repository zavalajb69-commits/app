import Image from "next/image";
import PrintButton from "@/components/PrintButton";
import { getOrigin, qrDataUrl } from "@/lib/qr";
import { APP_NAME } from "@/lib/util";

export const metadata = { title: "Cartel con QR" };
export const dynamic = "force-dynamic";

// Cartel para imprimir y pegar en tiendas, iglesias, consulados, etc.
export default async function Page() {
  const origin = await getOrigin();
  const qr = await qrDataUrl(origin, 600);
  return (
    <div className="mx-auto max-w-md space-y-4">
      <div className="card space-y-5 py-10 text-center print:border-0 print:shadow-none">
        <p className="text-sm font-semibold uppercase tracking-widest text-emerald-700">{APP_NAME}</p>
        <h1 className="text-3xl font-extrabold">Envía dinero a México</h1>
        <p className="text-lg muted">Escanea con la cámara de tu celular</p>
        <Image src={qr} alt="Código QR de la app" width={300} height={300} unoptimized className="mx-auto" />
        <p className="font-mono text-sm break-all">{origin.replace(/^https?:\/\//, "")}</p>
        <ul className="mx-auto max-w-xs space-y-1 text-left text-sm">
          <li>✓ Depósito a cualquier banco en México</li>
          <li>✓ Retiro en efectivo en miles de tiendas</li>
          <li>✓ Sabes cuánto llega antes de enviar</li>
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
