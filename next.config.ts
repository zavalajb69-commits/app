import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@electric-sql/pglite"],
  experimental: {
    // Las fotos se reducen en el navegador antes de subirlas, pero dejamos margen.
    serverActions: { bodySizeLimit: "6mb" },
  },
  async headers() {
    return [
      // Solo /embed se puede mostrar dentro de la web de la florería; el resto (panel incluido) no se deja enmarcar.
      { source: "/:path((?!embed).*)", headers: [{ key: "X-Frame-Options", value: "SAMEORIGIN" }] },
      { source: "/embed.js", headers: [{ key: "Cache-Control", value: "public, max-age=300" }] },
    ];
  },
};

export default nextConfig;
