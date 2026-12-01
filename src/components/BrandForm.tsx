"use client";

import { useActionState, useState } from "react";
import { saveBrand } from "@/app/actions";

export default function BrandForm({ color }: { color: string }) {
  const [state, action, pending] = useActionState(saveBrand, undefined);
  const [value, setValue] = useState(color);
  return (
    <form action={action} className="flex flex-wrap items-end gap-3">
      <div>
        <label htmlFor="brandColor" className="label">
          Color principal de tu marca
        </label>
        <div className="flex items-center gap-2">
          <input
            id="brandColor"
            name="brandColor"
            type="color"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="h-12 w-16 cursor-pointer rounded-xl border border-stone-300 bg-white p-1 dark:border-stone-700"
          />
          <input
            aria-label="Código del color"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="input w-32 font-mono"
            pattern="#[0-9a-fA-F]{6}"
          />
        </div>
      </div>
      <button className="btn" disabled={pending}>
        {pending ? "Guardando…" : "Guardar color"}
      </button>
      {state?.error && <p className="error w-full">{state.error}</p>}
      {state?.ok && <p className="pill">{state.ok}</p>}
    </form>
  );
}
