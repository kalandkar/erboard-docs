import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pure Static Export — emits plain HTML/CSS/JS to ./out for zero-cost Cloudflare Pages hosting
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
