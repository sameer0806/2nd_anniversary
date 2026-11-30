import { useLayoutEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import MemoryFrame from './MemoryFrame';
import Finale from './Finale';
import { highlight, GradientText } from '../utils/text';
import { getMemory, placements } from '../config/memories';
import { tightBlocks } from '../config/letterStyle';

gsap.registerPlugin(ScrollTrigger);

const GLINTS = [
  { top: '-14%', left: '6%', d: '0s' },
  { top: '8%', left: '94%', d: '0.9s' },
  { top: '92%', left: '14%', d: '1.7s' },
  { top: '108%', left: '82%', d: '0.4s' },
  { top: '-6%', left: '62%', d: '2.3s' },
];

function Text({ block, centered, highlights }) {
  const align = centered ? 'text-center' : 'text-left';

  switch (block.emphasis) {
    case 'shout':
      return (
        <p className={`font-display text-[#e7cd9b] leading-[1.1] tracking-tight [overflow-wrap:anywhere] ${align}`} style={{ fontSize: 'clamp(1.8rem, 6.4vw, 3.5rem)' }}>
          {block.text}
        </p>
      );
    case 'stars':
      return (
        <div className={`relative ${align}`}>
          {GLINTS.map((g, i) => (
            <span key={i} aria-hidden="true" className="glint absolute h-1.5 w-1.5 rounded-full bg-gold-bright shadow-[0_0_14px_3px_rgba(243,223,178,0.7)]" style={{ top: g.top, left: g.left, animationDelay: g.d }} />
          ))}
          <p className="font-display font-light italic leading-[1.12] [overflow-wrap:anywhere]" style={{ fontSize: 'clamp(1.8rem, 5.8vw, 3.3rem)' }}>
            <GradientText text={block.text} />
          </p>
        </div>
      );
    case 'aside':
      return <p className={`font-display text-base italic tracking-wide text-lavender/90 sm:text-lg ${align}`}>{block.text}</p>;
    case 'toast':
      return (
        <p className={`font-display italic leading-snug text-ivory [overflow-wrap:anywhere] ${align}`} style={{ fontSize: 'clamp(1.55rem, 4.6vw, 2.6rem)' }}>
          {highlight(block.text, highlights)}
        </p>
      );
    default:
      return (
        <p className={`whitespace-pre-wrap text-[1.0625rem] font-light leading-[2] text-ivory/90 sm:text-lg ${align}`}>
          {highlight(block.text, highlights)}
        </p>
      );
  }
}

function Block({ block, index, memory, side, highlights }) {
  const gap = tightBlocks.has(block.id) ? 'mt-6 sm:mt-8' : index === 0 ? '' : 'mt-[clamp(4.5rem,14vh,9rem)]';

  if (!memory) {
    return (
      <div className={`mx-auto max-w-xl ${gap}`}>
        <div data-reveal>
          <Text block={block} centered={Boolean(block.emphasis) || block.text.length <= 240} highlights={highlights} />
        </div>
      </div>
    );
  }

  const frameFirst = side === 'left';
  return (
    <div className={`grid items-center gap-10 md:grid-cols-2 md:gap-16 ${gap}`}>
      <div data-reveal className={`mx-auto w-full max-w-xl ${frameFirst ? 'md:order-2' : 'md:order-1'}`}>
        <Text block={block} centered={false} highlights={highlights} />
      </div>
      <div className={frameFirst ? 'md:order-1' : 'md:order-2'}>
        <MemoryFrame memory={memory} side={side} />
      </div>
    </div>
  );
}

export default function Letter({ blocks, highlights = [], lite, reduced }) {
  const root = useRef(null);
  const body = blocks.filter((b) => !b.finale);
  const finale = blocks.filter((b) => b.finale);

  useLayoutEffect(() => {
    if (reduced) return undefined;

    const ctx = gsap.context(() => {
      // text: fade up and blur into focus as it enters
      gsap.utils.toArray('[data-reveal]').forEach((el) =>
        gsap.fromTo(
          el,
          { opacity: 0, y: 34, filter: 'blur(10px)' },
          { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.3, ease: 'power3.out', clearProps: 'filter', scrollTrigger: { trigger: el, start: 'top 88%', once: true } }
        )
      );

      // photo frames swing in from the side with a little perspective
      gsap.utils.toArray('[data-frame]').forEach((el) => {
        const dir = el.dataset.side === 'left' ? -1 : 1;
        gsap.fromTo(
          el,
          { opacity: 0, y: 70, rotateY: dir * -24, scale: 0.93, transformPerspective: 1200 },
          { opacity: 1, y: 0, rotateY: 0, scale: 1, duration: 1.6, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } }
        );
      });

      // slow parallax drift while a frame crosses the screen
      gsap.utils.toArray('[data-parallax]').forEach((el) =>
        gsap.fromTo(el, { yPercent: 5 }, { yPercent: -5, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } })
      );

      gsap.fromTo('[data-hairline]', { scaleY: 0 }, { scaleY: 1, duration: 2.2, ease: 'power2.out', delay: 0.5, transformOrigin: 'top' });
    }, root);

    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    return () => ctx.revert();
  }, [blocks, reduced]);

  let frameCount = 0;

  return (
    <motion.div ref={root} className="relative z-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.8, delay: 0.1 }}>
      {/* quiet opening: a single gold line and a scroll cue */}
      <section className="flex min-h-[100svh] flex-col items-center justify-center gap-6">
        <div data-hairline className="h-28 w-px bg-gradient-to-b from-transparent via-gold/70 to-gold/10" />
        <span className="nudge text-[0.7rem] uppercase tracking-[0.5em] text-gold/70">scroll</span>
      </section>

      <div className="mx-auto w-full max-w-5xl px-6 pb-[22vh] sm:px-10">
        {body.map((block, i) => {
          const n = placements[block.id];
          const memory = n ? getMemory(n) : null;
          const side = memory ? (frameCount++ % 2 === 0 ? 'right' : 'left') : undefined;
          return <Block key={block.id} block={block} index={i} memory={memory} side={side} highlights={highlights} />;
        })}
      </div>

      <Finale lines={finale} lite={lite} reduced={reduced} />
    </motion.div>
  );
}
