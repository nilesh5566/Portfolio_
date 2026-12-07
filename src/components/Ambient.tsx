'use client';

import { motion, useScroll, useSpring } from 'framer-motion';
import { useEffect, useRef } from 'react';

// Scroll progress bar + a soft glow that follows the mouse (desktop only).
export default function Ambient() {
  const { scrollYProgress } = useScroll();
  const x = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  const glow = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || !glow.current) return;
    const el = glow.current;
    el.style.opacity = '1';
    const move = (e: PointerEvent) => { el.style.transform = `translate(${e.clientX - 300}px, ${e.clientY - 300}px)`; };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, []);

  return (
    <>
      <motion.div className="fixed inset-x-0 top-0 z-50 h-[3px] origin-left bg-gradient-to-r from-mint to-blue" style={{ scaleX: x }} />
      <div ref={glow} aria-hidden className="pointer-events-none fixed left-0 top-0 z-0 hidden h-[600px] w-[600px] md:block rounded-full opacity-0 transition-opacity duration-700 [background:radial-gradient(circle,rgb(var(--c-mint)/.07),transparent_60%)]" />
    </>
  );
}
