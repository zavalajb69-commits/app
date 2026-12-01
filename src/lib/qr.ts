import { headers } from "next/headers";
import QRCode from "qrcode";

// URL pública del sitio: PUBLIC_URL si está definida, si no la del request.
export async function getOrigin() {
  if (process.env.PUBLIC_URL) return process.env.PUBLIC_URL.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (/^(localhost|127\.|192\.168\.|10\.)/.test(host) ? "http" : "https");
  return `${proto}://${host}`;
}

export function qrDataUrl(text: string, width = 320) {
  return QRCode.toDataURL(text, {
    width,
    margin: 1,
    errorCorrectionLevel: "M",
    color: { dark: "#064e3b", light: "#ffffff" },
  });
}
