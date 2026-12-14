import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Logos e business cards são enviados como imagem pela server action (até ~1,5 MB).
  experimental: { serverActions: { bodySizeLimit: "3mb" } },
  images: { remotePatterns: [{ protocol: "https", hostname: "**" }] },
};

export default nextConfig;
