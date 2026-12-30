import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, FileText, Mail } from 'lucide-react';
import { GitHubBrandIcon, LinkedInBrandIcon } from './components/BrandIcons';
import Loader from './components/Loader';
import Navbar from './components/Navbar';
import AmbientCanvas from './components/AmbientCanvas';
import ProjectsSection from './components/ProjectsSection';
import SkillsSection from './components/SkillsSection';
import ProjectCaseStudy from './components/ProjectCaseStudy';
import ProjectArtwork from './components/ProjectArtwork';
import ScrollWordWave from './components/ScrollWordWave';
import ContactGenieModal from './components/ContactGenieModal';
import { createSmoothScroll } from './utils/smoothScroll';
import { PROFILE, PROJECTS } from './data/profile';

function getProjectFromHash() {
  if (typeof window === 'undefined') return null;
  const m = window.location.hash.match(/^#project\/([a-z0-9-]+)$/i);
  if (!m) return null;
  return PROJECTS.find((p) => p.id === m[1]) || null;
}

function shouldPlayInitialLoader() {
  if (typeof window === 'undefined') return true;
  if (getProjectFromHash()) return false;
  try {
    return sessionStorage.getItem('seenLoader') !== '1';
  } catch {
    return true;
  }
}

/**
 * Senior-grade 5-stage FLIP Shared-Element Morph:
 *   1. Capture clicked card rect -> pin floating GPU layer cleanly (caption & frost stripped).
 *   2. Fade backdrop veil in (180ms) to clear surrounding page UI.
 *   3. Expand floating image smoothly (~1.05x centered showcase breath) while mounting Case Study hidden at y=0.
 *   4. Measure destination [data-hero-target] rect and fly floating image directly into place (560ms expo-out).
 *   5. Fade veil away, hand off pixel-identically to Case Study hero slot, and unravel explanation content.
 */
export default function App() {
  const [loading, setLoading] = useState(() => shouldPlayInitialLoader());
  const [selectedProject, setSelectedProject] = useState(() => getProjectFromHash());
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [activeSection, setActiveSection] = useState('home');
  const [menuOpen, setMenuOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [projectsMorphing, setProjectsMorphing] = useState(false);
  const [contactModal, setContactModal] = useState({ open: false, originRect: null });
  const [copiedFooterEmail, setCopiedFooterEmail] = useState(false);

  // Shared-element FLIP morph state + fluid dusk route-curtain transition state
  const [morph, setMorph] = useState(null);
  const [routeVeil, setRouteVeil] = useState('idle'); // 'idle' | 'in' | 'out'
  const [pageStage, setPageStage] = useState('idle'); // 'idle' | 'leaving' | 'entering' | 'pulse'
  // morph shape: { project, rect, phase: 'cover' | 'expand' | 'fly' | 'settle' }
  const heroTargetRef = useRef(null);
  const contactTriggerRef = useRef(null);
  const timersRef = useRef([]);
  const routeTimersRef = useRef([]);
  const scrollerRef = useRef(null);

  // Initialize namandoes.com-grade inertial smooth scroll (tau = 250ms)
  useEffect(() => {
    const scroller = createSmoothScroll({ tau: 250, wheelMultiplier: 1.0 });
    scrollerRef.current = scroller;
    return () => {
      scroller.destroy();
      scrollerRef.current = null;
    };
  }, []);

  // Always start from top on fresh load / refresh
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
  }, []);

  // Hide scrollbar & lock at y=0 while loading screen is active
  useEffect(() => {
    document.documentElement.classList.toggle('is-loading', loading);
    document.body.classList.toggle('is-loading', loading);
    if (loading) {
      window.scrollTo(0, 0);
      scrollerRef.current?.sync(0);
    } else {
      window.scrollTo(0, 0);
      scrollerRef.current?.sync(0);
    }
  }, [loading]);

  useEffect(() => {
    const onLightboxToggle = (e) => setLightboxOpen(Boolean(e?.detail?.open));
    window.addEventListener('portfolio:lightbox-toggle', onLightboxToggle);
    return () => window.removeEventListener('portfolio:lightbox-toggle', onLightboxToggle);
  }, []);

  // Lock inertial scroll & hide body scrollbar during menu overlay, Contact modal, or Lightbox
  useEffect(() => {
    const overlayOpen = menuOpen || contactModal.open || lightboxOpen;
    const sbw = overlayOpen ? Math.max(0, window.innerWidth - document.documentElement.clientWidth) : 0;
    document.documentElement.classList.toggle('is-overlay-open', overlayOpen);
    document.body.classList.toggle('is-overlay-open', overlayOpen);
    document.body.style.paddingRight = overlayOpen && sbw > 0 ? `${sbw}px` : '';
    return () => {
      document.documentElement.classList.remove('is-overlay-open');
      document.body.classList.remove('is-overlay-open');
      document.body.style.paddingRight = '';
    };
  }, [menuOpen, contactModal.open, lightboxOpen]);

  // Lock inertial scroll during loader, open menu overlay, Genie contact modal, Lightbox, FLIP morph, or route curtain
  useEffect(() => {
    scrollerRef.current?.setLocked(
      loading ||
        menuOpen ||
        contactModal.open ||
        lightboxOpen ||
        routeVeil !== 'idle' ||
        Boolean(morph && morph.phase !== 'settle')
    );
  }, [loading, menuOpen, contactModal.open, lightboxOpen, routeVeil, morph]);

  const openContactModal = useCallback((e) => {
    const el = e?.currentTarget || null;
    contactTriggerRef.current = el;
    const rect = el?.getBoundingClientRect?.();
    setContactModal({
      open: true,
      originRect: rect
        ? { left: rect.left, top: rect.top, width: rect.width, height: rect.height }
        : null,
    });
  }, []);

  const closeContactModal = useCallback(() => {
    setContactModal((prev) => ({ ...prev, open: false }));
  }, []);

  const clearMorphTimers = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  };

  const handleLoaderDone = useCallback(() => {
    try {
      sessionStorage.setItem('seenLoader', '1');
    } catch {}
    setLoading(false);
  }, []);

  const handleCopyFooterEmail = useCallback(async () => {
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
    setCopiedFooterEmail(true);
    setTimeout(() => setCopiedFooterEmail(false), 2000);
  }, []);

  // Sync browser Back/Forward & direct #project/<id> deep links
  useEffect(() => {
    const syncFromHash = () => {
      const proj = getProjectFromHash();
      clearMorphTimers();
      setMorph(null);
      if (proj) {
        setLoading(false);
        setSelectedProject(proj);
        scrollerRef.current?.scrollTo(0, { immediate: true });
      } else {
        setSelectedProject(null);
      }
    };
    window.addEventListener('popstate', syncFromHash);
    window.addEventListener('hashchange', syncFromHash);
    return () => {
      window.removeEventListener('popstate', syncFromHash);
      window.removeEventListener('hashchange', syncFromHash);
    };
  }, []);

  // Direct 1-step GPU FLIP shared-element morph (Zero center-popup detour, pure translate3d + scale!)
  const handleOpenProject = useCallback((project, sourceRect) => {
    const nextHash = `#project/${project.id}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState({ projectId: project.id }, '', nextHash);
    }
    if (!sourceRect || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setSelectedProject(project);
      scrollerRef.current?.scrollTo(0, { immediate: true });
      return;
    }

    clearMorphTimers();

    // Immediately mount pending Case Study at y=0 and pin floating clone at exact sourceRect
    setSelectedProject(project);
    scrollerRef.current?.scrollTo(0, { immediate: true });
    setMorph({
      project,
      src: sourceRect,
      dest: sourceRect,
      transform: 'translate3d(0px, 0px, 0) scale(1, 1)',
      phase: 'init',
    });

    // Next frame: measure exact [data-hero-target] slot, invert into srcRect, then glide directly to (0,0,1,1)
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      const target = heroTargetRef.current;
      if (!target) {
        setMorph(null);
        return;
      }
      const d = target.getBoundingClientRect();
      const dest = { left: d.left, top: d.top, width: d.width, height: d.height };
      const dx = sourceRect.left - dest.left;
      const dy = sourceRect.top - dest.top;
      const sx = sourceRect.width / Math.max(dest.width, 1);
      const sy = sourceRect.height / Math.max(dest.height, 1);

      // Pin at destination box with inverse GPU transform matching exact clicked card position/size
      setMorph({
        project,
        src: sourceRect,
        dest,
        transform: `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${sx.toFixed(5)}, ${sy.toFixed(5)})`,
        phase: 'invert',
      });

      // Next paint: release into ONE continuous fluid GPU glide directly into the Case Study slot
      raf2 = requestAnimationFrame(() => {
        setMorph((prev) =>
          prev
            ? {
                ...prev,
                transform: 'translate3d(0px, 0px, 0) scale(1, 1)',
                phase: 'glide',
              }
            : null
        );
      });
    });

    // Reveal Case Study typography & sibling slides smoothly during the deceleration tail of the glide
    const tReveal = setTimeout(() => {
      setMorph((prev) => (prev ? { ...prev, phase: 'reveal' } : null));
    }, 260);

    // Pixel-exact handoff to real hero slot once glide lands
    const tSettle = setTimeout(() => {
      setMorph((prev) => (prev ? { ...prev, phase: 'settle' } : null));
    }, 590);

    // Unmount floating clone cleanly
    const tDone = setTimeout(() => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      setMorph(null);
    }, 730);

    timersRef.current = [tReveal, tSettle, tDone];
  }, []);

  const clearRouteTimers = () => {
    routeTimersRef.current.forEach(clearTimeout);
    routeTimersRef.current = [];
  };

  const runDuskRouteTransition = useCallback((onMidpoint) => {
    clearRouteTimers();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      onMidpoint();
      return;
    }
    setPageStage('leaving');
    setRouteVeil('in');

    const t1 = setTimeout(() => {
      onMidpoint();
      setPageStage('entering');
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setRouteVeil('out');
          setPageStage('idle');
        });
      });
    }, 275);

    const t2 = setTimeout(() => {
      setRouteVeil('idle');
    }, 800);

    routeTimersRef.current = [t1, t2];
  }, []);

  const getSectionScrollY = useCallback((sectionId) => {
    if (!sectionId || sectionId === 'top' || sectionId === 'home') return 0;
    const el = document.getElementById(sectionId);
    if (!el) return 0;
    // Trim 5% viewport top spacing on autoscroll to #projects so header + showcase frame cleanly
    const trim = sectionId === 'projects' ? Math.round(window.innerHeight * 0.05) : 0;
    return el.offsetTop + trim;
  }, []);

  const handleCloseProject = useCallback(() => {
    clearMorphTimers();
    setMorph(null);
    runDuskRouteTransition(() => {
      setSelectedProject(null);
      if (window.location.hash.startsWith('#project/')) {
        window.history.pushState({}, '', `${window.location.pathname}${window.location.search}#projects`);
      }
      requestAnimationFrame(() => {
        scrollerRef.current?.scrollTo(getSectionScrollY('projects'), { immediate: true });
      });
    });
  }, [runDuskRouteTransition, getSectionScrollY]);

  // Escape key handler
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (contactModal.open) closeContactModal();
        else if (loading) setLoading(false);
        else if (selectedProject) handleCloseProject();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [contactModal.open, closeContactModal, loading, selectedProject, handleCloseProject]);

  useEffect(
    () => () => {
      clearMorphTimers();
      clearRouteTimers();
    },
    []
  );

  // Track active section for menu indicator
  useEffect(() => {
    if (selectedProject) return;
    const ids = ['top', 'projects', 'skills', 'about', 'contact'];
    const onScroll = () => {
      const scrollMid = window.scrollY + window.innerHeight * 0.35;
      for (let i = ids.length - 1; i >= 0; i--) {
        const el = document.getElementById(ids[i]);
        if (el && el.offsetTop <= scrollMid) {
          setActiveSection(ids[i] === 'top' ? 'home' : ids[i]);
          break;
        }
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [selectedProject]);

  const handleNavigate = (sectionId) => {
    clearMorphTimers();
    setMorph(null);
    const isHomeTarget = sectionId === 'home' || sectionId === 'top';
    const needsCurtain = Boolean(selectedProject) || (isHomeTarget && window.scrollY > 40);

    if (needsCurtain) {
      runDuskRouteTransition(() => {
        setSelectedProject(null);
        setActiveSection(isHomeTarget ? 'home' : sectionId);
        if (window.location.hash.startsWith('#project/')) {
          window.history.pushState({}, '', `${window.location.pathname}${window.location.search}`);
        }
        requestAnimationFrame(() => {
          const targetId = isHomeTarget ? 'top' : sectionId;
          scrollerRef.current?.scrollTo(getSectionScrollY(targetId), { immediate: true });
        });
      });
      return;
    }

    if (isHomeTarget) {
      setActiveSection('home');
      setPageStage('pulse');
      clearRouteTimers();
      routeTimersRef.current = [setTimeout(() => setPageStage('idle'), 520)];
      return;
    }

    setActiveSection(sectionId);
    setTimeout(() => {
      scrollerRef.current?.scrollTo(getSectionScrollY(sectionId));
    }, 60);
  };

  const morphPending = Boolean(morph && (morph.phase === 'init' || morph.phase === 'invert' || morph.phase === 'glide'));
  const heroMorphing = Boolean(morph && morph.phase !== 'settle');

  return (
    <div id="top" className="relative min-h-screen bg-transparent text-[#F4EDE2]">
      {/* Live WebGL billowing satin silk — pauses during FLIP/Genie transitions so GPU stays locked at 60fps */}
      <AmbientCanvas
        loading={loading}
        paused={projectsMorphing || contactModal.open || Boolean(morph && morph.phase !== 'settle')}
      />

      {/* 1. hmongouachon.com-inspired Transparent Odometer Loading Screen over live silk */}
      <Loader visible={loading} onComplete={handleLoaderDone} />

      {/* macOS Genie-Effect Contact Dialog */}
      <ContactGenieModal
        open={contactModal.open}
        triggerRef={contactTriggerRef}
        fallbackRect={contactModal.originRect}
        onClose={closeContactModal}
      />

      {/* 2. namandoes.com-inspired Scroll-Morphing Navbar (NO freelance/roles pill) */}
      {!loading && (
        <div
          className="transition-opacity duration-200"
          style={{ opacity: morph && morph.phase !== 'settle' ? 0 : 1 }}
        >
          <Navbar
            activeSection={activeSection}
            onNavigate={handleNavigate}
            onReplayLoader={() => setLoading(true)}
            onMenuOpenChange={setMenuOpen}
            viewingProject={Boolean(selectedProject)}
            suspendScroll={projectsMorphing}
          />
        </div>
      )}

      {/* Shared-Element 1-Step GPU FLIP Morph Layer (Direct Fluid Glide -> Zero Center Popup!) */}
      {morph && (
        <>
          <div
            aria-hidden="true"
            className="fixed inset-0 z-[110] pointer-events-none bg-[#16171f]"
            style={{
              opacity:
                morph.phase === 'init' || morph.phase === 'invert'
                  ? 0.78
                  : morph.phase === 'glide'
                  ? 0.28
                  : 0,
              transition:
                morph.phase === 'init' || morph.phase === 'invert'
                  ? 'none'
                  : 'opacity 520ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          />
          <div
            aria-hidden="true"
            className="fixed z-[120] overflow-hidden rounded-[16px] border border-[#9EB2BE]/22 bg-[#181a24] shadow-[0_28px_80px_rgba(6,7,12,0.68)] pointer-events-none will-change-[transform,opacity]"
            style={{
              left: `${morph.dest.left}px`,
              top: `${morph.dest.top}px`,
              width: `${morph.dest.width}px`,
              height: `${morph.dest.height}px`,
              transformOrigin: 'top left',
              transform: morph.transform,
              opacity: morph.phase === 'settle' ? 0 : 1,
              transition:
                morph.phase === 'init' || morph.phase === 'invert'
                  ? 'none'
                  : morph.phase === 'settle'
                  ? 'opacity 130ms ease-out'
                  : 'transform 580ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <ProjectArtwork project={morph.project} panelIndex={0} />
          </div>
        </>
      )}

      {/* Editorial Dusk Silk Dissolve Route Transition (lightweight continuous glide) */}
      <div
        aria-hidden="true"
        className={`route-veil${routeVeil === 'in' ? ' is-in' : routeVeil === 'out' ? ' is-out' : ''}`}
      >
        <span className="route-veil-label">{PROFILE.domain}</span>
        <span className="route-veil-line" />
      </div>

      {/* Main Content / Case Study */}
      <div
        className={`relative z-10 page-stage-shell ${
          loading ? 'opacity-0 pointer-events-none' : 'opacity-100'
        } ${
          pageStage === 'leaving'
            ? 'is-leaving'
            : pageStage === 'entering'
            ? 'is-entering'
            : pageStage === 'pulse'
            ? 'is-pulse'
            : ''
        }`}
      >
        {selectedProject ? (
          <ProjectCaseStudy
            key={selectedProject.id}
            project={selectedProject}
            morphPending={morphPending}
            heroMorphing={heroMorphing}
            heroTargetRef={heroTargetRef}
            onBack={handleCloseProject}
            onSelectProject={handleOpenProject}
          />
        ) : (
          <main>
            {/* Hero Section — open background stays 100% crisp & unfrosted */}
            <section className="relative flex min-h-[92vh] flex-col justify-between overflow-hidden px-6 sm:px-10 pt-36 pb-14 mx-auto max-w-[1380px]">
              <div className="relative z-10 max-w-5xl pt-8 sm:pt-14">
                <div className="overflow-hidden">
                  <motion.p
                    initial={{ y: '110%' }}
                    animate={loading ? { y: '110%' } : { y: '0%' }}
                    transition={{ duration: 0.7, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                    className="hero-kicker font-mono text-xs sm:text-[13px] uppercase tracking-[0.22em] text-[#9EB2BE]"
                  >
                    {PROFILE.roleTitle} · {PROFILE.location}
                  </motion.p>
                </div>

                <h1 className="mt-6 text-[clamp(2.5rem,7vw,5.75rem)] font-bold leading-[1.03] tracking-[-0.035em] text-[#F4EDE2]">
                  {[
                    'Building intelligent',
                    'systems in Vision,',
                    'NLP & Deep Learning.',
                  ].map((line, i) => (
                    <span key={line} className="block overflow-hidden pb-1">
                      <motion.span
                        className="block"
                        initial={{ y: '115%' }}
                        animate={loading ? { y: '115%' } : { y: '0%' }}
                        transition={{
                          duration: 0.85,
                          delay: 0.16 + i * 0.1,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                      >
                        {i === 2 ? (
                          <>
                            NLP &amp;{' '}
                            <span className="font-serif italic font-normal text-[#FED7A5]">
                              Deep Learning.
                            </span>
                          </>
                        ) : (
                          line
                        )}
                      </motion.span>
                    </span>
                  ))}
                </h1>

                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={loading ? { opacity: 0, y: 20 } : { opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-8 max-w-2xl text-base sm:text-lg leading-relaxed text-[#F4EDE2]/70"
                >
                  I’m <strong className="font-semibold text-[#F4EDE2]">{PROFILE.fullName}</strong> — a Computer Engineer turning neural architectures into real-world applications, from multimodal exam proctoring to GPT-style Transformers from scratch.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={loading ? { opacity: 0, y: 18 } : { opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, delay: 0.62, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-10 flex flex-wrap items-center gap-3.5"
                >
                  <button
                    type="button"
                    onClick={() => handleNavigate('projects')}
                    className="btn-primary"
                  >
                    Explore Projects
                  </button>
                  <button
                    type="button"
                    onClick={openContactModal}
                    className="btn-secondary px-6 py-3 text-sm"
                  >
                    Get in Touch
                  </button>
                  <a
                    href={PROFILE.resumeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-ext-link ml-1 sm:ml-2 text-sm"
                  >
                    <FileText aria-hidden="true" />
                    <span className="inline-ext-label">View Resume</span>
                    <span className="inline-ext-arrow" aria-hidden="true">↗</span>
                  </a>
                </motion.div>
              </div>

              {/* Bottom Hero Meta Strip */}
              <div className="hero-meta relative z-10 mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-[#9EB2BE]/14 pt-6 font-mono text-[11px] uppercase tracking-[0.18em] text-[#F4EDE2]/50">
                <span>Computer Vision · NLP · Deep Learning</span>
                <span className="normal-case tracking-[0.14em]">{PROFILE.domain}</span>
              </div>
            </section>

            {/* 3. johntorres.co-style Infinite Horizontal 3:2 Projects Showcase */}
            <ProjectsSection
              activeIndex={carouselIndex}
              onActiveIndexChange={setCarouselIndex}
              onSelectProject={handleOpenProject}
              onMorphStateChange={setProjectsMorphing}
            />

            {/* 4. Interactive Technical Stack & Frameworks Matrix (01–05 GPU Spotlight) */}
            <SkillsSection />

            {/* About & Core AI/ML + .NET 8 Engineering Capabilities */}
            <section
              id="about"
              className="mx-auto max-w-[1380px] border-t border-[#9EB2BE]/14 px-6 sm:px-10 py-24 sm:py-32"
            >
              <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
                <div className="lg:col-span-5 flex flex-col">
                  <p className="section-kicker font-mono text-xs uppercase tracking-[0.2em] text-[#9EB2BE]">
                    About Me
                  </p>
                  <ScrollWordWave
                    text="From neural models to production systems."
                    className="mt-3 text-3xl sm:text-5xl font-semibold tracking-[-0.03em] text-[#F4EDE2]"
                    blurPx={10}
                  />
                  <p className="mt-6 text-[15.5px] leading-[1.8] text-[#F4EDE2]/72">
                    {PROFILE.bio}
                  </p>

                  {/* Education Card (B.E. + NEB +2 with scores) */}
                  <div className="edu-card mt-8 p-5">
                    <p className="cs-meta-lbl font-mono text-[11px] uppercase tracking-[0.16em] text-[#A7ABA1]">
                      Education
                    </p>
                    <div className="mt-3.5 space-y-4">
                      {PROFILE.education.map((edu, i) => (
                        <div
                          key={edu.degree}
                          className={i > 0 ? 'border-t border-[#9EB2BE]/12 pt-3.5' : ''}
                        >
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <p className="edu-degree text-sm font-semibold text-[#F4EDE2]">{edu.degree}</p>
                            <span className="edu-badge px-2.5 py-0.5 font-mono text-[10.5px]">
                              {edu.score}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#F4EDE2]/68">
                            {edu.institution} ·{' '}
                            <span className="font-mono text-[#F4EDE2]/56">{edu.period}</span>
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right Column: Balanced 2x2 Capability Grid + Symmetric 2-Column Focus Strip */}
                <div className="lg:col-span-7 flex flex-col gap-5">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    {PROFILE.focusAreas.map((area, idx) => {
                      const variant = ['slate', 'umber', 'sage', 'copper'][idx] || 'slate';
                      return (
                        <div
                          key={area.title}
                          className={`focus-card focus-card--${variant} p-6`}
                        >
                          <h3 className="font-mono text-xs uppercase tracking-[0.15em] text-[#F4EDE2]/[0.92]">
                            {area.title}
                          </h3>
                          <ul className="mt-4 space-y-2.5 text-[13.5px] leading-relaxed text-[#F4EDE2]/88">
                            {area.items.map((item) => (
                              <li key={item} className="flex items-start gap-2.5">
                                <span className="focus-dot mt-2 h-1.5 w-1.5 shrink-0 rounded-full" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                    })}
                  </div>

                  {/* Symmetric 2-Column Focus Strip (redundant B.E. card removed) */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {PROFILE.highlights.map((item, idx) => (
                      <div
                        key={item.label}
                        className={`proof-card proof-card--${idx === 0 ? 'slate' : 'copper'} px-4 py-3.5`}
                      >
                        <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#F4EDE2]">
                          {item.label}
                        </p>
                        <p className="mt-1 text-xs leading-snug text-[#F4EDE2]/74">
                          {item.value}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Contact Footer — clean uninterrupted silk canvas behind it */}
            <footer
              id="contact"
              className="relative overflow-hidden border-t border-[#9EB2BE]/14"
            >
              <div className="relative z-10 mx-auto max-w-[1380px] px-6 sm:px-10 py-24">
              <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
                <div className="max-w-2xl">
                  <p className="section-kicker font-mono text-xs uppercase tracking-[0.2em] text-[#9EB2BE]">
                    Get in Touch
                  </p>
                  <ScrollWordWave
                    text="Let’s build something intelligent together."
                    italicWords={['intelligent']}
                    className="mt-3 font-serif text-4xl sm:text-6xl text-[#F4EDE2]"
                    blurPx={14}
                  />
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <a
                      href={`mailto:${PROFILE.email}`}
                      className="inline-flex items-center gap-2 font-mono text-sm sm:text-base text-[#F4EDE2]/85 hover:text-[#FED7A5] transition-colors"
                    >
                      <Mail className="h-4 w-4 text-[#9E6752]" />
                      {PROFILE.email}
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyFooterEmail}
                      aria-label="Copy email address"
                      className={`copy-chip ${copiedFooterEmail ? 'is-copied' : ''}`}
                    >
                      {copiedFooterEmail ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      <span>{copiedFooterEmail ? 'Copied ✓' : 'Copy'}</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                  <button
                    type="button"
                    data-genie-anchor="top-center"
                    onClick={openContactModal}
                    className="btn-primary px-5 py-2.5 text-[13px]"
                  >
                    Get in Touch
                  </button>
                  <a
                    href={PROFILE.resumeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-ext-link"
                  >
                    <FileText aria-hidden="true" />
                    <span className="inline-ext-label">View Resume</span>
                    <span className="inline-ext-arrow" aria-hidden="true">↗</span>
                  </a>
                  <a
                    href={PROFILE.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-ext-link"
                  >
                    <GitHubBrandIcon />
                    <span className="inline-ext-label">GitHub</span>
                  </a>
                  <a
                    href={PROFILE.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-ext-link"
                  >
                    <LinkedInBrandIcon />
                    <span className="inline-ext-label">LinkedIn</span>
                  </a>
                </div>
              </div>

              <div className="mt-14 grid grid-cols-2 sm:grid-cols-3 items-center gap-y-3 gap-x-2 sm:gap-x-4 border-t border-[#9EB2BE]/12 pt-6 font-mono text-[9.5px] sm:text-[11px] uppercase tracking-[0.1em] sm:tracking-[0.16em] text-[#F4EDE2]/[0.56]">
                <span className="footer-copy order-1 whitespace-nowrap">© 2026 {PROFILE.fullName}</span>
                <button
                  type="button"
                  onClick={(e) => {
                    if (e.detail > 0) e.currentTarget.blur();
                    scrollerRef.current?.scrollTo(0);
                  }}
                  className="group order-3 col-span-2 sm:order-2 sm:col-span-1 justify-self-center inline-flex items-center gap-1.5 rounded-md px-1.5 py-0.5 uppercase tracking-[0.1em] sm:tracking-[0.16em] text-[#F4EDE2]/[0.56] hover:text-[#FED7A5] transition-colors duration-200 whitespace-nowrap"
                >
                  <span>Back to Top</span>
                  <span
                    aria-hidden="true"
                    className="inline-block transition-transform duration-300 ease-expo group-hover:-translate-y-0.5"
                  >
                    ↑
                  </span>
                </button>
                <span className="footer-loc order-2 justify-self-end whitespace-nowrap sm:order-3">
                  {PROFILE.location}
                </span>
              </div>
              </div>
            </footer>
          </main>
        )}
      </div>
    </div>
  );
}
