import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.APP_URL || 'https://shield.pixelcoda.com';
  const lastModified = new Date();
  return [
    { url: `${baseUrl}/`, lastModified, changeFrequency: 'weekly', priority: 1 },
    { url: `${baseUrl}/studio`, lastModified, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/impressum`, lastModified, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${baseUrl}/datenschutz`, lastModified, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${baseUrl}/login`, lastModified, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${baseUrl}/register`, lastModified, changeFrequency: 'monthly', priority: 0.4 },
  ];
}
