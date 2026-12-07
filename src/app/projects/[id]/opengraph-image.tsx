import { ogCard, ogSize } from '@/lib/og';
import { projects } from '@/data/profile';

export const alt = 'Project case study by Nilesh Kumar Nayak';
export const size = ogSize;
export const contentType = 'image/png';

export function generateStaticParams() {
  return projects.map((p) => ({ id: p.id }));
}

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = projects.find((x) => x.id === id);
  return ogCard({ eyebrow: `Case study · ${p?.tag ?? 'Project'}`, title: p?.title ?? 'Project', subtitle: p?.stats.map((s) => `${s.value} ${s.label}`).join(' · ') ?? '' });
}
