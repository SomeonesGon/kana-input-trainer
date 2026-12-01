/** @type {import('next').NextConfig} */
const isCapacitorBuild = process.env.CAPACITOR_BUILD === 'true';

const nextConfig = {
  reactStrictMode: true,
  turbopack: {},
  ...(isCapacitorBuild ? { output: 'export' } : {}),
  images: {
    unoptimized: isCapacitorBuild,
  },
  env: {
    // Only enable developer mode when explicitly set to 'true' in .env / .env.local
    DEVELOPER_MODE: process.env.DEVELOPER_MODE === 'true' ? 'true' : 'false',
    NEXT_PUBLIC_CAPACITOR_APP: isCapacitorBuild ? 'true' : 'false',
  },
  webpack: (config, { dev }) => {
    if (dev) {
      config.watchOptions = {
        poll: 800,
        aggregateTimeout: 300,
        ignored: ['**/node_modules/**', '**/.git/**', '**/.next/**'],
      };
    }
    return config;
  },
};

module.exports = nextConfig;
