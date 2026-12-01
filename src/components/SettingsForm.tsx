"use client";

import { useActionState } from "react";
import { saveSettings } from "@/app/actions";
import type { Settings } from "@/lib/pricing";

export default function SettingsForm({ settings }: { settings: Settings }) {
  const [state, action, pending] = useActionState(saveSettings, undefined);
  const fields: [string, string, number, string][] = [
    ["feeBank", "Comisión depósito bancario (USD)", settings.feeBankCents / 100, "0.01"],
    ["feeCash", "Comisión retiro en efectivo (USD)", settings.feeCashCents / 100, "0.01"],
    ["marginPct", "Margen sobre el tipo de cambio (%)", settings.marginPct, "0.01"],
    ["minSend", "Envío mínimo (USD)", settings.minSend, "1"],
    ["maxSend", "Envío máximo (USD)", settings.maxSend, "1"],
  ];
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      {fields.map(([name, label, value, step]) => (
        <div key={name}>
          <label className="label" htmlFor={name}>
            {label}
          </label>
          <input id={name} name={name} type="number" step={step} min="0" defaultValue={value} className="input" required />
        </div>
      ))}
      <div className="sm:col-span-2 space-y-3">
        {state?.error && <p className="error">{state.error}</p>}
        {state?.ok && <p className="pill">{state.ok}</p>}
        <button className="btn w-full" disabled={pending}>
          {pending ? "Guardando…" : "Guardar ajustes"}
        </button>
      </div>
    </form>
  );
}
