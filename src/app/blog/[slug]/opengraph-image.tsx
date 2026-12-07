import { ogCard, ogSize } from '@/lib/og';
import { posts } from '@/data/posts';

export const alt = 'Blog post by Nilesh Kumar Nayak';
export const size = ogSize;
export const contentType = 'image/png';

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = posts.find((x) => x.slug === slug);
  return ogCard({ eyebrow: `Writing · ${p?.tags.join(' · ') ?? ''}`, title: p?.title ?? 'Writing', subtitle: p?.summary ?? '' });
}
