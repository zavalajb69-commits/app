// Ajustes de la florería, horarios de entrega y consultas de pedidos (solo servidor).
import { getDb } from "./db";
import { TIME_ZONE } from "./util";

export type Settings = {
  deliveryFeeCents: number; // entrega programada, centavos de USD
  expressFeeCents: number; // entrega exprés (lo antes posible), centavos de USD
  expressMinutes: number; // tiempo prometido de la entrega exprés
};

export const DEFAULT_SETTINGS: Settings = { deliveryFeeCents: 499, expressFeeCents: 999, expressMinutes: 90 };

const KEYS: Record<keyof Settings, string> = {
  deliveryFeeCents: "delivery_fee_usd_cents",
  expressFeeCents: "express_fee_usd_cents",
  expressMinutes: "express_minutes",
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

export type Slot = { iso: string; label: string };

const SLOT_HOURS = 2;

// Ventanas de entrega de 2 h durante las próximas 24 h, empezando después del tiempo de preparación.
export function deliverySlots(now = new Date(), count = 12): Slot[] {
  const first = new Date(now.getTime() + 2 * 3600_000);
  first.setUTCMinutes(0, 0, 0);
  first.setUTCHours(first.getUTCHours() + 1);
  const fmt = (d: Date) => d.toLocaleTimeString("es-MX", { timeZone: TIME_ZONE, hour: "numeric", minute: "2-digit" });
  const day = (d: Date) => {
    const k = (x: Date) => x.toLocaleDateString("es-MX", { timeZone: TIME_ZONE });
    if (k(d) === k(now)) return "Hoy";
    if (k(d) === k(new Date(now.getTime() + 86400_000))) return "Mañana";
    return d.toLocaleDateString("es-MX", { timeZone: TIME_ZONE, weekday: "long" });
  };
  return Array.from({ length: count }, (_, i) => {
    const start = new Date(first.getTime() + i * SLOT_HOURS * 3600_000);
    const end = new Date(start.getTime() + SLOT_HOURS * 3600_000);
    return { iso: start.toISOString(), label: `${day(start)} · ${fmt(start)} a ${fmt(end)}` };
  });
}

export const SLOT_MS = SLOT_HOURS * 3600_000;

export type OrderRow = {
  code: string;
  product_id: string;
  product_name: string;
  price_cents: number;
  delivery_fee_cents: number;
  total_cents: number;
  express: boolean;
  deliver_by: Date;
  window_label: string;
  recipient_name: string;
  recipient_phone: string;
  address: string;
  colonia: string;
  zip: string;
  address_notes: string | null;
  card_message: string | null;
  sender_name: string;
  sender_phone: string;
  anonymous: boolean;
  status: string;
  currency: string;
  created_at: Date;
  updated_at: Date;
};

export async function getOrder(code: string) {
  const db = await getDb();
  const { rows } = await db.query<OrderRow>("SELECT * FROM orders WHERE code = $1", [code.toUpperCase().replace(/-/g, "")]);
  return rows[0] ?? null;
}

export async function listOrders(filter: "active" | "all") {
  const db = await getDb();
  const where = filter === "active" ? "WHERE status NOT IN ('delivered', 'cancelled')" : "";
  const order = filter === "active" ? "deliver_by ASC" : "created_at DESC";
  const { rows } = await db.query<OrderRow>(`SELECT * FROM orders ${where} ORDER BY ${order} LIMIT 200`);
  return rows;
}

// Versión (timestamp) de la foto de cada arreglo; sirve para refrescar la caché al reemplazarla.
export type PhotoVersions = Record<string, number>;

export async function getPhotoVersions(): Promise<PhotoVersions> {
  const db = await getDb();
  const { rows } = await db.query<{ product_id: string; v: number }>(
    "SELECT product_id, (extract(epoch from updated_at) * 1000)::float8 AS v FROM product_photos",
  );
  return Object.fromEntries(rows.map((r) => [r.product_id, Math.round(Number(r.v))]));
}

// Color principal de la marca de la florería (hex). Lo usa toda la app, incluido el modo incrustado.
export const DEFAULT_BRAND = "#e11d48";

export async function getBrandColor(): Promise<string> {
  const db = await getDb();
  const { rows } = await db.query<{ value: string }>("SELECT value FROM settings WHERE key = 'brand_color'");
  const v = rows[0]?.value;
  return v && /^#[0-9a-f]{6}$/i.test(v) ? v : DEFAULT_BRAND;
}

export async function saveBrandColor(hex: string) {
  const db = await getDb();
  await db.query(
    "INSERT INTO settings (key, value) VALUES ('brand_color', $1) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value",
    [hex.toLowerCase()],
  );
}
