import type { MetadataRoute } from 'next';
import { projects } from '@/data/profile';
import { posts } from '@/data/posts';

const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://nileshnayak.vercel.app';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: base, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/blog`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    ...projects.map((p) => ({ url: `${base}/projects/${p.id}`, lastModified: now, changeFrequency: 'monthly' as const, priority: 0.8 })),
    ...posts.map((p) => ({ url: `${base}/blog/${p.slug}`, lastModified: new Date(p.date), changeFrequency: 'yearly' as const, priority: 0.6 })),
  ];
}
