import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Enables minimal production standalone bundle for Docker */
  output: "standalone",
  transpilePackages: ["@starter/types", "@starter/validations"],
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "http", hostname: "localhost" },
      { protocol: "http", hostname: "127.0.0.1" },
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
  async redirects() {
    return [
      {
        source: "/reset-token",
        destination: "/reset-password",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
