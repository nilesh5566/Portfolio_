'use client';

import { useEffect, useState } from 'react';
import { play } from '@/lib/sound';

const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

// Konami code (or "Party mode" in the palette / "sudo hire nilesh" in the terminal) → confetti + warp-speed 3D.
export default function EasterEggs() {
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    let pos = 0;
    const key = (e: KeyboardEvent) => {
      // Browser autofill fires keydown events with no `key`, so ignore anything that isn't a string.
      if (typeof e.key !== 'string') return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      pos = k === KONAMI[pos] ? pos + 1 : k === KONAMI[0] ? 1 : 0;
      if (pos === KONAMI.length) { pos = 0; window.dispatchEvent(new Event('party')); }
    };
    const party = () => {
      play('success');
      setToast('Party mode! You found the secret. Now you have to hire me.');
      setTimeout(() => setToast(null), 4200);
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const colors = ['--c-mint', '--c-blue', '--c-fg'];
      for (let n = 0; n < 90; n++) {
        const s = document.createElement('span');
        const size = 6 + Math.random() * 8;
        s.style.cssText = `position:fixed;z-index:60;pointer-events:none;left:${Math.random() * 100}vw;top:-20px;width:${size}px;height:${size * 0.5}px;border-radius:2px;background:rgb(var(${colors[n % 3]}))`;
        document.body.appendChild(s);
        const anim = s.animate(
          [{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${(Math.random() - 0.5) * 300}px, ${window.innerHeight + 60}px) rotate(${Math.random() * 900}deg)`, opacity: 0.8 }],
          { duration: 1800 + Math.random() * 1600, easing: 'cubic-bezier(.2,.6,.4,1)' },
        );
        anim.onfinish = () => s.remove();
      }
    };
    window.addEventListener('keydown', key);
    window.addEventListener('party', party);
    return () => { window.removeEventListener('keydown', key); window.removeEventListener('party', party); };
  }, []);

  return toast ? (
    <div role="status" className="fixed left-1/2 top-20 z-[61] -translate-x-1/2 rounded-full border border-mint/40 bg-panel px-5 py-3 text-[15px] font-semibold text-white shadow-2xl">{toast}</div>
  ) : null;
}
