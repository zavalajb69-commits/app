"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { createSession, destroySession, getUser } from "@/lib/auth";
import { getProduct } from "@/lib/catalog";
import { newOrderCode } from "@/lib/codes";
import { deliverySlots, getSettings, saveBrandColor, saveSettings as persistSettings, SLOT_MS } from "@/lib/store";
import { CURRENCY, fmtTime, onlyDigits, STATUSES } from "@/lib/util";

export type FormState = { error?: string; ok?: string } | undefined;

const safeNext = (n: unknown) => (typeof n === "string" && n.startsWith("/") && !n.startsWith("//") ? n : "/admin");

// ---------- Cuentas del personal de la florería ----------

const registerSchema = z.object({
  name: z.string().trim().min(2, "Escribe tu nombre completo"),
  email: z.email("Correo no válido").transform((e) => e.toLowerCase().trim()),
  phone: z
    .string()
    .transform(onlyDigits)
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
    [id, onlyDigits(id) || "-"],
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

// ---------- Pedidos (los clientes compran sin crear cuenta) ----------

const orderSchema = z.object({
  productId: z.string(),
  when: z.string(), // "express" o el ISO de una ventana de entrega
  recipientName: z.string().trim().min(3, "Escribe el nombre de quien recibe"),
  recipientPhone: z.string().transform(onlyDigits).refine((p) => p.length === 10, "El teléfono de quien recibe debe tener 10 dígitos"),
  address: z.string().trim().min(5, "Escribe la calle y el número"),
  colonia: z.string().trim().min(2, "Escribe la colonia"),
  zip: z.string().transform(onlyDigits).refine((z) => z.length === 5, "El código postal debe tener 5 dígitos"),
  addressNotes: z.string().trim().max(300).optional(),
  cardMessage: z.string().trim().max(300, "El mensaje de la tarjeta es muy largo (máx. 300)").optional(),
  senderName: z.string().trim().min(2, "Escribe tu nombre"),
  senderPhone: z.string().transform(onlyDigits).refine((p) => p.length === 10, "Tu teléfono debe tener 10 dígitos"),
  anonymous: z.string().optional(),
});

export async function createOrder(_: FormState, fd: FormData): Promise<FormState> {
  const p = orderSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  const d = p.data;
  const product = getProduct(d.productId);
  if (!product) return { error: "Ese arreglo ya no está disponible" };

  // Todo se recalcula en el servidor: precio, costo de envío y hora de entrega.
  const settings = await getSettings();
  const now = new Date();
  let express = false;
  let deliverBy: Date;
  let windowLabel: string;
  if (d.when === "express") {
    express = true;
    deliverBy = new Date(now.getTime() + settings.expressMinutes * 60_000);
    windowLabel = `Exprés · antes de las ${fmtTime(deliverBy)}`;
  } else {
    const slot = deliverySlots(now).find((s) => s.iso === d.when);
    if (!slot) return { error: "Ese horario ya no está disponible. Elige otro." };
    deliverBy = new Date(new Date(slot.iso).getTime() + SLOT_MS);
    windowLabel = slot.label;
  }
  const fee = express ? settings.expressFeeCents : settings.deliveryFeeCents;

  const db = await getDb();
  const code = newOrderCode();
  await db.query(
    `INSERT INTO orders (code, product_id, product_name, price_cents, delivery_fee_cents, total_cents, express, deliver_by,
       window_label, recipient_name, recipient_phone, address, colonia, zip, address_notes, card_message,
       sender_name, sender_phone, anonymous, currency)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20)`,
    [
      code,
      product.id,
      product.name,
      product.priceCents,
      fee,
      product.priceCents + fee,
      express,
      deliverBy,
      windowLabel,
      d.recipientName,
      d.recipientPhone,
      d.address,
      d.colonia,
      d.zip,
      d.addressNotes || null,
      d.cardMessage || null,
      d.senderName,
      d.senderPhone,
      d.anonymous === "on",
      CURRENCY,
    ],
  );
  revalidatePath("/admin");
  const base = fd.get("base") === "/embed" ? "/embed" : "";
  redirect(`${base}/pedido/${code}?nuevo=1`);
}

const STATUS_KEYS = [...STATUSES.map((s) => s.key), "cancelled"] as string[];

export async function updateOrderStatus(fd: FormData) {
  const user = await getUser();
  if (!user?.is_admin) return;
  const code = String(fd.get("code") ?? "");
  const status = String(fd.get("status") ?? "");
  if (!STATUS_KEYS.includes(status)) return;
  const db = await getDb();
  await db.query("UPDATE orders SET status = $1, updated_at = now() WHERE code = $2", [status, code]);
  revalidatePath("/admin");
  revalidatePath(`/pedido/${code}`);
}

// ---------- Ajustes ----------

const settingsSchema = z.object({
  deliveryFee: z.coerce.number().min(0).max(500),
  expressFee: z.coerce.number().min(0).max(500),
  expressMinutes: z.coerce.number().int().min(30).max(360),
});

export async function saveSettings(_: FormState, fd: FormData): Promise<FormState> {
  const user = await getUser();
  if (!user?.is_admin) return { error: "Solo administradores" };
  const p = settingsSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: "Revisa los valores: " + p.error.issues[0].path.join(".") };
  await persistSettings({
    deliveryFeeCents: Math.round(p.data.deliveryFee * 100),
    expressFeeCents: Math.round(p.data.expressFee * 100),
    expressMinutes: p.data.expressMinutes,
  });
  revalidatePath("/", "layout");
  return { ok: "Ajustes guardados" };
}

// ---------- Rastrear ----------

export async function trackOrder(fd: FormData) {
  const code = String(fd.get("code") ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (code) redirect(`/pedido/${code}`);
}

// ---------- Fotos de los arreglos ----------

const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

export async function uploadPhoto(fd: FormData): Promise<FormState> {
  const user = await getUser();
  if (!user?.is_admin) return { error: "Solo administradores" };
  const productId = String(fd.get("productId") ?? "");
  if (!getProduct(productId)) return { error: "Arreglo no encontrado" };
  const file = fd.get("photo");
  if (!(file instanceof File) || file.size === 0) return { error: "Elige una foto" };
  if (!PHOTO_TYPES.includes(file.type)) return { error: "La foto debe ser JPG, PNG o WebP" };
  if (file.size > MAX_PHOTO_BYTES) return { error: "La foto pesa más de 5 MB" };
  const data = Buffer.from(await file.arrayBuffer());
  const db = await getDb();
  await db.query(
    `INSERT INTO product_photos (product_id, mime, data, updated_at) VALUES ($1, $2, $3, now())
     ON CONFLICT (product_id) DO UPDATE SET mime = EXCLUDED.mime, data = EXCLUDED.data, updated_at = now()`,
    [productId, file.type, data],
  );
  revalidatePath("/", "layout");
  return { ok: "Foto guardada" };
}

export async function deletePhoto(fd: FormData) {
  const user = await getUser();
  if (!user?.is_admin) return;
  const db = await getDb();
  await db.query("DELETE FROM product_photos WHERE product_id = $1", [String(fd.get("productId") ?? "")]);
  revalidatePath("/", "layout");
}

// ---------- Marca ----------

export async function saveBrand(_: FormState, fd: FormData): Promise<FormState> {
  const user = await getUser();
  if (!user?.is_admin) return { error: "Solo administradores" };
  const color = String(fd.get("brandColor") ?? "");
  if (!/^#[0-9a-f]{6}$/i.test(color)) return { error: "Color no válido" };
  await saveBrandColor(color);
  revalidatePath("/", "layout");
  return { ok: "Color guardado" };
}
