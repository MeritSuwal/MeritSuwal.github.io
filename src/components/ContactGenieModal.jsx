import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Check, Loader2, X } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { buildContactModalSnapshot, drawGenieFrame } from '../utils/genieRenderer';

const FOCUSABLE_SEL =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

const OPEN_DURATION_MS = 540;
const CLOSE_DURATION_MS = 450;
const REDUCED_DURATION_MS = 180;

function normalizeRect(r) {
  if (!r) return null;
  return {
    left: r.left,
    top: r.top,
    right: r.left + r.width,
    bottom: r.top + r.height,
    width: r.width,
    height: r.height,
  };
}

function getLiveOriginRect(triggerRef, fallbackRect) {
  const el = triggerRef?.current;
  if (el && el.isConnected) {
    const r = el.getBoundingClientRect();
    // Guard against detached/zero-size nodes
    if (r.width > 0 && r.height > 0) {
      return normalizeRect(r);
    }
  }
  if (fallbackRect) return normalizeRect(fallbackRect);
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 900;
  return normalizeRect({ left: vw * 0.35, top: vh * 0.65, width: 150, height: 44 });
}

/**
 * Senior-grade macOS Dock Genie Contact Dialog:
 * - Re-measures live triggerRef on BOTH open and close (handles resizes cleanly).
 * - Measures actual resting dialog rect inside useLayoutEffect before first paint.
 * - Uses a 40-strip non-linear curved S-funnel canvas mesh (Option A) with automatic
 *   fromBelow flipping and interruptible rAF progress t in [0, 1].
 * - Syncs backdrop opacity/blur directly to t, triggers staggered form reveal at t >= 0.82,
 *   and unmounts strictly when rAF reaches t === 0 (zero hardcoded setTimeout races).
 * - Respects prefers-reduced-motion: reduce with a clean fast opacity fade.
 */
export default function ContactGenieModal({ open, triggerRef, fallbackRect, onClose }) {
  const [mounted, setMounted] = useState(false);
  const [interactive, setInteractive] = useState(false);
  const [contentReady, setContentReady] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    organization: '',
    services: '',
    message: '',
  });

  const dialogRef = useRef(null);
  const backdropRef = useRef(null);
  const canvasRef = useRef(null);
  const bodyRef = useRef(null);
  const firstInputRef = useRef(null);
  const prevFocusRef = useRef(null);
  const formRef = useRef(form);
  const submittedRef = useRef(submitted);

  useEffect(() => {
    formRef.current = form;
  }, [form]);

  useEffect(() => {
    submittedRef.current = submitted;
  }, [submitted]);

  // Interruptible animation controller state (stored in ref to avoid React re-renders per frame)
  const animRef = useRef({
    rafId: 0,
    t: 0,
    direction: 0, // 1 = opening, -1 = closing, 0 = idle
    lastNow: 0,
    origin: null,
    target: null,
    snapshot: null,
    staggerTriggered: false,
  });

  const stopAnim = useCallback(() => {
    if (animRef.current.rafId) {
      cancelAnimationFrame(animRef.current.rafId);
      animRef.current.rafId = 0;
    }
    animRef.current.lastNow = 0;
  }, []);

  // Mount immediately when open turns true; capture focus origin & clear previously submitted form
  useEffect(() => {
    if (open) {
      prevFocusRef.current = triggerRef?.current || document.activeElement;
      setMounted(true);
      setSubmitError('');
      setSubmitting(false);
      if (submittedRef.current) {
        setForm({ name: '', email: '', organization: '', services: '', message: '' });
      }
      setSubmitted(false);
    }
  }, [open, triggerRef]);

  // Auto-focus first input once Genie settles; restore focus to trigger button on unmount
  useEffect(() => {
    if (interactive && open && !submitted) {
      firstInputRef.current?.focus({ preventScroll: true });
    }
  }, [interactive, open, submitted]);

  useEffect(() => {
    if (!mounted && prevFocusRef.current) {
      const target = prevFocusRef.current;
      prevFocusRef.current = null;
      if (target && typeof target.focus === 'function' && target.isConnected) {
        target.focus({ preventScroll: true });
      }
    }
  }, [mounted]);

  // Run exact layout measurement + interruptible rAF Genie loop before first paint
  useLayoutEffect(() => {
    if (!mounted) return;

    const dialogEl = dialogRef.current;
    const backdropEl = backdropRef.current;
    const canvasEl = canvasRef.current;
    if (!dialogEl || !backdropEl) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const anim = animRef.current;

    // Re-measure live trigger button (Genie flight anchor).
    // Footer trigger (data-genie-anchor="top-center") rests horizontally centered & cleanly ABOVE the pill
    // so the Genie funnel emerges strictly upward from the pill's top-center point without dipping through it.
    const origin = getLiveOriginRect(triggerRef, fallbackRect);
    const forceTopCenter = triggerRef?.current?.dataset?.genieAnchor === 'top-center';
    anim.forceVertical = forceTopCenter;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (forceTopCenter && origin.top >= 320) {
      const dialogW = Math.min(540, vw - 32);
      const originCenterX = origin.left + origin.width / 2;
      const centeredLeft = Math.max(
        16,
        Math.min(vw - dialogW - 16, Math.round(originCenterX - dialogW / 2))
      );
      const liftGap = origin.top >= 640 ? 34 : 24;
      const availAbove = Math.max(280, Math.round(origin.top - liftGap - 16));
      dialogEl.style.position = 'fixed';
      dialogEl.style.width = `${dialogW}px`;
      dialogEl.style.left = `${centeredLeft}px`;
      dialogEl.style.top = 'auto';
      dialogEl.style.bottom = `${Math.round(vh - origin.top + liftGap)}px`;
      dialogEl.style.maxHeight = `${Math.min(720, availAbove)}px`;
    } else {
      dialogEl.style.position = '';
      dialogEl.style.width = '';
      dialogEl.style.left = '';
      dialogEl.style.top = '';
      dialogEl.style.bottom = '';
      dialogEl.style.maxHeight = '';
    }

    const target = normalizeRect(dialogEl.getBoundingClientRect());
    anim.origin = origin;
    anim.target = target;

    if (!reducedMotion) {
      // Rebuild crisp HiDPI snapshot with live form/submitted state (especially on close!)
      const snap = buildContactModalSnapshot(target.width, target.height, PROFILE.domain, {
        form: formRef.current,
        submitted: submittedRef.current,
        email: PROFILE.email,
      });
      anim.snapshot = snap;
    }

    stopAnim();

    if (open) {
      if (bodyRef.current) {
        bodyRef.current.scrollTop = 0;
        requestAnimationFrame(() => {
          if (bodyRef.current) bodyRef.current.scrollTop = 0;
        });
      }
      anim.direction = 1;
      anim.staggerTriggered = false;
      setInteractive(false);
      setContentReady(false);

      if (reducedMotion) {
        if (canvasEl) canvasEl.style.display = 'none';
        dialogEl.style.opacity = String(anim.t);
        dialogEl.style.pointerEvents = 'auto';
      } else {
        dialogEl.style.opacity = '0';
        dialogEl.style.pointerEvents = 'none';
        if (canvasEl) canvasEl.style.display = 'block';
      }
    } else {
      // Interrupt-safe close: starts from CURRENT anim.t without snapping dialogEl opacity to 0
      anim.direction = -1;
      setInteractive(false);
      setContentReady(false);
      dialogEl.style.pointerEvents = 'none';

      if (!reducedMotion && canvasEl) {
        canvasEl.style.display = 'block';
      }
    }

    const duration = reducedMotion
      ? REDUCED_DURATION_MS
      : open
      ? OPEN_DURATION_MS
      : CLOSE_DURATION_MS;

    const step = (now) => {
      const dt = anim.lastNow ? Math.min(48, Math.max(4, now - anim.lastNow)) : 16.67;
      anim.lastNow = now;

      anim.t = Math.max(0, Math.min(1, anim.t + (anim.direction * dt) / duration));
      const t = anim.t;

      // Sync backdrop opacity directly to t (physically linked to window emergence)
      const backdropEase = 1 - Math.pow(1 - t, 3);
      backdropEl.style.opacity = backdropEase.toFixed(4);

      if (reducedMotion) {
        dialogEl.style.opacity = backdropEase.toFixed(4);
      } else if (canvasEl) {
        // Trigger subtle staggered form entry at tail end of warp (~82%) once dialog shape is nearly settled
        if (anim.direction === 1 && t >= 0.82 && !anim.staggerTriggered) {
          anim.staggerTriggered = true;
          setContentReady(true);
        }

        // Symmetric cross-fade on BOTH open and close over t in [0.9, 1.0] (zero 1-frame snap!)
        if (t > 0.9) {
          const blend = (t - 0.9) / 0.1;
          dialogEl.style.opacity = blend.toFixed(4);
          drawGenieFrame(canvasEl, anim.snapshot, anim.origin, anim.target, t, 96, anim.forceVertical);
          canvasEl.style.opacity = (1 - blend).toFixed(4);
        } else {
          dialogEl.style.opacity = '0';
          canvasEl.style.opacity = '1';
          drawGenieFrame(canvasEl, anim.snapshot, anim.origin, anim.target, t, 96, anim.forceVertical);
        }
      }

      if (anim.direction === 1 && t >= 1) {
        anim.rafId = 0;
        anim.direction = 0;
        if (canvasEl) {
          const ctx = canvasEl.getContext('2d');
          ctx?.clearRect(0, 0, canvasEl.width, canvasEl.height);
          canvasEl.style.display = 'none';
        }
        dialogEl.style.opacity = '1';
        dialogEl.style.pointerEvents = 'auto';
        setInteractive(true);
        setContentReady(true);
        return;
      }

      if (anim.direction === -1 && t <= 0) {
        anim.rafId = 0;
        anim.direction = 0;
        if (canvasEl) {
          const ctx = canvasEl.getContext('2d');
          ctx?.clearRect(0, 0, canvasEl.width, canvasEl.height);
          canvasEl.style.display = 'none';
        }
        setMounted(false);
        return;
      }

      anim.rafId = requestAnimationFrame(step);
    };

    anim.rafId = requestAnimationFrame(step);
    return () => stopAnim();
  }, [open, mounted, triggerRef, fallbackRect, stopAnim]);

  // Escape closes cleanly + strict Tab / Shift+Tab focus trap inside the modal
  useEffect(() => {
    if (!mounted) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        onClose?.();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(dialogRef.current.querySelectorAll(FOCUSABLE_SEL)).filter(
          (el) => el.offsetParent !== null
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first || !dialogRef.current.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !dialogRef.current.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mounted, onClose]);

  if (!mounted) return null;

  const handleChange = (key) => (e) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = PROFILE.email;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    window.dispatchEvent(new CustomEvent('portfolio:clipboard-changed', { detail: { source: 'email' } }));
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const gmailComposeUrl = () => {
    const subject = encodeURIComponent(
      `Project Inquiry from ${form.name || 'Portfolio Visitor'}${form.organization ? ` (${form.organization})` : ''}`
    );
    const body = encodeURIComponent(
      `Name: ${form.name}\nEmail: ${form.email}\nOrganization: ${form.organization || 'N/A'}\nServices: ${form.services || 'N/A'}\n\nMessage:\n${form.message}`
    );
    return `https://mail.google.com/mail/?view=cm&to=${encodeURIComponent(PROFILE.email)}&su=${subject}&body=${body}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setSubmitError('');

    try {
      const res = await fetch(PROFILE.contactEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          organization: form.organization.trim() || 'N/A',
          services: form.services.trim() || 'N/A',
          message: form.message.trim(),
          _subject: `Portfolio Inquiry from ${form.name.trim()}`,
          _template: 'table',
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setSubmitted(true);
    } catch {
      setSubmitError('Could not send directly right now (offline or blocked). You can copy my email or open Gmail below.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="genie-contact-title"
      className="fixed inset-0 z-[130] flex items-center justify-center p-4 sm:p-6"
    >
      {/* Progress-Synced Frosted Backdrop */}
      <div
        ref={backdropRef}
        onClick={onClose}
        style={{ opacity: 0 }}
        className="fixed inset-0 bg-[#0d0e14]/[0.76] backdrop-blur-md"
      />

      {/* 40-Strip Non-Linear Curved Genie Warp Canvas (visible only during flight) */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 z-[15] h-full w-full pointer-events-none"
      />

      {/* Live Interactive Modal Dialog (centered in viewport, exact targetRect measured via dialogRef) */}
      <div
        ref={dialogRef}
        style={{ opacity: 0, pointerEvents: interactive ? 'auto' : 'none' }}
        className={`relative z-10 flex max-h-[min(88vh,780px)] w-full max-w-[540px] flex-col overflow-hidden rounded-[24px] border border-[#9EB2BE]/[0.22] bg-[#181922]/[0.98] text-[#F4EDE2] shadow-[0_36px_110px_rgba(6,7,12,0.78)] ${
          contentReady ? 'genie-ready' : ''
        }`}
      >
        {/* Top subtle slate-mist shimmer */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-px"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(158,178,190,0.42) 50%, transparent 100%)',
          }}
        />

        <div className="relative z-10 flex shrink-0 items-center justify-between gap-3 border-b border-[#9EB2BE]/[0.12] bg-[#181922]/[0.98] px-6 pt-4 pb-3 sm:px-8 sm:pt-4">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              aria-label="Minimize and close contact dialog"
              className="group flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full bg-[#9E6752] hover:bg-[#FED7A5] transition-colors"
              title="Close (Esc)"
            >
              <X className="h-2.5 w-2.5 text-[#181922] opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
            <span className="genie-head-domain min-w-0 truncate font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#A7ABA1]">
              <span className="hidden min-[420px]:inline">New Inquiry · </span>
              {PROFILE.domain}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close contact dialog"
            className="group inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#9EB2BE]/20 bg-[#20212B]/80 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F4EDE2]/75 hover:border-[#FED7A5]/55 hover:text-[#FED7A5] transition-all"
          >
            <span>Close</span>
            <X className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-90" />
          </button>
        </div>

        <div ref={bodyRef} className="genie-scroll flex-1 min-h-0 overflow-y-auto overscroll-contain px-6 pt-3.5 pb-5 sm:px-8 sm:pb-6">
          <h2
            id="genie-contact-title"
            className="genie-title text-[clamp(1.75rem,3.8vw,2.35rem)] font-medium leading-[1.04] tracking-[-0.03em] text-[#F4EDE2]"
          >
            Let’s start a{' '}
            <br />
            project{' '}
            <br />
            <span className="font-serif italic font-normal text-[#FED7A5]">together</span>
          </h2>

          {submitted ? (
            <div className="mt-6 rounded-2xl border border-[#9EB2BE]/[0.24] bg-[#2D4354]/[0.36] p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FED7A5] text-[#20212B]">
                <Check className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-xl font-semibold text-[#F4EDE2]">
                Message sent!
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#F4EDE2]/70">
                Thanks, <strong className="font-semibold text-[#F4EDE2]">{form.name || 'friend'}</strong> — your inquiry has been delivered to{' '}
                <strong className="text-[#FED7A5]">{PROFILE.email}</strong>. I’ll reply shortly.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="rounded-full border border-[#9EB2BE]/[0.26] px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#F4EDE2]/85 hover:border-[#FED7A5]/60 hover:text-[#FED7A5] transition-colors"
                >
                  Send Another
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full bg-[#FED7A5] px-5 py-2 text-xs font-semibold uppercase tracking-wider text-[#20212B] hover:bg-[#ffe4c0] transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-3.5">
              <label
                className="genie-stagger genie-row block border-t border-[#9EB2BE]/[0.14] py-2.5 px-2 -mx-2 rounded-lg"
                style={{ transitionDelay: '30ms' }}
              >
                <div className="flex items-start gap-5">
                  <span className="genie-row-num mt-0.5 font-mono text-[11px] text-[#A7ABA1] transition-colors">01</span>
                  <div className="flex-1">
                    <span className="genie-row-label block text-[14px] font-medium text-[#F4EDE2] transition-colors">
                      What’s your name?
                    </span>
                    <input
                      ref={firstInputRef}
                      type="text"
                      required
                      value={form.name}
                      onChange={handleChange('name')}
                      placeholder="John Doe *"
                      className="mt-1 w-full bg-transparent text-[14.5px] text-[#F4EDE2] placeholder:text-[#F4EDE2]/35 focus:outline-none"
                    />
                  </div>
                </div>
              </label>

              <label
                className="genie-stagger genie-row block border-t border-[#9EB2BE]/[0.14] py-2.5 px-2 -mx-2 rounded-lg"
                style={{ transitionDelay: '70ms' }}
              >
                <div className="flex items-start gap-5">
                  <span className="genie-row-num mt-0.5 font-mono text-[11px] text-[#A7ABA1] transition-colors">02</span>
                  <div className="flex-1">
                    <span className="genie-row-label block text-[14px] font-medium text-[#F4EDE2] transition-colors">
                      What’s your email?
                    </span>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={handleChange('email')}
                      placeholder="john@doe.com *"
                      className="mt-1 w-full bg-transparent text-[14.5px] text-[#F4EDE2] placeholder:text-[#F4EDE2]/35 focus:outline-none"
                    />
                  </div>
                </div>
              </label>

              <label
                className="genie-stagger genie-row block border-t border-[#9EB2BE]/[0.14] py-2.5 px-2 -mx-2 rounded-lg"
                style={{ transitionDelay: '110ms' }}
              >
                <div className="flex items-start gap-5">
                  <span className="genie-row-num mt-0.5 font-mono text-[11px] text-[#A7ABA1] transition-colors">03</span>
                  <div className="flex-1">
                    <span className="genie-row-label block text-[14px] font-medium text-[#F4EDE2] transition-colors">
                      What’s the name of your organization?
                    </span>
                    <input
                      type="text"
                      value={form.organization}
                      onChange={handleChange('organization')}
                      placeholder="John & Doe ®"
                      className="mt-1 w-full bg-transparent text-[14.5px] text-[#F4EDE2] placeholder:text-[#F4EDE2]/35 focus:outline-none"
                    />
                  </div>
                </div>
              </label>

              <label
                className="genie-stagger genie-row block border-t border-[#9EB2BE]/[0.14] py-2.5 px-2 -mx-2 rounded-lg"
                style={{ transitionDelay: '150ms' }}
              >
                <div className="flex items-start gap-5">
                  <span className="genie-row-num mt-0.5 font-mono text-[11px] text-[#A7ABA1] transition-colors">04</span>
                  <div className="flex-1">
                    <span className="genie-row-label block text-[14px] font-medium text-[#F4EDE2] transition-colors">
                      What services are you looking for?
                    </span>
                    <input
                      type="text"
                      value={form.services}
                      onChange={handleChange('services')}
                      placeholder="AI/ML Systems, Computer Vision, NLP ..."
                      className="mt-1 w-full bg-transparent text-[14.5px] text-[#F4EDE2] placeholder:text-[#F4EDE2]/35 focus:outline-none"
                    />
                  </div>
                </div>
              </label>

              <label
                className="genie-stagger genie-row block border-y border-[#9EB2BE]/[0.14] py-2.5 px-2 -mx-2 rounded-lg"
                style={{ transitionDelay: '190ms' }}
              >
                <div className="flex items-start gap-5">
                  <span className="genie-row-num mt-0.5 font-mono text-[11px] text-[#A7ABA1] transition-colors">05</span>
                  <div className="flex-1">
                    <span className="genie-row-label block text-[14px] font-medium text-[#F4EDE2] transition-colors">
                      Your message
                    </span>
                    <textarea
                      rows={2}
                      required
                      value={form.message}
                      onChange={handleChange('message')}
                      placeholder="Hello Merit, can you help me with ... *"
                      className="mt-1 w-full resize-none bg-transparent text-[14.5px] leading-relaxed text-[#F4EDE2] placeholder:text-[#F4EDE2]/35 focus:outline-none"
                    />
                  </div>
                </div>
              </label>

              {submitError && (
                <div className="mt-3 rounded-xl border border-[#9E6752]/60 bg-[#534145]/45 px-4 py-3 text-xs leading-relaxed text-[#F4EDE2]/90">
                  <p>{submitError}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <a
                      href={gmailComposeUrl()}
                      target="_blank"
                      rel="noreferrer"
                      className="font-mono text-[11px] uppercase tracking-wider text-[#FED7A5] underline underline-offset-4"
                    >
                      Open in Gmail ↗
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="font-mono text-[11px] uppercase tracking-wider text-[#F4EDE2]/80 hover:text-[#FED7A5]"
                    >
                      {copiedEmail ? 'Copied ✓' : 'Copy Email'}
                    </button>
                  </div>
                </div>
              )}

              <div
                className="genie-stagger mt-4 flex flex-wrap items-center justify-between gap-3"
                style={{ transitionDelay: '225ms' }}
              >
                <div className="flex items-center gap-2">
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="inline-flex items-center gap-1 font-mono text-xs text-[#F4EDE2]/55 hover:text-[#FED7A5] transition-colors"
                  >
                    {PROFILE.email}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy email address"
                    className={`copy-chip ${copiedEmail ? 'is-copied' : ''}`}
                  >
                    <span>{copiedEmail ? 'Copied ✓' : 'Copy'}</span>
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary px-6 py-2.5"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <span>Send Message</span>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
