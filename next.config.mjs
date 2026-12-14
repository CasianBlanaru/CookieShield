/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  reactStrictMode: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    unoptimized: true,
  },
  poweredByHeader: false,
  allowedDevOrigins: [
    'ais-dev-qrdtfumwip4iephkacgdf4-430628455911.europe-west2.run.app',
    'ais-pre-qrdtfumwip4iephkacgdf4-430628455911.europe-west2.run.app',
  ],
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'https://cookieshield-backend-main-zdejjv.laravel.cloud/api/:path*',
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
};

export default nextConfig;