import type { Diagram as D, DNode } from '@/data/caseStudies';

const H = 70; // node height on the 1000 x 560 canvas
const W = (n: DNode) => n.w ?? 200;
const center = (n: DNode) => ({ x: n.x + W(n) / 2, y: n.y + H / 2 });

// Point where the line from a node's center toward (tx, ty) leaves its box.
function edgePoint(n: DNode, tx: number, ty: number) {
  const c = center(n);
  const dx = tx - c.x, dy = ty - c.y;
  if (!dx && !dy) return c;
  const sx = dx ? W(n) / 2 / Math.abs(dx) : Infinity;
  const sy = dy ? H / 2 / Math.abs(dy) : Infinity;
  const s = Math.min(sx, sy);
  return { x: c.x + dx * s, y: c.y + dy * s };
}

const tone = {
  a: { fill: 'rgb(var(--c-mint) / .12)', stroke: 'rgb(var(--c-mint))' },
  b: { fill: 'rgb(var(--c-blue) / .12)', stroke: 'rgb(var(--c-blue))' },
  muted: { fill: 'rgb(var(--c-panel))', stroke: 'rgb(var(--c-line))' },
};

export default function Diagram({ d, id }: { d: D; id: string }) {
  const byId = Object.fromEntries(d.nodes.map((n) => [n.id, n]));
  return (
    <figure className="glass overflow-hidden">
      <div className="overflow-x-auto">
        <svg viewBox="0 0 1000 560" className="block h-auto w-full min-w-[720px]" role="img" aria-label={`Architecture diagram: ${d.nodes.map((n) => n.label).join(', ')}`}>
          <defs>
            <marker id={`arrow-${id}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" style={{ fill: 'rgb(var(--c-mute))' }} />
            </marker>
          </defs>
          {d.edges.map((e, i) => {
            const a = byId[e.from], b = byId[e.to];
            if (!a || !b) return null;
            const cb = center(b), ca = center(a);
            const p1 = edgePoint(a, cb.x, cb.y), p2 = edgePoint(b, ca.x, ca.y);
            const path = `M${p1.x.toFixed(1)},${p1.y.toFixed(1)} L${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
            const pid = `e-${id}-${i}`;
            return (
              <g key={pid}>
                <path id={pid} d={path} fill="none" strokeWidth={1.6} strokeDasharray={e.dashed ? '5 6' : undefined} markerEnd={`url(#arrow-${id})`} style={{ stroke: 'rgb(var(--c-mute) / .7)' }} />
                {!e.dashed && (
                  <circle r={4} style={{ fill: 'rgb(var(--c-mint))' }} className="motion-reduce:hidden">
                    <animateMotion dur={`${2.2 + (i % 3) * 0.5}s`} repeatCount="indefinite" begin={`${-i * 0.4}s`}>
                      <mpath href={`#${pid}`} />
                    </animateMotion>
                  </circle>
                )}
              </g>
            );
          })}
          {d.nodes.map((n) => {
            const t = tone[n.tone ?? 'muted'];
            return (
              <g key={n.id}>
                <rect x={n.x} y={n.y} width={W(n)} height={H} rx={14} strokeWidth={1.5} style={{ fill: t.fill, stroke: t.stroke }} />
                <text x={n.x + 16} y={n.y + 30} fontSize="17" fontWeight="700" style={{ fill: 'rgb(var(--c-fg))', fontFamily: '"Space Grotesk", sans-serif' }}>{n.label}</text>
                {n.sub && <text x={n.x + 16} y={n.y + 52} fontSize="13" style={{ fill: 'rgb(var(--c-mute))' }}>{n.sub}</text>}
              </g>
            );
          })}
          {d.edges.map((e, i) => {
            const a = byId[e.from], b = byId[e.to];
            if (!a || !b || !e.label) return null;
            const ca = center(a), cb = center(b);
            const p1 = edgePoint(a, cb.x, cb.y), p2 = edgePoint(b, ca.x, ca.y);
            const mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2;
            return (
              <g key={`l-${i}`} transform={`translate(${mx},${my})`}>
                <rect x={-e.label.length * 3.6 - 8} y={-12} width={e.label.length * 7.2 + 16} height={24} rx={12} style={{ fill: 'rgb(var(--c-ink))', stroke: 'rgb(var(--c-line))' }} />
                <text textAnchor="middle" dy="4.5" fontSize="13" style={{ fill: 'rgb(var(--c-mute))' }}>{e.label}</text>
              </g>
            );
          })}
        </svg>
      </div>
      <figcaption className="border-t border-line px-5 py-3 text-sm text-mute">
        {d.caption}
        <span className="ml-2 md:hidden">Scroll sideways to see the whole diagram.</span>
      </figcaption>
    </figure>
  );
}
