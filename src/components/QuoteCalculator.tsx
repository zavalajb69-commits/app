"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { fmtMXN, fmtUSD } from "@/lib/util";

type Method = "bank" | "cash";
export type QuoteResponse = {
  quote: { sendUsd: number; feeUsd: number; totalUsd: number; rate: number; receiveMxn: number; method: Method };
  competitors: { name: string; feeUsd: number; rate: number; receiveMxn: number; totalUsd: number }[];
  mid: { rate: number; updated: string; live: boolean };
  limits: { min: number; max: number };
};

export function useQuote(amount: number, method: Method) {
  const [data, setData] = useState<QuoteResponse | null>(null);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (!(amount > 0)) return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const r = await fetch(`/api/quote?amount=${amount}&method=${method}`, { signal: ctrl.signal });
        setData(await r.json());
      } catch {
        /* cancelado */
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [amount, method]);
  return { data, loading };
}

export function MethodToggle({ value, onChange }: { value: Method; onChange: (m: Method) => void }) {
  const opts: { v: Method; t: string; d: string }[] = [
    { v: "bank", t: "Depósito bancario", d: "A cuenta CLABE · SPEI" },
    { v: "cash", t: "Retiro en efectivo", d: "OXXO, Elektra, Coppel…" },
  ];
  return (
    <div role="radiogroup" aria-label="Cómo recibe el dinero" className="grid grid-cols-2 gap-2">
      {opts.map((o) => (
        <button
          key={o.v}
          type="button"
          role="radio"
          aria-checked={value === o.v}
          onClick={() => onChange(o.v)}
          className={`rounded-xl border-2 px-3 py-3 text-left transition ${
            value === o.v
              ? "border-emerald-600 bg-emerald-50 dark:bg-emerald-950"
              : "border-stone-200 hover:border-stone-300 dark:border-stone-800"
          }`}
        >
          <span className="block text-sm font-semibold">{o.t}</span>
          <span className="block text-xs muted">{o.d}</span>
        </button>
      ))}
    </div>
  );
}

export default function QuoteCalculator() {
  const [amountText, setAmountText] = useState("200");
  const [method, setMethod] = useState<Method>("bank");
  const amount = Number(amountText) || 0;
  const { data, loading } = useQuote(amount, method);
  const q = data?.quote;
  const rivals = data ? [...data.competitors].sort((a, b) => b.receiveMxn - a.receiveMxn) : [];
  const bestRival = rivals[0];

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
      <div className="card space-y-4">
        <div>
          <label htmlFor="amount" className="label">
            Tú envías
          </label>
          <div className="relative">
            <input
              id="amount"
              inputMode="decimal"
              className="input pr-16 text-2xl font-bold"
              value={amountText}
              onChange={(e) => setAmountText(e.target.value.replace(/[^\d.]/g, ""))}
            />
            <span className="absolute inset-y-0 right-4 flex items-center font-semibold muted">USD</span>
          </div>
        </div>
        <MethodToggle value={method} onChange={setMethod} />
        <div aria-live="polite" className={`rounded-xl bg-emerald-50 p-4 dark:bg-emerald-950 ${loading ? "opacity-60" : ""}`}>
          <p className="text-sm muted">Recibe en México</p>
          <p className="text-3xl font-bold text-emerald-800 dark:text-emerald-300">{q ? fmtMXN(q.receiveMxn) : "—"}</p>
          {q && (
            <dl className="mt-3 grid grid-cols-2 gap-y-1 text-sm">
              <dt className="muted">Tipo de cambio</dt>
              <dd className="text-right font-medium">1 USD = {q.rate.toFixed(4)} MXN</dd>
              <dt className="muted">Comisión</dt>
              <dd className="text-right font-medium">{fmtUSD(q.feeUsd)}</dd>
              <dt className="muted">Total a pagar</dt>
              <dd className="text-right font-semibold">{fmtUSD(q.totalUsd)}</dd>
            </dl>
          )}
        </div>
        {data && (amount < data.limits.min || amount > data.limits.max) && (
          <p className="error">
            Puedes enviar de {fmtUSD(data.limits.min)} a {fmtUSD(data.limits.max)} por envío.
          </p>
        )}
        <Link href={`/enviar?amount=${amount}&method=${method}`} className="btn w-full text-lg">
          Enviar ahora
        </Link>
        {data && !data.mid.live && (
          <p className="text-xs muted">Sin conexión al tipo de cambio en vivo: se muestra un valor de respaldo.</p>
        )}
      </div>

      <div className="card">
        <h2 className="text-lg font-bold">Compara cuánto llega</h2>
        <p className="mb-4 text-sm muted">Para {fmtUSD(amount || 0)} con {method === "bank" ? "depósito bancario" : "retiro en efectivo"}.</p>
        {q && bestRival && q.receiveMxn > bestRival.receiveMxn && (
          <p className="mb-4 pill">Llegan {fmtMXN(q.receiveMxn - bestRival.receiveMxn)} más que con la mejor alternativa</p>
        )}
        <div className="overflow-hidden rounded-xl border border-stone-200 dark:border-stone-800">
          <table className="w-full text-sm">
            <thead className="bg-stone-100 text-left text-xs uppercase tracking-wide muted dark:bg-stone-800">
              <tr>
                <th className="px-3 py-2">Empresa</th>
                <th className="px-3 py-2 text-right">Comisión</th>
                <th className="px-3 py-2 text-right">Recibe</th>
              </tr>
            </thead>
            <tbody>
              {q && (
                <tr className="bg-emerald-50 font-semibold dark:bg-emerald-950">
                  <td className="px-3 py-2.5">Nosotros</td>
                  <td className="px-3 py-2.5 text-right">{fmtUSD(q.feeUsd)}</td>
                  <td className="px-3 py-2.5 text-right text-emerald-800 dark:text-emerald-300">{fmtMXN(q.receiveMxn)}</td>
                </tr>
              )}
              {rivals.map((c) => (
                <tr key={c.name} className="border-t border-stone-200 dark:border-stone-800">
                  <td className="px-3 py-2.5">{c.name}</td>
                  <td className="px-3 py-2.5 text-right">{fmtUSD(c.feeUsd)}</td>
                  <td className="px-3 py-2.5 text-right">{fmtMXN(c.receiveMxn)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs muted">
          Montos de otras empresas: estimaciones de referencia para la demo, no tarifas oficiales.
          {data?.mid.updated && ` Tipo de cambio actualizado: ${new Date(data.mid.updated).toLocaleString("es-MX")}.`}
        </p>
      </div>
    </div>
  );
}
