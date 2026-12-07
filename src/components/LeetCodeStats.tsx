'use client';

import { useEffect, useMemo, useState } from 'react';
import { LEETCODE_FALLBACK, type LeetCode } from '@/lib/leetcode';
import { person } from '@/data/profile';
import CountUp from './CountUp';

function Sparkline({ pts }: { pts: LeetCode['history'] }) {
  const [hover, setHover] = useState<number | null>(null);
  const shape = useMemo(() => {
    if (pts.length < 2) return null;
    const lo = Math.min(...pts.map((p) => p.rating)) - 20, hi = Math.max(...pts.map((p) => p.rating)) + 20;
    const xy = pts.map((p, i) => [(i / (pts.length - 1)) * 600, 150 - ((p.rating - lo) / (hi - lo)) * 140] as const);
    const line = xy.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
    return { xy, line, area: `${line} L600,160 L0,160 Z` };
  }, [pts]);
  if (!shape) return null;
  const h = hover != null ? pts[hover] : pts[pts.length - 1];
  return (
    <div>
      <p className="text-sm text-mute"><b className="text-white">{h.rating}</b> after {h.title} · {new Date(h.t * 1000).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</p>
      <svg viewBox="0 0 600 160" className="mt-2 block h-32 w-full" preserveAspectRatio="none" role="img" aria-label={`Contest rating over ${pts.length} contests`}
        onPointerMove={(e) => { const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect(); setHover(Math.round(((e.clientX - r.left) / r.width) * (pts.length - 1))); }}
        onPointerLeave={() => setHover(null)}>
        <defs><linearGradient id="lcfill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={{ stopColor: 'rgb(var(--c-mint))', stopOpacity: 0.35 }} /><stop offset="1" style={{ stopColor: 'rgb(var(--c-mint))', stopOpacity: 0 }} /></linearGradient></defs>
        <path d={shape.area} fill="url(#lcfill)" />
        <path d={shape.line} fill="none" strokeWidth="2.5" vectorEffect="non-scaling-stroke" style={{ stroke: 'rgb(var(--c-mint))' }} />
        {hover != null && <line x1={shape.xy[hover][0]} x2={shape.xy[hover][0]} y1="0" y2="160" vectorEffect="non-scaling-stroke" style={{ stroke: 'rgb(var(--c-mute))' }} strokeDasharray="3 4" />}
      </svg>
    </div>
  );
}

export default function LeetCodeStats() {
  const [d, setD] = useState<LeetCode>(LEETCODE_FALLBACK);
  useEffect(() => { fetch('/api/leetcode').then((r) => r.json()).then(setD).catch(() => {}); }, []);
  const bars = d.solved ? [['Easy', d.solved.easy, 'bg-mint'], ['Medium', d.solved.medium, 'bg-blue'], ['Hard', d.solved.hard, 'bg-[#ff7a7a]']] as const : null;
  const max = d.solved ? Math.max(d.solved.easy, d.solved.medium, d.solved.hard, 1) : 1;

  return (
    <div className={`mt-10 grid gap-6 ${d.history.length > 1 || bars ? 'lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]' : 'max-w-xl'}`}>
      <div className="glass min-w-0 p-6 md:p-8">
        <div className="flex flex-wrap items-center gap-3">
          {d.badge && <span className="rounded-full bg-mint px-3 py-1 text-sm font-bold text-onaccent">{d.badge}</span>}
          <span className="text-sm text-mute">{d.live ? 'Live from LeetCode' : 'Latest verified stats'}</span>
        </div>
        <div className="mt-4 font-display text-6xl font-bold leading-none md:text-7xl"><CountUp value={d.rating} group={false} /></div>
        <p className="mt-2 text-mute">contest rating{d.topPercentage != null && <> · top <b className="text-white">{d.topPercentage}%</b> of rated users</>}</p>
        {(d.contests != null || d.globalRanking != null) && <div className="mt-6 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-line bg-ink/60 p-3"><b className="block font-display text-2xl">{d.contests ?? '—'}</b><span className="text-xs text-mute">contests attended</span></div>
          <div className="rounded-xl border border-line bg-ink/60 p-3"><b className="block font-display text-2xl">{d.globalRanking ? d.globalRanking.toLocaleString('en-US') : '—'}</b><span className="text-xs text-mute">global ranking</span></div>
        </div>}
        <a href={person.links.leetcode} className="btn mt-6">View LeetCode profile</a>
      </div>
      {(d.history.length > 1 || bars) && <div className="glass min-w-0 p-6 md:p-8">
        {d.history.length > 1 && <Sparkline pts={d.history} />}
        {bars && (
          <div className="mt-6">
            <p className="text-sm text-mute"><b className="text-white">{d.solved!.all}</b> problems solved</p>
            <div className="mt-3 space-y-2.5">
              {bars.map(([label, n, cls]) => (
                <div key={label} className="grid grid-cols-[64px_minmax(0,1fr)_48px] items-center gap-3 text-sm">
                  <span className="text-mute">{label}</span>
                  <span className="h-2.5 overflow-hidden rounded-full bg-white/[0.06]"><span className={`block h-full rounded-full ${cls}`} style={{ width: `${(n / max) * 100}%` }} /></span>
                  <span className="text-right tabular-nums">{n}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>}
    </div>
  );
}
