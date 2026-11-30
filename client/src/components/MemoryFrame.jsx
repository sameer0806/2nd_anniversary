import { useMemo, useState } from 'react';
import { motion, useSpring } from 'framer-motion';
import { toImageCandidates } from '../utils/drive';

const pad = (n) => String(n).padStart(2, '0');

function Placeholder({ n }) {
  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center gap-4"
      style={{
        background:
          'radial-gradient(120% 80% at 28% 18%, rgba(185,171,234,0.2), transparent 55%), radial-gradient(100% 80% at 82% 92%, rgba(220,193,145,0.18), transparent 60%), linear-gradient(160deg, #10163a, #080b1e)',
      }}
    >
      <svg viewBox="0 0 48 48" width="44" height="44" fill="none" stroke="rgba(220,193,145,0.7)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="6" y="9" width="36" height="30" rx="5" />
        <circle cx="17" cy="20" r="3.2" />
        <path d="M6 33l10-9 8 7 6-5 12 10" />
      </svg>
      <span className="font-display text-xs uppercase tracking-[0.4em] text-gold/75">Memory {pad(n)}</span>
    </div>
  );
}

function MemoryImage({ src, n, alt }) {
  const candidates = useMemo(() => toImageCandidates(src), [src]);
  const [i, setI] = useState(0);
  const [loaded, setLoaded] = useState(false);

  if (!candidates.length || i >= candidates.length) return <Placeholder n={n} />;

  return (
    <>
      {!loaded && <div className="shimmer absolute inset-0 bg-white/[0.03]" />}
      <img
        key={candidates[i]}
        src={candidates[i]}
        alt={alt}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={() => {
          setLoaded(false);
          setI((x) => x + 1);
        }}
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${loaded ? 'opacity-100' : 'opacity-0'}`}
      />
    </>
  );
}

/**
 * A floating photo frame: tilted in 3D, drifting slowly, leaning toward the pointer on desktop.
 * GSAP (in Letter.jsx) handles the scroll reveal and parallax via the data-* hooks.
 */
export default function MemoryFrame({ memory, side = 'right' }) {
  const baseY = side === 'left' ? 7 : -7;
  const baseX = 2.5;
  const ry = useSpring(baseY, { stiffness: 110, damping: 16 });
  const rx = useSpring(baseX, { stiffness: 110, damping: 16 });

  const onMove = (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    ry.set(baseY + px * 12);
    rx.set(baseX - py * 10);
  };
  const onLeave = () => {
    ry.set(baseY);
    rx.set(baseX);
  };

  return (
    <figure data-frame data-side={side} className="mx-auto w-full max-w-[20rem] [perspective:1200px]">
      <div data-parallax>
        <div className="float-slow" style={{ animationDelay: `${(memory.n % 4) * -1.6}s` }}>
          <motion.div
            onPointerMove={onMove}
            onPointerLeave={onLeave}
            style={{ rotateY: ry, rotateX: rx, rotateZ: side === 'left' ? -1.2 : 1.2, transformPerspective: 1100 }}
          >
            <div className="frame-card">
              <div className="relative overflow-hidden rounded-[0.7rem] bg-[#0a0f26]" style={{ aspectRatio: memory.aspect }}>
                <MemoryImage src={memory.src} n={memory.n} alt={memory.caption} />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
      <figcaption className="mt-5 text-center font-display text-base italic tracking-wide text-ivory/65">{memory.caption}</figcaption>
    </figure>
  );
}
