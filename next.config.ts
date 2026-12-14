import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // papacms-core and papacms-auth ship untranspiled TypeScript source.
  transpilePackages: ["papacms-core", "papacms-auth"],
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
