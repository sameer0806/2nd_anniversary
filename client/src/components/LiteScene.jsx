import { useMemo } from 'react';

// Lightweight stand-ins used when WebGL is unavailable, the device is low-end,
// or the person prefers reduced motion. Pure CSS / SVG, no 3D.

function mulberry32(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeShadows(seed, n) {
  const rnd = mulberry32(seed);
  return Array.from({ length: n }, () => {
    const x = (rnd() * 100).toFixed(1);
    const y = (rnd() * 100).toFixed(1);
    const spread = rnd() > 0.85 ? 1 : 0;
    const a = (0.35 + rnd() * 0.65).toFixed(2);
    const tint = rnd() > 0.8 ? '240,212,154' : rnd() > 0.9 ? '196,182,255' : '255,246,228';
    return `${x}vw ${y}vh 0 ${spread}px rgba(${tint},${a})`;
  }).join(',');
}

export function LiteStars() {
  const a = useMemo(() => makeShadows(7, 110), []);
  const b = useMemo(() => makeShadows(19, 70), []);
  const dot = { position: 'fixed', top: 0, left: 0, width: 1, height: 1, borderRadius: '50%', zIndex: 1, pointerEvents: 'none' };
  return (
    <>
      <div aria-hidden style={{ ...dot, boxShadow: a }} />
      <div aria-hidden className="twinkle" style={{ ...dot, boxShadow: b }} />
    </>
  );
}

const HEART =
  'M100 165 C 20 110, 5 70, 5 52 C 5 25, 27 8, 52 8 C 73 8, 90 20, 100 38 C 110 20, 127 8, 148 8 C 173 8, 195 25, 195 52 C 195 70, 180 110, 100 165 Z';

export function LiteHeart({ className = '' }) {
  return (
    <svg viewBox="-30 -30 260 240" className={`float-slow ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id="lh-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="0.45" stopColor="#b9abea" stopOpacity="0.16" />
          <stop offset="1" stopColor="#dcc191" stopOpacity="0.36" />
        </linearGradient>
        <radialGradient id="lh-core" cx="0.5" cy="0.45" r="0.55">
          <stop offset="0" stopColor="#f5d9a0" stopOpacity="0.95" />
          <stop offset="1" stopColor="#dcc191" stopOpacity="0" />
        </radialGradient>
        <filter id="lh-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="16" />
        </filter>
      </defs>
      <path d={HEART} fill="#dcc191" opacity="0.4" filter="url(#lh-blur)" />
      <path d={HEART} fill="url(#lh-core)" />
      <path d={HEART} fill="url(#lh-glass)" stroke="rgba(255,255,255,0.35)" strokeWidth="1.2" />
      <path d="M32 52 C 32 34, 48 24, 62 26" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
