"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { createSession, destroySession, getUser } from "@/lib/auth";
import { getMidRate, getSettings, quote, saveSettings as persistSettings, type Method } from "@/lib/pricing";
import { bankFromClabe, CASH_NETWORKS, isValidClabe } from "@/lib/util";
import { newPayoutRef, newTransferCode } from "@/lib/codes";

export type FormState = { error?: string; ok?: string } | undefined;

const safeNext = (n: unknown) => (typeof n === "string" && n.startsWith("/") && !n.startsWith("//") ? n : "/enviar");
const digits = (s: string) => s.replace(/\D/g, "");

// ---------- Cuentas ----------

const registerSchema = z.object({
  name: z.string().trim().min(2, "Escribe tu nombre completo"),
  email: z.email("Correo no válido").transform((e) => e.toLowerCase().trim()),
  phone: z
    .string()
    .transform(digits)
    .refine((p) => p.length === 0 || p.length === 10, "El teléfono debe tener 10 dígitos"),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres"),
});

export async function register(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = registerSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { name, email, phone, password } = parsed.data;
  const db = await getDb();

  const dup = await db.query("SELECT 1 FROM users WHERE email = $1 OR ($2 <> '' AND phone = $2)", [email, phone]);
  if (dup.rows.length) return { error: "Ya existe una cuenta con ese correo o teléfono. Entra con tu contraseña." };

  const admins = (process.env.ADMIN_EMAILS ?? "").toLowerCase().split(",").map((s) => s.trim());
  const { rows: cnt } = await db.query<{ n: number }>("SELECT count(*)::int AS n FROM users");
  const isAdmin = cnt[0].n === 0 || admins.includes(email);

  const hash = await bcrypt.hash(password, 10);
  const { rows } = await db.query<{ id: number }>(
    "INSERT INTO users (name, email, phone, password_hash, is_admin) VALUES ($1, $2, $3, $4, $5) RETURNING id",
    [name, email, phone || null, hash, isAdmin],
  );
  await createSession(rows[0].id);
  redirect(safeNext(fd.get("next")));
}

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const id = String(fd.get("identifier") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  if (!id || !password) return { error: "Escribe tu correo o teléfono y tu contraseña" };
  const db = await getDb();
  const { rows } = await db.query<{ id: number; password_hash: string }>(
    "SELECT id, password_hash FROM users WHERE email = $1 OR phone = $2 LIMIT 1",
    [id, digits(id) || "-"],
  );
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return { error: "Correo, teléfono o contraseña incorrectos" };
  }
  await createSession(user.id);
  redirect(safeNext(fd.get("next")));
}

export async function logout() {
  await destroySession();
  redirect("/");
}

// ---------- Envíos ----------

export async function createTransfer(_: FormState, fd: FormData): Promise<FormState> {
  const user = await getUser();
  if (!user) redirect("/entrar?next=/enviar");

  const settings = await getSettings();
  const amount = Number(fd.get("amount"));
  const method = fd.get("method") as Method;
  if (method !== "bank" && method !== "cash") return { error: "Elige cómo se recibe el dinero" };
  if (!Number.isFinite(amount) || amount < settings.minSend || amount > settings.maxSend) {
    return { error: `El monto debe estar entre ${settings.minSend} y ${settings.maxSend} USD` };
  }
  const sendUsd = Math.round(amount * 100) / 100;

  const db = await getDb();
  let recipientId = Number(fd.get("recipientId")) || 0;

  if (recipientId) {
    const { rows } = await db.query<{ method: string }>(
      "SELECT method FROM recipients WHERE id = $1 AND user_id = $2",
      [recipientId, user.id],
    );
    if (!rows[0]) return { error: "Destinatario no encontrado" };
    if (rows[0].method !== method) return { error: "Ese destinatario usa otro método de recepción" };
  } else {
    const name = String(fd.get("rName") ?? "").trim();
    const phone = digits(String(fd.get("rPhone") ?? ""));
    if (name.length < 3) return { error: "Escribe el nombre completo de quien recibe" };
    if (phone.length !== 10) return { error: "El teléfono de quien recibe debe tener 10 dígitos" };
    let clabe: string | null = null;
    let bank: string | null = null;
    let network: string | null = null;
    const state = String(fd.get("rState") ?? "").trim() || null;
    if (method === "bank") {
      clabe = digits(String(fd.get("rClabe") ?? ""));
      if (!isValidClabe(clabe)) return { error: "La CLABE no es válida. Revisa los 18 dígitos." };
      bank = bankFromClabe(clabe);
    } else {
      network = String(fd.get("rNetwork") ?? "");
      if (!CASH_NETWORKS.includes(network)) return { error: "Elige dónde se va a retirar el efectivo" };
    }
    const { rows } = await db.query<{ id: number }>(
      `INSERT INTO recipients (user_id, name, phone, method, clabe, bank, cash_network, state)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
      [user.id, name, phone, method, clabe, bank, network, state],
    );
    recipientId = rows[0].id;
  }

  // La cotización se recalcula en el servidor: nunca se confía en lo que manda el navegador.
  const mid = await getMidRate();
  const q = quote(sendUsd, method, settings, mid.rate);
  const code = newTransferCode();
  await db.query(
    `INSERT INTO transfers (code, user_id, recipient_id, method, send_cents, fee_cents, rate, receive_centavos, payout_ref)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
    [
      code,
      user.id,
      recipientId,
      method,
      Math.round(q.sendUsd * 100),
      Math.round(q.feeUsd * 100),
      q.rate,
      Math.round(q.receiveMxn * 100),
      method === "cash" ? newPayoutRef() : null,
    ],
  );
  revalidatePath("/envios");
  redirect(`/envios/${code}?nuevo=1`);
}

// ---------- Administración ----------

const settingsSchema = z.object({
  feeBank: z.coerce.number().min(0).max(100),
  feeCash: z.coerce.number().min(0).max(100),
  marginPct: z.coerce.number().min(0).max(10),
  minSend: z.coerce.number().min(1),
  maxSend: z.coerce.number().min(1).max(100000),
});

export async function saveSettings(_: FormState, fd: FormData): Promise<FormState> {
  const user = await getUser();
  if (!user?.is_admin) return { error: "Solo administradores" };
  const p = settingsSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: "Revisa los valores: " + p.error.issues[0].path.join(".") };
  if (p.data.minSend >= p.data.maxSend) return { error: "El mínimo debe ser menor que el máximo" };
  await persistSettings({
    feeBankCents: Math.round(p.data.feeBank * 100),
    feeCashCents: Math.round(p.data.feeCash * 100),
    marginPct: p.data.marginPct,
    minSend: p.data.minSend,
    maxSend: p.data.maxSend,
  });
  revalidatePath("/", "layout");
  return { ok: "Ajustes guardados" };
}
