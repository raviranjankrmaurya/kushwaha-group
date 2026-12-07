import type { NextConfig } from "next";

const internalApi = process.env.INTERNAL_API_URL ?? "http://localhost:8080";

/**
 * The admin talks to /api/v1 on its own origin; Next proxies to the Spring API.
 * Same-origin means the httpOnly refresh cookie works without CORS or SameSite juggling.
 */
const nextConfig: NextConfig = {
  transpilePackages: ["@kushwaha/ui", "@kushwaha/i18n", "@kushwaha/types", "@kushwaha/api-client"],
  poweredByHeader: false,
  async rewrites() {
    return [{ source: "/api/v1/:path*", destination: `${internalApi}/api/v1/:path*` }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "same-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Cache-Control", value: "no-store" },
        ],
      },
    ];
  },
};

export default nextConfig;
