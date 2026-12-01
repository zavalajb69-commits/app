import type { Status } from "@/lib/util";

export default function StatusSteps({ status, method }: { status: Status; method: string }) {
  const steps = [
    { key: "received", label: "Recibido" },
    { key: "processing", label: "En proceso" },
    { key: "done", label: method === "bank" ? "Depositado" : "Listo para retirar" },
  ];
  const idx = steps.findIndex((s) => s.key === status.key);
  return (
    <ol className="grid grid-cols-3 gap-2 text-center text-xs">
      {steps.map((s, i) => (
        <li key={s.key} className="space-y-1.5">
          <span
            className={`mx-auto grid size-8 place-items-center rounded-full font-bold ${
              i <= idx ? "bg-emerald-600 text-white" : "bg-stone-200 text-stone-500 dark:bg-stone-800"
            }`}
          >
            {i < idx || status.key === "done" ? "✓" : i + 1}
          </span>
          <span className={i === idx ? "font-semibold" : "muted"}>{s.label}</span>
        </li>
      ))}
    </ol>
  );
}
