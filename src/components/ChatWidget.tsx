'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { play } from '@/lib/sound';

type Msg = { role: 'user' | 'assistant'; content: string; sources?: { title: string; href: string }[]; mode?: string };
const SUGGEST = ['Has he worked with Kafka?', "What's his strongest project?", 'What did he research?', 'Is he open to internships?'];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([{ role: 'assistant', content: "Hi! I can answer questions about Nilesh's projects, skills and experience. What would you like to know?" }]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const o = () => { setOpen(true); play('open'); };
    window.addEventListener('open-chat', o);
    return () => window.removeEventListener('open-chat', o);
  }, []);
  useEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight, behavior: 'smooth' }); }, [msgs, busy]);
  useEffect(() => { if (open) setTimeout(() => input.current?.focus(), 150); }, [open]);

  const ask = async (q: string) => {
    if (!q.trim() || busy) return;
    const next: Msg[] = [...msgs, { role: 'user', content: q.trim() }];
    setMsgs(next);
    setText('');
    setBusy(true);
    play('click');
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: next.slice(1).map(({ role, content }) => ({ role, content })) }),
      });
      const j = await res.json();
      setMsgs((m) => [...m, { role: 'assistant', content: j.answer, sources: j.sources, mode: j.mode }]);
      play('tick');
    } catch {
      setMsgs((m) => [...m, { role: 'assistant', content: "Sorry, I couldn't reach the server. Try again in a moment." }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button
        onClick={() => { setOpen((o) => !o); play('open'); }}
        aria-expanded={open}
        aria-controls="chat-panel"
        aria-label={open ? 'Close chat' : 'Ask about me'}
        className="fixed bottom-4 right-4 z-40 flex h-14 min-w-14 items-center justify-center gap-2 rounded-full bg-mint font-semibold text-onaccent shadow-[0_12px_40px_-8px_rgb(var(--c-mint)/.6)] transition hover:scale-105 sm:bottom-6 sm:right-6 lg:px-5"
      >
        <svg viewBox="0 0 24 24" width="22" height="22" className="fill-current" aria-hidden>{open ? <path d="M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4-5.6-5.6L6.4 19 5 17.6l5.6-5.6L5 6.4z" /> : <path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8l-4 4V6a2 2 0 0 1 2-2z" />}</svg>
        <span className="hidden lg:inline">{open ? 'Close' : 'Ask about me'}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id="chat-panel"
            role="dialog"
            aria-label="Ask about Nilesh"
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-[84px] right-4 z-40 flex h-[min(560px,calc(100svh-160px))] w-[calc(100vw-32px)] max-w-[400px] flex-col overflow-hidden rounded-2xl border border-line bg-panel shadow-2xl sm:right-6"
          >
            <div className="flex items-center gap-3 border-b border-line px-4 py-3">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-mint/15 font-display font-bold text-mint">N</span>
              <div className="min-w-0">
                <b className="block font-display text-[15px]">Ask about Nilesh</b>
                <span className="block text-xs text-mute">Answers come only from this site</span>
              </div>
            </div>
            <div ref={list} className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
              {msgs.map((m, i) => (
                <div key={i} className={m.role === 'user' ? 'flex justify-end' : ''}>
                  <div className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[15px] leading-relaxed ${m.role === 'user' ? 'rounded-br-md bg-mint text-onaccent' : 'rounded-bl-md bg-ink/70 text-white/90'}`}>
                    {m.content}
                    {!!m.sources?.length && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {m.sources.map((s) => (
                          <a key={s.href} href={s.href} onClick={() => setOpen(false)} className="rounded-full border border-line px-2.5 py-1 text-xs text-mint hover:border-mint">{s.title}</a>
                        ))}
                      </div>
                    )}
                    {m.mode === 'search' && <span className="mt-1.5 block text-[11px] text-mute">Answered by site search</span>}
                  </div>
                </div>
              ))}
              {busy && <div className="flex gap-1 px-2 py-2" aria-label="Thinking">{[0, 1, 2].map((i) => <span key={i} className="h-2 w-2 animate-bounce rounded-full bg-mute" style={{ animationDelay: `${i * 0.15}s` }} />)}</div>}
              {msgs.length === 1 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {SUGGEST.map((s) => <button key={s} onClick={() => ask(s)} className="min-h-[36px] rounded-full border border-line px-3 text-sm text-white/85 hover:border-mint hover:text-mint">{s}</button>)}
                </div>
              )}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); ask(text); }} className="flex gap-2 border-t border-line p-3">
              <input ref={input} value={text} onChange={(e) => setText(e.target.value)} maxLength={400} placeholder="Ask a question…" aria-label="Your question" className="min-h-[44px] flex-1 rounded-xl border border-line bg-ink/70 px-3 text-base text-white outline-none focus:border-mint" />
              <button type="submit" disabled={busy || !text.trim()} className="min-h-[44px] rounded-xl bg-mint px-4 font-semibold text-onaccent disabled:opacity-50">Send</button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
