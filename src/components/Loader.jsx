import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PROFILE } from '../data/profile';

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

function OdometerColumn({ digit, isLead }) {
  return (
    <span className={`odo-col transition-opacity duration-300 ${isLead ? 'opacity-20' : 'opacity-100'}`}>
      <span
        className="odo-reel"
        style={{
          transform: `translate3d(0, -${digit}em, 0)`,
        }}
      >
        {DIGITS.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </span>
    </span>
  );
}

export default function Loader({ visible, onComplete }) {
  const [progress, setProgress] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [phaseText, setPhaseText] = useState('INITIALIZING');

  useEffect(() => {
    if (!visible) return;

    setProgress(0);
    setElapsed(0);
    setPhaseText('LOADING');

    const totalDuration = 2250; // smooth, crisp ~2.25s cold boot
    const start = performance.now();
    let rafId;
    let doneTimeout;

    const tick = (now) => {
      const dt = now - start;
      const linear = Math.min(1, dt / totalDuration);
      // Slight organic easing curve like hmongouachon loader
      const eased =
        linear < 0.72
          ? (linear / 0.72) * 0.82
          : 0.82 + ((linear - 0.72) / 0.28) * 0.18;
      const pct = Math.min(100, Math.round(eased * 100));

      setProgress(pct);
      setElapsed(dt / 1000);

      if (pct >= 100) {
        setPhaseText('READY');
        doneTimeout = setTimeout(() => {
          onComplete?.();
        }, 420);
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(doneTimeout);
    };
  }, [visible, onComplete]);

  const padded = String(progress).padStart(3, '0');
  const d0 = Number(padded[0]);
  const d1 = Number(padded[1]);
  const d2 = Number(padded[2]);
  const modelsLoaded = String(Math.min(5, Math.round((progress / 100) * 5))).padStart(2, '0');

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            transition: { duration: 0.75, ease: [0.65, 0, 0.35, 1] },
          }}
          className="fixed inset-0 z-[90] flex flex-col justify-between bg-transparent text-[#F4EDE2] select-none overflow-hidden"
        >

          {/* Top-left tracked uppercase role label (hmongouachon / user screenshot 1 style) */}
          <div className="relative z-10 flex items-center justify-between px-6 pt-7 sm:px-10">
            <div className="overflow-hidden">
              <motion.p
                initial={{ y: '110%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 0.65, ease: [0.25, 0.46, 0.45, 0.94] }}
                className="text-[12px] sm:text-[13px] font-semibold uppercase tracking-[0.22em] text-[#FED7A5]"
              >
                {PROFILE.roleTitle}
              </motion.p>
            </div>
            <button
              type="button"
              onClick={onComplete}
              className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#ebe7df]/45 hover:text-[#ebe7df] transition-colors"
            >
              Skip [Esc]
            </button>
          </div>

          {/* Center 3-column rolling odometer + 25%-tick progress rail */}
          <div className="relative z-10 mx-auto w-[min(320px,78vw)] flex flex-col items-center gap-3.5">
            <div className="relative inline-flex items-baseline font-medium tracking-[-0.02em] tabular-nums text-[clamp(30px,3vw,44px)]">
              <OdometerColumn digit={d0} isLead={progress < 100} />
              <OdometerColumn digit={d1} isLead={progress < 10} />
              <OdometerColumn digit={d2} isLead={false} />
              <span className="ml-1 text-[0.42em] font-mono tracking-[0.08em] text-[#ebe7df]/60">
                %
              </span>
            </div>

            <div className="loader-rail w-full">
              <div
                className="h-full w-full bg-gradient-to-r from-[#9E6752] via-[#FED7A5] to-[#FED7A5] origin-left transition-transform duration-150 ease-out"
                style={{ transform: `scaleX(${progress / 100})` }}
              />
            </div>
          </div>

          {/* Bottom-left 3-row masked meta table (hmongouachon style) */}
          <div className="relative z-10 flex items-end justify-between px-6 pb-7 sm:px-10">
            <div className="space-y-1.5 font-mono text-[11px] sm:text-[12px] uppercase tracking-[0.16em] tabular-nums">
              <div className="overflow-hidden">
                <motion.div
                  initial={{ y: '110%' }}
                  animate={{ y: '0%' }}
                  transition={{ duration: 0.55, delay: 0.08, ease: [0.25, 0.46, 0.45, 0.94] }}
                  className="flex items-center gap-2.5"
                >
                  <span className="loader-dot inline-block shrink-0" />
                  <span className="text-[#ebe7df]">{phaseText}</span>
                  <span className="text-[#ebe7df]/50">— KATHMANDU</span>
                </motion.div>
              </div>

              <div className="overflow-hidden">
                <motion.div
                  initial={{ y: '110%' }}
                  animate={{ y: '0%' }}
                  transition={{ duration: 0.55, delay: 0.16, ease: [0.25, 0.46, 0.45, 0.94] }}
                  className="flex items-center gap-4 text-[#ebe7df]/60"
                >
                  <span className="w-20">MODULES</span>
                  <span className="text-[#ebe7df]">{modelsLoaded} / 05</span>
                </motion.div>
              </div>

              <div className="overflow-hidden">
                <motion.div
                  initial={{ y: '110%' }}
                  animate={{ y: '0%' }}
                  transition={{ duration: 0.55, delay: 0.24, ease: [0.25, 0.46, 0.45, 0.94] }}
                  className="flex items-center gap-4 text-[#ebe7df]/60"
                >
                  <span className="w-20">ELAPSED</span>
                  <span className="text-[#ebe7df]">{elapsed.toFixed(2).padStart(5, '0')} S</span>
                </motion.div>
              </div>
            </div>

            <div className="hidden sm:block font-mono text-[11px] tracking-[0.14em] text-[#ebe7df]/55">
              meritsuwal.com.np
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
