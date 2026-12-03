"use client";

import { useActionState } from "react";
import { saveSettings } from "@/app/actions";

type Props = { deliveryFeeCents: number; expressFeeCents: number; expressMinutes: number };

export default function SettingsForm({ deliveryFeeCents, expressFeeCents, expressMinutes }: Props) {
  const [state, action, pending] = useActionState(saveSettings, undefined);
  const fields: [string, string, number, string][] = [
    ["deliveryFee", "Envío programado (USD)", deliveryFeeCents / 100, "0.01"],
    ["expressFee", "Envío exprés (USD)", expressFeeCents / 100, "0.01"],
    ["expressMinutes", "Tiempo exprés prometido (min)", expressMinutes, "5"],
  ];
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-3">
      {fields.map(([name, label, value, step]) => (
        <div key={name}>
          <label className="label" htmlFor={name}>
            {label}
          </label>
          <input id={name} name={name} type="number" step={step} min="0" defaultValue={value} className="input" required />
        </div>
      ))}
      <div className="space-y-3 sm:col-span-3">
        {state?.error && <p className="error">{state.error}</p>}
        {state?.ok && <p className="pill">{state.ok}</p>}
        <button className="btn w-full" disabled={pending}>
          {pending ? "Guardando…" : "Guardar ajustes"}
        </button>
      </div>
    </form>
  );
}
