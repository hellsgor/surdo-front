import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  distDir: process.env.SURDO_TEST_DIST_DIR ?? '.next',
  reactCompiler: true,
  allowedDevOrigins: ['192.168.68.*'],
  async rewrites() {
    // Только dev: медиа Strapi проксируем через Next (см. toAbsoluteUrl)
    if (process.env.NODE_ENV === 'production') return [];
    return [
      {
        source: '/uploads/:path*',
        destination: `${process.env.STRAPI_DEV_URL}/uploads/:path*`,
      },
    ];
  },
  images: {
    dangerouslyAllowLocalIP: true,
    remotePatterns: [
      new URL('http://localhost:1337/**'),
      new URL('https://cms.surdo-logoped.ru/**'),
    ],
  },
};

export default nextConfig;
