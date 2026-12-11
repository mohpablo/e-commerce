import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname:
          "br-winter-recipe-b1ghspcl.storage.c-5.eu-central-1.aws.neon.tech",
      },
    ],
  },
};

export default nextConfig;