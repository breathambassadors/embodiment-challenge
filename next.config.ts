import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Páginas prontas em out/, servidas pelo Worker da Cloudflare (worker/index.ts).
  output: "export",
  images: { unoptimized: true },
  // Só para testar no celular pela rede de casa (next dev). Não afeta o site publicado.
  allowedDevOrigins: ["10.0.0.81", "10.1.10.81"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
