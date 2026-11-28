import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // The floating dev badge sits on top of the logo
  devIndicators: false,
  async headers() {
    return [
      {
        // VRM = glTF binary. A real model/* type lets the server gzip it (the mesh data shrinks about 50%), and the
        // browser keeps models and backgrounds for a week. Give a changed file a new name to bypass the cache.
        source: "/models/:path*",
        headers: [
          { key: "Content-Type", value: "model/gltf-binary" },
          { key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" },
        ],
      },
      { source: "/img/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }] },
    ];
  },
  // Node-only packages that read dictionaries/sockets at runtime — keep them out of the bundle
  serverExternalPackages: ["kuroshiro", "kuroshiro-analyzer-kuromoji", "kuromoji", "edge-tts-universal"],
  // kuromoji reads its dictionary from disk at runtime: ship it with every serverless function (Vercel)
  outputFileTracingIncludes: { "/**": ["./node_modules/kuromoji/dict/**"] },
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
