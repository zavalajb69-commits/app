import { getDb } from "@/lib/db";

// Sirve la foto real de un arreglo. La URL lleva ?v=<versión>, así que se puede guardar en caché para siempre.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = await getDb();
  const { rows } = await db.query<{ mime: string; data: Uint8Array }>("SELECT mime, data FROM product_photos WHERE product_id = $1", [id]);
  const row = rows[0];
  if (!row) return new Response("No encontrada", { status: 404 });
  return new Response(Buffer.from(row.data), {
    headers: { "Content-Type": row.mime, "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
