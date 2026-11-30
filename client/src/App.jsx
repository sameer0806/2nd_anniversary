import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { detectCapability } from './utils/capability';
import { checkSession, fetchLetter, unlock } from './utils/api';
import { sceneState } from './state/sceneState';
import Backdrop from './components/Backdrop';
import Landing from './components/Landing';
import Letter from './components/Letter';
import ErrorBoundary from './components/ErrorBoundary';
import { LiteStars } from './components/LiteScene';

// three.js is heavy: load it after the first paint so the opening text appears instantly
const Scene = lazy(() => import('./components/Scene'));

export default function App() {
  const cap = useMemo(detectCapability, []);
  const [lite, setLite] = useState(cap.lite);
  const [phase, setPhase] = useState('checking'); // checking | locked | unlocking | letter
  const [letter, setLetter] = useState(null);

  const night = phase === 'unlocking' || phase === 'letter';

  // Resume straight into the letter if the signed session cookie is still valid.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (await checkSession()) {
        try {
          const data = await fetchLetter();
          if (cancelled) return;
          Object.assign(sceneState, { intro: 1, expand: 1, starsAlpha: 1, finale: 0 });
          setLetter(data);
          setPhase('letter');
          return;
        } catch {
          /* fall through to the password screen */
        }
      }
      if (cancelled) return;
      setPhase('locked');
      gsap.to(sceneState, { intro: 1, duration: cap.reduced ? 0.01 : 2.4, ease: 'power3.out', delay: 0.2 });
    })();
    return () => {
      cancelled = true;
    };
  }, [cap.reduced]);

  const beginUnlock = useCallback(() => {
    setPhase('unlocking');
    const dur = cap.reduced ? 0.8 : 2.8;
    const letterReq = fetchLetter(); // fetched while the cinematic plays

    const cinematic = new Promise((resolve) => {
      gsap
        .timeline({ onComplete: resolve })
        .to(sceneState, { expand: 1, duration: dur, ease: 'none' }, 0)
        .to(sceneState, { starsAlpha: 1, duration: dur * 0.9, ease: 'power1.inOut' }, 0.2);
    });

    Promise.all([letterReq, cinematic])
      .then(([data]) => {
        setLetter(data);
        setPhase('letter');
        window.scrollTo(0, 0);
      })
      .catch(() => {
        Object.assign(sceneState, { expand: 0, starsAlpha: 0.35 });
        setPhase('locked');
      });
  }, [cap.reduced]);

  const handleUnlock = useCallback(
    async (password) => {
      const res = await unlock(password);
      if (res.ok) beginUnlock();
      return res;
    },
    [beginUnlock]
  );

  return (
    <>
      <Backdrop night={night} />

      {lite ? (
        <LiteStars />
      ) : (
        phase !== 'checking' && (
          <ErrorBoundary onError={() => setLite(true)}>
            <Suspense fallback={null}>
              <Scene mobile={cap.mobile} onFail={() => setLite(true)} />
            </Suspense>
          </ErrorBoundary>
        )
      )}

      {/* soft golden flash as the heart opens up into the night sky */}
      <AnimatePresence>
        {phase === 'unlocking' && !cap.reduced && (
          <motion.div
            key="flash"
            aria-hidden="true"
            className="pointer-events-none fixed inset-0"
            style={{ zIndex: 5, background: 'radial-gradient(circle at 50% 42%, rgba(243,223,178,0.55), rgba(220,193,145,0.12) 40%, transparent 70%)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0, 0.9, 0] }}
            transition={{ duration: 2.6, times: [0, 0.35, 0.62, 1], ease: 'easeInOut' }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>{phase === 'locked' && <Landing key="landing" lite={lite} onUnlock={handleUnlock} />}</AnimatePresence>

      {phase === 'letter' && letter && <Letter key="letter" blocks={letter.blocks} highlights={letter.highlights} lite={lite} reduced={cap.reduced} />}
    </>
  );
}
