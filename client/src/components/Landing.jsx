import { useRef, useState } from 'react';
import { motion, useAnimationControls, useReducedMotion } from 'framer-motion';
import { LiteHeart } from './LiteScene';

const LINES = [['Happy', '2nd', 'Anniversary,'], ['My', 'Love']];

function EyeIcon({ off }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
      {off && <path d="M4 4l16 16" />}
    </svg>
  );
}

export default function Landing({ lite, onUnlock }) {
  const reduced = useReducedMotion();
  const shake = useAnimationControls();
  const inputRef = useRef(null);
  const [value, setValue] = useState('');
  const [reveal, setReveal] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | loading | wrong | limited | error | success
  const [msg, setMsg] = useState('');

  async function fail(kind, message) {
    setStatus(kind);
    setMsg(message);
    if (!reduced) shake.start({ x: [0, -10, 10, -7, 7, -3, 0], transition: { duration: 0.5 } });
    inputRef.current?.focus();
  }

  async function submit(e) {
    e.preventDefault();
    if (status === 'loading' || status === 'success') return;
    if (!value.trim()) return fail('wrong', 'Please enter the password.');

    setStatus('loading');
    setMsg('');
    const res = await onUnlock(value);
    if (res.ok) return setStatus('success');
    if (res.status === 429 || res.error === 'too_many_attempts')
      return fail('limited', res.message || 'Too many tries. Please wait a little while.');
    if (res.error === 'network') return fail('error', "Couldn't reach the server. Please try again.");
    return fail('wrong', res.message || "That's not quite it. Try again?");
  }

  const busy = status === 'loading' || status === 'success';

  return (
    <motion.main
      className="relative z-10 flex min-h-[100svh] flex-col items-center px-6 pb-[7svh] pt-[6svh] text-center"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: reduced ? 1 : 1.06, filter: reduced ? 'none' : 'blur(10px)' }}
      transition={{ duration: 1.1, ease: [0.4, 0, 0.2, 1] }}
    >
      {/* room for the 3D heart (rendered on the canvas behind) */}
      <div className="flex min-h-[26svh] flex-1 items-center justify-center">
        {lite && (
          <motion.div initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.6, delay: 0.2 }}>
            <LiteHeart className="w-44 sm:w-56" />
          </motion.div>
        )}
      </div>

      <h1 aria-label="Happy 2nd Anniversary, My Love" className="font-display font-light leading-[1.02] tracking-tight">
        {LINES.map((words, li) => (
          <span key={li} aria-hidden="true" className={`block ${li === 1 ? 'italic text-gold-gradient' : 'text-ivory'}`} style={{ fontSize: li === 0 ? 'clamp(2.1rem, 7.4vw, 5.2rem)' : 'clamp(2.9rem, 10.5vw, 7rem)' }}>
            {words.map((w, wi) => {
              const i = li * 3 + wi;
              return (
                <span key={w + wi} className="inline-block overflow-hidden pb-[0.12em] align-bottom">
                  <motion.span
                    className="inline-block pr-[0.22em]"
                    initial={reduced ? { opacity: 0 } : { y: '110%', opacity: 0, filter: 'blur(8px)' }}
                    animate={reduced ? { opacity: 1 } : { y: '0%', opacity: 1, filter: 'blur(0px)' }}
                    transition={{ delay: 0.5 + i * 0.16, duration: 1.2, ease: [0.2, 0.7, 0.1, 1] }}
                  >
                    {w}
                  </motion.span>
                </span>
              );
            })}
          </span>
        ))}
      </h1>

      <motion.div
        className="mt-9 w-full max-w-sm"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: reduced ? 0.2 : 1.9, duration: 1.1, ease: 'easeOut' }}
      >
        <p className="mb-5 font-display text-lg italic tracking-wide text-lavender/90">Something special awaits you...</p>

        <form onSubmit={submit} noValidate>
          <motion.div animate={shake} className="relative">
            <label htmlFor="pw" className="sr-only">
              Secret password
            </label>
            <input
              id="pw"
              ref={inputRef}
              type={reveal ? 'text' : 'password'}
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                if (status !== 'loading') {
                  setStatus('idle');
                  setMsg('');
                }
              }}
              placeholder="Enter the secret password"
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              disabled={busy}
              aria-invalid={status === 'wrong'}
              aria-describedby="pw-msg"
              className={`w-full rounded-full border bg-white/[0.06] px-12 py-4 text-center text-base tracking-wide text-ivory outline-none backdrop-blur-md transition placeholder:text-ivory/40 focus:ring-4 ${
                status === 'wrong' || status === 'limited' || status === 'error'
                  ? 'border-[#e9c9a0]/70 focus:border-[#e9c9a0] focus:ring-[#e9c9a0]/15'
                  : 'border-gold/30 focus:border-gold focus:ring-gold/15'
              }`}
            />
            <button
              type="button"
              onClick={() => setReveal((r) => !r)}
              aria-label={reveal ? 'Hide password' : 'Show password'}
              className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full p-1 text-ivory/45 transition hover:text-ivory/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
            >
              <EyeIcon off={reveal} />
            </button>
          </motion.div>

          <p id="pw-msg" role="status" aria-live="polite" className="mt-3 min-h-[1.25rem] text-sm text-[#e9c9a0]/90">
            {msg}
          </p>

          <button
            type="submit"
            disabled={busy}
            className="relative mt-3 flex w-full items-center justify-center gap-3 overflow-hidden rounded-full bg-gradient-to-b from-[#f3dfb2] to-[#c9a96e] px-6 py-4 text-[0.95rem] font-medium tracking-wide text-[#1a1304] shadow-[0_14px_44px_-12px_rgba(220,193,145,0.65)] transition hover:brightness-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold active:scale-[0.985] disabled:cursor-default disabled:opacity-80"
          >
            {status === 'loading' && (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#1a1304]/30 border-t-[#1a1304]" aria-hidden="true" />
            )}
            {status === 'success' ? 'Opening...' : 'Unlock My Letter'}
          </button>
        </form>
      </motion.div>
    </motion.main>
  );
}
