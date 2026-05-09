import type { NextConfig } from "next";

const API_URL = process.env.API_URL || 'http://127.0.0.1:8000'

const nextConfig: NextConfig = {
  reactCompiler: true,
  trailingSlash: true,

  async rewrites() {
    return [
      {
        source: '/api/:path*/',
        destination: `${API_URL}/api/:path*/`,
      },
      {
        source: '/media/:path*/',
        destination: `${API_URL}/media/:path*/`,
      },
    ]
  },

  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '8000',
        pathname: '/media/**',
      },
      {
        protocol: 'http',
        hostname: '192.168.100.87',
        port: '8000',
        pathname: '/media/**',
      },
    ],
  },
};

export default nextConfig;