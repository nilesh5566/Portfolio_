'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, Line, PointMaterial, Points } from '@react-three/drei';
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import * as THREE from 'three';
import { projects } from '@/data/profile';
import { play } from '@/lib/sound';

// Read the active theme's colors from CSS variables and follow theme changes.
type Palette = { mint: string; blue: string; particle: string; panel: string; light: boolean };
const readPalette = (): Palette => {
  const cs = getComputedStyle(document.documentElement);
  const c = (n: string) => `rgb(${cs.getPropertyValue(`--c-${n}`).trim().split(/\s+/).join(',')})`;
  return { mint: c('mint'), blue: c('blue'), particle: c('particle'), panel: c('panel'), light: cs.colorScheme === 'light' };
};
function usePalette() {
  const [p, setP] = useState<Palette>(readPalette);
  useEffect(() => {
    const mo = new MutationObserver(() => setP(readPalette()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => mo.disconnect();
  }, []);
  return p;
}

// Project nodes placed on a tilted ring, so the scene is literally a map of the work.
function useNodes(MINT: string, BLUE: string) {
  return useMemo(
    () =>
      projects.map((p, i) => {
        const a = (i / projects.length) * Math.PI * 2;
        const r = 2.8;
        return {
          id: p.id,
          label: p.short,
          pos: new THREE.Vector3(Math.cos(a) * r, Math.sin(a * 2) * 0.7, Math.sin(a) * r * 0.55),
          color: i % 2 ? BLUE : MINT,
        };
      }),
    [MINT, BLUE],
  );
}

function Particles({ count, color }: { count: number; color: string }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 6 + Math.random() * 10;
      const t = Math.random() * Math.PI * 2;
      const p = Math.acos(2 * Math.random() - 1);
      arr[i * 3] = r * Math.sin(p) * Math.cos(t);
      arr[i * 3 + 1] = r * Math.sin(p) * Math.sin(t);
      arr[i * 3 + 2] = r * Math.cos(p);
    }
    return arr;
  }, [count]);
  useFrame((_, d) => {
    if (ref.current) ref.current.rotation.y += d * 0.02;
  });
  return (
    <Points ref={ref} positions={positions} stride={3}>
      <PointMaterial transparent color={color} size={0.03} sizeAttenuation depthWrite={false} opacity={0.7} />
    </Points>
  );
}

type Refs = { meshes: RefObject<(THREE.Mesh | null)[]>; labels: RefObject<(HTMLSpanElement | null)[]> };

function Node({ pos, color, id, index, refs }: { pos: THREE.Vector3; color: string; id: string; index: number; refs: Refs }) {
  const [hover, setHover] = useState(false);
  const mesh = useRef<THREE.Mesh>(null);
  useEffect(() => {
    refs.meshes.current[index] = mesh.current;
    const el = refs.labels.current[index];
    if (el) el.dataset.hover = String(hover);
  }, [hover, index, refs]);
  useFrame((_, d) => {
    if (!mesh.current) return;
    mesh.current.rotation.x += d * 0.4;
    mesh.current.rotation.y += d * 0.6;
    const s = THREE.MathUtils.lerp(mesh.current.scale.x, hover ? 1.45 : 1, 0.12);
    mesh.current.scale.setScalar(s);
  });
  return (
    <group position={pos}>
      <Float speed={1.6} floatIntensity={0.6} rotationIntensity={0.2}>
        <mesh
          ref={mesh}
          onPointerOver={(e) => { e.stopPropagation(); setHover(true); play('tick'); document.body.style.cursor = 'pointer'; }}
          onPointerOut={() => { setHover(false); document.body.style.cursor = ''; }}
          onClick={() => { play('click'); document.getElementById(`p-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }}
        >
          <icosahedronGeometry args={[0.32, 0]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={hover ? 1.4 : 0.65} roughness={0.25} metalness={0.3} flatShading />
        </mesh>
      </Float>
    </group>
  );
}

// Moves the plain-HTML labels to sit above each node every frame.
// (drei's <Html> starts a separate React root per label, which React 19 warns about.)
function LabelSync({ refs }: { refs: Refs }) {
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera, size }) => {
    refs.meshes.current.forEach((m, i) => {
      const el = refs.labels.current[i];
      if (!m || !el) return;
      m.getWorldPosition(v);
      v.y += 0.55;
      v.project(camera);
      const x = (v.x * 0.5 + 0.5) * size.width;
      const y = (-v.y * 0.5 + 0.5) * size.height;
      el.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      el.style.opacity = v.z < 1 ? '1' : '0';
      el.style.zIndex = String(Math.round((1 - v.z) * 1000));
    });
  });
  return null;
}

// Fits the constellation to whatever space the canvas has.
// side: canvas spans the hero behind the text, so the scene sits in the right ~45%.
// stack: canvas is its own block below the text, so the scene is centred.
function Rig({ children, baseY, side }: { children: React.ReactNode; baseY: number; side: boolean }) {
  const outer = useRef<THREE.Group>(null);
  const group = useRef<THREE.Group>(null);
  const { pointer } = useThree();
  const warpUntil = useRef(0);
  useEffect(() => {
    const f = () => { warpUntil.current = performance.now() + 4000; };
    window.addEventListener('party', f);
    return () => window.removeEventListener('party', f);
  }, []);
  useFrame((state, d) => {
    if (!group.current || !outer.current) return;
    group.current.rotation.y += d * (performance.now() < warpUntil.current ? 2.4 : 0.08);
    const cam = state.camera as THREE.PerspectiveCamera;
    const visH = 2 * cam.position.length() * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const visW = visH * (state.size.width / Math.max(1, state.size.height));
    const R = 3.4; // ring radius plus labels, in world units
    // lookAt below pulls the view 30% back toward centre, so 0.36 lands the scene at ~75% of the width
    const offset = side ? visW * 0.36 : 0;
    const scale = side ? Math.min(1.1, (visW * 0.17) / R, (visH * 0.38) / 2.4) : Math.min(1.2, (visW * 0.4) / R, (visH * 0.42) / 2.4);
    outer.current.position.x = THREE.MathUtils.lerp(outer.current.position.x, offset, 0.1);
    outer.current.scale.setScalar(THREE.MathUtils.lerp(outer.current.scale.x, scale, 0.1));
    // camera eases toward the pointer for parallax
    cam.position.x = THREE.MathUtils.lerp(cam.position.x, pointer.x * 1.2, 0.04);
    cam.position.y = THREE.MathUtils.lerp(cam.position.y, baseY + pointer.y * 0.8, 0.04);
    cam.lookAt(offset * 0.3, 0, 0);
  });
  return <group ref={outer}><group ref={group}>{children}</group></group>;
}

export default function Scene() {
  const pal = usePalette();
  const MINT = pal.mint, BLUE = pal.blue;
  const nodes = useNodes(MINT, BLUE);
  const small = typeof window !== 'undefined' && window.innerWidth < 768;
  // follow the CSS breakpoint live (e.g. a tablet rotating between portrait and landscape)
  const [side, setSide] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px) and (min-aspect-ratio: 5/4)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px) and (min-aspect-ratio: 5/4)');
    const f = () => setSide(mq.matches);
    mq.addEventListener('change', f);
    return () => mq.removeEventListener('change', f);
  }, []);
  const meshes = useRef<(THREE.Mesh | null)[]>([]);
  const labels = useRef<(HTMLSpanElement | null)[]>([]);
  const refs: Refs = useMemo(() => ({ meshes, labels }), []);
  const links = useMemo(() => {
    const out: [THREE.Vector3, THREE.Vector3][] = [];
    nodes.forEach((n, i) => {
      out.push([n.pos, nodes[(i + 1) % nodes.length].pos]);
      if (i % 2 === 0) out.push([n.pos, nodes[(i + 3) % nodes.length].pos]);
    });
    return out;
  }, [nodes]);

  return (
    <div className="relative h-full w-full">
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, side ? 1.2 : 3.0, side ? 7.4 : 8.2], fov: 50 }} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={pal.light ? 1.1 : 0.5} />
      <pointLight position={[4, 5, 4]} intensity={40} color={MINT} />
      <pointLight position={[-5, -3, -2]} intensity={30} color={BLUE} />
      <Particles count={small ? 600 : 2200} color={pal.particle} />
      <Rig baseY={side ? 1.2 : 3.0} side={side}>
        <mesh>
          <torusKnotGeometry args={[0.55, 0.16, 160, 24]} />
          <meshStandardMaterial color={pal.panel} emissive={BLUE} emissiveIntensity={pal.light ? 0.5 : 0.25} metalness={0.8} roughness={0.2} wireframe />
        </mesh>
        {links.map(([a, b], i) => (
          <Line key={i} points={[a, b]} color={i % 2 ? BLUE : MINT} lineWidth={1} transparent opacity={0.35} />
        ))}
        {nodes.map((n, i) => (
          <Node key={n.id} pos={n.pos} color={n.color} id={n.id} index={i} refs={refs} />
        ))}
      </Rig>
      <LabelSync refs={refs} />
    </Canvas>
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {nodes.map((n, i) => (
        <span
          key={n.id}
          ref={(el) => { refs.labels.current[i] = el; }}
          data-hover="false"
          style={{ opacity: 0 }}
          className="absolute left-0 top-0 whitespace-nowrap rounded-full border border-white/15 bg-ink/70 px-2.5 py-1 text-[11px] font-semibold text-white/85 transition-colors will-change-transform data-[hover=true]:border-mint data-[hover=true]:bg-mint data-[hover=true]:text-onaccent"
        >
          {n.label}
        </span>
      ))}
    </div>
    </div>
  );
}
