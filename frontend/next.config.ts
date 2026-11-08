import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");
const apiUrl = new URL(
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api"
);
const isLocalApi = ["localhost", "127.0.0.1", "[::1]"].includes(
  apiUrl.hostname
);

const nextConfig: NextConfig = {
  images: {
    // Next blocks private-network images by default. Allow only the configured
    // local Laravel server during development; production hosts remain protected.
    dangerouslyAllowLocalIP: isLocalApi,
    remotePatterns: [
      {
        protocol: apiUrl.protocol === "https:" ? "https" : "http",
        hostname: apiUrl.hostname,
        port: apiUrl.port,
        pathname: "/storage/**",
      },

      {
        hostname:"admin.gazelleleathers-eg.com"
      }
    ],
  },
};

export default withNextIntl(nextConfig);
