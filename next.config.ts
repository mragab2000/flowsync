import type { NextConfig } from "next";

// Every page is prerendered to static files, so any static host can serve it.
// Set NEXT_PUBLIC_BASE_PATH=/repo-name when hosting under a sub-path.
const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  images: { unoptimized: true },
  reactStrictMode: true,
  devIndicators: false,
};

export default config;
