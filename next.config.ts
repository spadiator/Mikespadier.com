import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
    ],
  },
  typescript: {
    // Studio schema type inference is validated separately via `npm run typecheck`.
    ignoreBuildErrors: false,
  },
};

export default nextConfig;
