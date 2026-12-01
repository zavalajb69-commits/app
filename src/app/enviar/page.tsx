import SendFlow, { type SavedRecipient } from "@/components/SendFlow";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getSettings } from "@/lib/pricing";

export const metadata = { title: "Enviar dinero" };

export default async function Page({ searchParams }: { searchParams: Promise<{ amount?: string; method?: string }> }) {
  const sp = await searchParams;
  const user = await requireUser(`/enviar?amount=${sp.amount ?? ""}&method=${sp.method ?? ""}`);
  const settings = await getSettings();
  const db = await getDb();
  const { rows } = await db.query<SavedRecipient>(
    "SELECT id, name, phone, method, bank, clabe, cash_network FROM recipients WHERE user_id = $1 ORDER BY created_at DESC",
    [user.id],
  );
  const amt = Number(sp.amount);
  return (
    <>
      <h1 className="mb-6 text-center text-2xl font-bold">Enviar dinero a México</h1>
      <SendFlow
        recipients={rows}
        initialAmount={amt >= settings.minSend && amt <= settings.maxSend ? amt : 200}
        initialMethod={sp.method === "cash" ? "cash" : "bank"}
        limits={{ min: settings.minSend, max: settings.maxSend }}
      />
    </>
  );
}
