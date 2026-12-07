import type { Metadata } from 'next';
import Reveal from '@/components/Reveal';
import { posts, readingMinutes } from '@/data/posts';

export const metadata: Metadata = {
  title: 'Writing',
  description: 'Notes on compilers, distributed systems and the bugs I found along the way.',
  alternates: { canonical: '/blog' },
};

const fmt = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });

export default function BlogIndex() {
  return (
    <main className="px-4 pb-24 pt-12 sm:px-8 md:pt-20">
      <div className="mx-auto max-w-3xl">
        <Reveal>
          <h1 className="font-display text-5xl font-bold tracking-tight md:text-6xl">Writing</h1>
          <p className="lede">Notes on what I build: compilers, distributed systems, and the bugs I found along the way.</p>
        </Reveal>
        <div className="mt-12 space-y-5">
          {posts.map((p, i) => (
            <Reveal key={p.slug} delay={i * 0.05}>
              <a href={`/blog/${p.slug}`} className="glass group block p-6 transition hover:-translate-y-0.5 hover:border-mint/50 md:p-8">
                <p className="text-sm text-mute">{fmt(p.date)} · {readingMinutes(p)} min read</p>
                <h2 className="mt-2 font-display text-2xl font-bold leading-snug group-hover:text-mint md:text-3xl" style={{ textWrap: 'balance' }}>{p.title}</h2>
                <p className="mt-3 text-white/80">{p.summary}</p>
                <div className="mt-4 flex flex-wrap gap-2">{p.tags.map((t) => <span key={t} className="rounded-full border border-line px-3 py-1 text-xs text-mute">{t}</span>)}</div>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </main>
  );
}
