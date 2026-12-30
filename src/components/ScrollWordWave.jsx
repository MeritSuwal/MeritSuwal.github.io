import React, { useEffect, useRef } from 'react';

/**
 * Scroll-scrubbed per-word blur + rise reveal inspired by namandoes.com (.fw / .fw-w).
 * Continuously maps element viewport progress to CSS `--fw-r` (0 -> 1), while each word
 * computes its own staggered progress in pure CSS (zero React re-renders during scroll!).
 */
export default function ScrollWordWave({
  text,
  italicWords = [],
  className = '',
  as: Tag = 'h2',
  blurPx = 12,
}) {
  const ref = useRef(null);
  const words = text.split(' ');
  const maxDelay = Math.min(0.32, Math.max(0.14, words.length * 0.025));

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.style.setProperty('--fw-r', '1');
      return;
    }

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      // Finishes cleanly by 68% from top so even bottom-of-page footer headlines reach 100% crispness
      const startY = vh * 1.02;
      const endY = vh * 0.68;
      const progress = Math.max(0, Math.min(1, (startY - rect.top) / Math.max(1, startY - endY)));
      el.style.setProperty('--fw-r', progress.toFixed(4));
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <Tag
      ref={ref}
      className={`fw-wave ${className}`}
      style={{ '--fw-r': 0, '--fw-b': `${blurPx}px`, '--fw-y': '0.26em' }}
    >
      {words.map((word, idx) => {
        const delay = words.length > 1 ? (idx / (words.length - 1)) * maxDelay : 0;
        const clean = word.replace(/[.,]/g, '').toLowerCase();
        const isItalic = italicWords.includes(clean);
        return (
          <React.Fragment key={`${word}-${idx}`}>
            <span
              className={`fw-w ${isItalic ? 'font-serif italic font-normal text-[#FED7A5]' : ''}`}
              style={{ '--fw-d': delay.toFixed(4) }}
            >
              {word}
            </span>
            {idx < words.length - 1 ? ' ' : ''}
          </React.Fragment>
        );
      })}
    </Tag>
  );
}
