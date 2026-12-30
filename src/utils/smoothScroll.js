/**
 * Frame-rate-independent inertial smooth scroll controller matching namandoes.com's
 * measured Lenis physics: exponential decay with time constant tau = 270ms
 * (~0.06 lerp at 60Hz), horizontal swipe passthrough, native scrollbar sync,
 * and lock/unlock support for overlays/loaders.
 */
export function createSmoothScroll({ tau = 250, wheelMultiplier = 1.0 } = {}) {
  if (typeof window === 'undefined') {
    return { destroy() {}, setLocked() {}, scrollTo() {}, sync() {} };
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice =
    'ontouchstart' in window && navigator.maxTouchPoints > 0 && window.innerWidth < 900;

  if (reducedMotion || isTouchDevice) {
    return {
      destroy() {},
      setLocked() {},
      scrollTo(y) {
        window.scrollTo({ top: y, behavior: reducedMotion ? 'instant' : 'smooth' });
      },
      sync() {},
    };
  }

  let currentY = window.scrollY;
  let targetY = window.scrollY;
  let lastSetY = window.scrollY;
  let rafId = 0;
  let lastTime = 0;
  let locked = false;

  const html = document.documentElement;
  html.classList.add('smooth-scroll-active');

  const maxScroll = () =>
    Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

  const clamp = (val) => Math.max(0, Math.min(maxScroll(), val));

  const applyScroll = (y) => {
    lastSetY = y;
    window.scrollTo(0, y);
  };

  const stopLoop = () => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    lastTime = 0;
    html.classList.remove('is-damping-scroll');
  };

  const tick = (now) => {
    if (locked) {
      stopLoop();
      return;
    }

    const dt = lastTime ? Math.min(64, Math.max(4, now - lastTime)) : 16.67;
    lastTime = now;

    // Exact exponential damping: alpha = 1 - e^(-dt / tau)
    const alpha = 1 - Math.exp(-dt / tau);
    const diff = targetY - currentY;

    if (Math.abs(diff) < 0.45) {
      currentY = targetY;
      applyScroll(currentY);
      stopLoop();
      return;
    }

    currentY += diff * alpha;
    applyScroll(currentY);
    rafId = requestAnimationFrame(tick);
  };

  const startLoop = () => {
    if (!rafId && !locked) {
      html.classList.add('is-damping-scroll');
      lastTime = 0;
      rafId = requestAnimationFrame(tick);
    }
  };

  // Normalize wheel delta across mouse wheels & trackpads
  const normalizeWheelDelta = (e) => {
    let dy = e.deltaY;
    if (e.deltaMode === 1) dy *= 36; // DOM_DELTA_LINE
    else if (e.deltaMode === 2) dy *= window.innerHeight * 0.85; // DOM_DELTA_PAGE
    return Math.max(-420, Math.min(420, dy)) * wheelMultiplier;
  };

  const isScrollableOverlayTarget = (target, deltaY) => {
    let node = target;
    while (node && node !== document.body && node !== document.documentElement) {
      const style = window.getComputedStyle(node);
      if (
        (style.overflowY === 'auto' || style.overflowY === 'scroll') &&
        node.scrollHeight > node.clientHeight + 2
      ) {
        if (!locked) return true;
        // When locked (overlay open), allow scrolling ONLY while inside bounds so overscroll never leaks
        const atTop = node.scrollTop <= 0 && deltaY < 0;
        const atBottom = node.scrollTop + node.clientHeight >= node.scrollHeight - 1 && deltaY > 0;
        return !atTop && !atBottom;
      }
      node = node.parentElement;
    }
    return false;
  };

  const onWheel = (e) => {
    if (e.ctrlKey || e.metaKey) return;

    if (locked) {
      if (!isScrollableOverlayTarget(e.target, e.deltaY)) {
        e.preventDefault();
      }
      return;
    }

    // Allow horizontal trackpad swipes (e.g. projects carousel) to pass through natively
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

    // Allow inner scrollable overlays to scroll natively
    if (isScrollableOverlayTarget(e.target, e.deltaY)) return;

    e.preventDefault();
    if (!rafId) {
      currentY = window.scrollY;
      targetY = currentY;
    }
    targetY = clamp(targetY + normalizeWheelDelta(e));
    startLoop();
  };

  // Only resync if user genuinely dragged the native scrollbar / pressed PgUp/PgDn
  const onNativeScroll = () => {
    const sy = window.scrollY;
    if (Math.abs(sy - lastSetY) <= 4) return;
    if (rafId && Math.abs(sy - currentY) <= 12) return;
    stopLoop();
    currentY = sy;
    targetY = sy;
    lastSetY = sy;
  };

  const onResize = () => {
    targetY = clamp(targetY);
    currentY = clamp(currentY);
  };

  window.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('scroll', onNativeScroll, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });

  return {
    setLocked(nextLocked) {
      locked = Boolean(nextLocked);
      if (locked) {
        stopLoop();
      } else {
        currentY = window.scrollY;
        targetY = window.scrollY;
        lastSetY = window.scrollY;
      }
    },
    sync(y = window.scrollY) {
      stopLoop();
      currentY = y;
      targetY = y;
      lastSetY = y;
    },
    scrollTo(y, { immediate = false } = {}) {
      const dest = clamp(y);
      if (immediate) {
        stopLoop();
        currentY = dest;
        targetY = dest;
        applyScroll(dest);
        return;
      }
      currentY = window.scrollY;
      targetY = dest;
      startLoop();
    },
    destroy() {
      stopLoop();
      html.classList.remove('smooth-scroll-active', 'is-damping-scroll');
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scroll', onNativeScroll);
      window.removeEventListener('resize', onResize);
    },
  };
}
