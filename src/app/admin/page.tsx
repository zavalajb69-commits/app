import { notFound } from "next/navigation";
import SettingsForm from "@/components/SettingsForm";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getMidRate, getSettings } from "@/lib/pricing";
import { fmtMXN, fmtUSD } from "@/lib/util";

export const metadata = { title: "Administración" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const user = await requireUser("/admin");
  if (!user.is_admin) notFound();
  const db = await getDb();
  const [settings, mid, stats] = await Promise.all([
    getSettings(),
    getMidRate(),
    db.query<{ n: number; usd: number; fees: number; mxn: number; users: number }>(
      `SELECT count(*)::int AS n,
              coalesce(sum(send_cents), 0)::float8 / 100 AS usd,
              coalesce(sum(fee_cents), 0)::float8 / 100 AS fees,
              coalesce(sum(receive_centavos), 0)::float8 / 100 AS mxn,
              (SELECT count(*)::int FROM users) AS users
       FROM transfers`,
    ),
  ]);
  const s = stats.rows[0];
  // Ingreso estimado por margen cambiario: (tipo interbancario − nuestro tipo) × USD enviados, en USD.
  const fxIncome = s.usd * (settings.marginPct / 100);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Administración</h1>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {[
          ["Envíos", String(s.n)],
          ["Usuarios", String(s.users)],
          ["Volumen enviado", fmtUSD(s.usd)],
          ["Pesos entregados", fmtMXN(s.mxn)],
          ["Ingreso (comisión + margen)", fmtUSD(s.fees + fxIncome)],
        ].map(([k, v]) => (
          <div key={k} className="card">
            <p className="text-xs muted">{k}</p>
            <p className="text-xl font-bold">{v}</p>
          </div>
        ))}
      </div>
      <div className="card max-w-xl space-y-4">
        <div>
          <h2 className="text-lg font-bold">Precios</h2>
          <p className="text-sm muted">
            Tipo de cambio interbancario: 1 USD = {mid.rate.toFixed(4)} MXN {mid.live ? "(en vivo)" : "(respaldo)"}. Con el
            margen actual el cliente recibe {(mid.rate * (1 - settings.marginPct / 100)).toFixed(4)}.
          </p>
        </div>
        <SettingsForm settings={settings} />
      </div>
    </div>
  );
}
