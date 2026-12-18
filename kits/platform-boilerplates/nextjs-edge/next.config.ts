import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'starlight-dam-boilerplates-preview.frankxai.workers.dev',
      },
    ],
  },
};

export default nextConfig;
