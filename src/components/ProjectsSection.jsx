import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ChevronLeft, ChevronRight, LayoutGrid, Rows3 } from 'lucide-react';
import { PROJECTS } from '../data/profile';
import ProjectArtwork from './ProjectArtwork';
import { getFrostedThumbUrl } from '../utils/frostThumbRenderer';

const GAP = 40;

// Exact C∞ continuous cubic-bezier solver (eliminates the 2-step velocity kink of multi-segment WAAPI keyframes!)
function makeCubicBezier(x1, y1, x2, y2) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sampleX = (t) => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t) => ((ay * t + by) * t + cy) * t;
  const derivX = (t) => (3 * ax * t + 2 * bx) * t + cx;
  return (u) => {
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    let t = u;
    for (let i = 0; i < 6; i += 1) {
      const err = sampleX(t) - u;
      const d = derivX(t);
      if (Math.abs(err) < 1e-5 || Math.abs(d) < 1e-6) break;
      t -= err / d;
    }
    return sampleY(Math.max(0, Math.min(1, t)));
  };
}

const flightEase = makeCubicBezier(0.32, 0.08, 0.22, 1.0);
const emergeEase = makeCubicBezier(0.28, 0.08, 0.20, 1.0);

function buildContinuous3DFlightFrames(dx, dy, sx, sy, steps = 32) {
  const travelMag = Math.hypot(dx, dy);
  const arcLiftY = Math.min(46, Math.max(20, travelMag * 0.115));
  const arcSideX = Math.abs(dx) > 8 ? (dx > 0 ? 1 : -1) * Math.min(26, travelMag * 0.055) : 0;
  const ctrlX = dx * 0.5 + arcSideX;
  const ctrlY = dy * 0.5 - arcLiftY;
  const peakRotY = Math.max(-11, Math.min(11, -dx * 0.022));
  const frames = [];
  for (let k = 0; k <= steps; k += 1) {
    const u = k / steps;
    const p = flightEase(u);
    const inv = 1 - p;
    const x = inv * inv * dx + 2 * inv * p * ctrlX;
    const y = inv * inv * dy + 2 * inv * p * ctrlY;
    const bell = Math.sin(Math.PI * p);
    const lift = 1 + bell * 0.044;
    const csx = (sx + (1 - sx) * p) * lift;
    const csy = (sy + (1 - sy) * p) * lift;
    const rotX = bell * 9.5;
    const rotY = bell * peakRotY;
    frames.push({
      transform: `perspective(1100px) translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale(${csx.toFixed(4)}, ${csy.toFixed(4)})`,
      offset: u,
    });
  }
  return frames;
}

const EMERGE_3D_FRAMES = (() => {
  const steps = 28;
  const frames = [];
  for (let k = 0; k <= steps; k += 1) {
    const u = k / steps;
    const p = emergeEase(u);
    const inv = 1 - p;
    const y = inv * inv * 38;
    const s = 0.905 + 0.095 * p;
    const rotX = inv * 11.0;
    const op = Math.min(1, p / 0.38);
    frames.push({
      transform: `perspective(1100px) translate3d(0, ${y.toFixed(2)}px, 0) rotateX(${rotX.toFixed(2)}deg) scale(${s.toFixed(4)})`,
      opacity: Number(op.toFixed(4)),
      offset: u,
    });
  }
  return frames;
})();

export default function ProjectsSection({
  onSelectProject,
  activeIndex = 0,
  onActiveIndexChange,
  onMorphStateChange,
}) {
  const [viewMode, setViewMode] = useState('tiles'); // 'tiles' | 'grid'
  const [isMorphingLayout, setIsMorphingLayout] = useState(false);

  const N = PROJECTS.length;
  const extended = useMemo(() => [...PROJECTS, ...PROJECTS, ...PROJECTS], []);
  const [frostedThumbs, setFrostedThumbs] = useState(() => {
    const map = {};
    PROJECTS.forEach((p) => {
      map[p.id] = getFrostedThumbUrl(p);
    });
    return map;
  });

  useEffect(() => {
    let alive = true;
    PROJECTS.forEach((p) => {
      if (p.galleryLabels?.[0]?.image) {
        getFrostedThumbUrl(p, (id, bakedUrl) => {
          if (alive) setFrostedThumbs((prev) => ({ ...prev, [id]: bakedUrl }));
        });
      }
    });
    return () => {
      alive = false;
    };
  }, []);

  const [virtualIndex, setVirtualIndex] = useState(N + activeIndex);
  const [isAnimating, setIsAnimating] = useState(true);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  // Enlarged +10% from 720px -> 792px desktop showcase tiles
  const [metrics, setMetrics] = useState({ cardW: 792, inset: 115 });

  // True-cap translate3d + width sliding thumb for Tiles | Grid switch (matches #skills morph 1:1)
  const tilesBtnRef = useRef(null);
  const gridBtnRef = useRef(null);
  const [thumbGeom, setThumbGeom] = useState({ x: 0, width: 0, ready: false });

  // FLIP layout morph refs: maps project.id -> DOMRect captured right before viewMode switches
  const sectionRef = useRef(null);
  const firstRectsRef = useRef(null);
  const cardNodesRef = useRef(new Map());

  const dragState = useRef({
    active: false,
    startX: 0,
    lastX: 0,
    moved: false,
    startTime: 0,
  });
  const wheelLock = useRef(0);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const virtualIndexRef = useRef(virtualIndex);
  virtualIndexRef.current = virtualIndex;

  // Measure responsive card width (+10% larger: max 792px on desktop) & container inset
  useEffect(() => {
    const compute = () => {
      const vw = window.innerWidth;
      const cardW = Math.min(792, Math.round(vw * (vw < 768 ? 0.88 : 0.70)));
      const inset =
        vw < 768
          ? Math.round((vw - cardW) / 2)
          : Math.max(40, Math.round((vw - 1280) / 2 + 40));
      setMetrics({ cardW, inset });
    };
    compute();
    window.addEventListener('resize', compute);
    return () => window.removeEventListener('resize', compute);
  }, []);

  // Measure true-cap GPU thumb coordinates (translate3d + width — matches #skills thumb 1:1!)
  const measureSwitchThumb = useCallback((mode = viewMode, animate = false) => {
    const tBtn = tilesBtnRef.current;
    const gBtn = gridBtnRef.current;
    if (!tBtn || !gBtn) return;
    const activeBtn = mode === 'tiles' ? tBtn : gBtn;
    setThumbGeom((prev) => ({
      x: activeBtn.offsetLeft - tBtn.offsetLeft,
      width: activeBtn.offsetWidth || 0,
      ready: animate ? true : prev.ready,
    }));
  }, [viewMode]);

  useLayoutEffect(() => {
    measureSwitchThumb(viewMode, false);
  }, [viewMode, measureSwitchThumb]);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setThumbGeom((prev) => (prev.width > 0 ? { ...prev, ready: true } : prev));
    });
    const onResize = () => measureSwitchThumb(viewMode, false);
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, [viewMode, measureSwitchThumb]);

  const stride = metrics.cardW + GAP;
  const realIndex = ((virtualIndex % N) + N) % N;

  useEffect(() => {
    onActiveIndexChange?.(realIndex);
  }, [realIndex, onActiveIndexChange]);

  // Capture FIRST rects of every project card before switching Tiles <-> Grid
  const handleSwitchMode = useCallback(
    (nextMode) => {
      if (nextMode === viewMode) return;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      measureSwitchThumb(nextMode, true);

      if (!reduced && sectionRef.current) {
        const vw = window.innerWidth;
        const map = new Map();
        const nodes = sectionRef.current.querySelectorAll('[data-flip-id]');
        nodes.forEach((node) => {
          const id = node.getAttribute('data-flip-id');
          const r = node.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) return;
          const distFromCenter = Math.abs(r.left + r.width / 2 - vw / 2);
          const prev = map.get(id);
          if (!prev || distFromCenter < prev.dist) {
            map.set(id, { rect: r, dist: distFromCenter });
          }
        });
        firstRectsRef.current = map;
      } else {
        firstRectsRef.current = null;
      }

      setViewMode(nextMode);
    },
    [viewMode, measureSwitchThumb]
  );

  // 60fps Continuous 3D Bezier Frosted-Flight FLIP (center-pivoted 32-sample C∞ curve, zero 2-step kink!)
  useLayoutEffect(() => {
    const firstMap = firstRectsRef.current;
    if (!firstMap || !sectionRef.current) return;
    firstRectsRef.current = null;

    const vw = window.innerWidth;
    const targets = Array.from(sectionRef.current.querySelectorAll('[data-flip-id]'));

    const chosenById = new Map();
    targets.forEach((el) => {
      const id = el.getAttribute('data-flip-id');
      const r = el.getBoundingClientRect();
      const dist = Math.abs(r.left + r.width / 2 - vw / 2);
      const prev = chosenById.get(id);
      if (!prev || dist < prev.dist) {
        chosenById.set(id, { el, rect: r, dist });
      }
    });

    const ordered = Array.from(chosenById.entries()).sort((a, b) => a[1].dist - b[1].dist);
    if (ordered.length === 0) return;

    setIsMorphingLayout(true);
    onMorphStateChange?.(true);
    const activeAnims = [];
    const timers = [];
    let finishedCount = 0;
    let offscreenIdx = 0;
    let unfrostIdx = 0;

    // Immediate zero-hiccup un-frost right on flat 2D landing (identity transform -> zero 3D SVG re-raster!)
    const unfrostOnLand = (el, staggerMs) => {
      const reveal = () => {
        el.classList.remove('is-flight-frosted');
        el.classList.add('is-frost-hold');
        requestAnimationFrame(() => {
          el.classList.remove('is-frost-hold');
        });
      };
      if (staggerMs <= 0) reveal();
      else timers.push(setTimeout(reveal, staggerMs));
    };

    const markDone = (el, wasAnimated) => {
      el.classList.remove('is-lifted');
      el.style.transformOrigin = '';
      el.style.zIndex = '';
      el.style.willChange = '';
      if (wasAnimated) {
        unfrostOnLand(el, unfrostIdx === 1 ? 18 : 0);
        unfrostIdx += 1;
      } else {
        el.classList.remove('is-flight-frosted');
      }
      finishedCount += 1;
      if (finishedCount >= ordered.length) {
        setIsMorphingLayout(false);
        timers.push(setTimeout(() => onMorphStateChange?.(false), 270));
      }
    };

    const FLIGHT_MS = 560;
    const EMERGE_MS = 500;

    ordered.forEach(([id, { el, rect: last }], idx) => {
      const firstEntry = firstMap.get(id);
      if (!firstEntry) {
        markDone(el, false);
        return;
      }
      const first = firstEntry.rect;

      // Require >= 120px of visible width so edge slivers never catapult across center cards
      const visBefore = Math.min(first.right, vw) - Math.max(first.left, 0);
      const visAfter = Math.min(last.right, vw) - Math.max(last.left, 0);
      const wasVisible = visBefore >= 120;
      const willBeVisible = visAfter >= 120;

      if (!wasVisible && !willBeVisible) {
        markDone(el, false);
        return;
      }

      // Activate pre-baked 240x160 frosted UI thumbnail before first paint (card name remains crisp above it!)
      el.classList.add('is-flight-frosted');

      // Offscreen cards entering Grid rise smoothly along a continuous 3D depth arc
      if (!wasVisible && willBeVisible) {
        const delay = 25 + offscreenIdx * 32;
        offscreenIdx += 1;
        el.style.transformOrigin = 'center center';
        el.style.willChange = 'transform, opacity';
        const anim = el.animate(EMERGE_3D_FRAMES, {
          duration: EMERGE_MS,
          delay,
          easing: 'linear',
          fill: 'backwards',
        });
        anim.onfinish = () => markDone(el, true);
        activeAnims.push(anim);
        return;
      }

      // Visible cards sweep in ONE continuous C∞ 3D curved Bezier arc around geometric CENTER
      // Compensate for active slide's 1.05x parent scale so Grid -> Tiles lands sub-pixel exact!
      const slideWrap = el.closest('[data-slide-scale]');
      const pScale = slideWrap ? Number(slideWrap.getAttribute('data-slide-scale')) || 1 : 1;
      const dx = (first.left + first.width / 2 - (last.left + last.width / 2)) / pScale;
      const dy = (first.top + first.height / 2 - (last.top + last.height / 2)) / pScale;
      const sx = Math.max(0.35, Math.min(2.4, first.width / Math.max(1, last.width)));
      const sy = Math.max(0.35, Math.min(2.4, first.height / Math.max(1, last.height)));

      el.style.transformOrigin = 'center center';
      el.style.zIndex = String(30 + (ordered.length - idx));
      el.style.willChange = 'transform';

      timers.push(setTimeout(() => el.classList.add('is-lifted'), 20));
      timers.push(setTimeout(() => el.classList.remove('is-lifted'), 370));

      const anim = el.animate(buildContinuous3DFlightFrames(dx, dy, sx, sy, 32), {
        duration: FLIGHT_MS,
        easing: 'linear',
        fill: 'backwards',
      });

      anim.onfinish = () => markDone(el, true);
      activeAnims.push(anim);
    });

    if (finishedCount >= ordered.length) {
      setIsMorphingLayout(false);
      onMorphStateChange?.(false);
    }

    return () => {
      timers.forEach(clearTimeout);
      activeAnims.forEach((a) => a.cancel());
      targets.forEach((n) => {
        n.classList.remove('is-flight-frosted', 'is-frost-hold', 'is-lifted');
        n.style.transformOrigin = '';
        n.style.zIndex = '';
        n.style.willChange = '';
      });
      setIsMorphingLayout(false);
      onMorphStateChange?.(false);
    };
  }, [viewMode, onMorphStateChange]);

  // Synchronously rebase clone index (< N or >= 2*N) back into canonical middle copy [N..2*N-1]
  // with zero visual jump, zero child transition flicker, and mid-flight pixel preservation.
  const rebaseToMiddle = useCallback(
    (preserveMidFlight = false) => {
      const v = virtualIndexRef.current;
      if (v >= N && v < 2 * N) return v;
      const norm = N + (((v % N) + N) % N);
      const trackEl = trackRef.current;
      if (!trackEl) {
        virtualIndexRef.current = norm;
        setVirtualIndex(norm);
        return norm;
      }

      let rebasedTx = null;
      if (preserveMidFlight) {
        try {
          const curTx = new DOMMatrix(window.getComputedStyle(trackEl).transform).m41;
          if (Number.isFinite(curTx)) {
            rebasedTx = curTx - (norm - v) * stride;
          }
        } catch {}
      }

      trackEl.classList.add('shelf-track-rebasing');
      virtualIndexRef.current = norm;
      flushSync(() => {
        setVirtualIndex(norm);
      });
      if (rebasedTx !== null) {
        trackEl.style.transform = `translate3d(${rebasedTx.toFixed(2)}px, 0, 0)`;
      }
      void trackEl.offsetWidth;
      trackEl.classList.remove('shelf-track-rebasing');
      return norm;
    },
    [N, stride]
  );

  // Silent seamless loop normalization after CSS slide transition completes (ignore bubbled child transitions!)
  const handleTrackTransitionEnd = (e) => {
    if (e.target !== e.currentTarget || e.propertyName !== 'transform') return;
    const v = virtualIndexRef.current;
    if (v < N || v >= 2 * N) {
      rebaseToMiddle(false);
    }
  };

  const stepBy = useCallback(
    (delta) => {
      const base = rebaseToMiddle(true);
      const next = base + delta;
      virtualIndexRef.current = next;
      setIsAnimating(true);
      setVirtualIndex(next);
    },
    [rebaseToMiddle]
  );

  const jumpToReal = useCallback(
    (targetIdx) => {
      rebaseToMiddle(true);
      const next = N + targetIdx;
      virtualIndexRef.current = next;
      setIsAnimating(true);
      setVirtualIndex(next);
    },
    [N, rebaseToMiddle]
  );

  const onPointerDown = (e) => {
    if (viewMode !== 'tiles') return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    rebaseToMiddle(true);
    dragState.current = {
      active: true,
      startX: e.clientX,
      lastX: e.clientX,
      moved: false,
      startTime: performance.now(),
    };
    setIsDragging(true);
    setIsAnimating(false);
  };

  useEffect(() => {
    if (viewMode !== 'tiles') return;

    const handleMove = (e) => {
      if (!dragState.current.active) return;
      const dx = e.clientX - dragState.current.startX;
      dragState.current.lastX = e.clientX;
      if (Math.abs(dx) > 6) dragState.current.moved = true;
      setDragOffset(dx);
    };

    const handleUp = () => {
      if (!dragState.current.active) return;
      const dx = dragState.current.lastX - dragState.current.startX;
      const dt = Math.max(1, performance.now() - dragState.current.startTime);
      const velocity = Math.abs(dx) / dt;

      dragState.current.active = false;
      setIsDragging(false);
      setIsAnimating(true);
      setDragOffset(0);

      const threshold = Math.min(100, metrics.cardW * 0.16);
      if (dx < -threshold || (dx < -30 && velocity > 0.35)) {
        stepBy(1);
      } else if (dx > threshold || (dx > 30 && velocity > 0.35)) {
        stepBy(-1);
      }
    };

    const handleKey = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || document.activeElement?.closest('[role="tablist"]')) {
        return;
      }
      if (e.key === 'ArrowRight') stepBy(1);
      else if (e.key === 'ArrowLeft') stepBy(-1);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
      window.removeEventListener('keydown', handleKey);
    };
  }, [viewMode, metrics.cardW, stepBy]);

  // Native non-passive wheel listener so e.preventDefault() cleanly blocks browser swipe-back with zero console warnings
  useEffect(() => {
    if (viewMode !== 'tiles') return;
    const el = viewportRef.current;
    if (!el) return;
    const handleWheel = (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 18) return;
      e.preventDefault();
      const now = performance.now();
      if (now - wheelLock.current < 440) return;
      wheelLock.current = now;
      stepBy(e.deltaX > 0 ? 1 : -1);
    };
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [viewMode, stepBy]);

  const handleCardClick = (e, project) => {
    if (dragState.current.moved) {
      dragState.current.moved = false;
      return;
    }
    const mediaEl = e.currentTarget.querySelector('[data-card-media]');
    const rect = (mediaEl || e.currentTarget).getBoundingClientRect();
    onSelectProject?.(project, {
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
    });
  };

  const trackX = metrics.inset - virtualIndex * stride + dragOffset;

  const renderCard = (project, key, isGrid, isActiveTile = false) => (
    <article
      key={key}
      onClick={(e) => handleCardClick(e, project)}
      className={`showcase-card group relative w-full cursor-pointer ${isGrid ? 'projects-grid-card' : ''}`}
    >
      <div
        data-card-media
        data-flip-id={project.id}
        ref={(el) => {
          if (el) cardNodesRef.current.set(key, el);
          else cardNodesRef.current.delete(key);
        }}
        className={`flip-card-shell relative aspect-[3/2] w-full overflow-hidden rounded-[18px] border bg-[#181a24] transition-[transform,border-color,box-shadow] duration-[450ms] [transition-timing-function:cubic-bezier(0.19,1,0.22,1)] ${
          isActiveTile
            ? 'border-[#FED7A5]/[0.32] shadow-[0_28px_68px_rgba(6,7,12,0.58),0_0_0_1px_rgba(158,103,82,0.16)]'
            : 'border-[#9EB2BE]/[0.16] shadow-[0_22px_58px_rgba(8,9,14,0.46)]'
        } ${
          isMorphingLayout
            ? ''
            : 'group-hover:-translate-y-1.5 group-hover:scale-[1.022] group-hover:border-[#FED7A5]/[0.42] group-hover:shadow-[0_34px_78px_rgba(6,7,12,0.66)]'
        }`}
      >
        <div
          className="showcase-art-wrap h-full w-full rounded-[inherit] overflow-hidden transition-transform duration-[700ms] [transition-timing-function:cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.05]"
        >
          <ProjectArtwork project={project} panelIndex={0} />
        </div>

        {/* Pre-baked 360x240 soft-blurred UI thumbnail shown during flight (retains crisp card name!) */}
        <div
          className="showcase-flight-frost"
          aria-hidden="true"
          style={frostedThumbs[project.id] ? { '--frost-thumb': `url(${frostedThumbs[project.id]})` } : undefined}
        />

        <div
          className={`pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-start gap-1 text-left ${
            isGrid ? 'px-4 pt-12 pb-3.5 sm:px-5 sm:pt-16 sm:pb-4' : 'px-4 pt-10 pb-3.5 sm:px-6 sm:pt-20 sm:pb-7'
          }`}
          style={{
            background:
              'linear-gradient(to bottom, rgba(32, 33, 43, 0) 0%, rgba(24, 26, 36, 0.72) 48%, rgba(20, 21, 29, 0.96) 100%)',
          }}
        >
          <h3
            className={`font-medium tracking-[-0.015em] leading-[1.15] text-[#F4EDE2] ${
              isGrid ? 'text-[16px] sm:text-[17px]' : 'text-[16px] sm:text-[20px]'
            }`}
          >
            {project.title}
          </h3>
          <p className="inline-flex items-center gap-2 text-[12.5px] sm:text-[13.5px] font-normal tracking-[-0.01em] leading-[1.2] text-[#9EB2BE]">
            <span aria-hidden="true" className="h-[5px] w-[5px] shrink-0 rounded-full bg-[#9E6752]" />
            <span>{project.category}</span>
          </p>
        </div>

        {/* Whisper-level dim veil on unselected shelf tiles (clears on active, hover, or morph flight) */}
        {!isGrid && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 z-[25] rounded-[inherit] bg-[#08090e]/[0.06] transition-opacity duration-[420ms] ease-out ${
              isActiveTile || isMorphingLayout
                ? 'opacity-0'
                : 'opacity-100 group-hover:opacity-0'
            }`}
          />
        )}
      </div>
    </article>
  );

  return (
    <section ref={sectionRef} id="projects" className="projects-section-contain relative pt-20 pb-28 sm:pt-28 sm:pb-36 overflow-x-clip">
      {/* Header + Fluid Spring-Snapping Tiles | Grid Switch & Frost Toggle */}
      <div className="mx-auto max-w-[1360px] px-6 sm:px-10 mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="section-kicker inline-flex flex-wrap items-center gap-[0.55em] font-mono text-[12px] uppercase tracking-[0.2em]">
            <span className="text-[#9EB2BE]">Featured Projects</span>
            <span aria-hidden="true" className="text-[#73766A]">·</span>
            <span className="text-[#FED7A5] tabular-nums">
              {viewMode === 'tiles'
                ? `${String(realIndex + 1).padStart(2, '0')} — ${String(N).padStart(2, '0')}`
                : `ALL ${String(N).padStart(2, '0')}`}
            </span>
          </p>
          <h2 className="mt-2.5 text-3xl sm:text-5xl font-semibold tracking-[-0.03em] text-[#F4EDE2]">
            Applied AI &amp;{' '}
            <span className="font-serif italic font-normal tracking-[-0.01em] text-[#FED7A5]">
              Machine Learning
            </span>
          </h2>
          <p className="mt-2 max-w-xl text-[15px] text-[#F4EDE2]/[0.62]">
            Explore system architectures, model benchmarks, and end-to-end engineering deep dives.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Fluid Gradient-Morphing Tiles | Grid Segmented Switch (Champagne <-> Terracotta-Umber) */}
          <div
            role="tablist"
            aria-label="Project layout view"
            data-mode={viewMode}
            className="mode-switch relative inline-flex items-center rounded-full p-1"
          >
            <span
              aria-hidden="true"
              className={`mode-thumb-pill pointer-events-none absolute top-[4px] bottom-[4px] left-[4px] rounded-full will-change-[transform,width]${
                thumbGeom.ready ? ' is-ready' : ''
              }`}
              style={{
                width: thumbGeom.width > 0 ? `${thumbGeom.width}px` : '0px',
                opacity: thumbGeom.width > 0 ? 1 : 0,
                transform: `translate3d(${thumbGeom.x}px, 0, 0)`,
              }}
            />
            <button
              ref={tilesBtnRef}
              type="button"
              role="tab"
              aria-selected={viewMode === 'tiles'}
              onClick={() => handleSwitchMode('tiles')}
              className={`mode-btn relative z-10 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors duration-300 ${
                viewMode === 'tiles'
                  ? 'is-active text-[#F4EDE2] font-semibold'
                  : 'text-[#F4EDE2]/[0.68] hover:text-[#F4EDE2]'
              }`}
            >
              <Rows3 className="h-3.5 w-3.5" />
              Tiles
            </button>
            <button
              ref={gridBtnRef}
              type="button"
              role="tab"
              aria-selected={viewMode === 'grid'}
              onClick={() => handleSwitchMode('grid')}
              className={`mode-btn relative z-10 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors duration-300 ${
                viewMode === 'grid'
                  ? 'is-active text-[#F4EDE2] font-semibold'
                  : 'text-[#F4EDE2]/[0.68] hover:text-[#F4EDE2]'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Grid
            </button>
          </div>
        </div>
      </div>

      {/* Layout View: Infinite 720px Tiles Shelf vs 3-Column Editorial Grid */}
      <div className={isMorphingLayout ? 'is-flip-morphing' : ''}>
      {viewMode === 'tiles' ? (
        <>
          <div
            ref={viewportRef}
            onPointerDown={onPointerDown}
            className={`relative w-full pt-9 pb-12 select-none touch-pan-y ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            <div
              ref={trackRef}
              onTransitionEnd={handleTrackTransitionEnd}
              className="flex items-stretch will-change-transform"
              style={{
                transform: `translate3d(${trackX}px, 0, 0)`,
                transition: isAnimating
                  ? 'transform 680ms cubic-bezier(0.19, 1, 0.22, 1)'
                  : 'none',
              }}
            >
              {extended.map((project, idx) => {
                const isActiveTile = idx === virtualIndex;
                return (
                  <div
                    key={`${project.id}-${idx}`}
                    data-slide-scale={isActiveTile ? '1.05' : '1'}
                    style={{
                      width: `${metrics.cardW}px`,
                      marginRight: `${GAP}px`,
                      transform: isActiveTile ? 'scale(1.05)' : 'scale(1)',
                      opacity: isActiveTile ? 1 : 0.78,
                      zIndex: isActiveTile ? 5 : 1,
                      transformOrigin: 'center center',
                      transition: isAnimating
                        ? 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease'
                        : 'none',
                    }}
                    className="relative shrink-0 hover:!opacity-100"
                  >
                    {renderCard(project, `tile-${project.id}-${idx}`, false, isActiveTile)}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mx-auto max-w-[1360px] px-6 sm:px-10 mt-6 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {PROJECTS.map((proj, idx) => (
                <button
                  key={proj.id}
                  type="button"
                  aria-label={`Go to ${proj.title}`}
                  onClick={() => jumpToReal(idx)}
                  className={`shelf-dot h-1.5 rounded-full transition-[width,background-color,box-shadow] duration-300 ${
                    idx === realIndex
                      ? 'is-active w-7 bg-[#FED7A5] shadow-[0_0_12px_rgba(158,103,82,0.45)]'
                      : 'w-1.5 bg-[#73766A]/[0.55] hover:bg-[#73766A]/[0.92]'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Previous project"
                onClick={() => stepBy(-1)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#9EB2BE]/[0.22] bg-[#2D4354]/[0.50] text-[#F4EDE2] hover:bg-[rgba(104,76,73,0.76)] hover:border-[#FED7A5]/[0.62] hover:text-[#FED7A5] transition-[background-color,border-color,color,opacity] duration-[240ms]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next project"
                onClick={() => stepBy(1)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#9EB2BE]/[0.22] bg-[#2D4354]/[0.50] text-[#F4EDE2] hover:bg-[rgba(104,76,73,0.76)] hover:border-[#FED7A5]/[0.62] hover:text-[#FED7A5] transition-[background-color,border-color,color,opacity] duration-[240ms]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </>
      ) : (
        <div className="mx-auto max-w-[1360px] px-6 sm:px-10 py-2">
          <div className="projects-pyramid-grid">
            {PROJECTS.map((project) => renderCard(project, `grid-${project.id}`, true))}
          </div>
        </div>
      )}
      </div>
    </section>
  );
}
