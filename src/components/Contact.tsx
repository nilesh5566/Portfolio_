'use client';

import { useState } from 'react';
import { person } from '@/data/profile';

const Icon = ({ d, label }: { d: string; label: string }) => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-label={label} role="img" className="fill-current"><path d={d} /></svg>
);
const icons = {
  linkedin: 'M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z',
  github: 'M12 .3a12 12 0 0 0-3.8 23.38c.6.12.83-.26.83-.57v-2c-3.34.73-4.04-1.6-4.04-1.6-.55-1.4-1.34-1.77-1.34-1.77-1.08-.74.08-.73.08-.73 1.2.09 1.83 1.24 1.83 1.24 1.07 1.83 2.8 1.3 3.49 1 .1-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.12-3.17 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.66 1.65.25 2.87.12 3.17.77.84 1.23 1.91 1.23 3.22 0 4.61-2.8 5.63-5.48 5.92.43.37.82 1.1.82 2.22v3.29c0 .32.21.69.83.57A12 12 0 0 0 12 .3',
  code: 'M8.7 16.3 4.4 12l4.3-4.3-1.4-1.4L1.6 12l5.7 5.7 1.4-1.4zm6.6 0 4.3-4.3-4.3-4.3 1.4-1.4 5.7 5.7-5.7 5.7-1.4-1.4z',
  mail: 'M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z',
  phone: 'M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z',
  doc: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z',
};

const links = [
  { label: 'LinkedIn', sub: 'linkedin.com/in/nilesh5566', href: person.links.linkedin, icon: icons.linkedin },
  { label: 'GitHub', sub: 'github.com/nilesh5566', href: person.links.github, icon: icons.github },
  { label: 'LeetCode', sub: 'Knight · rating 1869', href: person.links.leetcode, icon: icons.code },
  { label: 'Email', sub: person.email, href: `mailto:${person.email}`, icon: icons.mail },
  { label: 'Phone', sub: person.phone, href: `tel:${person.phone.replace(/[^+\d]/g, '')}`, icon: icons.phone },
  { label: 'Resume', sub: 'One-page PDF', href: person.resume, icon: icons.doc },
];

type Status = 'idle' | 'sending' | 'sent' | 'error' | 'fallback';

export default function Contact() {
  const [status, setStatus] = useState<Status>('idle');
  const [err, setErr] = useState('');
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try { await navigator.clipboard.writeText(person.email); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch {}
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    if (!data.name?.trim()) return setErr('Please add your name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email ?? '')) return setErr('Please check your email address.');
    if ((data.message ?? '').trim().length < 10) return setErr('Your message needs at least 10 characters.');
    setErr('');
    setStatus('sending');
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok) { setStatus('sent'); form.reset(); return; }
      if (json.reason === 'not_configured') {
        // No email service set up yet: open the visitor's mail app with the message filled in.
        const subject = encodeURIComponent(`Portfolio message from ${data.name}`);
        const body = encodeURIComponent(`${data.message}\n\n— ${data.name} <${data.email}>`);
        window.location.href = `mailto:${person.email}?subject=${subject}&body=${body}`;
        setStatus('fallback');
        return;
      }
      setErr(json.reason === 'rate_limited' ? 'Too many messages in a short time. Please try again in a few minutes.' : `Something went wrong sending your message. You can email me directly at ${person.email}.`);
      setStatus('error');
    } catch {
      setErr(`Couldn't reach the server. You can email me directly at ${person.email}.`);
      setStatus('error');
    }
  };

  const field = 'mt-1.5 block w-full rounded-xl border border-line bg-ink/70 px-4 py-3 text-base text-white placeholder:text-mute/70 outline-none transition focus:border-mint focus:ring-2 focus:ring-mint/30';

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div>
        <h2 className="h2">Let&apos;s connect</h2>
        <p className="lede">I&apos;m looking for software engineering and AI engineering internships and roles. Message me here, or reach me wherever you prefer.</p>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2">
          {links.map((l) => (
            <li key={l.label}>
              <a href={l.href} target={l.href.startsWith('http') ? '_blank' : undefined} rel="noopener" className="glass group flex min-h-[64px] items-center gap-4 px-4 py-3 transition hover:-translate-y-0.5 hover:border-mint/50">
                <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-mint/15 text-mint transition group-hover:bg-mint group-hover:text-onaccent">
                  <Icon d={l.icon} label="" />
                </span>
                <span className="min-w-0">
                  <b className="block font-display text-[15px]">{l.label}</b>
                  <span className="block truncate text-sm text-mute">{l.sub}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
        <button onClick={copy} className="mt-2 inline-flex min-h-[44px] items-center text-sm text-mute underline underline-offset-4 hover:text-white">
          {copied ? 'Email copied ✓' : 'Copy my email address'}
        </button>
      </div>

      <div className="glass relative overflow-hidden p-6 md:p-8">
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-mint/15 blur-3xl" />
        {status === 'sent' ? (
          <div className="relative flex min-h-[420px] flex-col items-center justify-center text-center" role="status">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-mint text-3xl text-onaccent">✓</span>
            <h3 className="mt-5 font-display text-2xl font-bold">Message sent</h3>
            <p className="mt-2 max-w-sm text-mute">Thanks for writing. I&apos;ll reply to the email you gave, usually within a day.</p>
            <button className="btn mt-6" onClick={() => setStatus('idle')}>Send another</button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="relative">
            <h3 className="font-display text-2xl font-bold">Send me a message</h3>
            <p className="mt-1 text-sm text-mute">It goes straight to my inbox.</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-medium">Your name<input name="name" autoComplete="name" required maxLength={100} className={field} placeholder="Priya Sharma" /></label>
              <label className="text-sm font-medium">Your email<input name="email" type="email" autoComplete="email" required maxLength={200} className={field} placeholder="priya@company.com" /></label>
            </div>
            <label className="mt-4 block text-sm font-medium">Message<textarea name="message" required rows={6} maxLength={5000} className={`${field} resize-y`} placeholder="Hi Nilesh, we have an opening for…" /></label>
            {/* honeypot: hidden from people, filled by bots */}
            <input name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
            {err && <p className="mt-3 text-sm text-[#ff7a7a]" role="alert">{err}</p>}
            {status === 'fallback' && <p className="mt-3 text-sm text-mute" role="status">Your email app should have opened with the message filled in. Press send there to deliver it.</p>}
            <button type="submit" disabled={status === 'sending'} className="btn btn-solid mt-5 w-full justify-center disabled:opacity-60 sm:w-auto">
              {status === 'sending' ? 'Sending…' : 'Send message'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
