import type { MetadataRoute } from "next";
import { APP_NAME } from "@/lib/util";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${APP_NAME} · Florería 24 horas`,
    short_name: APP_NAME,
    description: "Florería 24 horas: flores de último momento a domicilio.",
    start_url: "/",
    display: "standalone",
    background_color: "#fafaf9",
    theme_color: "#e11d48",
    lang: "es-MX",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
  };
}
