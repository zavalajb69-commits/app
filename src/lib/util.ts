export const APP_NAME = "Envío Directo";

export const fmtUSD = (n: number) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: "USD", currencyDisplay: "code" }).format(n);
export const fmtMXN = (n: number) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", currencyDisplay: "code" }).format(n);

export const prettyCode = (c: string) => `${c.slice(0, 5)}-${c.slice(5)}`;

// Bancos más comunes según los 3 primeros dígitos de la CLABE.
const BANKS: Record<string, string> = {
  "002": "Banamex",
  "012": "BBVA México",
  "014": "Santander",
  "021": "HSBC",
  "030": "BanBajío",
  "036": "Inbursa",
  "044": "Scotiabank",
  "058": "Banregio",
  "072": "Banorte",
  "127": "Banco Azteca",
  "137": "BanCoppel",
  "638": "Nu México",
  "646": "STP",
  "722": "Mercado Pago",
};

export function bankFromClabe(clabe: string) {
  return BANKS[clabe.slice(0, 3)] ?? "Otro banco";
}

// Valida una CLABE de 18 dígitos con su dígito verificador (pesos 3,7,1).
export function isValidClabe(clabe: string) {
  if (!/^\d{18}$/.test(clabe)) return false;
  const w = [3, 7, 1];
  let sum = 0;
  for (let i = 0; i < 17; i++) sum += ((Number(clabe[i]) * w[i % 3]) % 10);
  return (10 - (sum % 10)) % 10 === Number(clabe[17]);
}

export const CASH_NETWORKS = ["OXXO", "Elektra", "Coppel", "Walmart / Bodega Aurrera", "Farmacias del Ahorro"];

export type Status = { key: "received" | "processing" | "done"; label: string };

// Demo: el estado avanza solo con el tiempo (en la versión real lo actualiza el socio de pagos).
export function transferStatus(createdAt: Date, method: string): Status {
  const mins = (Date.now() - new Date(createdAt).getTime()) / 60000;
  if (mins < 1) return { key: "received", label: "Recibimos tu envío" };
  if (mins < 3) return { key: "processing", label: "En proceso" };
  return { key: "done", label: method === "bank" ? "Depositado" : "Listo para retirar" };
}
