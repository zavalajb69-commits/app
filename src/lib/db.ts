// Capa de base de datos de la florería: PostgreSQL real si hay DATABASE_URL (Render),
// o PGlite (Postgres embebido, archivo en ./data) para desarrollo local sin Docker.

type Row = Record<string, unknown>;

export interface Db {
  query<T = Row>(sql: string, params?: unknown[]): Promise<{ rows: T[] }>;
  exec(sql: string): Promise<unknown>;
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT UNIQUE,
  password_hash TEXT NOT NULL,
  is_admin BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- Tablas del prototipo anterior (envíos de dinero), ya no se usan.
DROP TABLE IF EXISTS transfers;
DROP TABLE IF EXISTS recipients;
CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  product_id TEXT NOT NULL,
  product_name TEXT NOT NULL,
  price_cents INT NOT NULL,
  delivery_fee_cents INT NOT NULL,
  total_cents INT NOT NULL,
  express BOOLEAN NOT NULL,
  deliver_by TIMESTAMPTZ NOT NULL,
  window_label TEXT NOT NULL,
  recipient_name TEXT NOT NULL,
  recipient_phone TEXT NOT NULL,
  address TEXT NOT NULL,
  colonia TEXT NOT NULL,
  zip TEXT NOT NULL,
  address_notes TEXT,
  card_message TEXT,
  sender_name TEXT NOT NULL,
  sender_phone TEXT NOT NULL,
  anonymous BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'received',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- Moneda de cada pedido: los anteriores al cambio a dólares quedan en MXN.
ALTER TABLE orders ADD COLUMN IF NOT EXISTS currency TEXT NOT NULL DEFAULT 'MXN';
CREATE INDEX IF NOT EXISTS orders_deliver_idx ON orders(status, deliver_by);
-- Fotos reales de los arreglos, subidas desde el panel (Render gratis no tiene disco persistente).
CREATE TABLE IF NOT EXISTS product_photos (
  product_id TEXT PRIMARY KEY,
  mime TEXT NOT NULL,
  data BYTEA NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
`;

async function create(): Promise<Db> {
  let db: Db;
  if (process.env.DATABASE_URL) {
    const { Pool } = await import("pg");
    const url = process.env.DATABASE_URL;
    const pool = new Pool({
      connectionString: url,
      ssl: url.includes("localhost") ? undefined : { rejectUnauthorized: false },
    });
    db = {
      query: async <T,>(sql: string, params?: unknown[]) => {
        const r = await pool.query(sql, params);
        return { rows: r.rows as T[] };
      },
      exec: (sql) => pool.query(sql),
    };
  } else {
    const { PGlite } = await import("@electric-sql/pglite");
    const { mkdirSync } = await import("fs");
    mkdirSync("./data", { recursive: true });
    const pg = new PGlite("./data/pglite");
    db = {
      query: async <T,>(sql: string, params?: unknown[]) => {
        const r = await pg.query<T>(sql, params);
        return { rows: r.rows };
      },
      exec: (sql) => pg.exec(sql),
    };
  }
  await db.exec(SCHEMA);
  return db;
}

const g = globalThis as unknown as { __db?: Promise<Db> };

export function getDb(): Promise<Db> {
  if (!g.__db) {
    g.__db = create().catch((e) => {
      g.__db = undefined;
      throw e;
    });
  }
  return g.__db;
}
