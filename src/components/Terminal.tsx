'use client';

import { useEffect, useRef, useState } from 'react';
import { person, projects, skills } from '@/data/profile';
import { play } from '@/lib/sound';

type Line = { kind: 'in' | 'out'; text: string; href?: string };

const HELP = 'Commands: about · projects · skills · resume · contact · github · ai · whoami · clear';

function run(cmd: string): Line[] {
  const c = cmd.trim().toLowerCase();
  if (!c) return [];
  if (c === 'help' || c === '?') return [{ kind: 'out', text: HELP }];
  if (c === 'about' || c === 'whoami')
    return [{ kind: 'out', text: `${person.name}: ${person.pitch}` }, { kind: 'out', text: person.education }];
  if (c === 'projects' || c === 'ls')
    return projects.map((p) => ({ kind: 'out' as const, text: `→ ${p.short.padEnd(16, ' ')} ${p.tag}`, href: `#p-${p.id}` }));
  if (c === 'skills') return skills.map(([h, l]) => ({ kind: 'out' as const, text: `${h}: ${l.slice(0, 6).join(', ')}` }));
  if (c === 'resume') return [{ kind: 'out', text: 'Opening my resume ↓', href: '#resume' }];
  if (c === 'contact') return [{ kind: 'out', text: `${person.email} · ${person.phone}`, href: `mailto:${person.email}` }];
  if (c === 'github') return [{ kind: 'out', text: person.links.github, href: person.links.github }];
  if (c === 'sudo hire nilesh' || c === 'hire' || c === 'hire nilesh') {
    if (typeof window !== 'undefined') window.dispatchEvent(new Event('party'));
    return [{ kind: 'out', text: 'Permission granted. Excellent decision. Opening the contact form…', href: '#contact' }];
  }
  if (c === 'ai' || c === 'chat') {
    if (typeof window !== 'undefined') window.dispatchEvent(new Event('open-chat'));
    return [{ kind: 'out', text: 'Opening the AI assistant…' }];
  }
  if (c.startsWith('sudo')) return [{ kind: 'out', text: 'Nice try. Permission denied. (Hint: sudo hire nilesh)' }];
  return [{ kind: 'out', text: `command not found: ${c}. Type "help".` }];
}

export default function Terminal() {
  const [lines, setLines] = useState<Line[]>([{ kind: 'out', text: `Welcome. ${HELP}` }]);
  const [value, setValue] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [hi, setHi] = useState(-1);
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const played = useRef(false);

  useEffect(() => { box.current?.scrollTo({ top: box.current.scrollHeight }); }, [lines]);

  // Play a short demo the first time the terminal scrolls into view.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || played.current) return;
      played.current = true;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      let i = 0;
      const demo = 'projects';
      const t = setInterval(() => {
        i++;
        setValue(demo.slice(0, i));
        if (i === demo.length) {
          clearInterval(t);
          setTimeout(() => { setLines((l) => [...l, { kind: 'in', text: demo }, ...run(demo)]); setValue(''); }, 350);
        }
      }, 90);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = value;
    play('click');
    if (cmd.trim().toLowerCase() === 'clear') { setLines([]); setValue(''); return; }
    setLines((l) => [...l, { kind: 'in', text: cmd }, ...run(cmd)]);
    if (cmd.trim()) setHistory((h) => [cmd, ...h].slice(0, 20));
    setHi(-1);
    setValue('');
    const target = run(cmd).find((l) => l.href?.startsWith('#'));
    if (target?.href === '#resume' || target?.href === '#contact') setTimeout(() => document.getElementById(target.href!.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 400);
  };

  const key = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowUp' && history.length) { e.preventDefault(); const n = Math.min(hi + 1, history.length - 1); setHi(n); setValue(history[n]); }
    if (e.key === 'ArrowDown') { e.preventDefault(); const n = Math.max(hi - 1, -1); setHi(n); setValue(n === -1 ? '' : history[n]); }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-[#1e2636] bg-[#05070c] shadow-[0_30px_80px_-30px_rgb(var(--c-mint)/.25)]" onClick={() => input.current?.focus()}>
      <div className="flex items-center gap-2 border-b border-[#1e2636] px-4 py-3">
        <span className="h-3 w-3 rounded-full bg-[#ff5f57]" /><span className="h-3 w-3 rounded-full bg-[#febc2e]" /><span className="h-3 w-3 rounded-full bg-[#28c840]" />
        <span className="ml-3 text-xs text-[#9aa4b8]">nilesh@portfolio: ~</span>
      </div>
      <div ref={box} className="h-[300px] overflow-y-auto px-4 py-3 font-mono text-[14px] leading-relaxed md:h-[340px]">
        {lines.map((l, i) =>
          l.kind === 'in' ? (
            <div key={i}><span className="text-mint">❯</span> <span className="text-[#e8edf5]">{l.text}</span></div>
          ) : l.href ? (
            <a key={i} href={l.href} className="block py-1.5 whitespace-pre-wrap text-blue hover:text-mint [overflow-wrap:anywhere]">{l.text}</a>
          ) : (
            <div key={i} className="whitespace-pre-wrap text-[#e8edf5]/75 [overflow-wrap:anywhere]">{l.text}</div>
          ),
        )}
        <form onSubmit={submit} className="flex items-center gap-2">
          <span className="text-mint">❯</span>
          <input
            ref={input}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={key}
            aria-label="Terminal command"
            autoComplete="off"
            spellCheck={false}
            className="min-h-[36px] flex-1 bg-transparent text-base text-[#e8edf5] caret-mint outline-none md:text-[14px]"
            placeholder="type help"
          />
        </form>
      </div>
    </div>
  );
}
