import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight, FileText, Github, Link2, Maximize2, X } from 'lucide-react';
import { PROJECTS } from '../data/profile';
import ProjectArtwork from './ProjectArtwork';

/**
 * Single-step multi-order fluid motion equations (C2 continuous, zero overshoot jitter):
 * - Open: 5th-order Quintic Smootherstep (6u^5 - 15u^4 + 10u^3) blended with the exact
 *   2nd-order critically-damped spring envelope (1 - (1 + w*u)e^(-w*u)), w = 8.2.
 * - Close: 5th-order Quintic Smootherstep blended with 4th-order quartic deceleration (1 - (1 - u)^4).
 */
function evalMultiOrderOpen(u) {
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  const quintic = u * u * u * (u * (u * 6 - 15) + 10);
  const w = 8.2;
  const norm = 1 - (1 + w) * Math.exp(-w);
  const damped = (1 - (1 + w * u) * Math.exp(-w * u)) / norm;
  return 0.28 * quintic + 0.72 * damped;
}

function evalMultiOrderClose(u) {
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  const quintic = u * u * u * (u * (u * 6 - 15) + 10);
  const quartic = 1 - Math.pow(1 - u, 4);
  return 0.40 * quintic + 0.60 * quartic;
}

function computeLightboxTargetRect() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const padX = vw < 640 ? 10 : 28;
  const padTop = vw < 640 ? 48 : 26;
  const padBottom = vw < 640 ? 74 : 80;
  const availW = Math.max(240, Math.min(1560, vw - padX * 2));
  const availH = Math.max(160, Math.min(1040, vh - padTop - padBottom));
  const width = Math.min(availW, availH * 1.5);
  const height = width / 1.5;
  return {
    left: (vw - width) / 2,
    top: padTop + (availH - height) / 2,
    width,
    height,
  };
}

/**
 * johntorres.co-style Case Study view engineered for zero-flicker shared-element FLIP handoff:
 * - While `morphPending` is true, header/title/subtitle/sibling slides stay hidden (`opacity: 0`)
 *   and `[data-hero-target]` holds the exact pixel slot where the flying retained image lands.
 * - Once the floating image settles into `[data-hero-target]`, `morphPending` flips to false:
 *   the title, subtitle, sibling 3:2 gallery slides, metadata, narrative sections, and metrics
 *   stagger smoothly into view around the settled image.
 */
export default function ProjectCaseStudy({
  project,
  morphPending = false,
  heroMorphing = false,
  heroTargetRef,
  onBack,
  onSelectProject,
}) {
  const [galleryIdx, setGalleryIdx] = useState(0);
  const [slideStride, setSlideStride] = useState(800);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showShareToast, setShowShareToast] = useState(false);
  const [sharePulse, setSharePulse] = useState(false);
  const [lightbox, setLightbox] = useState({ mounted: false, open: false, idx: 0, target: null });
  const trackWrapRef = useRef(null);
  const slideFrameRefs = useRef([]);
  const lbBackdropRef = useRef(null);
  const lbStageRef = useRef(null);
  const lbHudRef = useRef(null);
  const lbCloseRef = useRef(null);
  const lbAnimRef = useRef({ raf: 0, progress: 0, origin: null, target: null, mode: 'idle' });
  const dragRef = useRef({ active: false, startX: 0, lastX: 0, startTime: 0 });
  const wheelLockRef = useRef(0);
  const shareToastTimerRef = useRef(0);
  const sharePulseTimerRef = useRef(0);
  const selfCopyingRef = useRef(false);

  const resetShareState = useCallback(() => {
    clearTimeout(shareToastTimerRef.current);
    clearTimeout(sharePulseTimerRef.current);
    setCopiedLink(false);
    setShowShareToast(false);
    setSharePulse(false);
  }, []);

  // Reset persistent copied indicator & close lightbox when switching to another Case Study
  useEffect(() => {
    resetShareState();
    setGalleryIdx(0);
    cancelAnimationFrame(lbAnimRef.current.raf);
    lbAnimRef.current = { raf: 0, progress: 0, origin: null, target: null, mode: 'idle' };
    setLightbox({ mounted: false, open: false, idx: 0, target: null });
    window.dispatchEvent(new CustomEvent('portfolio:lightbox-toggle', { detail: { open: false } }));
  }, [project.id, resetShareState]);

  const applyLightboxFrame = useCallback((p) => {
    const { origin, target } = lbAnimRef.current;
    const stage = lbStageRef.current;
    const backdrop = lbBackdropRef.current;
    const hud = lbHudRef.current;
    const closeBtn = lbCloseRef.current;
    if (!origin || !target || !stage) return;

    const ocx = origin.left + origin.width / 2;
    const ocy = origin.top + origin.height / 2;
    const tcx = target.left + target.width / 2;
    const tcy = target.top + target.height / 2;
    const dx = ocx - tcx;
    const dy = ocy - tcy;
    const sx = origin.width / target.width;
    const sy = origin.height / target.height;
    const tx = dx * (1 - p);
    const ty = dy * (1 - p);
    const csx = sx + (1 - sx) * p;
    const csy = sy + (1 - sy) * p;

    stage.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${csx.toFixed(4)}, ${csy.toFixed(4)})`;
    if (backdrop) backdrop.style.opacity = Math.max(0, Math.min(1, p)).toFixed(4);

    const hudP = Math.max(0, Math.min(1, (p - 0.56) / 0.44));
    if (hud) {
      hud.style.opacity = hudP.toFixed(4);
      hud.style.transform = `translate3d(-50%, ${((1 - hudP) * 12).toFixed(2)}px, 0)`;
    }
    if (closeBtn) {
      closeBtn.style.opacity = hudP.toFixed(4);
      closeBtn.style.transform = `scale(${(0.86 + 0.14 * hudP).toFixed(4)})`;
    }
  }, []);

  const openLightbox = useCallback((idx) => {
    const el = slideFrameRefs.current[idx];
    if (!el) return;
    const r = el.getBoundingClientRect();
    const target = computeLightboxTargetRect();
    cancelAnimationFrame(lbAnimRef.current.raf);
    lbAnimRef.current = {
      raf: 0,
      progress: 0,
      origin: { left: r.left, top: r.top, width: r.width, height: r.height },
      target,
      mode: 'open',
    };
    setGalleryIdx(idx);
    setLightbox({ mounted: true, open: true, idx, target });
    window.dispatchEvent(new CustomEvent('portfolio:lightbox-toggle', { detail: { open: true } }));
  }, []);

  const closeLightbox = useCallback(() => {
    if (!lightbox.mounted || lbAnimRef.current.mode === 'close') return;
    const activeIdx = lightbox.idx;
    const el = slideFrameRefs.current[activeIdx];
    if (el) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        lbAnimRef.current.origin = { left: r.left, top: r.top, width: r.width, height: r.height };
      }
    }
    cancelAnimationFrame(lbAnimRef.current.raf);
    lbAnimRef.current.mode = 'close';
    setLightbox((prev) => ({ ...prev, open: false }));

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      lbAnimRef.current.progress = 0;
      lbAnimRef.current.mode = 'idle';
      setLightbox({ mounted: false, open: false, idx: 0, target: null });
      window.dispatchEvent(new CustomEvent('portfolio:lightbox-toggle', { detail: { open: false } }));
      return;
    }

    const startP = lbAnimRef.current.progress;
    const duration = Math.max(170, Math.round(290 * Math.max(0.45, startP)));
    const t0 = performance.now();
    const tick = (now) => {
      const u = Math.min(1, (now - t0) / duration);
      const p = startP * (1 - evalMultiOrderClose(u));
      lbAnimRef.current.progress = p;
      applyLightboxFrame(p);
      if (u < 1) {
        lbAnimRef.current.raf = requestAnimationFrame(tick);
      } else {
        lbAnimRef.current.mode = 'idle';
        lbAnimRef.current.progress = 0;
        setLightbox({ mounted: false, open: false, idx: 0, target: null });
        window.dispatchEvent(new CustomEvent('portfolio:lightbox-toggle', { detail: { open: false } }));
      }
    };
    lbAnimRef.current.raf = requestAnimationFrame(tick);
  }, [lightbox.mounted, lightbox.idx, applyLightboxFrame]);

  // Run the single-step multi-order open animation right after mount (before first paint)
  useLayoutEffect(() => {
    if (!lightbox.mounted || !lightbox.open || lbAnimRef.current.mode !== 'open') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      lbAnimRef.current.progress = 1;
      applyLightboxFrame(1);
      return;
    }
    applyLightboxFrame(0);
    const duration = 380;
    const t0 = performance.now();
    const tick = (now) => {
      const u = Math.min(1, (now - t0) / duration);
      const p = evalMultiOrderOpen(u);
      lbAnimRef.current.progress = p;
      applyLightboxFrame(p);
      if (u < 1) {
        lbAnimRef.current.raf = requestAnimationFrame(tick);
      }
    };
    lbAnimRef.current.raf = requestAnimationFrame(tick);
  }, [lightbox.mounted, lightbox.open, applyLightboxFrame]);

  // Keep enlarged lightbox centered on resize & intercept Escape / Arrow keys while open
  useEffect(() => {
    if (!lightbox.mounted) return;
    const onResize = () => {
      const nextTarget = computeLightboxTargetRect();
      lbAnimRef.current.target = nextTarget;
      setLightbox((prev) => ({ ...prev, target: nextTarget }));
      requestAnimationFrame(() => applyLightboxFrame(lbAnimRef.current.progress));
    };
    const onKeyCapture = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        closeLightbox();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        e.stopImmediatePropagation();
        setLightbox((prev) => {
          const next = Math.min(slides.length - 1, prev.idx + 1);
          setGalleryIdx(next);
          return { ...prev, idx: next };
        });
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        e.stopImmediatePropagation();
        setLightbox((prev) => {
          const next = Math.max(0, prev.idx - 1);
          setGalleryIdx(next);
          return { ...prev, idx: next };
        });
      }
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKeyCapture, true);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyCapture, true);
    };
  }, [lightbox.mounted, slides.length, closeLightbox, applyLightboxFrame]);

  useEffect(
    () => () => {
      cancelAnimationFrame(lbAnimRef.current.raf);
      window.dispatchEvent(new CustomEvent('portfolio:lightbox-toggle', { detail: { open: false } }));
    },
    []
  );

  // Auto-reset persistent copied indicator on Ctrl+C / browser copy or any other site copy action (e.g. Copy email)
  useEffect(() => {
    const onBrowserCopy = () => {
      if (selfCopyingRef.current) return;
      resetShareState();
    };
    const onSiteClipboardChange = (e) => {
      if (e?.detail?.source === 'case-share') return;
      resetShareState();
    };
    document.addEventListener('copy', onBrowserCopy);
    window.addEventListener('portfolio:clipboard-changed', onSiteClipboardChange);
    return () => {
      document.removeEventListener('copy', onBrowserCopy);
      window.removeEventListener('portfolio:clipboard-changed', onSiteClipboardChange);
      clearTimeout(shareToastTimerRef.current);
      clearTimeout(sharePulseTimerRef.current);
    };
  }, [resetShareState]);

  useEffect(() => {
    const updateStride = () => {
      setSlideStride(Math.min(780, window.innerWidth * 0.86) + 20);
    };
    updateStride();
    window.addEventListener('resize', updateStride);
    return () => window.removeEventListener('resize', updateStride);
  }, []);

  const currentIdx = PROJECTS.findIndex((p) => p.id === project.id);
  const prevProject = PROJECTS[(currentIdx - 1 + PROJECTS.length) % PROJECTS.length];
  const nextProject = PROJECTS[(currentIdx + 1) % PROJECTS.length];
  const slides = project.galleryLabels || [];

  const scrollGalleryBy = useCallback(
    (delta) => {
      setGalleryIdx((prev) => Math.max(0, Math.min(slides.length - 1, prev + delta)));
    },
    [slides.length]
  );

  // Unified Case Study gallery navigation: Keyboard ArrowLeft/ArrowRight + Pointer/Touch Drag
  useEffect(() => {
    const onKey = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') scrollGalleryBy(1);
      else if (e.key === 'ArrowLeft') scrollGalleryBy(-1);
    };
    const onMove = (e) => {
      if (!dragRef.current.active) return;
      dragRef.current.lastX = e.clientX;
      setDragOffset(e.clientX - dragRef.current.startX);
    };
    const onUp = () => {
      if (!dragRef.current.active) return;
      const dx = dragRef.current.lastX - dragRef.current.startX;
      const dt = Math.max(1, performance.now() - dragRef.current.startTime);
      const vel = Math.abs(dx) / dt;
      dragRef.current.active = false;
      setIsDragging(false);
      setDragOffset(0);
      if (dx < -70 || (dx < -28 && vel > 0.32)) scrollGalleryBy(1);
      else if (dx > 70 || (dx > 28 && vel > 0.32)) scrollGalleryBy(-1);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [scrollGalleryBy]);

  const onGalleryPointerDown = (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    dragRef.current = { active: true, startX: e.clientX, lastX: e.clientX, startTime: performance.now() };
    setIsDragging(true);
  };

  // Native non-passive wheel listener so e.preventDefault() works cleanly without passive-listener warnings
  useEffect(() => {
    const el = trackWrapRef.current;
    if (!el) return;
    const handleWheel = (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 18) return;
      e.preventDefault();
      const now = performance.now();
      if (now - wheelLockRef.current < 440) return;
      wheelLockRef.current = now;
      scrollGalleryBy(e.deltaX > 0 ? 1 : -1);
    };
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [scrollGalleryBy]);

  const handleCopyShareLink = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#project/${project.id}`;
    selfCopyingRef.current = true;
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = shareUrl;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    } finally {
      setTimeout(() => {
        selfCopyingRef.current = false;
      }, 40);
    }
    setCopiedLink(true);
    setShowShareToast(true);
    setSharePulse(false);
    requestAnimationFrame(() => setSharePulse(true));
    clearTimeout(sharePulseTimerRef.current);
    sharePulseTimerRef.current = setTimeout(() => setSharePulse(false), 300);
    clearTimeout(shareToastTimerRef.current);
    shareToastTimerRef.current = setTimeout(() => setShowShareToast(false), 1800);
  };

  return (
    <article className="min-h-screen pt-28 pb-28 overflow-x-clip">
      {/* Top Bar + Editorial Title / Subtitle */}
      <div className="mx-auto max-w-[1280px] px-6 sm:px-10">
        <div
          className="mb-10 flex flex-wrap items-center justify-between gap-4 transition-all duration-[650ms] [transition-timing-function:cubic-bezier(0.165,0.84,0.44,1)]"
          style={{
            opacity: morphPending ? 0 : 1,
            transform: morphPending ? 'translateY(16px)' : 'translateY(0)',
          }}
        >
          <button
            type="button"
            onClick={onBack}
            className="group cs-back-btn"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
            <span>All Projects</span>
          </button>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <div className={`cs-share-wrap ${showShareToast ? 'is-toast-open' : ''}`}>
              <button
                type="button"
                onClick={handleCopyShareLink}
                aria-label={copiedLink ? 'Link in clipboard, click to copy again' : 'Copy project link'}
                className={`cs-share-btn ${copiedLink ? 'is-copied' : ''} ${sharePulse ? 'is-pulsing' : ''}`}
              >
                <span className="cs-share-icon cs-share-icon--link" aria-hidden="true">
                  <Link2 className="h-[15px] w-[15px]" />
                </span>
                <span className="cs-share-icon cs-share-icon--check" aria-hidden="true">
                  <Check className="h-[15px] w-[15px]" strokeWidth={2.3} />
                </span>
              </button>
              <span className="cs-share-toast" role="status" aria-live="polite">
                Link copied
              </span>
              <span className="cs-share-tip" aria-hidden="true">
                {copiedLink ? 'Link in clipboard · Click to copy again' : 'Copy link'}
              </span>
            </div>

            {project.paperUrl && (
              <a
                href={project.paperUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-ext-link"
              >
                <FileText aria-hidden="true" />
                <span className="inline-ext-label">Preprint PDF</span>
                <span className="inline-ext-arrow" aria-hidden="true">↗</span>
              </a>
            )}

            <a
              href={project.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="cs-repo-btn"
            >
              <Github className="h-[15px] w-[15px] opacity-85" aria-hidden="true" />
              <span>View Repository</span>
            </a>
          </div>
        </div>

        <header
          className="mb-12 transition-all duration-[700ms] [transition-timing-function:cubic-bezier(0.165,0.84,0.44,1)]"
          style={{
            opacity: morphPending ? 0 : 1,
            transform: morphPending ? 'translateY(22px)' : 'translateY(0)',
            transitionDelay: morphPending ? '0ms' : '60ms',
          }}
        >
          <p className="section-kicker inline-flex flex-wrap items-center gap-[0.55em] font-mono text-xs uppercase tracking-[0.2em] text-[#9EB2BE]">
            <span>Case Study {project.index}</span>
            <span aria-hidden="true" className="text-[#73766A]">·</span>
            <span>{project.category}</span>
          </p>
          <h1 className="mt-3 text-4xl sm:text-6xl lg:text-7xl font-bold tracking-[-0.035em] text-[#F4EDE2]">
            {project.title}
          </h1>
          <p className="mt-4 max-w-2xl text-lg sm:text-2xl text-[#F4EDE2]/65 leading-relaxed">
            {project.subtitle}
          </p>
        </header>
      </div>

      {/* Horizontal 3:2 Case-Study Showcase Gallery (drag/touch swipe + wheel + arrow keys!) */}
      <div
        ref={trackWrapRef}
        onPointerDown={onGalleryPointerDown}
        className={`relative w-full mb-16 select-none touch-pan-y ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        <div
          className="flex items-stretch gap-5"
          style={{
            paddingLeft: 'max(1.5rem, calc((100vw - 1280px) / 2 + 2.5rem))',
            paddingRight: 'max(1.5rem, calc((100vw - 1280px) / 2 + 2.5rem))',
            transform: `translate3d(${-galleryIdx * slideStride + dragOffset}px, 0, 0)`,
            transition: isDragging ? 'none' : 'transform 620ms cubic-bezier(0.19, 1, 0.22, 1)',
          }}
        >
          {slides.map((item, idx) => {
            const isHeroTarget = idx === 0;
            return (
              <div
                key={item.tag}
                className="shrink-0 w-[min(780px,86vw)] transition-all duration-[820ms] [transition-timing-function:cubic-bezier(0.165,0.84,0.44,1)]"
                style={{
                  opacity: isHeroTarget ? (heroMorphing ? 0 : 1) : morphPending ? 0 : 1,
                  transform: isHeroTarget
                    ? 'translateY(0)'
                    : morphPending
                    ? 'translateY(38px)'
                    : 'translateY(0)',
                  transitionDelay: isHeroTarget ? '0ms' : morphPending ? '0ms' : `${idx * 95}ms`,
                }}
              >
                <div
                  ref={(node) => {
                    slideFrameRefs.current[idx] = node;
                    if (isHeroTarget && heroTargetRef) {
                      if (typeof heroTargetRef === 'function') heroTargetRef(node);
                      else heroTargetRef.current = node;
                    }
                  }}
                  data-hero-target={isHeroTarget ? 'true' : undefined}
                  onDoubleClick={() => openLightbox(idx)}
                  style={{ opacity: lightbox.mounted && lightbox.idx === idx ? 0 : 1 }}
                  className="cs-slide-card-zoomable relative aspect-[3/2] w-full overflow-hidden rounded-[16px] border border-[#9EB2BE]/[0.16] bg-[#181a24] shadow-[0_22px_60px_rgba(8,9,14,0.45)] cursor-default"
                >
                  {item.image ? (
                    <>
                      <img
                        src={item.image}
                        alt={item.caption}
                        loading={idx === 0 ? 'eager' : 'lazy'}
                        draggable={false}
                        className="h-full w-full object-cover select-none"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-black/15"
                        style={{ boxShadow: 'inset 0 0 28px rgba(10, 11, 16, 0.22)' }}
                      />
                    </>
                  ) : (
                    <ProjectArtwork project={project} panelIndex={idx} />
                  )}
                  <span className="cs-zoom-hint" aria-hidden="true">
                    <Maximize2 className="h-3 w-3 text-[#9EB2BE]" />
                    <span>Double-click to enlarge</span>
                  </span>
                </div>
                <div
                  className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-1 transition-opacity duration-500"
                  style={{ opacity: morphPending ? 0 : 1 }}
                >
                  <span className="shrink-0 font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#9EB2BE]">
                    {item.tag}
                  </span>
                  <span className="min-w-0 max-w-full text-xs leading-snug text-[#F4EDE2]/65">
                    {item.caption}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Slide pagination dots + swipe/arrow controls */}
        <div
          className="mx-auto max-w-[1280px] px-6 sm:px-10 mt-5 flex items-center justify-between gap-4 transition-opacity duration-500"
          style={{ opacity: morphPending ? 0 : 1 }}
        >
          <div className="flex items-center gap-2">
            {slides.map((item, idx) => (
              <button
                key={item.tag}
                type="button"
                aria-label={`View slide ${idx + 1}: ${item.tag}`}
                onClick={() => setGalleryIdx(idx)}
                className={`shelf-dot h-1.5 rounded-full transition-[width,background-color,box-shadow] duration-300 ${
                  idx === galleryIdx
                    ? 'is-active w-7 bg-[#FED7A5] shadow-[0_0_12px_rgba(158,103,82,0.45)]'
                    : 'w-1.5 bg-[#73766A]/[0.55] hover:bg-[#73766A]/[0.92]'
                }`}
              />
            ))}
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              aria-label="Previous slide"
              disabled={galleryIdx === 0}
              onClick={() => scrollGalleryBy(-1)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#9EB2BE]/[0.22] bg-[#2D4354]/[0.50] text-[#F4EDE2] disabled:opacity-30 hover:bg-[rgba(104,76,73,0.76)] hover:border-[#FED7A5]/[0.62] hover:text-[#FED7A5] transition-[background-color,border-color,color,opacity] duration-[240ms]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              disabled={galleryIdx >= slides.length - 1}
              onClick={() => scrollGalleryBy(1)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#9EB2BE]/[0.22] bg-[#2D4354]/[0.50] text-[#F4EDE2] disabled:opacity-30 hover:bg-[rgba(104,76,73,0.76)] hover:border-[#FED7A5]/[0.62] hover:text-[#FED7A5] transition-[background-color,border-color,color,opacity] duration-[240ms]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Explanation Body — smoothly unravels after hero settles */}
      <div
        className="mx-auto max-w-[1280px] px-6 sm:px-10 transition-all duration-[800ms] [transition-timing-function:cubic-bezier(0.165,0.84,0.44,1)]"
        style={{
          opacity: morphPending ? 0 : 1,
          transform: morphPending ? 'translateY(32px)' : 'translateY(0)',
          transitionDelay: morphPending ? '0ms' : '140ms',
        }}
      >
        {/* 3-Column Metadata Row (Year | Domain | Stage) */}
        <div className="mb-16 grid grid-cols-1 gap-6 border-y border-[#9EB2BE]/[0.14] py-7 sm:grid-cols-3">
          <div>
            <p className="cs-meta-lbl font-mono text-[11px] uppercase tracking-[0.18em] text-[#A7ABA1]">
              Year
            </p>
            <p className="mt-1.5 text-base font-medium text-[#F4EDE2]">{project.year}</p>
          </div>
          <div>
            <p className="cs-meta-lbl font-mono text-[11px] uppercase tracking-[0.18em] text-[#A7ABA1]">
              Domain
            </p>
            <p className="mt-1.5 text-base font-medium text-[#F4EDE2]">{project.domain}</p>
          </div>
          <div>
            <p className="cs-meta-lbl font-mono text-[11px] uppercase tracking-[0.18em] text-[#A7ABA1]">
              Stage
            </p>
            <p className="mt-1.5 text-base font-medium text-[#F4EDE2]">{project.stage}</p>
          </div>
        </div>

        {/* Stack + Narrative Breakdown */}
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-6">
            <div>
              <p className="cs-meta-lbl font-mono text-[11px] uppercase tracking-[0.18em] text-[#A7ABA1]">
                Tech Stack
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="stack-pill rounded-full border border-[#9EB2BE]/20 bg-[#2D4354]/35 backdrop-blur-sm px-3 py-1 font-mono text-[11px] text-[#F4EDE2]/85"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {project.paperMeta && (
              <div className="rounded-2xl border border-[#9EB2BE]/[0.18] bg-[#1c1e28]/[0.82] p-5 space-y-3">
                <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#9EB2BE]">
                  {project.paperMeta.badge}
                </p>
                <p className="text-sm font-semibold leading-snug text-[#F4EDE2]">
                  {project.paperMeta.title}
                </p>
                <p className="text-xs leading-relaxed text-[#F4EDE2]/65">
                  {project.paperMeta.authors}
                </p>
                <p className="font-mono text-[11px] leading-relaxed text-[#A7ABA1]">
                  {project.paperMeta.affiliation}
                </p>
                {project.paperMeta.equation && (
                  <div className="rounded-xl border border-[#2D4354]/80 bg-[#13151e] px-3.5 py-2.5">
                    <p className="font-mono text-[11px] text-[#F4EDE2] break-words">
                      {project.paperMeta.equation}
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-[#A7ABA1]">
                      {project.paperMeta.equationNote}
                    </p>
                  </div>
                )}
                {project.paperUrl && (
                  <a
                    href={project.paperUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="group inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#9EB2BE] hover:text-[#FED7A5] transition-colors pt-1"
                  >
                    <span>Open Full Preprint PDF</span>
                    <span aria-hidden="true" className="inline-block transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">↗</span>
                  </a>
                )}
              </div>
            )}
          </div>

          <div className="space-y-12 lg:col-span-8">
            <p className="text-xl sm:text-2xl leading-relaxed text-[#F4EDE2]/[0.92] font-normal">
              {project.summary}
            </p>

            {project.sections.map((sec) => (
              <section
                key={sec.heading}
                className="space-y-3 border-t border-[#9EB2BE]/[0.14] pt-8"
              >
                <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[#F4EDE2]">
                  {sec.heading}
                </h2>
                <p className="text-[15.5px] leading-[1.82] text-[#F4EDE2]/70">
                  {sec.body}
                </p>
              </section>
            ))}
          </div>
        </div>

        {/* Highlights & Impact Grid */}
        <section className="mt-20 border-t border-[#9EB2BE]/[0.14] pt-12">
          <p className="section-kicker font-mono text-xs uppercase tracking-[0.2em] text-[#9EB2BE]">
            Highlights &amp; Impact
          </p>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {project.metrics.map((m) => (
              <div
                key={m.label}
                className="impact-card rounded-[18px] border border-[#9EB2BE]/[0.16] bg-[#1c1e28]/[0.82] p-5"
              >
                <p className="text-2xl sm:text-3xl font-bold tracking-tight text-[#FED7A5]">
                  {m.value}
                </p>
                <p className="mt-2 text-xs leading-snug text-[#F4EDE2]/65">
                  {m.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Publication Benchmark Tables (optional — rendered for Invigilate paper results) */}
        {project.tables?.length > 0 && (
          <section className="mt-20 border-t border-[#9EB2BE]/[0.14] pt-12 space-y-8">
            <div>
              <p className="section-kicker font-mono text-xs uppercase tracking-[0.2em] text-[#9EB2BE]">
                Experimental Results &amp; Benchmarks
              </p>
              <p className="mt-2 text-sm text-[#F4EDE2]/65">
                {project.tablesSubtitle ||
                  'Controlled evaluation protocols from the Invigilate research preprint across LFW (10-fold), custom 32 kHz audio, and consumer CUDA hardware.'}
              </p>
            </div>
            <div className="space-y-6">
              {project.tables.map((tbl) => (
                <div
                  key={tbl.id}
                  className="rounded-2xl border border-[#9EB2BE]/[0.16] bg-[#181a24]/[0.88] overflow-hidden"
                >
                  <div className="border-b border-[#9EB2BE]/[0.14] px-5 py-4">
                    <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#9EB2BE]">
                      {tbl.kicker}
                    </p>
                    <p className="mt-1 text-xs text-[#F4EDE2]/[0.62]">{tbl.caption}</p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left">
                      <thead>
                        <tr className="border-b border-[#9EB2BE]/[0.14] bg-[#20212B]/60">
                          {tbl.columns.map((col, ci) => (
                            <th
                              key={col}
                              className={`px-4 py-3 font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#A7ABA1] whitespace-nowrap ${
                                ci === 0 ? 'text-left' : 'text-right'
                              }`}
                            >
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {tbl.rows.map((row, ri) => (
                          <tr
                            key={ri}
                            className={`border-b border-[#9EB2BE]/10 last:border-b-0 ${
                              row.highlight ? 'bg-[#FED7A5]/[0.08]' : 'hover:bg-white/[0.02]'
                            }`}
                          >
                            {row.cells.map((cell, ci) => (
                              <td
                                key={ci}
                                className={`px-4 py-3 text-xs whitespace-nowrap ${
                                  ci === 0
                                    ? row.highlight
                                      ? 'font-semibold text-[#FED7A5]'
                                      : 'font-medium text-[#F4EDE2]/[0.88]'
                                    : row.highlight
                                    ? 'text-right font-mono font-semibold text-[#FED7A5]'
                                    : 'text-right font-mono text-[#F4EDE2]/[0.72]'
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Previous & Next Case Study Navigation Row */}
        <section className="mt-20 border-t border-[#9EB2BE]/[0.14] pt-12">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(250px,315px)_minmax(0,1fr)] md:items-stretch">
            {/* Compact Previous Case Study Card */}
            <div className="flex flex-col">
              <p className="cs-meta-lbl font-mono text-[11px] uppercase tracking-[0.18em] text-[#A7ABA1]">
                Previous Case Study
              </p>
              <button
                type="button"
                onClick={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  onSelectProject(prevProject, {
                    left: r.left,
                    top: r.top,
                    width: Math.min(r.width, 780),
                    height: Math.min(r.width, 780) * (2 / 3),
                  });
                }}
                className="group mt-4 flex flex-1 w-full items-center gap-4 rounded-3xl border border-[#9EB2BE]/[0.18] bg-[#1c1e28]/[0.82] backdrop-blur-md px-5 py-6 text-left transition-all duration-300 hover:border-[#FED7A5]/55 hover:bg-[#2D4354]/[0.58]"
              >
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#9EB2BE]/[0.26] text-[#F4EDE2] transition-all duration-300 group-hover:bg-[#FED7A5] group-hover:border-[#FED7A5] group-hover:text-[#20212B]">
                  <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
                </span>
                <div className="min-w-0">
                  <span className="block font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#9EB2BE]">
                    {prevProject.index} · Previous
                  </span>
                  <h3 className="mt-1.5 text-lg font-semibold tracking-tight text-[#F4EDE2] truncate">
                    {prevProject.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#F4EDE2]/[0.58] truncate">
                    {prevProject.category}
                  </p>
                </div>
              </button>
            </div>

            {/* Shifted Main Next Case Study Card */}
            <div className="flex flex-col">
              <p className="cs-meta-lbl font-mono text-[11px] uppercase tracking-[0.18em] text-[#A7ABA1]">
                Next Case Study
              </p>
              <button
                type="button"
                onClick={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  onSelectProject(nextProject, {
                    left: r.left,
                    top: r.top,
                    width: Math.min(r.width, 780),
                    height: Math.min(r.width, 780) * (2 / 3),
                  });
                }}
                className="group mt-4 flex flex-1 w-full flex-col sm:flex-row sm:items-center justify-between gap-6 rounded-3xl border border-[#9EB2BE]/[0.18] bg-[#1c1e28]/[0.82] backdrop-blur-md p-6 sm:px-8 sm:py-7 text-left transition-all duration-300 hover:border-[#FED7A5]/55 hover:bg-[#2D4354]/[0.58]"
              >
                <div className="min-w-0">
                  <span className="font-mono text-xs uppercase tracking-[0.16em] text-[#9EB2BE]">
                    {nextProject.index} · {nextProject.category}
                  </span>
                  <h3 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-[#F4EDE2]">
                    {nextProject.title}
                  </h3>
                  <p className="mt-1 text-sm text-[#F4EDE2]/65">{nextProject.subtitle}</p>
                </div>
                <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#9EB2BE]/[0.26] text-[#F4EDE2] transition-all duration-300 group-hover:bg-[#FED7A5] group-hover:border-[#FED7A5] group-hover:text-[#20212B]">
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Double-Click Enlarged Lightbox (Single-Step Multi-Order FLIP Morph) */}
      {lightbox.mounted && lightbox.target && slides[lightbox.idx] && (
        <div
          className="cs-lightbox-root"
          role="dialog"
          aria-modal="true"
          aria-label={`Enlarged view: ${slides[lightbox.idx].caption}`}
          onWheel={(e) => e.preventDefault()}
        >
          <div
            ref={lbBackdropRef}
            className="cs-lightbox-backdrop"
            style={{ opacity: 0 }}
            onClick={closeLightbox}
          />

          <button
            ref={lbCloseRef}
            type="button"
            className="cs-lightbox-close"
            style={{ opacity: 0 }}
            onClick={closeLightbox}
            aria-label="Close enlarged view"
          >
            <X className="h-4 w-4" />
          </button>

          <div
            ref={lbStageRef}
            className="cs-lightbox-stage"
            onDoubleClick={closeLightbox}
            style={{
              left: `${lightbox.target.left}px`,
              top: `${lightbox.target.top}px`,
              width: `${lightbox.target.width}px`,
              height: `${lightbox.target.height}px`,
            }}
          >
            {slides[lightbox.idx].image ? (
              <img
                src={slides[lightbox.idx].image}
                alt={slides[lightbox.idx].caption}
                draggable={false}
                className="h-full w-full object-cover select-none"
              />
            ) : (
              <ProjectArtwork project={project} panelIndex={lightbox.idx} />
            )}
          </div>

          <div ref={lbHudRef} className="cs-lightbox-hud" style={{ opacity: 0 }}>
            <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#9EB2BE] min-w-0 truncate sm:shrink-0 whitespace-nowrap">
              {String(lightbox.idx + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')} · {slides[lightbox.idx].tag}
            </span>
            <span className="hidden sm:inline min-w-0 text-xs text-[#F4EDE2]/[0.72] truncate whitespace-nowrap">
              {slides[lightbox.idx].caption}
            </span>
            {slides.length > 1 && (
              <div className="flex items-center gap-1.5 ml-auto shrink-0">
                <button
                  type="button"
                  className="cs-lightbox-nav"
                  disabled={lightbox.idx === 0}
                  onClick={() => {
                    const next = Math.max(0, lightbox.idx - 1);
                    setGalleryIdx(next);
                    setLightbox((prev) => ({ ...prev, idx: next }));
                  }}
                  aria-label="Previous enlarged slide"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  className="cs-lightbox-nav"
                  disabled={lightbox.idx >= slides.length - 1}
                  onClick={() => {
                    const next = Math.min(slides.length - 1, lightbox.idx + 1);
                    setGalleryIdx(next);
                    setLightbox((prev) => ({ ...prev, idx: next }));
                  }}
                  aria-label="Next enlarged slide"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </article>
  );
}
