'use client';

import { useEffect, useRef } from 'react';

// Autoplaying, muted, looping demo clip that only loads and plays while on screen.
export default function DemoVideo({ src, poster, title }: { src: string; poster?: string; title: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !reduce) v.play().catch(() => {});
      else v.pause();
    }, { threshold: 0.4 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return (
    <video ref={ref} src={src} poster={poster} muted loop playsInline preload="none" controls aria-label={`Demo of ${title}`}
      className="aspect-video w-full rounded-xl border border-line bg-ink object-cover" />
  );
}
