import { getDb } from "./db";

export type TransferRow = {
  code: string;
  user_id: number;
  method: "bank" | "cash";
  send_cents: number;
  fee_cents: number;
  rate: number;
  receive_centavos: number;
  payout_ref: string | null;
  created_at: Date;
  r_name: string;
  r_phone: string | null;
  bank: string | null;
  clabe: string | null;
  cash_network: string | null;
  state: string | null;
};

const SELECT = `
  SELECT t.code, t.user_id, t.method, t.send_cents, t.fee_cents, t.rate, t.receive_centavos, t.payout_ref, t.created_at,
         r.name AS r_name, r.phone AS r_phone, r.bank, r.clabe, r.cash_network, r.state
  FROM transfers t JOIN recipients r ON r.id = t.recipient_id`;

export async function getTransfer(code: string) {
  const db = await getDb();
  const { rows } = await db.query<TransferRow>(`${SELECT} WHERE t.code = $1`, [code.toUpperCase().replace(/-/g, "")]);
  return rows[0] ?? null;
}

export async function listTransfers(userId: number) {
  const db = await getDb();
  const { rows } = await db.query<TransferRow>(`${SELECT} WHERE t.user_id = $1 ORDER BY t.created_at DESC LIMIT 100`, [userId]);
  return rows;
}

// Muestra "María G." para no exponer el nombre completo en páginas públicas.
export function shortName(name: string) {
  const [first, ...rest] = name.trim().split(/\s+/);
  return rest.length ? `${first} ${rest[0][0]}.` : first;
}
