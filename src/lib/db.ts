// Capa de base de datos: PostgreSQL real si hay DATABASE_URL (Render),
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
CREATE TABLE IF NOT EXISTS recipients (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  phone TEXT,
  method TEXT NOT NULL,
  clabe TEXT,
  bank TEXT,
  cash_network TEXT,
  state TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS transfers (
  id SERIAL PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  recipient_id INT NOT NULL REFERENCES recipients(id) ON DELETE CASCADE,
  method TEXT NOT NULL,
  send_cents INT NOT NULL,
  fee_cents INT NOT NULL,
  rate DOUBLE PRECISION NOT NULL,
  receive_centavos INT NOT NULL,
  payout_ref TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS transfers_user_idx ON transfers(user_id, created_at DESC);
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
