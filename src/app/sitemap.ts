import type { MetadataRoute } from 'next';

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'https://uyhur-studio.vercel.app').replace(/\/$/, '');

const PUBLIC_ROUTES = [
  '',
  '/image',
  '/translate',
  '/tts',
  '/ad-video',
  '/ocr',
  '/writer',
  '/stt',
  '/marketing',
  '/chat',
  '/privacy',
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return PUBLIC_ROUTES.map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: now,
    changeFrequency: route === '' ? 'weekly' : 'monthly',
    priority: route === '' ? 1 : 0.8,
  }));
}
