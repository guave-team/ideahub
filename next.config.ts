import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Small security protections added to every response.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" }, // no embedding IdeaHub inside other sites (clickjacking)
          { key: "X-Content-Type-Options", value: "nosniff" }, // browsers must trust our file types
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }, // don't leak full URLs to other sites
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" }, // features we never use
        ],
      },
    ];
  },
  experimental: {
    // Profile pictures can be up to 2 MB; Server Actions accept 1 MB by default.
    serverActions: { bodySizeLimit: "3mb" },
  },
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
