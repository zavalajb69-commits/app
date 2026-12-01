import Link from "next/link";
import { notFound } from "next/navigation";
import SettingsForm from "@/components/SettingsForm";
import { updateOrderStatus } from "../actions";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getSettings, listOrders } from "@/lib/store";
import { fmtDateTime, fmtMoney, prettyCode, STATUSES, statusLabel } from "@/lib/util";

export const metadata = { title: "Pedidos" };
export const dynamic = "force-dynamic";

const NEXT: Record<string, { status: string; label: string } | undefined> = {
  received: { status: "preparing", label: "Empezar a preparar" },
  preparing: { status: "on_way", label: "Salió a entregar" },
  on_way: { status: "delivered", label: "Marcar entregado" },
};

export default async function Page({ searchParams }: { searchParams: Promise<{ ver?: string }> }) {
  const user = await requireUser("/admin");
  if (!user.is_admin) notFound();
  const { ver } = await searchParams;
  const filter = ver === "todos" ? "all" : "active";
  const db = await getDb();
  const [settings, orders, stats] = await Promise.all([
    getSettings(),
    listOrders(filter),
    db.query<{ today: number; sales: number; active: number; late: number }>(
      `SELECT count(*) FILTER (WHERE created_at > now() - interval '24 hours')::int AS today,
              coalesce(sum(total_cents) FILTER (WHERE created_at > now() - interval '24 hours' AND status <> 'cancelled'), 0)::int AS sales,
              count(*) FILTER (WHERE status NOT IN ('delivered', 'cancelled'))::int AS active,
              count(*) FILTER (WHERE status NOT IN ('delivered', 'cancelled') AND deliver_by < now())::int AS late
       FROM orders`,
    ),
  ]);
  const s = stats.rows[0];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Pedidos</h1>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Pedidos (24 h)", String(s.today)],
          ["Ventas (24 h)", fmtMoney(s.sales)],
          ["Por entregar", String(s.active)],
          ["Atrasados", String(s.late)],
        ].map(([k, v]) => (
          <div key={k} className={`card ${k === "Atrasados" && s.late > 0 ? "border-red-400" : ""}`}>
            <p className="text-xs muted">{k}</p>
            <p className="text-xl font-bold">{v}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <Link href="/admin" className={filter === "active" ? "btn min-h-10 text-sm" : "btn-ghost min-h-10 text-sm"}>
          Por entregar
        </Link>
        <Link href="/admin?ver=todos" className={filter === "all" ? "btn min-h-10 text-sm" : "btn-ghost min-h-10 text-sm"}>
          Todos
        </Link>
      </div>

      {orders.length === 0 ? (
        <p className="card text-center muted">No hay pedidos {filter === "active" ? "pendientes" : "todavía"}.</p>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {orders.map((o) => {
            const late = !["delivered", "cancelled"].includes(o.status) && new Date(o.deliver_by) < new Date();
            const next = NEXT[o.status];
            return (
              <li key={o.code} className={`card space-y-3 ${late ? "border-red-400" : ""}`}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Link href={`/pedido/${o.code}`} className="font-mono text-sm font-bold underline">
                      {prettyCode(o.code)}
                    </Link>
                    <p className="font-semibold">{o.product_name}</p>
                  </div>
                  <span className={late ? "pill bg-red-100 text-red-800" : "pill"}>{late ? "Atrasado" : statusLabel(o.status)}</span>
                </div>
                <p className="text-sm">
                  <strong>{o.express ? "⚡ " : ""}Entregar antes de:</strong> {fmtDateTime(o.deliver_by)}
                </p>
                <div className="text-sm">
                  <p className="font-medium">
                    {o.recipient_name} · <a className="underline" href={`tel:${o.recipient_phone}`}>{o.recipient_phone}</a>
                  </p>
                  <p className="muted">
                    {o.address}, {o.colonia}, C.P. {o.zip}
                    {o.address_notes ? ` — ${o.address_notes}` : ""}
                  </p>
                </div>
                {o.card_message && (
                  <p className="rounded-lg bg-stone-100 p-2 text-sm italic dark:bg-stone-800">
                    “{o.card_message}” — {o.anonymous ? "Anónimo" : o.sender_name}
                  </p>
                )}
                <p className="text-xs muted">
                  Pide: {o.sender_name} · {o.sender_phone} · {fmtMoney(o.total_cents)}
                </p>
                {!["delivered", "cancelled"].includes(o.status) && (
                  <div className="flex gap-2">
                    {next && (
                      <form action={updateOrderStatus} className="flex-1">
                        <input type="hidden" name="code" value={o.code} />
                        <input type="hidden" name="status" value={next.status} />
                        <button className="btn min-h-10 w-full text-sm">{next.label}</button>
                      </form>
                    )}
                    <form action={updateOrderStatus}>
                      <input type="hidden" name="code" value={o.code} />
                      <input type="hidden" name="status" value="cancelled" />
                      <button className="btn-ghost min-h-10 text-sm">Cancelar</button>
                    </form>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <div className="card space-y-4">
        <h2 className="text-lg font-bold">Costos de envío</h2>
        <SettingsForm {...settings} />
        <p className="text-xs muted">Estados: {STATUSES.map((x) => x.label).join(" → ")}.</p>
      </div>
    </div>
  );
}
