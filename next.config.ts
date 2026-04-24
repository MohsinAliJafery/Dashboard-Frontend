import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["swiper"],
  reactStrictMode: false,
  async headers() {
    return [
      {
        source: "/widget/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: `
              frame-ancestors *;
              default-src 'self' https:;
              img-src 'self' https: data:;
              script-src 'self' 'unsafe-inline' https:;
              style-src 'self' 'unsafe-inline' https:;
            `
              .replace(/\s{2,}/g, " ")
              .trim(),
          },
        ],
      },
    ];
  },

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "thrve360-app-bucket.s3.us-west-1.amazonaws.com",
      },
    ],
  },

  eslint: {
    ignoreDuringBuilds: true,
  },

  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
