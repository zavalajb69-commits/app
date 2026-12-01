import { STATUSES } from "@/lib/util";

export default function StatusSteps({ status }: { status: string }) {
  if (status === "cancelled") {
    return <p className="error text-center">Este pedido fue cancelado.</p>;
  }
  const idx = STATUSES.findIndex((s) => s.key === status);
  return (
    <ol className="grid grid-cols-4 gap-1 text-center text-xs">
      {STATUSES.map((s, i) => (
        <li key={s.key} className="space-y-1.5">
          <span
            className={`mx-auto grid size-8 place-items-center rounded-full font-bold ${
              i <= idx ? "bg-brand-600 text-white" : "bg-stone-200 text-stone-500 dark:bg-stone-800"
            }`}
          >
            {i < idx || status === "delivered" ? "✓" : i + 1}
          </span>
          <span className={i === idx ? "font-semibold" : "muted"}>{s.short}</span>
        </li>
      ))}
    </ol>
  );
}
