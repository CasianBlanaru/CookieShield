import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';

/** @type {(phase: string) => import('next').NextConfig} */
const nextConfig = (phase) => ({
  distDir: phase === PHASE_DEVELOPMENT_SERVER ? '.next-dev' : '.next',
  output: 'standalone',
  reactStrictMode: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  experimental: {
    optimizeCss: true,
  },
  images: {
    unoptimized: true,
  },
  poweredByHeader: false,
  allowedDevOrigins: [
    'ais-dev-zclvlek3rjqakjjzl6fk62-602732400721.europe-west3.run.app',
    'ais-pre-zclvlek3rjqakjjzl6fk62-602732400721.europe-west3.run.app',
    '*.run.app',
  ],
  async rewrites() {
    const backendBase = (
      process.env.BACKEND_URL || 'https://cookieshield-backend-main-zdejjv.laravel.cloud'
    ).replace(/\/+$/, '');
    return [
      {
        source: '/api/:path*',
        destination: `${backendBase}/api/:path*`,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: '*' },
          { key: 'Access-Control-Allow-Methods', value: 'GET, POST, PUT, DELETE, OPTIONS' },
          { key: 'Access-Control-Allow-Headers', value: 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization' },
        ],
      },
    ];
  },
});

export default nextConfig;