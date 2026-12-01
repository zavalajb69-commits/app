import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { listTransfers } from "@/lib/transfers";
import { fmtMXN, fmtUSD, prettyCode, transferStatus } from "@/lib/util";

export const metadata = { title: "Mis envíos" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const user = await requireUser("/envios");
  const rows = await listTransfers(user.id);
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Mis envíos</h1>
        <Link href="/enviar" className="btn min-h-10 text-sm">
          Nuevo envío
        </Link>
      </div>
      {rows.length === 0 ? (
        <div className="card text-center">
          <p className="muted">Todavía no has hecho ningún envío.</p>
        </div>
      ) : (
        <ul className="space-y-2">
          {rows.map((t) => {
            const st = transferStatus(t.created_at, t.method);
            return (
              <li key={t.code}>
                <Link href={`/envios/${t.code}`} className="card block space-y-2 transition hover:border-emerald-600">
                  <div className="flex items-center justify-between gap-3">
                    <p className="min-w-0 truncate font-semibold">{t.r_name}</p>
                    <span
                      className={`shrink-0 ${st.key === "done" ? "pill" : "pill bg-amber-100 text-amber-900 dark:bg-amber-900 dark:text-amber-100"}`}
                    >
                      {st.label}
                    </span>
                  </div>
                  <div className="flex items-end justify-between gap-3">
                    <p className="text-xs muted">
                      {new Date(t.created_at).toLocaleString("es-MX", { dateStyle: "medium", timeStyle: "short" })}
                      <br />
                      <span className="font-mono">{prettyCode(t.code)}</span>
                    </p>
                    <div className="text-right">
                      <p className="font-semibold">{fmtMXN(t.receive_centavos / 100)}</p>
                      <p className="text-xs muted">{fmtUSD(t.send_cents / 100)}</p>
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
