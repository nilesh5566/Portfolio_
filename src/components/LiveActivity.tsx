'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { calendarFromPushes, pushesFromEvents, type Activity, type Push } from '@/lib/activity';
import { person } from '@/data/profile';

const ago = (iso: string, now: number) => {
  const s = Math.max(1, Math.round((now - new Date(iso).getTime()) / 1000));
  if (s < 60) return `${s}s ago`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  return d < 30 ? `${d} day${d > 1 ? 's' : ''} ago` : new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};
const repoName = (full: string) => full.split('/')[1] ?? full;
const level = (c: number, max: number) => (c === 0 ? 0 : Math.min(4, Math.ceil((c / Math.max(1, max)) * 4)));
const shades = ['bg-white/[0.06]', 'bg-mint/25', 'bg-mint/45', 'bg-mint/70', 'bg-mint'];

// Used only if the server route returns nothing (e.g. running offline): ask GitHub from the browser.
async function browserFallback(): Promise<Activity | null> {
  try {
    const res = await fetch(`https://api.github.com/users/${person.githubUser}/events/public?per_page=100`);
    if (!res.ok) return null;
    const pushes: Push[] = pushesFromEvents(await res.json());
    await Promise.all(
      pushes.slice(0, 5).map(async (p) => {
        try {
          const r = await fetch(`https://api.github.com/repos/${p.repo}/commits/${p.sha}`);
          if (r.ok) p.message = (await r.json())?.commit?.message ?? null;
        } catch {}
      }),
    );
    return { pushes, calendar: calendarFromPushes(pushes), calendarSource: 'events', totalContributions: null, fetchedAt: new Date().toISOString() };
  } catch {
    return null;
  }
}

export default function LiveActivity() {
  const [data, setData] = useState<Activity | null>(null);
  const [failed, setFailed] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  const load = useCallback(async () => {
    let next: Activity | null = null;
    try {
      const r = await fetch('/api/activity', { cache: 'no-store' });
      if (r.ok) next = await r.json();
    } catch {}
    if (!next || next.pushes.length === 0) next = (await browserFallback()) ?? next;
    if (next) { setData(next); setFailed(false); } else setFailed(true);
  }, []);

  useEffect(() => {
    load();
    const poll = setInterval(load, 120_000);
    const tick = setInterval(() => setNow(Date.now()), 30_000);
    return () => { clearInterval(poll); clearInterval(tick); };
  }, [load]);

  const stats = useMemo(() => {
    if (!data) return null;
    const month = data.pushes.filter((p) => now - new Date(p.at).getTime() < 30 * 864e5).length;
    const repos = new Set(data.pushes.map((p) => p.repo)).size;
    return { month, repos };
  }, [data, now]);

  const weeks = useMemo(() => {
    if (!data) return [];
    const days = data.calendar;
    const out: (typeof days)[] = [];
    // pad so the first column starts on Sunday
    const pad = new Date(days[0]?.date ?? Date.now()).getUTCDay();
    const cells = [...Array(pad).fill(null), ...days];
    for (let i = 0; i < cells.length; i += 7) out.push(cells.slice(i, i + 7));
    return out;
  }, [data]);
  const max = data ? Math.max(...data.calendar.map((d) => d.count)) : 1;
  const last = data?.pushes[0];

  return (
    <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="glass min-w-0 p-6 md:p-8">
        <div className="flex items-center gap-3">
          <span className="relative flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-mint opacity-70" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-mint" />
          </span>
          <span className="text-sm font-semibold uppercase tracking-wide text-mint">Live from GitHub</span>
        </div>
        <p className="mt-4 font-display text-2xl font-bold leading-snug md:text-3xl" aria-live="polite">
          {last ? (
            <>Last push <span className="text-mint">{ago(last.at, now)}</span> to {repoName(last.repo)}</>
          ) : failed ? 'Activity is unavailable right now.' : 'Checking GitHub…'}
        </p>

        {stats && (
          <div className="mt-6 grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-line bg-ink/60 p-3"><b className="block font-display text-2xl">{stats.month}</b><span className="text-xs text-mute">pushes, last 30 days</span></div>
            <div className="rounded-xl border border-line bg-ink/60 p-3"><b className="block font-display text-2xl">{stats.repos}</b><span className="text-xs text-mute">repos pushed to, last 90 days</span></div>
            <div className="rounded-xl border border-line bg-ink/60 p-3"><b className="block font-display text-2xl">{data?.totalContributions ?? data?.pushes.length ?? 0}</b><span className="text-xs text-mute">{data?.totalContributions != null ? 'contributions, past year' : 'pushes, last 90 days'}</span></div>
          </div>
        )}

        {data && (
          <div className="mt-6">
            <div className="overflow-x-auto pb-1">
              <div className="flex w-max gap-[3px]" role="img" aria-label={`Push activity heatmap, ${data.calendarSource === 'contributions' ? 'past year' : 'last 13 weeks'}`}>
                {weeks.map((w, i) => (
                  <div key={i} className="grid grid-rows-7 gap-[3px]">
                    {w.map((d, j) => (
                      <span key={j} title={d ? `${d.count} on ${d.date}` : ''} className={`h-3 w-3 rounded-[3px] ${d ? shades[level(d.count, max)] : 'opacity-0'}`} />
                    ))}
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-2 flex items-center gap-2 text-xs text-mute">
              <span>Less</span>{shades.map((s) => <span key={s} className={`h-3 w-3 rounded-[3px] ${s}`} />)}<span>More</span>
            </div>
          </div>
        )}
        <p className="mt-5 text-xs text-mute">Refreshes every 2 minutes. <a className="inline-flex min-h-[44px] items-center underline underline-offset-4 hover:text-white" href={person.links.github}>Open my GitHub profile</a></p>
      </div>

      <div className="glass min-w-0 p-2 md:p-3">
        <h3 className="px-4 pb-2 pt-4 font-display text-lg font-bold">Recent pushes</h3>
        <ol className="divide-y divide-line">
          <AnimatePresence initial={false}>
            {(data?.pushes ?? []).slice(0, 7).map((p) => (
              <motion.li key={p.id} layout initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <a href={p.url} className="group flex gap-4 rounded-xl px-4 py-3.5 transition hover:bg-white/[0.04]">
                  <span className="mt-1.5 h-2.5 w-2.5 flex-none rounded-full bg-mint shadow-[0_0_12px_rgb(var(--c-mint))]" />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <b className="font-display text-[15px] [overflow-wrap:anywhere] group-hover:text-mint">{repoName(p.repo)}</b>
                      <span className="whitespace-nowrap text-xs text-mute">{ago(p.at, now)}</span>
                    </span>
                    <span className="mt-0.5 block truncate text-sm text-white/80">{p.message ? p.message.split('\n')[0] : 'Pushed new commits'}</span>
                    <span className="mt-1 block text-xs text-mute">{p.branch || 'main'} · {p.sha.slice(0, 7)}</span>
                  </span>
                </a>
              </motion.li>
            ))}
          </AnimatePresence>
          {!data && !failed && Array.from({ length: 5 }).map((_, i) => <li key={i} className="mx-4 my-3 h-12 animate-pulse rounded-xl bg-white/[0.04]" />)}
        </ol>
      </div>
    </div>
  );
}
