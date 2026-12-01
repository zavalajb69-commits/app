// Utilidades que se pueden usar tanto en el servidor como en el navegador.

export const APP_NAME = "Flores Último Minuto";
export const TIME_ZONE = "America/Mexico_City";

export const fmtMoney = (cents: number) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(cents / 100);

export const prettyCode = (c: string) => `${c.slice(0, 4)}-${c.slice(4)}`;

export const fmtDateTime = (d: Date | string) =>
  new Date(d).toLocaleString("es-MX", { timeZone: TIME_ZONE, weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export const fmtTime = (d: Date | string) =>
  new Date(d).toLocaleTimeString("es-MX", { timeZone: TIME_ZONE, hour: "numeric", minute: "2-digit" });

export const STATUSES = [
  { key: "received", label: "Pedido recibido", short: "Recibido" },
  { key: "preparing", label: "Preparando tu arreglo", short: "Preparando" },
  { key: "on_way", label: "En camino", short: "En camino" },
  { key: "delivered", label: "Entregado", short: "Entregado" },
] as const;

export type StatusKey = (typeof STATUSES)[number]["key"] | "cancelled";

export function statusLabel(key: string) {
  if (key === "cancelled") return "Cancelado";
  return STATUSES.find((s) => s.key === key)?.label ?? key;
}

// "María González" → "María G." para páginas públicas.
export function shortName(name: string) {
  const [first, ...rest] = name.trim().split(/\s+/);
  return rest.length ? `${first} ${rest[0][0]}.` : first;
}

export const onlyDigits = (s: string) => s.replace(/\D/g, "");
