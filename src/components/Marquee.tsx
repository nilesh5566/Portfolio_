import { skills } from '@/data/profile';

// Endless strip of every skill; pure CSS animation, pauses on hover.
export default function Marquee() {
  const all = skills.flatMap(([, l]) => l);
  const row = [...all, ...all];
  return (
    <div className="group relative overflow-hidden border-y border-line py-5 [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]" aria-hidden>
      <div className="flex w-max animate-[marquee_60s_linear_infinite] gap-3 group-hover:[animation-play-state:paused]">
        {row.map((t, i) => (
          <span key={i} className="whitespace-nowrap rounded-full border border-line bg-panel px-4 py-2 text-sm text-white/80">{t}</span>
        ))}
      </div>
    </div>
  );
}
