import path from "path";
import type { NextConfig } from "next";

const directorioWeb = path.resolve(__dirname);

const nextConfig: NextConfig = {
  turbopack: {
    root: directorioWeb,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
};

export default nextConfig;
