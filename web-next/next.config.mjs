import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    root: __dirname
  },
  transpilePackages: ["three"],
  images: {
    unoptimized: true
  },
  async rewrites() {
    return [
      { source: "/index.html", destination: "/" },
      { source: "/cloud.html", destination: "/cloud" },
      { source: "/customs.html", destination: "/customs" }
    ];
  }
};

export default nextConfig;
