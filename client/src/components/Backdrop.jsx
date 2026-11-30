import { motion } from 'framer-motion';

// Two gradient worlds that cross-fade: warm midnight for the landing screen,
// deep starry night for the letter.
export default function Backdrop({ night }) {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0" style={{ zIndex: 0 }}>
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(80% 60% at 50% 26%, rgba(220,193,145,0.15), transparent 60%), radial-gradient(90% 70% at 50% 112%, rgba(86,70,150,0.24), transparent 60%), linear-gradient(180deg, #0a1030 0%, #05060f 72%)',
        }}
      />
      <motion.div
        className="absolute inset-0"
        initial={false}
        animate={{ opacity: night ? 1 : 0 }}
        transition={{ duration: 2.4, ease: 'easeInOut' }}
        style={{
          background:
            'radial-gradient(60% 40% at 18% 18%, rgba(120,100,200,0.17), transparent 70%), radial-gradient(50% 40% at 86% 64%, rgba(220,193,145,0.07), transparent 70%), linear-gradient(180deg, #03040c 0%, #060a1c 55%, #03040a 100%)',
        }}
      />
      <div
        className="absolute inset-0"
        style={{ background: 'radial-gradient(120% 90% at 50% 50%, transparent 55%, rgba(0,0,0,0.55) 100%)' }}
      />
    </div>
  );
}
