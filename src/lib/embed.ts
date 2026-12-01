import { headers } from "next/headers";

// El middleware marca con x-embed las rutas /embed/... (catálogo y pedidos dentro de la web de la florería).
export async function isEmbed() {
  return (await headers()).get("x-embed") === "1";
}

// Prefijo para los enlaces internos: "/embed" dentro del iframe, "" en el sitio normal.
export async function basePath() {
  return (await isEmbed()) ? "/embed" : "";
}
