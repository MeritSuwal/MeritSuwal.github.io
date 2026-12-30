import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Copy, FileText, RotateCcw } from 'lucide-react';
import { GitHubBrandIcon, LinkedInBrandIcon } from './BrandIcons';
import { PROFILE } from '../data/profile';

const MENU_FOCUSABLE_SEL = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Custom crisp-edges pixel mascot SVG inspired by namandoes.com's pixel buddy.
 * Eyes subtly track mouse position and occasionally blink.
 */
function PixelMascot({ mouseOffset, blinking }) {
  const ex = Math.max(-1, Math.min(1, Math.round(mouseOffset.x)));
  const ey = Math.max(-1, Math.min(1, Math.round(mouseOffset.y)));

  return (
    <svg
      width="32"
      height="24"
      viewBox="0 0 16 12"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ shapeRendering: 'crispEdges' }}
      className="shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5"
      aria-hidden="true"
    >
      {/* Top highlight bar — Champagne Gold */}
      <rect x="2" y="0" width="12" height="2" fill="#FED7A5" />
      <rect x="3" y="1" width="1" height="1" fill="#9E6752" />
      <rect x="5" y="1" width="1" height="1" fill="#9E6752" />
      <rect x="7" y="1" width="1" height="1" fill="#9E6752" />
      {/* Body — Terracotta Copper */}
      <rect x="2" y="2" width="12" height="8" fill="#9E6752" />
      {/* Little arms — Muted Sage */}
      <rect x="0" y="5" width="2" height="2" fill="#73766A" />
      <rect x="14" y="5" width="2" height="2" fill="#73766A" />
      {/* Feet — Terracotta */}
      <rect x="4" y="10" width="2" height="2" fill="#9E6752" />
      <rect x="10" y="10" width="2" height="2" fill="#9E6752" />
      {/* Deep Slate-Obsidian visor */}
      <rect x="3" y="3" width="10" height="5" fill="#20212B" />
      {/* Champagne Eyes */}
      {blinking ? (
        <>
          <rect x={5 + ex} y="6" width="2" height="1" fill="#FED7A5" />
          <rect x={9 + ex} y="6" width="2" height="1" fill="#FED7A5" />
        </>
      ) : (
        <>
          <rect x={5 + ex} y={5 + ey} width="2" height="2" fill="#FED7A5" />
          <rect x={9 + ex} y={5 + ey} width="2" height="2" fill="#FED7A5" />
        </>
      )}
    </svg>
  );
}

function useKathmanduTime() {
  const [timeStr, setTimeStr] = useState('');

  useEffect(() => {
    const format = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-US', {
          timeZone: PROFILE.timezone,
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        }).format(new Date());
        setTimeStr(`KATHMANDU ${formatted.toUpperCase()}`);
      } catch {
        setTimeStr('KATHMANDU NPT');
      }
    };
    format();
    const id = setInterval(format, 15000);
    return () => clearInterval(id);
  }, []);

  return timeStr;
}

const MENU_ITEMS = [
  { id: 'home', label: 'Home', href: '#top' },
  { id: 'projects', label: 'Projects', href: '#projects' },
  { id: 'skills', label: 'Skills', href: '#skills' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

export default function Navbar({
  activeSection,
  onNavigate,
  onReplayLoader,
  onMenuOpenChange,
  viewingProject,
  suspendScroll = false,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const menuToggleRef = useRef(null);
  const menuOverlayRef = useRef(null);
  const wasMenuOpenRef = useRef(false);

  useEffect(() => {
    onMenuOpenChange?.(menuOpen);
    if (menuOpen) {
      wasMenuOpenRef.current = true;
      requestAnimationFrame(() => {
        menuOverlayRef.current?.focus({ preventScroll: true });
      });
    } else if (wasMenuOpenRef.current) {
      wasMenuOpenRef.current = false;
      menuToggleRef.current?.focus({ preventScroll: true });
    }
  }, [menuOpen, onMenuOpenChange]);
  const [hidden, setHidden] = useState(false);
  const [isFloatingPill, setIsFloatingPill] = useState(false);
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
  const [blinking, setBlinking] = useState(false);

  const lastScrollY = useRef(0);
  const timeStr = useKathmanduTime();

  // Exact namandoes.com scroll mechanics:
  // - At top (y < 48): full-width transparent header
  // - Scrolling down (y > 80): hides smoothly upward
  // - Scrolling back up (mid-page): reappears & morphs into centered frosted-glass pill
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      if (menuOpen || suspendScroll) {
        lastScrollY.current = y;
        return;
      }
      const delta = y - lastScrollY.current;

      if (y < 48) {
        setHidden(false);
        setIsFloatingPill(false);
      } else {
        setIsFloatingPill(true);
        if (delta > 6 && y > 96) {
          setHidden(true);
        } else if (delta < -6) {
          setHidden(false);
        }
      }

      lastScrollY.current = y;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [menuOpen, suspendScroll]);

  // Subtle eye tracking & blink for pixel mascot
  useEffect(() => {
    const handleMove = (e) => {
      const nx = (e.clientX / window.innerWidth - 0.15) * 2;
      const ny = (e.clientY / window.innerHeight - 0.1) * 2;
      setMouseOffset({ x: nx, y: ny });
    };
    window.addEventListener('mousemove', handleMove, { passive: true });

    const blinkLoop = setInterval(() => {
      setBlinking(true);
      setTimeout(() => setBlinking(false), 150);
    }, 4200);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      clearInterval(blinkLoop);
    };
  }, []);

  // Close menu on Escape + strict Tab / Shift+Tab focus trap across Menu overlay & CLOSE button
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        return;
      }
      if (e.key === 'Tab' && menuOverlayRef.current) {
        const overlayItems = Array.from(menuOverlayRef.current.querySelectorAll(MENU_FOCUSABLE_SEL)).filter(
          (el) => el.offsetParent !== null
        );
        const focusables = menuToggleRef.current ? [menuToggleRef.current, ...overlayItems] : overlayItems;
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (document.activeElement === menuOverlayRef.current) {
          e.preventDefault();
          (e.shiftKey ? last : (overlayItems[0] || first)).focus();
          return;
        }
        if (e.shiftKey) {
          if (document.activeElement === first || !focusables.includes(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !focusables.includes(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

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

  const handleLinkClick = (item) => {
    setMenuOpen(false);
    if (!item.external) {
      onNavigate?.(item.id);
    }
  };

  return (
    <>
      {/* Fixed Dynamic Navigation (namandoes.com style — NO "Open to roles and freelance" pill) */}
      <header
        className={`fixed top-0 left-0 right-0 z-[70] px-4 sm:px-6 pt-3 pb-4 transition-all duration-[260ms] ease-expo ${
          isFloatingPill && !menuOpen
            ? 'bg-gradient-to-b from-[#161720]/72 via-[#161720]/28 to-transparent'
            : ''
        } ${
          hidden && !menuOpen
            ? 'opacity-0 -translate-y-3 pointer-events-none'
            : 'opacity-100 translate-y-0'
        }`}
      >
        <div
          className={`mx-auto flex items-center justify-between transition-all duration-[420ms] ease-expo ${
            isFloatingPill && !menuOpen
              ? 'max-w-[840px] rounded-2xl bg-[#181922]/[0.92] px-5 py-2.5 backdrop-blur-xl border border-[#9EB2BE]/20 shadow-[0_14px_40px_rgba(12,13,18,0.62)]'
              : 'max-w-[1380px] rounded-2xl bg-transparent px-2 sm:px-4 py-3 border border-transparent'
          }`}
        >
          {/* Left: Brand + Pixel Mascot */}
          <button
            type="button"
            onClick={(e) => {
              if (e.detail > 0) e.currentTarget.blur();
              setMenuOpen(false);
              onNavigate?.('home');
            }}
            className="group flex items-center gap-2.5 rounded-xl px-1.5 py-0.5 text-left"
          >
            <span className="text-[19px] sm:text-[21px] font-bold tracking-[-0.035em] text-white">
              {PROFILE.shortName}{' '}
              <span className="font-normal text-white/80">©</span>
            </span>
            <PixelMascot mouseOffset={mouseOffset} blinking={blinking} />
          </button>

          {/* Center: Live Kathmandu Time (hidden on very small mobile) */}
          <div
            id="nav-clock"
            className="nav-clock hidden md:flex items-center gap-2 font-mono text-[13px] tracking-[0.06em] uppercase text-[#ebe7df]/85 tabular-nums"
          >
            <span>{timeStr || 'KATHMANDU NPT'}</span>
            {viewingProject && (
              <span className="text-[#9EB2BE]">· CASE STUDY</span>
            )}
          </div>

          {/* Right: Clean MENU / CLOSE toggle (no freelance pill!) */}
          <div className="flex items-center">
            <button
              ref={menuToggleRef}
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className={`min-h-[40px] px-4 font-mono text-[13px] uppercase tracking-[0.1em] transition-all duration-300 ease-expo ${
                menuOpen
                  ? 'rounded-full bg-[#9E6752]/25 border border-[#FED7A5]/50 text-[#FED7A5] backdrop-blur-md shadow-[0_0_24px_rgba(158,103,82,0.3)]'
                  : 'rounded-full border border-transparent text-[#F4EDE2] hover:text-[#F4EDE2] hover:bg-[#534145]/[0.72] hover:border-[#9E6752]/[0.52] hover:shadow-[0_6px_20px_rgba(83,65,69,0.36)]'
              }`}
            >
              {menuOpen ? 'CLOSE' : 'MENU'}
            </button>
          </div>
        </div>
      </header>

      {/* Full-Viewport Slide-Down Menu Overlay (namandoes.com style) */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            ref={menuOverlayRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            className="fixed inset-0 z-[65] overscroll-contain backdrop-blur-xl bg-black/55 focus:outline-none"
          >
            <motion.div
              initial={{ y: '-100%' }}
              animate={{ y: '0%' }}
              exit={{ y: '-100%' }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex h-full w-full flex-col justify-between bg-[#181922] px-6 sm:px-12 pt-32 sm:pt-36 pb-10 overflow-y-auto overscroll-contain"
              style={{
                backgroundImage:
                  'radial-gradient(65% 55% at 75% 15%, rgba(158, 103, 82, 0.22) 0%, rgba(45, 67, 84, 0.14) 40%, rgba(24, 25, 34, 0) 72%)',
              }}
            >
              {/* Staggered Editorial Navigation Links (01–05 in-page sections) */}
              <nav className="mx-auto w-full max-w-[1280px] flex flex-col gap-3 sm:gap-4 pt-4">
                {MENU_ITEMS.map((item, idx) => {
                  const isCurrent = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-current={isCurrent ? 'page' : undefined}
                      onClick={() => handleLinkClick(item)}
                      className={`menu-item menu-nav-row block w-[calc(100%+2rem)] -mx-4 px-4 text-left rounded-xl transition-colors duration-200${
                        isCurrent ? ' is-current' : ''
                      }`}
                    >
                      <motion.div
                        initial={{ opacity: 0, x: -36, filter: 'blur(6px)' }}
                        animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                        transition={{
                          duration: 0.45,
                          delay: 0.14 + idx * 0.07,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="group flex items-center justify-between border-b border-white/10 py-3 sm:py-4"
                      >
                        <div className="flex items-baseline gap-5">
                          <span
                            className={`font-mono text-xs transition-colors duration-200 ${
                              isCurrent ? 'text-[#FED7A5]/80' : 'text-white/35'
                            }`}
                          >
                            0{idx + 1}
                          </span>
                          {isCurrent ? (
                            <span className="font-serif italic text-[2.35rem] sm:text-[3.92rem] leading-[1.05] pr-1.5 text-[#FED7A5]">
                              {item.label}
                            </span>
                          ) : (
                            <span className="pdn-link-wrap font-serif text-4xl sm:text-6xl text-white">
                              <span className="pdn-word-a">{item.label}</span>
                              <span className="pdn-word-b" aria-hidden="true">
                                {item.label}
                              </span>
                            </span>
                          )}
                        </div>

                        {isCurrent && (
                          <span className="inline-flex items-center gap-2 rounded-full border border-[#FED7A5]/30 bg-[#FED7A5]/[0.09] px-3 py-1 font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#FED7A5]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#FED7A5]" aria-hidden="true" />
                            Current
                          </span>
                        )}
                      </motion.div>
                    </button>
                  );
                })}
              </nav>

              {/* Bottom Utility Bar */}
              <div className="mx-auto mt-10 w-full max-w-[1280px] flex flex-wrap items-center justify-between gap-5 border-t border-white/10 pt-6">
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="font-mono text-sm text-[#F4EDE2]/85 hover:text-[#FED7A5] transition-colors"
                  >
                    {PROFILE.email}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy email address"
                    className={`copy-chip ${copiedEmail ? 'is-copied' : ''}`}
                  >
                    {copiedEmail ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    <span>{copiedEmail ? 'Copied ✓' : 'Copy'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onReplayLoader?.();
                    }}
                    className="inline-ext-link ml-2 text-xs text-[#F4EDE2]/55"
                  >
                    <RotateCcw aria-hidden="true" />
                    <span className="inline-ext-label">Replay Loader</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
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
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
