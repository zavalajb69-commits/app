"use client";

import { useActionState, useState } from "react";
import { createTransfer } from "@/app/actions";
import { MethodToggle, useQuote } from "./QuoteCalculator";
import { bankFromClabe, CASH_NETWORKS, fmtMXN, fmtUSD, isValidClabe } from "@/lib/util";

type Method = "bank" | "cash";
export type SavedRecipient = {
  id: number;
  name: string;
  phone: string | null;
  method: Method;
  bank: string | null;
  clabe: string | null;
  cash_network: string | null;
};

const STEPS = ["Monto", "Quién recibe", "Pago", "Confirmar"];
const onlyDigits = (s: string) => s.replace(/\D/g, "");

export default function SendFlow({
  recipients,
  initialAmount,
  initialMethod,
  limits,
}: {
  recipients: SavedRecipient[];
  initialAmount: number;
  initialMethod: Method;
  limits: { min: number; max: number };
}) {
  const [step, setStep] = useState(0);
  const [amountText, setAmountText] = useState(String(initialAmount));
  const [method, setMethod] = useState<Method>(initialMethod);
  const amount = Number(amountText) || 0;
  const { data } = useQuote(amount, method);
  const q = data?.quote;

  const usable = recipients.filter((r) => r.method === method);
  const [recipientId, setRecipientId] = useState<number>(0);
  const selected = usable.find((r) => r.id === recipientId);
  const [r, setR] = useState({ name: "", phone: "", clabe: "", network: CASH_NETWORKS[0], state: "" });
  const [payWith, setPayWith] = useState("debit");
  const [localError, setLocalError] = useState("");
  const [state, action, pending] = useActionState(createTransfer, undefined);

  const changeMethod = (m: Method) => {
    setMethod(m);
    setRecipientId(0);
  };

  function next() {
    setLocalError("");
    if (step === 0 && (amount < limits.min || amount > limits.max)) {
      return setLocalError(`Puedes enviar de ${fmtUSD(limits.min)} a ${fmtUSD(limits.max)}.`);
    }
    if (step === 1 && !selected) {
      if (r.name.trim().length < 3) return setLocalError("Escribe el nombre completo de quien recibe.");
      if (onlyDigits(r.phone).length !== 10) return setLocalError("El teléfono debe tener 10 dígitos.");
      if (method === "bank" && !isValidClabe(onlyDigits(r.clabe))) {
        return setLocalError("La CLABE no es válida. Revisa los 18 dígitos.");
      }
    }
    setStep((s) => s + 1);
  }

  const recipientName = selected?.name ?? r.name;
  const destination =
    method === "bank"
      ? `${selected?.bank ?? bankFromClabe(onlyDigits(r.clabe))} · CLABE terminación ${(selected?.clabe ?? onlyDigits(r.clabe)).slice(-4)}`
      : `Retiro en ${selected?.cash_network ?? r.network}`;

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <ol className="grid grid-cols-4 gap-2" aria-label="Pasos">
        {STEPS.map((s, i) => (
          <li key={s} aria-current={i === step ? "step" : undefined} className="space-y-1.5">
            <div className={`h-1.5 rounded-full ${i <= step ? "bg-emerald-600" : "bg-stone-200 dark:bg-stone-800"}`} />
            <span className={`block text-xs ${i === step ? "font-semibold" : "muted"}`}>{s}</span>
          </li>
        ))}
      </ol>

      <div className="card space-y-4">
        {step === 0 && (
          <>
            <h2 className="text-xl font-bold">¿Cuánto quieres enviar?</h2>
            <div className="relative">
              <input
                aria-label="Monto en dólares"
                inputMode="decimal"
                className="input pr-16 text-2xl font-bold"
                value={amountText}
                onChange={(e) => setAmountText(e.target.value.replace(/[^\d.]/g, ""))}
              />
              <span className="absolute inset-y-0 right-4 flex items-center font-semibold muted">USD</span>
            </div>
            <MethodToggle value={method} onChange={changeMethod} />
            {q && (
              <p className="rounded-xl bg-emerald-50 p-4 dark:bg-emerald-950">
                <span className="block text-sm muted">Recibe</span>
                <span className="text-2xl font-bold text-emerald-800 dark:text-emerald-300">{fmtMXN(q.receiveMxn)}</span>
                <span className="block text-sm muted">
                  Comisión {fmtUSD(q.feeUsd)} · 1 USD = {q.rate.toFixed(4)} MXN
                </span>
              </p>
            )}
          </>
        )}

        {step === 1 && (
          <>
            <h2 className="text-xl font-bold">¿Quién recibe?</h2>
            {usable.length > 0 && (
              <div className="space-y-2">
                {usable.map((s) => (
                  <label
                    key={s.id}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 p-3 ${
                      recipientId === s.id ? "border-emerald-600" : "border-stone-200 dark:border-stone-800"
                    }`}
                  >
                    <input type="radio" name="pick" checked={recipientId === s.id} onChange={() => setRecipientId(s.id)} />
                    <span>
                      <span className="block font-semibold">{s.name}</span>
                      <span className="block text-xs muted">
                        {s.method === "bank" ? `${s.bank} · ****${s.clabe?.slice(-4)}` : s.cash_network}
                      </span>
                    </span>
                  </label>
                ))}
                <label
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 p-3 ${
                    recipientId === 0 ? "border-emerald-600" : "border-stone-200 dark:border-stone-800"
                  }`}
                >
                  <input type="radio" name="pick" checked={recipientId === 0} onChange={() => setRecipientId(0)} />
                  <span className="font-semibold">Alguien nuevo</span>
                </label>
              </div>
            )}
            {!selected && (
              <div className="space-y-3">
                <div>
                  <label className="label" htmlFor="rName">Nombre completo (como en su identificación)</label>
                  <input id="rName" className="input" value={r.name} onChange={(e) => setR({ ...r, name: e.target.value })} />
                </div>
                <div>
                  <label className="label" htmlFor="rPhone">Teléfono en México (10 dígitos)</label>
                  <input id="rPhone" type="tel" inputMode="tel" className="input" value={r.phone} onChange={(e) => setR({ ...r, phone: e.target.value })} />
                </div>
                {method === "bank" ? (
                  <div>
                    <label className="label" htmlFor="rClabe">CLABE interbancaria (18 dígitos)</label>
                    <input
                      id="rClabe"
                      inputMode="numeric"
                      className="input font-mono tracking-wider"
                      value={r.clabe}
                      onChange={(e) => setR({ ...r, clabe: onlyDigits(e.target.value).slice(0, 18) })}
                    />
                    {onlyDigits(r.clabe).length === 18 && (
                      <p className={`mt-1 text-sm ${isValidClabe(r.clabe) ? "text-emerald-700 dark:text-emerald-400" : "text-red-700"}`}>
                        {isValidClabe(r.clabe) ? `✓ ${bankFromClabe(r.clabe)}` : "CLABE no válida"}
                      </p>
                    )}
                  </div>
                ) : (
                  <>
                    <div>
                      <label className="label" htmlFor="rNetwork">Dónde lo retira</label>
                      <select id="rNetwork" className="input" value={r.network} onChange={(e) => setR({ ...r, network: e.target.value })}>
                        {CASH_NETWORKS.map((n) => (
                          <option key={n}>{n}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="label" htmlFor="rState">Estado (opcional)</label>
                      <input id="rState" className="input" value={r.state} onChange={(e) => setR({ ...r, state: e.target.value })} />
                    </div>
                  </>
                )}
              </div>
            )}
          </>
        )}

        {step === 2 && (
          <>
            <h2 className="text-xl font-bold">¿Cómo pagas?</h2>
            <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-100">
              Pago simulado: esta demo no cobra nada ni pide datos de tarjeta.
            </p>
            {[
              ["debit", "Tarjeta de débito", "Llega en minutos"],
              ["bank", "Cuenta bancaria (ACH)", "Sin costo extra · 1 a 3 días"],
            ].map(([v, t, d]) => (
              <label
                key={v}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 p-3 ${
                  payWith === v ? "border-emerald-600" : "border-stone-200 dark:border-stone-800"
                }`}
              >
                <input type="radio" name="payWith" checked={payWith === v} onChange={() => setPayWith(v)} />
                <span>
                  <span className="block font-semibold">{t}</span>
                  <span className="block text-xs muted">{d}</span>
                </span>
              </label>
            ))}
          </>
        )}

        {step === 3 && q && (
          <form action={action} className="space-y-4">
            <h2 className="text-xl font-bold">Revisa y confirma</h2>
            <input type="hidden" name="amount" value={amount} />
            <input type="hidden" name="method" value={method} />
            <input type="hidden" name="recipientId" value={selected?.id ?? 0} />
            {!selected && (
              <>
                <input type="hidden" name="rName" value={r.name} />
                <input type="hidden" name="rPhone" value={r.phone} />
                <input type="hidden" name="rClabe" value={r.clabe} />
                <input type="hidden" name="rNetwork" value={r.network} />
                <input type="hidden" name="rState" value={r.state} />
              </>
            )}
            <dl className="divide-y divide-stone-200 text-sm dark:divide-stone-800">
              {[
                ["Recibe", recipientName],
                ["Destino", destination],
                ["Envías", fmtUSD(q.sendUsd)],
                ["Comisión", fmtUSD(q.feeUsd)],
                ["Tipo de cambio", `1 USD = ${q.rate.toFixed(4)} MXN`],
                ["Pagas con", payWith === "debit" ? "Tarjeta de débito (simulado)" : "Cuenta bancaria (simulado)"],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-2">
                  <dt className="muted">{k}</dt>
                  <dd className="text-right font-medium">{v}</dd>
                </div>
              ))}
              <div className="flex justify-between gap-4 py-3 text-base">
                <dt className="font-semibold">Total a pagar</dt>
                <dd className="font-bold">{fmtUSD(q.totalUsd)}</dd>
              </div>
              <div className="flex justify-between gap-4 py-3 text-base">
                <dt className="font-semibold">Llega a México</dt>
                <dd className="font-bold text-emerald-800 dark:text-emerald-300">{fmtMXN(q.receiveMxn)}</dd>
              </div>
            </dl>
            <p className="text-xs muted">El tipo de cambio se confirma al momento de enviar.</p>
            {state?.error && <p className="error">{state.error}</p>}
            <div className="grid grid-cols-2 gap-2">
              <button type="button" className="btn-ghost" onClick={() => setStep(2)}>
                Atrás
              </button>
              <button className="btn" disabled={pending}>
                {pending ? "Enviando…" : "Confirmar envío"}
              </button>
            </div>
          </form>
        )}

        {localError && <p className="error">{localError}</p>}

        {step < 3 && (
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className="btn-ghost" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
              Atrás
            </button>
            <button type="button" className="btn" onClick={next} disabled={!q}>
              Continuar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
