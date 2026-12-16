import type { NextConfig } from "next";

// Product images are served from the upstream API host (see .env.local).
const fakestoreApiUrl = process.env.FAKESTORE_API_URL;
if (!fakestoreApiUrl) {
  throw new Error("Missing FAKESTORE_API_URL. Copy .env.example to .env.local.");
}
const imageHost = new URL(fakestoreApiUrl);

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: [
      {
        protocol: imageHost.protocol === "http:" ? "http" : "https",
        hostname: imageHost.hostname,
        pathname: "/img/**",
      },
    ],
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
