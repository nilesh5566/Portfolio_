import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Diagram from '@/components/Diagram';
import DemoVideo from '@/components/DemoVideo';
import Reveal from '@/components/Reveal';
import { projects } from '@/data/profile';
import { caseStudyFor, type CaseStudy } from '@/data/caseStudies';
import { posts } from '@/data/posts';

export function generateStaticParams() {
  return projects.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const p = projects.find((x) => x.id === id);
  if (!p) return {};
  const cs = caseStudyFor(id);
  const description = cs?.summary ?? p.problem;
  return { title: `${p.title} · Case study`, description, alternates: { canonical: `/projects/${id}` }, openGraph: { title: p.title, description, type: 'article' } };
}

export default async function CaseStudyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const idx = projects.findIndex((x) => x.id === id);
  if (idx < 0) notFound();
  const p = projects[idx];
  const cs = caseStudyFor(id);
  const prev = projects[(idx - 1 + projects.length) % projects.length];
  const next = projects[(idx + 1) % projects.length];
  const related = posts.filter((x) => x.project === id);

  return (
    <main className="px-4 pb-24 pt-10 sm:px-8 md:pt-16">
      <article className="mx-auto max-w-4xl">
        <a href="/#work" className="-ml-1 inline-flex min-h-[44px] items-center px-1 text-sm text-mute hover:text-white">← All projects</a>
        <Reveal>
          <span className="mt-4 inline-block rounded-full bg-mint/15 px-3 py-1 text-[13px] font-semibold text-mint">{p.tag}</span>
          <h1 className="mt-4 font-display text-4xl font-bold leading-[1.05] tracking-tight md:text-6xl" style={{ textWrap: 'balance' }}>{p.title}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/85 md:text-xl">{cs?.summary ?? p.problem}</p>
          <p className="mt-4 text-[15px] text-mute">{p.stack}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {p.live && <a className="btn btn-solid" href={p.live}>Live demo</a>}
            <a className={`btn ${p.live ? '' : 'btn-solid'}`} href={p.github}>View code on GitHub</a>
          </div>
        </Reveal>

        <Reveal className="mt-10 grid grid-cols-3 gap-3">
          {p.stats.map((s) => (
            <div key={s.label} className="glass p-4">
              <b className="block font-display text-2xl md:text-3xl">{s.value}</b>
              <span className="text-xs text-mute md:text-sm">{s.label}</span>
            </div>
          ))}
        </Reveal>

        {p.demo && <Reveal className="mt-10"><DemoVideo src={p.demo} poster={p.poster} title={p.title} /></Reveal>}

        {cs && (
          <Reveal className="mt-12">
            <h2 className="mb-4 font-display text-2xl font-bold">Architecture</h2>
            <Diagram d={cs.diagram} id={p.id} />
          </Reveal>
        )}

        <div className="mt-12 space-y-12">
          {(cs?.sections ?? [
            { heading: 'The problem', paras: [p.problem] },
            { heading: 'What I built', list: p.bullets },
            ...(p.more ? [{ heading: 'More detail', list: p.more }] : []),
          ] as CaseStudy['sections']).map((s) => (
            <Reveal key={s.heading}>
              <section>
                <h2 className="font-display text-2xl font-bold md:text-3xl">{s.heading}</h2>
                {s.paras?.map((t) => <p key={t} className="mt-4 max-w-3xl text-[17px] leading-relaxed text-white/85">{t}</p>)}
                {s.list && <ul className="mt-4 max-w-3xl space-y-2.5 pl-5 text-[17px] leading-relaxed text-white/85 [list-style:disc] marker:text-mint">{s.list.map((t) => <li key={t}>{t}</li>)}</ul>}
                {s.table && (
                  <div className="mt-5 overflow-hidden rounded-2xl border border-line">
                    {s.table.map(([a, b], i) => (
                      <div key={a} className={`grid gap-1 px-5 py-4 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-6 ${i % 2 ? 'bg-panel/50' : 'bg-panel'}`}>
                        <b className="font-semibold">{a}</b>
                        <span className="text-white/80">{b}</span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </Reveal>
          ))}
        </div>

        {!!related.length && (
          <Reveal className="mt-14">
            <h2 className="font-display text-xl font-bold">Read the story</h2>
            {related.map((r) => (
              <a key={r.slug} href={`/blog/${r.slug}`} className="glass mt-4 block p-5 transition hover:border-mint/50">
                <b className="font-display text-lg">{r.title}</b>
                <p className="mt-1 text-mute">{r.summary}</p>
              </a>
            ))}
          </Reveal>
        )}

        <nav className="mt-16 grid gap-4 border-t border-line pt-8 sm:grid-cols-2" aria-label="More projects">
          <a href={`/projects/${prev.id}`} className="glass p-5 transition hover:border-mint/50"><span className="text-sm text-mute">← Previous</span><b className="mt-1 block font-display">{prev.title}</b></a>
          <a href={`/projects/${next.id}`} className="glass p-5 text-right transition hover:border-mint/50"><span className="text-sm text-mute">Next →</span><b className="mt-1 block font-display">{next.title}</b></a>
        </nav>
      </article>
    </main>
  );
}
