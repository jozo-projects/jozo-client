import type { NextConfig } from "next";
import { canUseBookingAssistant } from "./src/lib/booking-assistant-config.mjs";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
      ...(canUseBookingAssistant(process.env.NEXT_PUBLIC_BOOKING_ASSISTANT_ENABLED)
        ? [{ source: "/", headers: [{ key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=()" }] }]
        : []),
      ...(process.env.NODE_ENV === "production"
        ? [
            {
              source: "/:path*",
              // Only these public HTTPS hosts have been verified. Do not lock
              // local development or other subdomains into HTTPS.
              has: [{ type: "host" as const, value: "(?:www\\.)?jozo\\.com\\.vn" }],
              headers: [
                { key: "Strict-Transport-Security", value: "max-age=86400" },
              ],
            },
          ]
        : []),
    ];
  },
  serverExternalPackages: ["youtubei.js"],
  turbopack: {
    root: process.cwd(),
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "via.placeholder.com", pathname: "/**" },
      { protocol: "https", hostname: "a0.muscache.com", pathname: "/**" },
      { protocol: "http", hostname: "localhost", pathname: "/**" },
      { protocol: "https", hostname: "res.cloudinary.com", pathname: "/**" },
      { protocol: "https", hostname: "i.ytimg.com", pathname: "/**" },
    ],
  },
};

export default nextConfig;
