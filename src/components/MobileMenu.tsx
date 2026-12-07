'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import SoundToggle from './SoundToggle';
import { play } from '@/lib/sound';

// Menu for screens below 1024px: keeps the header to one 64px row.
// The panel is portalled to <body>: the header's backdrop blur would otherwise trap a fixed panel inside the header.
export default function MobileMenu({ links }: { links: [string, string][] }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, []);
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; }, [open]);

  return (
    <div className="lg:hidden">
      <button
        onClick={() => { setOpen((o) => !o); play('tick'); }}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? 'Close menu' : 'Open menu'}
        className="grid h-11 w-11 place-items-center rounded-full border border-line text-white/85 transition hover:border-white/40"
      >
        <svg viewBox="0 0 24 24" width="20" height="20" className="fill-none stroke-current" strokeWidth="2" strokeLinecap="round" aria-hidden>
          {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      {open && createPortal(
        <div id="mobile-menu" className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto bg-ink px-4 pb-10 pt-4 sm:px-8" onClick={() => setOpen(false)}>
          <nav aria-label="Sections" className="mx-auto flex max-w-xl flex-col">
            {links.map(([h, l]) => (
              <a key={h} href={h} className="flex min-h-[56px] items-center border-b border-line font-display text-2xl font-bold text-white/90 hover:text-mint">{l}</a>
            ))}
          </nav>
          <div className="mx-auto mt-6 flex max-w-xl items-center justify-between sm:hidden" onClick={(e) => e.stopPropagation()}>
            <span className="text-mute">Sound effects</span>
            <SoundToggle />
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}
