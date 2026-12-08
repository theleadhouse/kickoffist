import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'export',
  cacheComponents: false,
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'crests.football-data.org' },
      { protocol: 'https', hostname: 'media.api-sports.io' },
    ],
    unoptimized: true,
  },
};

export default nextConfig;
