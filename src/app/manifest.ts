import type { MetadataRoute } from "next";
import { APP_NAME } from "@/lib/util";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${APP_NAME} · Envía dinero a México`,
    short_name: APP_NAME,
    description: "Envía dólares a México: depósito bancario o retiro en efectivo.",
    start_url: "/",
    display: "standalone",
    background_color: "#fafaf9",
    theme_color: "#047857",
    lang: "es-MX",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
  };
}
