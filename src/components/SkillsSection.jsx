import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { SKILL_FILTERS, SKILL_GROUPS } from '../data/profile';
import ScrollWordWave from './ScrollWordWave';

export default function SkillsSection() {
  const [activeFilter, setActiveFilter] = useState('all');
  const [thumbGeom, setThumbGeom] = useState({ x: 0, width: 0, ready: false });
  const tabRefs = useRef({});
  const trackRef = useRef(null);

  const measureThumbFor = useCallback((filterId, animate = true) => {
    const firstBtn = tabRefs.current[SKILL_FILTERS[0].id];
    const activeBtn = tabRefs.current[filterId];
    if (!firstBtn || !activeBtn) return;

    const x = activeBtn.offsetLeft - firstBtn.offsetLeft;
    const width = activeBtn.offsetWidth || 0;
    setThumbGeom((prev) => ({
      x,
      width,
      ready: animate ? true : prev.ready,
    }));
  }, []);

  const selectFilter = useCallback(
    (nextId) => {
      measureThumbFor(nextId, true);
      setActiveFilter(nextId);
    },
    [measureThumbFor]
  );

  useLayoutEffect(() => {
    measureThumbFor(activeFilter, false);
  }, [activeFilter, measureThumbFor]);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setThumbGeom((prev) => (prev.width > 0 ? { ...prev, ready: true } : prev));
    });
    const onResize = () => measureThumbFor(activeFilter, false);
    window.addEventListener('resize', onResize, { passive: true });
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => measureThumbFor(activeFilter, false)).catch(() => {});
    }
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, [activeFilter, measureThumbFor]);

  const handlePillEnter = useCallback((e) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const halfTip = 128;
    if (rect.left + rect.width / 2 + halfTip > vw - 16) {
      el.dataset.tipAlign = 'right';
    } else if (rect.left + rect.width / 2 - halfTip < 16) {
      el.dataset.tipAlign = 'left';
    } else {
      el.dataset.tipAlign = 'center';
    }
  }, []);

  const handleTabKeyDown = (e, idx) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'Home' && e.key !== 'End') {
      return;
    }
    e.preventDefault();
    let nextIdx = idx;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % SKILL_FILTERS.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + SKILL_FILTERS.length) % SKILL_FILTERS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = SKILL_FILTERS.length - 1;

    const nextId = SKILL_FILTERS[nextIdx].id;
    selectFilter(nextId);
    tabRefs.current[nextId]?.focus();
  };

  const totalSkills = SKILL_GROUPS.reduce((sum, g) => sum + g.items.length, 0);
  const matchedSkills =
    activeFilter === 'all'
      ? totalSkills
      : SKILL_GROUPS.reduce(
          (sum, g) => sum + g.items.filter((it) => it.domain.includes(activeFilter)).length,
          0
        );

  return (
    <section
      id="skills"
      className="mx-auto max-w-[1360px] border-t border-[#9EB2BE]/[0.14] px-6 sm:px-10 py-[88px]"
    >
      {/* Header Row + GPU Sliding-Thumb Filter Switch */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="section-kicker inline-flex flex-wrap items-center gap-[0.55em] font-mono text-xs uppercase tracking-[0.2em]">
            <span className="text-[#9EB2BE]">Technical Stack</span>
            <span aria-hidden="true" className="text-[#73766A]">·</span>
            <span className="text-[#FED7A5] tabular-nums">
              {String(matchedSkills).padStart(2, '0')} / {String(totalSkills).padStart(2, '0')}
            </span>
          </p>
          <ScrollWordWave
            text="Frameworks, architectures & tooling."
            className="mt-2.5 text-3xl sm:text-5xl font-semibold tracking-[-0.03em] text-[#F4EDE2]"
            blurPx={10}
          />
          <p className="mt-2.5 max-w-xl text-sm sm:text-[15px] text-[#F4EDE2]/[0.62]">
            Filter by engineering domain or hover any pill to inspect real project benchmarks.
          </p>
        </div>

        {/* Sliding-Thumb Tablist (true semicircular 999px capsule caps + domain-matched gradient morph) */}
        <div className="skills-filter-scroll max-w-full overflow-x-auto">
          <div
            ref={trackRef}
            role="tablist"
            aria-label="Filter technical skills by domain"
            data-filter={activeFilter}
            className="skills-tablist relative inline-flex items-center rounded-full p-1 backdrop-blur-md"
          >
            <span
              aria-hidden="true"
              className={`skills-thumb pointer-events-none absolute top-[4px] bottom-[4px] left-[4px] rounded-full will-change-[transform,width]${
                thumbGeom.ready ? ' is-ready' : ''
              }`}
              style={{
                width: thumbGeom.width > 0 ? `${thumbGeom.width}px` : '0px',
                transform: `translate3d(${thumbGeom.x}px, 0, 0)`,
              }}
            />
            {SKILL_FILTERS.map((tab, idx) => {
              const isSelected = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    if (el) tabRefs.current[tab.id] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => selectFilter(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`skills-tab relative z-10 whitespace-nowrap rounded-full px-2.5 sm:px-4 py-1.5 font-mono text-[9.5px] sm:text-[11px] uppercase tracking-[0.05em] sm:tracking-[0.12em] transition-colors duration-300 ${
                    isSelected
                      ? tab.id === 'all'
                        ? 'is-active text-[#20212B] font-semibold'
                        : 'is-active text-[#F4EDE2] font-semibold'
                      : 'text-[#F4EDE2]/[0.68] hover:text-[#F4EDE2] hover:bg-[#2D4354]/[0.34]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Editorial 01–05 Numbered Hairline Matrix (Fixed Height GPU Spotlight Filtering) */}
      <div
        data-filter={activeFilter}
        className="skills-matrix mt-10"
      >
        {SKILL_GROUPS.map((group) => {
          const isFiltered = activeFilter !== 'all';
          const rowHasMatch =
            !isFiltered || group.items.some((item) => item.domain.includes(activeFilter));
          return (
            <div
              key={group.index}
              data-dim={isFiltered && !rowHasMatch ? 'true' : 'false'}
              className="skill-row grid grid-cols-1 gap-4 py-6 md:grid-cols-12 md:items-start"
            >
              {/* Left 4 cols: Editorial Index + Category */}
              <div className="flex items-baseline gap-4 md:col-span-4 md:pt-1">
                <span className="skill-row-idx font-mono text-xs text-[#A7ABA1]">{group.index}</span>
                <h3 className="skill-row-cat font-mono text-xs uppercase tracking-[0.16em] text-[#F4EDE2]/[0.88]">
                  {group.category}
                </h3>
              </div>

              {/* Right 8 cols: Scannable Spotlight Pills */}
              <div className="flex flex-wrap gap-2 md:col-span-8">
                {group.items.map((item) => {
                  const isMatch = !isFiltered || item.domain.includes(activeFilter);
                  const isDim = isFiltered && !isMatch;
                  const isSpotlight = isFiltered && isMatch;
                  return (
                    <span
                      key={item.name}
                      tabIndex={item.proof && !isDim ? 0 : undefined}
                      onMouseEnter={item.proof ? handlePillEnter : undefined}
                      onFocus={item.proof ? handlePillEnter : undefined}
                      data-dim={isDim ? 'true' : 'false'}
                      data-spotlight={isSpotlight ? 'true' : 'false'}
                      data-headline={item.headline ? 'true' : undefined}
                      data-proof={item.proof || undefined}
                      className="skill-pill relative inline-flex items-center rounded-full px-3.5 py-1.5 font-mono text-xs"
                    >
                      {item.name}
                    </span>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
