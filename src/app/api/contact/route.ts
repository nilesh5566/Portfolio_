import { NextResponse } from 'next/server';
import { person } from '@/data/profile';

// Sends contact-form messages by email through Resend (resend.com, free tier).
// Needs RESEND_API_KEY. Optional: CONTACT_TO (defaults to the email in profile.ts)
// and CONTACT_FROM (defaults to Resend's test sender, which only delivers to your own Resend account email).
const recent = new Map<string, number[]>(); // simple per-IP rate limit: 3 messages / 10 min

export async function POST(req: Request) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return NextResponse.json({ ok: false, reason: 'not_configured' }, { status: 503 });

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  if (hits.length >= 3) return NextResponse.json({ ok: false, reason: 'rate_limited' }, { status: 429 });

  let body: { name?: string; email?: string; message?: string; company?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false, reason: 'bad_request' }, { status: 400 }); }

  const name = String(body.name ?? '').trim().slice(0, 100);
  const email = String(body.email ?? '').trim().slice(0, 200);
  const message = String(body.message ?? '').trim().slice(0, 5000);
  if (body.company) return NextResponse.json({ ok: true }); // honeypot field: bots fill it, people don't
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 10)
    return NextResponse.json({ ok: false, reason: 'invalid' }, { status: 400 });

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM ?? 'Portfolio <onboarding@resend.dev>',
      to: [process.env.CONTACT_TO ?? person.email],
      reply_to: email,
      subject: `Portfolio message from ${name}`,
      text: `${message}\n\n— ${name} <${email}>`,
    }),
  });
  if (!res.ok) return NextResponse.json({ ok: false, reason: 'send_failed' }, { status: 502 });

  recent.set(ip, [...hits, now]);
  return NextResponse.json({ ok: true });
}
