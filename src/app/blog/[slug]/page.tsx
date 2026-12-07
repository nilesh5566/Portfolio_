import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { person, projects } from '@/data/profile';
import { postFor, posts, readingMinutes, type Block } from '@/data/posts';

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = postFor(slug);
  if (!p) return {};
  return { title: p.title, description: p.summary, alternates: { canonical: `/blog/${slug}` }, openGraph: { title: p.title, description: p.summary, type: 'article', publishedTime: p.date, authors: [person.name] } };
}

function Render({ b }: { b: Block }) {
  switch (b.type) {
    case 'h2': return <h2 className="mt-12 font-display text-2xl font-bold md:text-3xl">{b.text}</h2>;
    case 'p': return <p className="mt-5 text-[18px] leading-[1.75] text-white/85">{b.text}</p>;
    case 'list': return <ul className="mt-5 space-y-3 pl-5 text-[18px] leading-[1.7] text-white/85 [list-style:disc] marker:text-mint">{b.items.map((t) => <li key={t}>{t}</li>)}</ul>;
    case 'code': return <pre className="mt-6 overflow-x-auto rounded-xl border border-line bg-[#05070c] p-4 text-[14px] leading-relaxed text-[#e8edf5]"><code>{b.text}</code></pre>;
    case 'quote': return <blockquote className="mt-6 border-l-4 border-mint pl-5 font-display text-2xl font-medium leading-snug text-white">{b.text}</blockquote>;
  }
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = postFor(slug);
  if (!p) notFound();
  const project = projects.find((x) => x.id === p.project);
  const jsonLd = { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.summary, datePublished: p.date, author: { '@type': 'Person', name: person.name } };

  return (
    <main className="px-4 pb-24 pt-12 sm:px-8 md:pt-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <article className="mx-auto max-w-[68ch]">
        <a href="/blog" className="-ml-1 inline-flex min-h-[44px] items-center px-1 text-sm text-mute hover:text-white">← All writing</a>
        <p className="mt-4 text-sm text-mute">{new Date(`${p.date}T00:00:00`).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })} · {readingMinutes(p)} min read</p>
        <h1 className="mt-3 font-display text-4xl font-bold leading-[1.08] tracking-tight md:text-5xl" style={{ textWrap: 'balance' }}>{p.title}</h1>
        <p className="mt-5 text-xl leading-relaxed text-mute">{p.summary}</p>
        <div className="mt-4 h-px bg-line" />
        {p.blocks.map((b, i) => <Render key={i} b={b} />)}
        {project && (
          <a href={`/projects/${project.id}`} className="glass mt-14 block p-6 transition hover:border-mint/50">
            <span className="text-sm text-mute">The project behind this post</span>
            <b className="mt-1 block font-display text-xl">{project.title} →</b>
          </a>
        )}
        <p className="mt-10 text-mute">Thanks for reading. Questions or thoughts? Email me at <a className="text-mint underline underline-offset-4" href={`mailto:${person.email}`}>{person.email}</a>.</p>
      </article>
    </main>
  );
}
