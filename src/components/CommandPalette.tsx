'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { person, projects } from '@/data/profile';
import { posts } from '@/data/posts';
import { themes } from '@/data/themes';
import { play, setSound, soundOn } from '@/lib/sound';

type Item = { id: string; group: string; label: string; hint?: string; run: () => void };

const go = (href: string) => { window.location.href = href; };
const openPalette = () => window.dispatchEvent(new Event('open-palette'));

export function PaletteButton() {
  return (
    <button onClick={openPalette} aria-label="Search (Ctrl K)" className="flex h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-line px-3 text-[14px] text-mute transition hover:border-white/40 hover:text-white">
      <svg viewBox="0 0 24 24" width="16" height="16" className="fill-none stroke-current" strokeWidth="2" aria-hidden><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
      <span className="hidden xl:inline">Search</span>
      <kbd className="hidden rounded border border-line px-1.5 text-[11px] xl:inline">Ctrl K</kbd>
    </button>
  );
}

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [i, setI] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  const items: Item[] = useMemo(() => [
    ...[['work', 'Projects'], ['activity', 'Live GitHub activity'], ['leetcode', 'LeetCode stats'], ['terminal', 'Terminal'], ['repos', 'All repositories'], ['skills', 'Skills'], ['resume', 'Resume'], ['about', 'Education and experience'], ['contact', 'Contact']]
      .map(([id, l]) => ({ id: `s-${id}`, group: 'Go to', label: l, run: () => go(`/#${id}`) })),
    ...projects.map((p) => ({ id: `p-${p.id}`, group: 'Projects', label: p.title, hint: p.tag, run: () => go(`/projects/${p.id}`) })),
    ...posts.map((p) => ({ id: `b-${p.slug}`, group: 'Writing', label: p.title, run: () => go(`/blog/${p.slug}`) })),
    { id: 'a-chat', group: 'Actions', label: 'Ask the AI about Nilesh', run: () => window.dispatchEvent(new Event('open-chat')) },
    { id: 'a-copy', group: 'Actions', label: 'Copy email address', hint: person.email, run: () => { navigator.clipboard?.writeText(person.email).catch(() => {}); } },
    { id: 'a-resume', group: 'Actions', label: 'Download resume (PDF)', run: () => go(person.resume) },
    { id: 'a-sound', group: 'Actions', label: 'Toggle sound effects', run: () => setSound(!soundOn()) },
    { id: 'a-party', group: 'Actions', label: 'Party mode', hint: 'try it', run: () => window.dispatchEvent(new Event('party')) },
    ...themes.map((t) => ({ id: `t-${t.id}`, group: 'Theme', label: `Theme: ${t.name}`, run: () => { document.documentElement.dataset.theme = t.id; try { localStorage.setItem('theme', t.id); } catch {} } })),
    { id: 'l-gh', group: 'Links', label: 'GitHub', hint: 'github.com/nilesh5566', run: () => go(person.links.github) },
    { id: 'l-li', group: 'Links', label: 'LinkedIn', run: () => go(person.links.linkedin) },
    { id: 'l-lc', group: 'Links', label: 'LeetCode', run: () => go(person.links.leetcode) },
  ], []);

  const shown = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return items.filter((it) => words.every((w) => `${it.group} ${it.label} ${it.hint ?? ''}`.toLowerCase().includes(w)));
  }, [q, items]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (typeof e.key !== 'string') return; // autofill events carry no key
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen((o) => !o); play('open'); }
      else if (e.key === 'Escape') setOpen(false);
    };
    const o = () => { setOpen(true); play('open'); };
    window.addEventListener('keydown', key);
    window.addEventListener('open-palette', o);
    return () => { window.removeEventListener('keydown', key); window.removeEventListener('open-palette', o); };
  }, []);
  useEffect(() => { if (open) { setQ(''); setI(0); setTimeout(() => input.current?.focus(), 30); } }, [open]);
  useEffect(() => setI(0), [q]);

  const run = (it?: Item) => { if (!it) return; play('click'); setOpen(false); it.run(); };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setI((n) => Math.min(n + 1, shown.length - 1)); play('tick'); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setI((n) => Math.max(n - 1, 0)); play('tick'); }
    if (e.key === 'Enter') { e.preventDefault(); run(shown[i]); }
  };

  if (!open) return null;
  let last = '';
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-[12vh] backdrop-blur-sm" onClick={() => setOpen(false)}>
      <div role="dialog" aria-label="Command palette" className="w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-panel shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-line px-4">
          <svg viewBox="0 0 24 24" width="18" height="18" className="flex-none fill-none stroke-mute" strokeWidth="2" aria-hidden><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey} placeholder="Search projects, pages, actions…" aria-label="Search" role="combobox" aria-expanded="true" aria-controls="palette-list" className="min-h-[56px] flex-1 bg-transparent text-base text-white outline-none" />
          <kbd className="rounded border border-line px-1.5 text-[11px] text-mute">Esc</kbd>
        </div>
        <ul id="palette-list" role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
          {shown.map((it, n) => {
            const head = it.group !== last ? (last = it.group) : null;
            return (
              <li key={it.id} role="presentation">
                {head && <p className="px-3 pb-1 pt-3 text-xs font-semibold text-mute">{head}</p>}
                <button role="option" aria-selected={n === i} onMouseEnter={() => setI(n)} onClick={() => run(it)} className={`flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl px-3 text-left text-[15px] ${n === i ? 'bg-mint/15 text-white' : 'text-white/85'}`}>
                  <span className="truncate">{it.label}</span>
                  {it.hint && <span className="flex-none text-xs text-mute">{it.hint}</span>}
                </button>
              </li>
            );
          })}
          {!shown.length && <li className="px-3 py-8 text-center text-mute">Nothing matches “{q}”.</li>}
        </ul>
      </div>
    </div>
  );
}
