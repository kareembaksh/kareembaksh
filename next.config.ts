import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  bundlePagesRouterDependencies: true,
  // Pages of the previous store. Temporary redirects, so the store can come back.
  async redirects() {
    return [
      { source: "/products/:path*", destination: "/", permanent: false },
      { source: "/checkout/:path*", destination: "/", permanent: false },
      { source: "/:page(login|signup|account)", destination: "/", permanent: false },
      { source: "/shipping", destination: "/track-order", permanent: false },
      { source: "/support", destination: "/book", permanent: false },
      { source: "/faq", destination: "/#questions", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
      {
        protocol: "http",
        hostname: "**",
      },
    ],
  },
};

export default nextConfig;
