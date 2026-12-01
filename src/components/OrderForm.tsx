"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { createOrder } from "@/app/actions";
import ProductImage from "./ProductImage";
import type { Product } from "@/lib/catalog";
import { fmtMoney } from "@/lib/util";

type Slot = { iso: string; label: string };

const SUGGESTIONS = ["Feliz cumpleaños 🎉", "Te quiero mucho ❤️", "Perdóname 🙏", "Gracias por todo", "Mi más sentido pésame", "Que te recuperes pronto"];

export default function OrderForm({
  product,
  slots,
  expressFeeCents,
  deliveryFeeCents,
  expressBy,
  photoVersion,
  base = "",
}: {
  product: Product;
  slots: Slot[];
  expressFeeCents: number;
  deliveryFeeCents: number;
  expressBy: string;
  photoVersion?: number;
  base?: string;
}) {
  const [state, action, pending] = useActionState(createOrder, undefined);
  const [when, setWhen] = useState("express");
  const [message, setMessage] = useState("");
  const fee = when === "express" ? expressFeeCents : deliveryFeeCents;

  return (
    <form action={action} className="mx-auto grid max-w-3xl gap-5 lg:max-w-5xl lg:grid-cols-[1fr_320px] lg:items-start">
      <input type="hidden" name="productId" value={product.id} />
      <input type="hidden" name="when" value={when} />
      <input type="hidden" name="base" value={base} />

      <div className="space-y-5">
        <section className="card space-y-3">
          <h2 className="text-lg font-bold">1. ¿Cuándo lo entregamos?</h2>
          <button
            type="button"
            onClick={() => setWhen("express")}
            aria-pressed={when === "express"}
            className={`flex w-full items-center gap-3 rounded-xl border-2 p-4 text-left transition ${
              when === "express" ? "border-brand-600 bg-brand-50 dark:bg-brand-950" : "border-stone-200 dark:border-stone-800"
            }`}
          >
            <span aria-hidden className="text-2xl">⚡</span>
            <span className="flex-1">
              <span className="block font-semibold">Exprés: lo antes posible</span>
              <span className="block text-sm muted">Llega antes de las {expressBy}</span>
            </span>
            <span className="font-semibold">{fmtMoney(expressFeeCents)}</span>
          </button>
          <div
            className={`rounded-xl border-2 p-4 transition ${
              when !== "express" ? "border-brand-600 bg-brand-50 dark:bg-brand-950" : "border-stone-200 dark:border-stone-800"
            }`}
          >
            <label htmlFor="slot" className="flex items-center gap-3">
              <span aria-hidden className="text-2xl">🕒</span>
              <span className="flex-1">
                <span className="block font-semibold">En un horario</span>
                <span className="block text-sm muted">Ventanas de 2 horas, también de noche</span>
              </span>
              <span className="font-semibold">{fmtMoney(deliveryFeeCents)}</span>
            </label>
            <select
              id="slot"
              className="input mt-3"
              value={when === "express" ? "" : when}
              onChange={(e) => setWhen(e.target.value || "express")}
            >
              <option value="">Elige un horario…</option>
              {slots.map((s) => (
                <option key={s.iso} value={s.iso}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </section>

        <section className="card space-y-3">
          <h2 className="text-lg font-bold">2. ¿A quién se lo llevamos?</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="recipientName">Nombre de quien recibe</label>
              <input id="recipientName" name="recipientName" className="input" autoComplete="off" required />
            </div>
            <div>
              <label className="label" htmlFor="recipientPhone">Su teléfono (10 dígitos)</label>
              <input id="recipientPhone" name="recipientPhone" type="tel" inputMode="tel" className="input" autoComplete="off" required />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="address">Calle y número</label>
            <input id="address" name="address" className="input" autoComplete="off" required />
          </div>
          <div className="grid grid-cols-[1fr_120px] gap-3">
            <div>
              <label className="label" htmlFor="colonia">Colonia</label>
              <input id="colonia" name="colonia" className="input" autoComplete="off" required />
            </div>
            <div>
              <label className="label" htmlFor="zip">C.P.</label>
              <input id="zip" name="zip" inputMode="numeric" maxLength={5} className="input" autoComplete="off" required />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="addressNotes">Referencias (opcional)</label>
            <input id="addressNotes" name="addressNotes" className="input" placeholder="Casa azul, tocar el timbre 2, dejar en recepción…" />
          </div>
        </section>

        <section className="card space-y-3">
          <h2 className="text-lg font-bold">3. Mensaje de la tarjeta</h2>
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setMessage(s)}
                className="rounded-full border border-stone-300 px-3 py-1.5 text-sm hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800"
              >
                {s}
              </button>
            ))}
          </div>
          <textarea
            name="cardMessage"
            aria-label="Mensaje de la tarjeta"
            maxLength={300}
            rows={3}
            className="input py-3"
            placeholder="Escribe tu mensaje…"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="anonymous" className="size-4 accent-brand-600" />
            Enviar de forma anónima (no ponemos tu nombre en la tarjeta)
          </label>
        </section>

        <section className="card space-y-3">
          <h2 className="text-lg font-bold">4. Tus datos</h2>
          <p className="text-sm muted">Solo para avisarte cuando se entregue. No necesitas crear cuenta.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="senderName">Tu nombre</label>
              <input id="senderName" name="senderName" className="input" autoComplete="name" required />
            </div>
            <div>
              <label className="label" htmlFor="senderPhone">Tu teléfono (10 dígitos)</label>
              <input id="senderPhone" name="senderPhone" type="tel" inputMode="tel" className="input" autoComplete="tel" required />
            </div>
          </div>
        </section>
      </div>

      <aside className="card space-y-4 lg:sticky lg:top-20">
        <div className="flex items-center gap-3">
          <span className={`size-20 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br ${product.gradient}`}>
            <ProductImage product={product} version={photoVersion} artPadding="p-1" />
          </span>
          <div className="min-w-0">
            <p className="font-semibold leading-tight">{product.name}</p>
            <Link href={base ? `${base}#catalogo` : "/#catalogo"} className="text-sm text-brand-700 underline dark:text-brand-400">
              Cambiar arreglo
            </Link>
          </div>
        </div>
        <dl className="space-y-1.5 text-sm">
          <div className="flex justify-between">
            <dt className="muted">Arreglo</dt>
            <dd>{fmtMoney(product.priceCents)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="muted">Entrega {when === "express" ? "exprés" : "programada"}</dt>
            <dd>{fmtMoney(fee)}</dd>
          </div>
          <div className="flex justify-between border-t border-stone-200 pt-2 text-base font-bold dark:border-stone-800">
            <dt>Total</dt>
            <dd>{fmtMoney(product.priceCents + fee)}</dd>
          </div>
        </dl>
        <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900 dark:bg-amber-950 dark:text-amber-100">
          Pago simulado: esta demo no cobra nada ni pide datos de tarjeta.
        </p>
        {state?.error && <p className="error">{state.error}</p>}
        <button className="btn w-full text-lg" disabled={pending}>
          {pending ? "Enviando pedido…" : "Confirmar pedido"}
        </button>
      </aside>
    </form>
  );
}
