'use client';

import { useEffect, useRef, useState } from 'react';
import { themes, type ThemeId } from '@/data/themes';

const dot = (rgb: string) => `rgb(${rgb.split(' ').join(',')})`;

export default function ThemeSwitcher() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<ThemeId>('aurora');
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = document.documentElement.dataset.theme as ThemeId | undefined;
    if (t && themes.some((x) => x.id === t)) setCurrent(t);
    // follow theme changes made elsewhere (e.g. the command palette)
    const mo = new MutationObserver(() => {
      const n = document.documentElement.dataset.theme as ThemeId | undefined;
      if (n && themes.some((x) => x.id === n)) setCurrent(n);
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const close = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('click', close);
    document.addEventListener('keydown', esc);
    return () => { mo.disconnect(); document.removeEventListener('click', close); document.removeEventListener('keydown', esc); };
  }, []);

  const pick = (id: ThemeId) => {
    setCurrent(id);
    document.documentElement.dataset.theme = id;
    try { localStorage.setItem('theme', id); } catch {}
    setOpen(false);
  };
  const cur = themes.find((t) => t.id === current)!;

  return (
    <div ref={box} className="relative">
      <button
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Color theme: ${cur.name}`}
        onClick={() => setOpen((o) => !o)}
        className="flex h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-line px-3 text-[14px] text-white/85 transition hover:border-white/40"
      >
        <span className="flex -space-x-1">
          <span className="h-4 w-4 rounded-full ring-2 ring-ink" style={{ background: dot(cur.vars.mint) }} />
          <span className="h-4 w-4 rounded-full ring-2 ring-ink" style={{ background: dot(cur.vars.blue) }} />
        </span>
        <span className="hidden xl:inline">{cur.name}</span>
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-50 mt-2 w-56 rounded-2xl border border-line bg-panel p-2 shadow-2xl">
          <p className="px-3 pb-1 pt-2 text-xs text-mute">Color theme</p>
          {themes.map((t) => (
            <button
              key={t.id}
              role="menuitemradio"
              aria-checked={t.id === current}
              onClick={() => pick(t.id)}
              className={`flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 text-left text-[15px] transition hover:bg-white/5 ${t.id === current ? 'bg-white/[0.06] font-semibold' : ''}`}
            >
              <span className="flex h-7 w-12 overflow-hidden rounded-lg border border-white/10" style={{ background: dot(t.vars.ink) }}>
                <span className="m-1 flex-1 rounded" style={{ background: dot(t.vars.mint) }} />
                <span className="my-1 mr-1 flex-1 rounded" style={{ background: dot(t.vars.blue) }} />
              </span>
              {t.name}
              {t.id === current && <span className="ml-auto text-mint">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
