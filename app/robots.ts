import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.APP_URL || 'https://shield.pixelcoda.com';
  return {
    rules: {
      userAgent: '*',
      allow: ['/', '/impressum', '/datenschutz', '/login', '/register'],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
