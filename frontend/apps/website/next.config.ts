import type { NextConfig } from "next";

/**
 * The browser talks to /api/v1 on the same origin; Next proxies it to the Spring API.
 * This keeps refresh cookies same-origin (no CORS, no third-party cookie problems).
 */
const internalApi = process.env.INTERNAL_API_URL ?? "http://localhost:8080";

const nextConfig: NextConfig = {
  transpilePackages: ["@kushwaha/ui", "@kushwaha/i18n", "@kushwaha/types", "@kushwaha/api-client"],
  poweredByHeader: false,
  async rewrites() {
    return [
      {
        source: "/api/v1/:path*",
        destination: `${internalApi}/api/v1/:path*`,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
};

export default nextConfig;
