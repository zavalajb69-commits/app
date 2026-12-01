"use client";

import Link from "next/link";
import { useState } from "react";
import ProductImage from "./ProductImage";
import { OCCASIONS, PRODUCTS, type Occasion } from "@/lib/catalog";
import { fmtMoney } from "@/lib/util";

export default function Catalog({ photos, base = "" }: { photos: Record<string, number>; base?: string }) {
  const [occasion, setOccasion] = useState<Occasion | null>(null);
  const items = occasion ? PRODUCTS.filter((p) => p.occasions.includes(occasion)) : PRODUCTS;

  return (
    <div className="space-y-4">
      <div role="group" aria-label="Filtrar por ocasión" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {[null, ...OCCASIONS].map((o) => (
          <button
            key={o ?? "todas"}
            type="button"
            aria-pressed={occasion === o}
            onClick={() => setOccasion(o)}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${
              occasion === o
                ? "border-brand-600 bg-brand-600 text-white"
                : "border-stone-300 hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800"
            }`}
          >
            {o ?? "Todas"}
          </button>
        ))}
      </div>
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {items.map((p) => (
          <li key={p.id}>
            <Link
              href={`${base}/pedir?producto=${p.id}`}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:border-brand-400 hover:shadow-md dark:border-stone-800 dark:bg-stone-900"
            >
              <div className={`relative aspect-square overflow-hidden bg-gradient-to-br ${p.gradient}`}>
                <ProductImage product={p} version={photos[p.id]} className="transition duration-300 group-hover:scale-105" />
                {p.bestseller && <span className="pill absolute left-2 top-2 bg-white/90 text-brand-700 dark:bg-stone-900/90">Más pedido</span>}
              </div>
              <div className="flex flex-1 flex-col gap-1 p-3">
                <h3 className="text-sm font-semibold leading-tight sm:text-base">{p.name}</h3>
                <p className="line-clamp-2 text-xs muted">{p.description}</p>
                <p className="mt-auto pt-2 font-bold text-brand-700 dark:text-brand-400">{fmtMoney(p.priceCents)}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
