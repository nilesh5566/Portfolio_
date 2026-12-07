'use client';

import { useState } from 'react';
import { categories, projects, type Category } from '@/data/profile';
import TiltCard from './TiltCard';
import Reveal from './Reveal';
import DemoVideo from './DemoVideo';

export default function ProjectList() {
  const [f, setF] = useState<Category | 'all'>('all');
  const shown = projects.filter((p) => f === 'all' || p.cats.includes(f));

  return (
    <>
      <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter projects">
        {categories.map((c) => (
          <button
            key={c.id}
            aria-pressed={f === c.id}
            onClick={() => setF(c.id)}
            className={`min-h-[42px] rounded-full border px-4 text-[15px] font-medium transition ${f === c.id ? 'border-mint bg-mint text-onaccent' : 'border-line text-white/80 hover:border-white/40'}`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="mt-10 grid gap-6">
        {shown.map((p) => (
          <Reveal key={p.id}>
            <article id={`p-${p.id}`}>
              <TiltCard className="grid gap-6 p-6 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-10 md:p-9">
                <div style={{ transform: 'translateZ(30px)' }}>
                  <span className="inline-block rounded-full bg-mint/15 px-3 py-1 text-[13px] font-semibold text-mint">{p.tag}</span>
                  <h3 className="mt-3 font-display text-2xl font-bold leading-snug md:text-[28px]" style={{ textWrap: 'balance' }}>{p.title}</h3>
                  <p className="mt-3 text-[15px] text-mute">{p.stack}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <a className="btn btn-solid !min-h-[40px] !px-4 !py-2 !text-sm" href={`/projects/${p.id}`}>Case study →</a>
                    {p.live && <a className="btn !min-h-[40px] !px-4 !py-2 !text-sm" href={p.live}>Live demo</a>}
                    <a className="btn !min-h-[40px] !px-4 !py-2 !text-sm" href={p.github}>GitHub</a>
                  </div>
                  {p.demo && <div className="mt-5"><DemoVideo src={p.demo} poster={p.poster} title={p.title} /></div>}
                </div>
                <div>
                  <div className="grid grid-cols-3 gap-2 sm:gap-3">
                    {p.stats.map((s) => (
                      <div key={s.label} className="rounded-xl border border-line bg-ink/60 p-3">
                        <b className="block font-display text-lg leading-tight sm:text-2xl">{s.value}</b>
                        <span className="text-xs text-mute sm:text-[13px]">{s.label}</span>
                      </div>
                    ))}
                  </div>
                  <p className="mt-5 leading-relaxed text-white/90">{p.problem}</p>
                  <ul className="mt-4 space-y-2 pl-5 text-white/85 [list-style:disc] marker:text-mint">
                    {p.bullets.map((b) => <li key={b}>{b}</li>)}
                  </ul>
                  {p.more && (
                    <details className="mt-5 rounded-xl border border-line px-4">
                      <summary className="flex min-h-[44px] cursor-pointer items-center font-semibold">More detail</summary>
                      <ul className="space-y-2 pb-4 pl-5 text-white/80 [list-style:disc] marker:text-mint">
                        {p.more.map((b) => <li key={b}>{b}</li>)}
                      </ul>
                    </details>
                  )}
                </div>
              </TiltCard>
            </article>
          </Reveal>
        ))}
      </div>
    </>
  );
}
