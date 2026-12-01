import ArrangementArt from "./ArrangementArt";
import type { Product } from "@/lib/catalog";

// Imagen del arreglo: foto subida por la florería → foto de banco de dominio público → ilustración.
export default function ProductImage({
  product,
  version,
  className = "",
  artPadding = "p-2",
}: {
  product: Product;
  version?: number;
  className?: string;
  artPadding?: string;
}) {
  const src = version ? `/foto/${product.id}?v=${version}` : product.photo?.src;
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- fotos propias ya reducidas; evitamos el optimizador para no depender de él en Render
      <img src={src} alt={product.name} loading="lazy" className={`size-full object-cover ${className}`} />
    );
  }
  return <ArrangementArt art={product.art} title={product.name} className={`size-full ${artPadding} ${className}`} />;
}
