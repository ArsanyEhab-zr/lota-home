import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const rawApiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";
let apiHostname: string | undefined = undefined;
let apiProtocol: "http" | "https" = "http";
let apiPort: string | undefined = undefined;

try {
  const parsed = new URL(rawApiUrl);
  apiHostname = parsed.hostname;
  apiProtocol = parsed.protocol === "https:" ? "https" : "http";
  apiPort = parsed.port || undefined;
} catch {
  // fallback to defaults
}

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
    // Next blocks private-network IPs by default; allow local Laravel dev hosts
    dangerouslyAllowLocalIP: true,
    remotePatterns: [
      // Unsplash homeware & appliance photography
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      // 1. "127.0.0.1" with port "8000" (HTTP & HTTPS)
      {
        protocol: "http",
        hostname: "127.0.0.1",
        port: "8000",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "127.0.0.1",
        port: "8000",
        pathname: "/**",
      },
      // 2. "localhost" with port "8000" (HTTP & HTTPS)
      {
        protocol: "http",
        hostname: "localhost",
        port: "8000",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "localhost",
        port: "8000",
        pathname: "/**",
      },
      // 3. "127.0.0.1" without port (production / standard ports)
      {
        protocol: "http",
        hostname: "127.0.0.1",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "127.0.0.1",
        pathname: "/**",
      },
      // 4. "localhost" without port (production / standard ports)
      {
        protocol: "http",
        hostname: "localhost",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "localhost",
        pathname: "/**",
      },
      // 5. Dynamic domain from NEXT_PUBLIC_API_URL if configured for staging/production
      ...(apiHostname && apiHostname !== "127.0.0.1" && apiHostname !== "localhost"
        ? [
            {
              protocol: apiProtocol,
              hostname: apiHostname,
              port: apiPort,
              pathname: "/**",
            },
            {
              protocol: apiProtocol,
              hostname: apiHostname,
              pathname: "/**",
            },
          ]
        : []),
    ],
  },
};

export default withNextIntl(nextConfig);
