'use client';

import { useMemo, useState } from 'react';
import type { Repo } from '@/lib/github';

const fmt = (d: string) => new Date(d).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

export default function RepoGrid({ repos, live }: { repos: Repo[]; live: boolean }) {
  const [q, setQ] = useState('');
  const [lang, setLang] = useState('');
  const [sort, setSort] = useState<'updated' | 'stars' | 'name'>('updated');
  const [forks, setForks] = useState(false);

  const langs = useMemo(() => Array.from(new Set(repos.map((r) => r.language).filter(Boolean) as string[])).sort(), [repos]);
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return repos
      .filter((r) => (forks || !r.fork) && (!lang || r.language === lang) && (!t || `${r.name} ${r.description ?? ''}`.toLowerCase().includes(t)))
      .sort((a, b) => (sort === 'stars' ? b.stargazers_count - a.stargazers_count : sort === 'name' ? a.name.localeCompare(b.name) : b.updated_at.localeCompare(a.updated_at)));
  }, [repos, q, lang, sort, forks]);
  const own = repos.filter((r) => !r.fork).length;

  const field = 'min-h-[44px] rounded-xl border border-line bg-ink px-4 text-base text-white';
  return (
    <>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <input className={`${field} flex-1 basis-60`} type="search" placeholder="Search by name or description" aria-label="Search repositories" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className={field} aria-label="Filter by language" value={lang} onChange={(e) => setLang(e.target.value)}>
          <option value="">All languages</option>
          {langs.map((l) => <option key={l}>{l}</option>)}
        </select>
        <select className={field} aria-label="Sort repositories" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}>
          <option value="updated">Recently updated</option>
          <option value="stars">Most stars</option>
          <option value="name">Name</option>
        </select>
        <label className="flex min-h-[44px] items-center gap-2 text-[15px] text-white/85">
          <input type="checkbox" className="h-5 w-5 accent-mint" checked={forks} onChange={(e) => setForks(e.target.checked)} /> Show forks
        </label>
      </div>
      <p className="mt-3 text-sm text-mute">
        {live ? `${repos.length} public repositories, ${own} of my own, refreshed from GitHub every hour.` : 'Showing featured repositories; the live list will load from GitHub once deployed.'}
      </p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((r) => (
          <a key={r.html_url} href={r.html_url} className="glass group flex flex-col gap-2 p-5 transition hover:-translate-y-1 hover:border-mint/50">
            <b className="font-display text-[17px] [overflow-wrap:anywhere] group-hover:text-mint">{r.name.replace(/[-_]/g, ' ')}</b>
            <p className="flex-1 text-sm text-mute">{r.description || 'No description yet.'}</p>
            <small className="flex flex-wrap gap-3 text-[13px] text-mute">
              {r.language && <span>{r.language}</span>}
              <span>★ {r.stargazers_count}</span>
              <span>Updated {fmt(r.updated_at)}</span>
              {r.fork && <span>Fork</span>}
            </small>
          </a>
        ))}
        {!shown.length && <div className="rounded-2xl border border-dashed border-line p-8 text-center text-mute sm:col-span-2 lg:col-span-3">No repositories match that search.</div>}
      </div>
    </>
  );
}
