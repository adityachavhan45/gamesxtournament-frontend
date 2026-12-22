import type { NextConfig } from "next";

/**
 * Express API (../backend), set with BACKEND_URL in .env. Browser calls /api/* on this site and Next proxies
 * them, so admin cookies stay first-party. Rewrites are fixed at build time: set BACKEND_URL before `next build`.
 */
const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:5000";

const nextConfig: NextConfig = {
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${BACKEND_URL}/api/:path*` }];
  },
  async redirects() {
    return [{ source: "/admin", destination: "/admin/dashboard", permanent: false }];
  },
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  images: {
    remotePatterns: [
      // Stock photos (Unsplash License) used as defaults.
      { protocol: "https", hostname: "images.unsplash.com", pathname: "/**" },
      // Every uploaded image (games, tournaments) is stored on Cloudinary.
      { protocol: "https", hostname: "res.cloudinary.com", pathname: "/efkhrkcd/**" },
    ],
  },
  cacheComponents: true,
  partialPrefetching: true,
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
