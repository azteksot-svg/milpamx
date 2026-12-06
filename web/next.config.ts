import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  turbopack: {
    root: path.join(__dirname, ".."),
    resolveAlias: {
      zustand: "./node_modules/zustand",
    },
  },
};

export default nextConfig;