import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { sceneState } from '../state/sceneState';
import { GradientText } from '../utils/text';
import { LiteHeart } from './LiteScene';

gsap.registerPlugin(ScrollTrigger);

// Visual treatment for each closing line, in order.
const STYLES = [
  { size: 'clamp(1.9rem, 7.2vw, 4.6rem)', cls: 'font-display font-light leading-[1.05] tracking-tight', gradient: true },
  { size: 'clamp(1.3rem, 4.2vw, 2.3rem)', cls: 'font-display font-normal leading-snug tracking-wide text-ivory' },
  { size: 'clamp(1.1rem, 3.4vw, 1.7rem)', cls: 'font-display italic leading-snug tracking-[0.12em] text-gold' },
];

export default function Finale({ lines, lite, reduced }) {
  const root = useRef(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const els = gsap.utils.toArray('[data-line]');
      const glow = root.current.querySelector('[data-glow]');

      if (reduced) {
        sceneState.finale = 1;
        return;
      }

      gsap.set(els, { opacity: 0, y: 34, filter: 'blur(16px)', letterSpacing: '0.18em' });
      gsap.set(glow, { opacity: 0, scale: 0.6 });

      const tl = gsap
        .timeline({ paused: true })
        .to(glow, { opacity: 1, scale: 1, duration: 2.6, ease: 'power2.out' }, 0)
        .to(els, { opacity: 1, y: 0, filter: 'blur(0px)', letterSpacing: '0em', duration: 1.7, ease: 'power3.out', stagger: 1.05, clearProps: 'filter,letterSpacing' }, 0.3);

      ScrollTrigger.create({
        trigger: root.current,
        start: 'top 55%',
        onEnter: () => {
          tl.play();
          gsap.to(sceneState, { finale: 1, duration: 2.6, ease: 'power2.out', overwrite: true });
        },
        onLeaveBack: () => {
          gsap.to(sceneState, { finale: 0, duration: 1.2, ease: 'power2.inOut', overwrite: true });
        },
        onEnterBack: () => {
          gsap.to(sceneState, { finale: 1, duration: 1.6, ease: 'power2.out', overwrite: true });
        },
      });
    }, root);

    return () => {
      ctx.revert();
      sceneState.finale = 0;
    };
  }, [reduced, lines]);

  return (
    <section ref={root} className="relative flex min-h-[110svh] flex-col items-center justify-end px-6 pb-[14svh] pt-[20svh] text-center">
      <div
        data-glow
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[58%] h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ background: 'radial-gradient(closest-side, rgba(220,193,145,0.2), rgba(185,171,234,0.07) 55%, transparent)' }}
      />

      {lite && <LiteHeart className="mb-10 w-40" />}

      <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center gap-6 sm:gap-8">
        {lines.map((line, i) => {
          const s = STYLES[i] ?? STYLES[STYLES.length - 1];
          return (
            <p key={line.id} data-line className={`${s.cls} [overflow-wrap:anywhere]`} style={{ fontSize: s.size }}>
              {s.gradient ? <GradientText text={line.text} /> : line.text}
            </p>
          );
        })}
      </div>
    </section>
  );
}
