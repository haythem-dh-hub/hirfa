import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["three"],
  images: {
    // If your photos live on a CDN or CMS, add its host here, e.g.
    // remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com" }],
    remotePatterns: [],
  },
};

export default nextConfig;
