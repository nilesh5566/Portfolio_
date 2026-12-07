'use client';
// Tiny synthesized UI sounds (no audio files) + phone haptics. Off by default; the choice is remembered.
let ctx: AudioContext | null = null;
export const soundOn = () => { try { return localStorage.getItem('sound') === 'on'; } catch { return false; } };
export function setSound(on: boolean) {
  try { localStorage.setItem('sound', on ? 'on' : 'off'); } catch {}
  window.dispatchEvent(new CustomEvent('sound-change', { detail: on }));
  if (on) play('success');
}
const tones = { tick: [880, 0.03, 0.04], click: [520, 0.06, 0.07], open: [660, 0.09, 0.06], success: [990, 0.14, 0.07] } as const;
export function play(kind: keyof typeof tones) {
  if (!soundOn()) return;
  try {
    ctx ??= new AudioContext();
    const [freq, dur, vol] = tones[kind];
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(freq, ctx.currentTime);
    if (kind === 'success') o.frequency.exponentialRampToValueAtTime(freq * 1.5, ctx.currentTime + dur);
    g.gain.setValueAtTime(vol, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + dur + 0.02);
  } catch {}
  if (kind !== 'tick') try { navigator.vibrate?.(kind === 'success' ? [12, 40, 12] : 10); } catch {}
}
