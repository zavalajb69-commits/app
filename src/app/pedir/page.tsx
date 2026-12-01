import { redirect } from "next/navigation";
import { basePath } from "@/lib/embed";
import OrderForm from "@/components/OrderForm";
import { getProduct } from "@/lib/catalog";
import { deliverySlots, getPhotoVersions, getSettings } from "@/lib/store";
import { fmtTime } from "@/lib/util";

export const metadata = { title: "Hacer pedido" };
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ producto?: string }> }) {
  const { producto } = await searchParams;
  const product = getProduct(producto ?? "");
  const base = await basePath();
  if (!product) redirect(base ? `${base}#catalogo` : "/#catalogo");
  const [settings, photos] = await Promise.all([getSettings(), getPhotoVersions()]);
  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Tu pedido</h1>
      <OrderForm
        product={product}
        slots={deliverySlots()}
        expressFeeCents={settings.expressFeeCents}
        deliveryFeeCents={settings.deliveryFeeCents}
        photoVersion={photos[product.id]}
        base={base}
        expressBy={fmtTime(new Date(Date.now() + settings.expressMinutes * 60_000))}
      />
    </>
  );
}
