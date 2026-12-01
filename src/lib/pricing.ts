// Tipo de cambio, comisiones y comparación con otras empresas.
import { getDb } from "./db";

export type Method = "bank" | "cash";

export type Settings = {
  feeBankCents: number;
  feeCashCents: number;
  marginPct: number; // margen sobre el tipo de cambio interbancario
  minSend: number; // USD
  maxSend: number; // USD
};

export const DEFAULT_SETTINGS: Settings = {
  feeBankCents: 199,
  feeCashCents: 299,
  marginPct: 0.6,
  minSend: 10,
  maxSend: 3000,
};

const KEYS: Record<keyof Settings, string> = {
  feeBankCents: "fee_bank_cents",
  feeCashCents: "fee_cash_cents",
  marginPct: "margin_pct",
  minSend: "min_send",
  maxSend: "max_send",
};

export async function getSettings(): Promise<Settings> {
  const db = await getDb();
  const { rows } = await db.query<{ key: string; value: string }>("SELECT key, value FROM settings");
  const map = new Map(rows.map((r) => [r.key, Number(r.value)]));
  const s = { ...DEFAULT_SETTINGS };
  for (const k of Object.keys(KEYS) as (keyof Settings)[]) {
    const v = map.get(KEYS[k]);
    if (v !== undefined && Number.isFinite(v)) s[k] = v;
  }
  return s;
}

export async function saveSettings(s: Settings) {
  const db = await getDb();
  for (const k of Object.keys(KEYS) as (keyof Settings)[]) {
    await db.query(
      "INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value",
      [KEYS[k], String(s[k])],
    );
  }
}

export type MidRate = { rate: number; updated: string; live: boolean };

// Tipo de cambio de referencia USD→MXN (API pública gratuita, se cachea 10 min).
export async function getMidRate(): Promise<MidRate> {
  try {
    const r = await fetch("https://open.er-api.com/v6/latest/USD", { next: { revalidate: 600 } });
    const j = await r.json();
    const rate = j?.rates?.MXN;
    if (typeof rate === "number" && rate > 5 && rate < 50) {
      return { rate, updated: j.time_last_update_utc ?? "", live: true };
    }
  } catch {
    // sin conexión: se usa el respaldo
  }
  return { rate: Number(process.env.FALLBACK_RATE) || 18, updated: "", live: false };
}

export type Quote = {
  sendUsd: number;
  feeUsd: number;
  totalUsd: number;
  rate: number;
  receiveMxn: number;
  method: Method;
};

export function quote(sendUsd: number, method: Method, s: Settings, mid: number): Quote {
  const feeUsd = (method === "bank" ? s.feeBankCents : s.feeCashCents) / 100;
  const rate = round(mid * (1 - s.marginPct / 100), 4);
  return {
    sendUsd,
    feeUsd,
    totalUsd: round(sendUsd + feeUsd, 2),
    rate,
    receiveMxn: round(sendUsd * rate, 2),
    method,
  };
}

// Valores de REFERENCIA aproximados para la demo. No son tarifas oficiales:
// verificarlas en el sitio de cada empresa antes de mostrarlas al público.
export const COMPETITORS = [
  { name: "Western Union", feeUsd: 5.0, marginPct: 2.0 },
  { name: "MoneyGram", feeUsd: 4.99, marginPct: 2.2 },
  { name: "Remitly", feeUsd: 3.99, marginPct: 1.4 },
  { name: "Xoom", feeUsd: 4.99, marginPct: 2.5 },
  { name: "Banco tradicional", feeUsd: 25, marginPct: 3.5 },
];

export function compare(sendUsd: number, mid: number) {
  return COMPETITORS.map((c) => {
    const rate = mid * (1 - c.marginPct / 100);
    return {
      name: c.name,
      feeUsd: c.feeUsd,
      rate: round(rate, 4),
      receiveMxn: round(sendUsd * rate, 2),
      totalUsd: round(sendUsd + c.feeUsd, 2),
    };
  });
}

function round(n: number, d: number) {
  const f = 10 ** d;
  return Math.round(n * f) / f;
}
