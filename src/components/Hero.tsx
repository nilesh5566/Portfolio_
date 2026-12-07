'use client';

import dynamic from 'next/dynamic';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { person, projects } from '@/data/profile';
import SafeBoundary from './SafeBoundary';

// WebGL can't render on the server; lazy-load so text paints first.
const Scene = dynamic(() => import('./Scene'), { ssr: false, loading: () => null });

// Shown instead of the 3D scene when motion is reduced or WebGL isn't available.
function StaticMap() {
  return (
    <div className="flex h-full items-center justify-center p-6 desk:ml-auto desk:w-[44%] desk:pr-12">
      <div className="flex max-w-md flex-wrap justify-center gap-2.5">
        {projects.map((p, i) => (
          <a key={p.id} href={`#p-${p.id}`} className={`rounded-full border px-4 py-2 text-[15px] transition hover:border-mint hover:text-mint ${i % 2 ? 'border-blue/40 bg-blue/10' : 'border-mint/40 bg-mint/10'}`}>{p.short}</a>
        ))}
      </div>
    </div>
  );
}

function RotatingWord() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % person.roles.length), 2200);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="relative inline-flex h-[1.15em] overflow-hidden align-bottom">
      <AnimatePresence mode="wait">
        <motion.span
          key={person.roles[i]}
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '-100%', opacity: 0 }}
          transition={{ duration: 0.28, ease: 'easeOut' }}
          className="whitespace-nowrap bg-gradient-to-r from-mint to-blue bg-clip-text text-transparent"
        >
          {person.roles[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export default function Hero() {
  // 3D only when motion is welcome AND the device can actually do WebGL
  const [motionOk, setMotionOk] = useState(true);
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let gl = false;
    try {
      const c = document.createElement('canvas');
      gl = !!(c.getContext('webgl2') || c.getContext('webgl'));
    } catch {}
    setMotionOk(!reduce && gl);
  }, []);

  return (
    <section className="relative overflow-hidden [--hero-max:1360px] 2xl:[--hero-max:1500px]" aria-label="Introduction">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_55%_at_72%_45%,rgb(var(--c-blue)/.20),transparent),radial-gradient(40%_40%_at_15%_85%,rgb(var(--c-mint)/.12),transparent)]" />
      {/* Wide landscape screens: text over a full-bleed scene, capped at 1360px (1500px on very large monitors) so they stay together on huge monitors.
          Below 1024px: text first, then the scene as its own block. */}
      {/* fade behind the text, from the screen edge so wide monitors show no seam */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-[5] hidden bg-gradient-to-r from-ink via-ink/85 to-transparent desk:block" style={{ width: 'calc((100% - min(100%, var(--hero-max))) / 2 + min(100%, var(--hero-max)) * 0.56)' }} />
      <div className="relative mx-auto flex max-w-[var(--hero-max)] flex-col desk:block desk:min-h-[max(600px,calc(100svh-64px))]">
        <div className="relative order-2 h-[min(360px,75svh)] sm:h-[min(420px,75svh)] desk:absolute desk:inset-0 desk:h-auto">
          {motionOk ? <SafeBoundary fallback={<StaticMap />}><Scene /></SafeBoundary> : <StaticMap />}
        </div>

        <div className="pointer-events-none relative z-10 order-1 mx-auto flex w-full max-w-6xl flex-col justify-center px-4 pb-4 pt-10 sm:px-8 sm:pt-14 desk:absolute desk:inset-0 desk:pb-16 desk:pt-10">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="max-w-2xl desk:max-w-[30rem] xl:max-w-xl">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-mint/30 bg-mint/10 px-3 py-1 text-sm text-mint">
              <span className="h-2 w-2 flex-none animate-pulse rounded-full bg-mint" /> Open to SWE and AI engineering roles
            </p>
            <h1 className="font-display text-[clamp(2.5rem,9vw,4rem)] font-bold leading-[1.02] tracking-tight desk:text-6xl xl:text-7xl 2xl:text-[5rem]" style={{ textWrap: 'balance' }}>
              {person.name}
            </h1>
            <p className="mt-5 font-display text-[clamp(1.35rem,4.5vw,1.875rem)] font-medium text-white/90 2xl:text-4xl">
              I build <RotatingWord />
            </p>
            <p className="mt-4 text-[17px] leading-relaxed text-white/75 sm:text-lg 2xl:text-xl">{person.pitch}</p>
            <p className="mt-3 text-[15px] text-mute">{person.education}</p>
            <div className="pointer-events-auto mt-7 flex flex-wrap gap-3">
              <a className="btn btn-solid" href="#work">See projects</a>
              <a className="btn" href="#resume">Resume</a>
              <a className="btn" href={person.links.github}>GitHub</a>
              <a className="btn" href={person.links.linkedin}>LinkedIn</a>
            </div>
          </motion.div>
          {motionOk && <p className="mt-10 hidden text-xs text-mute desk:block">Each glowing node is a project: hover to light it up, click to jump to it.</p>}
        </div>

        <a href="#highlights" aria-label="Scroll down" className="pointer-events-auto absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 desk:block [@media(max-height:700px)]:hidden">
          <span className="flex h-10 w-6 justify-center rounded-full border border-white/30 pt-2">
            <motion.span className="h-2 w-1 rounded-full bg-white/70" animate={{ y: [0, 10, 0] }} transition={{ duration: 1.6, repeat: Infinity }} />
          </span>
        </a>
      </div>
    </section>
  );
}
