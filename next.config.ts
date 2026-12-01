import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@electric-sql/pglite"],
  experimental: {
    // Las fotos se reducen en el navegador antes de subirlas, pero dejamos margen.
    serverActions: { bodySizeLimit: "6mb" },
  },
};

export default nextConfig;
