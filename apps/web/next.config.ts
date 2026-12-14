import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  experimental: { optimizePackageImports: ['framer-motion', '@tanstack/react-query'] },
};

export default nextConfig;
