'use client';

import { useEffect, useState } from 'react';
import { setSound, soundOn } from '@/lib/sound';

export default function SoundToggle() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    setOn(soundOn());
    const f = (e: Event) => setOn((e as CustomEvent<boolean>).detail);
    window.addEventListener('sound-change', f);
    return () => window.removeEventListener('sound-change', f);
  }, []);
  return (
    <button
      onClick={() => setSound(!on)}
      aria-pressed={on}
      aria-label={on ? 'Turn sound off' : 'Turn sound on'}
      title={on ? 'Sound on' : 'Sound off'}
      className="grid h-11 w-11 place-items-center rounded-full border border-line text-white/80 transition hover:border-white/40"
    >
      <svg viewBox="0 0 24 24" width="18" height="18" className="fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M11 5 6 9H3v6h3l5 4z" className="fill-current" />
        {on ? <><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M18.5 5.5a9 9 0 0 1 0 13" /></> : <path d="m16 9 5 6m0-6-5 6" />}
      </svg>
    </button>
  );
}
