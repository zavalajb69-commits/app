import { NextResponse } from "next/server";
import { compare, getMidRate, getSettings, quote, type Method } from "@/lib/pricing";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const settings = await getSettings();
  const raw = Number(url.searchParams.get("amount"));
  const amount = Number.isFinite(raw) && raw > 0 ? Math.min(raw, settings.maxSend) : 200;
  const method: Method = url.searchParams.get("method") === "cash" ? "cash" : "bank";
  const mid = await getMidRate();
  return NextResponse.json({
    quote: quote(amount, method, settings, mid.rate),
    competitors: compare(amount, mid.rate),
    mid,
    limits: { min: settings.minSend, max: settings.maxSend },
  });
}
