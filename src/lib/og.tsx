import { ImageResponse } from 'next/og';

export const ogSize = { width: 1200, height: 630 };

// Shared 1200x630 share-card design (what LinkedIn, WhatsApp and X show for a link).
export function ogCard({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
  const dots = Array.from({ length: 7 }, (_, i) => {
    const a = (i / 7) * Math.PI * 2;
    return { x: 1010 + Math.cos(a) * 120, y: 315 + Math.sin(a * 2) * 30 + Math.sin(a) * 150, c: i % 2 ? "#5b8cff" : "#5ef2b0" };
  });
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: 'linear-gradient(135deg,#07090f 0%,#0b1324 60%,#0d1f2a 100%)', color: '#eef2fa', padding: 72, position: 'relative', fontFamily: 'sans-serif' }}>
        <div style={{ position: 'absolute', right: -120, top: -120, width: 620, height: 620, borderRadius: 620, background: 'radial-gradient(circle, rgba(91,140,255,.28), transparent 65%)', display: 'flex' }} />
        {dots.map((d, i) => (
          <div key={i} style={{ position: 'absolute', left: d.x - 22, top: d.y - 22, width: 44, height: 44, borderRadius: 12, background: d.c, opacity: 0.9, transform: `rotate(${i * 17}deg)`, display: 'flex', boxShadow: `0 0 40px ${d.c}` }} />
        ))}
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: 720 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 26, color: '#5ef2b0' }}>
            <div style={{ width: 14, height: 14, borderRadius: 14, background: '#5ef2b0', display: 'flex' }} />
            {eyebrow}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: title.length > 40 ? 58 : 72, fontWeight: 700, lineHeight: 1.05, letterSpacing: -1.5 }}>{title}</div>
            <div style={{ fontSize: 28, color: '#9aa4b8', marginTop: 22, lineHeight: 1.35 }}>{subtitle}</div>
          </div>
          <div style={{ display: 'flex', fontSize: 24, color: '#9aa4b8' }}>Nilesh Kumar Nayak · nileshnayak.vercel.app</div>
        </div>
      </div>
    ),
    ogSize,
  );
}
