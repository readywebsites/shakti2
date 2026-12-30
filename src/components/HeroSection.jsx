import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, MapPin } from 'lucide-react';
import { HERO_SLIDES } from '../data/shaktiData';
import { HomeSections } from './HomeSections';
import { Navbar } from './Navbar';
import './HeroSection.css';

const LAST_SLIDE_IDX = HERO_SLIDES.length - 1; // 5 (Axiaa Avenue)

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - clamp(t, 0, 1), 3);
}

export function HeroSection() {
  const targetDepthRef = useRef(0);
  const visualDepthRef = useRef(0);
  const rafRef = useRef(0);
  const touchYRef = useRef(null);
  const unlockedRef = useRef(false);
  const pauseTimerRef = useRef(0);
  const isTransitioningRef = useRef(false);
  const wheelAccumRef = useRef(0);
  const photoRefs = useRef([]);
  const copyRef = useRef(null);
  const barRef = useRef(null);
  const shellRef = useRef(null);
  const activeIdxRef = useRef(0);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [navLight, setNavLight] = useState(false);

  const slide = HERO_SLIDES[activeIndex];
  const isLastSlide = activeIndex === LAST_SLIDE_IDX;

  const setDocumentLock = useCallback((locked) => {
    const val = locked ? 'hidden' : '';
    document.documentElement.style.overflowY = val;
    document.body.style.overflowY = val;
    document.documentElement.classList.toggle('is-hero-locked', locked);
    if (shellRef.current) {
      shellRef.current.classList.toggle('is-hero-locked', locked);
    }
  }, []);

  // Scroll straight into a target section with ZERO blank white flash!
  const enterContent = useCallback(
    (sectionId = 'vision') => {
      window.clearTimeout(pauseTimerRef.current);
      targetDepthRef.current = LAST_SLIDE_IDX;
      unlockedRef.current = true;
      isTransitioningRef.current = false;
      setIsUnlocked(true);
      setDocumentLock(false);

      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [setDocumentLock]
  );

  const flyToDepth = useCallback(
    (nextDepth, immediate = false) => {
      const clamped = clamp(nextDepth, 0, LAST_SLIDE_IDX);
      if (clamped === targetDepthRef.current && !immediate) return;
      targetDepthRef.current = clamped;
      wheelAccumRef.current = 0;
      window.clearTimeout(pauseTimerRef.current);

      unlockedRef.current = false;
      setIsUnlocked(false);
      if (window.scrollY > 0) {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
      setDocumentLock(true);

      if (!immediate) {
        isTransitioningRef.current = true;
        pauseTimerRef.current = window.setTimeout(() => {
          isTransitioningRef.current = false;
          wheelAccumRef.current = 0;
        }, 1450);
      } else {
        isTransitioningRef.current = false;
      }
    },
    [setDocumentLock]
  );

  // Continuous 60fps GPU-composited "Moving Inside Images" depth tunnel
  useEffect(() => {
    let lastT = performance.now();

    const frame = (now) => {
      rafRef.current = requestAnimationFrame(frame);
      const dt = Math.min((now - lastT) / 1000, 0.05);
      lastT = now;

      const dLerp = Math.min(1, dt * 3.8);
      visualDepthRef.current += (targetDepthRef.current - visualDepthRef.current) * dLerp;
      const d = visualDepthRef.current;

      const nearest = clamp(Math.round(d), 0, LAST_SLIDE_IDX);
      if (nearest !== activeIdxRef.current) {
        activeIdxRef.current = nearest;
        setActiveIndex(nearest);
      }

      const isMobile = window.innerWidth <= 760;

      HERO_SLIDES.forEach((_, idx) => {
        const el = photoRefs.current[idx];
        if (!el) return;

        const rel = idx - d;
        if (rel < -1.15 || rel > 1.15) {
          el.style.opacity = '0';
          el.style.visibility = 'hidden';
          return;
        }
        el.style.visibility = 'visible';

        let scale = 1.0;
        let opacity;
        let blur = 0;
        let zIndex;

        if (isMobile) {
          // Phone keeps the moving zoom transition + CSS horizontal pan across each building
          if (rel >= 0) {
            const t = 1 - clamp(rel, 0, 1);
            const eased = easeOutCubic(t);
            scale = 1.0;
            opacity = clamp(Math.pow(t, 1.15), 0, 1);
            blur = (1 - eased) * 8;
            zIndex = 2;
          } else {
            const t = clamp(-rel, 0, 1);
            scale = 1.0 + Math.pow(t, 1.3) * 1.46;
            opacity = clamp(1 - Math.pow(t, 1.45), 0, 1);
            blur = t * 12;
            zIndex = 3;
          }
        } else {
          // Desktop stays completely static & full-frame with a crisp opacity crossfade
          if (rel >= 0) {
            const t = 1 - clamp(rel, 0, 1);
            opacity = clamp(easeOutCubic(t), 0, 1);
            zIndex = 2;
          } else {
            const t = clamp(-rel, 0, 1);
            opacity = clamp(1 - easeOutCubic(t), 0, 1);
            zIndex = 3;
          }
        }

        el.style.zIndex = String(zIndex);
        el.style.opacity = opacity.toFixed(4);
        el.style.transform = isMobile
          ? `scale(${scale.toFixed(4)})`
          : 'none';
        el.style.filter = isMobile && blur > 0.25 ? `blur(${blur.toFixed(2)}px)` : 'none';
      });

      if (barRef.current) {
        const ratio = clamp((d + 1) / HERO_SLIDES.length, 0.04, 1);
        barRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }

      if (copyRef.current) {
        const distFromSnap = Math.abs(d - nearest);
        const copyAlpha = clamp(1 - distFromSnap * 1.85, 0, 1);
        const copyScale = 1 + distFromSnap * 0.08;
        copyRef.current.style.opacity = copyAlpha.toFixed(3);
        copyRef.current.style.transform = `translate3d(0, ${(distFromSnap * -18).toFixed(1)}px, 0) scale(${copyScale.toFixed(3)})`;
      }
    };

    rafRef.current = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  // Switch Navbar smoothly to frosted light-ivory bar when scrolled past hero
  useEffect(() => {
    const onScroll = () => {
      setNavLight(window.scrollY > window.innerHeight * 0.55);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Scroll-lock driving deliberate depth flights -> instant seamless slide into Who We Are
  useEffect(() => {
    setDocumentLock(true);

    const onWheel = (e) => {
      const dy = e.deltaY;
      if (Math.abs(dy) < 1) return;

      // Below hero: free native scrolling everywhere; pulling up at very top returns cleanly to Axiaa Avenue
      if (unlockedRef.current) {
        if (window.scrollY <= 4 && dy < 0) {
          e.preventDefault();
          flyToDepth(LAST_SLIDE_IDX);
        }
        return;
      }

      if (dy < 0 && targetDepthRef.current <= 0.005) {
        e.preventDefault();
        return;
      }

      e.preventDefault();
      if (isTransitioningRef.current) {
        wheelAccumRef.current = 0;
        return;
      }

      wheelAccumRef.current += dy;
      if (Math.abs(wheelAccumRef.current) >= 48) {
        const dir = wheelAccumRef.current > 0 ? 1 : -1;
        if (dir > 0 && targetDepthRef.current >= LAST_SLIDE_IDX) {
          enterContent('vision');
        } else {
          flyToDepth(targetDepthRef.current + dir);
        }
      }
    };

    const onTouchStart = (e) => {
      if (e.touches.length !== 1) return;
      touchYRef.current = e.touches[0].clientY;
    };

    const onTouchMove = (e) => {
      if (touchYRef.current === null) return;
      const dy = touchYRef.current - e.touches[0].clientY;
      if (Math.abs(dy) < 8) return;

      if (unlockedRef.current) {
        if (window.scrollY <= 4 && dy < -34) {
          e.preventDefault();
          touchYRef.current = e.touches[0].clientY;
          flyToDepth(LAST_SLIDE_IDX);
        }
        return;
      }

      if (dy < 0 && targetDepthRef.current <= 0.005) {
        e.preventDefault();
        return;
      }

      e.preventDefault();
      if (isTransitioningRef.current) return;
      if (Math.abs(dy) >= 38) {
        touchYRef.current = e.touches[0].clientY;
        if (dy > 0 && targetDepthRef.current >= LAST_SLIDE_IDX) {
          enterContent('vision');
        } else {
          flyToDepth(targetDepthRef.current + (dy > 0 ? 1 : -1));
        }
      }
    };

    const onTouchEnd = () => {
      touchYRef.current = null;
    };

    const onKeyDown = (e) => {
      if (unlockedRef.current) {
        if (window.scrollY <= 4 && ['ArrowUp', 'PageUp'].includes(e.key)) {
          e.preventDefault();
          flyToDepth(LAST_SLIDE_IDX);
        }
        return;
      }
      if (['ArrowDown', 'PageDown', ' '].includes(e.key)) {
        e.preventDefault();
        if (isTransitioningRef.current) return;
        if (targetDepthRef.current >= LAST_SLIDE_IDX) enterContent('vision');
        else flyToDepth(targetDepthRef.current + 1);
      } else if (['ArrowUp', 'PageUp'].includes(e.key)) {
        if (targetDepthRef.current <= 0.005) {
          e.preventDefault();
          return;
        }
        e.preventDefault();
        if (!isTransitioningRef.current) flyToDepth(targetDepthRef.current - 1);
      }
    };

    const onNavClick = (e) => {
      const anchor = e.target.closest?.('a[href^="#"]');
      if (!anchor) return;
      const hash = anchor.getAttribute('href');
      if (hash && hash !== '#hero') {
        e.preventDefault();
        enterContent(hash.slice(1));
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('click', onNavClick);

    return () => {
      window.clearTimeout(pauseTimerRef.current);
      setDocumentLock(false);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('click', onNavClick);
    };
  }, [enterContent, flyToDepth, setDocumentLock]);

  const handleReset = useCallback((e) => {
    e?.preventDefault?.();
    flyToDepth(0);
  }, [flyToDepth]);

  const handlePrimaryAction = () => {
    if (isLastSlide) enterContent('vision');
    else flyToDepth(activeIndex + 1);
  };

  return (
    <div ref={shellRef} className={`shakti-shell${!isUnlocked ? ' is-hero-locked' : ''}`}>
      <Navbar onReset={handleReset} onLight={navLight} />

      <main>
        {/* ================= FULL-BLEED HD DEPTH-TUNNEL HERO ================= */}
        <section
          id="hero"
          className={`photo-hero${isUnlocked ? ' is-unlocked' : ''}`}
          aria-label="Shakti Corporations Flagship Projects Showcase"
        >
          <div className="photo-stack">
            {HERO_SLIDES.map((item, idx) => (
              <img
                key={item.id}
                ref={(el) => {
                  photoRefs.current[idx] = el;
                }}
                src={item.image}
                alt={item.alt}
                loading={idx < 3 ? 'eager' : 'lazy'}
                decoding="async"
                className={`hero-photo-tunnel${idx === activeIndex ? ' is-active' : ''}`}
                aria-hidden={idx !== activeIndex}
              />
            ))}
          </div>

          <div className="hero-scrim-left" aria-hidden="true" />
          <div className="hero-scrim-bottom" aria-hidden="true" />
          <div className="hero-scrim-top" aria-hidden="true" />

          <div className="slide-dots" role="tablist" aria-label="Project slides">
            {HERO_SLIDES.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                aria-label={`Fly to ${item.title}`}
                className={`slide-dot${idx === activeIndex ? ' is-active' : ''}`}
                onClick={() => flyToDepth(idx)}
              />
            ))}
          </div>

          <div className="hero-content">
            <div ref={copyRef} className="hero-copy" aria-live="polite">
              <div className="hero-meta-row">
                <span className="hero-num">{slide.num}</span>
                <span className="meta-divider" aria-hidden="true" />
                <span className="hero-cat">{slide.category}</span>
                <span className="hero-status-pill">{slide.status}</span>
              </div>

              <h1 className="hero-title">{slide.title}</h1>
              <p className="hero-tagline">
                <em>{slide.headline}</em>
              </p>
              <p className="hero-desc">{slide.description}</p>

              <div className="hero-inline-stats">
                <span className="hero-location">
                  <MapPin size={14} aria-hidden="true" />
                  <span>{slide.location}</span>
                </span>
                {slide.stats.map((st) => (
                  <div key={st.label} className="mini-stat">
                    <strong>{st.value}</strong>
                    <span>{st.label}</span>
                  </div>
                ))}
              </div>

              <div className="hero-actions">
                <button type="button" className="btn-primary" onClick={handlePrimaryAction}>
                  <span>{isLastSlide ? 'Explore Shakti' : 'Step Inside Next'}</span>
                  <ArrowDown size={15} aria-hidden="true" />
                </button>
                <span className="scroll-cue">
                  {isLastSlide ? 'Scroll down to continue' : 'Scroll to move inside'}
                </span>
              </div>
            </div>
          </div>

          <div className="hero-rail">
            <div ref={barRef} className="rail-progress-bar" />
            <div className="hero-rail-inner">
              {HERO_SLIDES.map((item, idx) => {
                const selected = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`rail-item${selected ? ' is-selected' : ''}`}
                    aria-pressed={selected}
                    onClick={() => flyToDepth(idx)}
                  >
                    <span className="rail-num">{item.num}</span>
                    <span className="rail-label">{item.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================= COMPLETE HOMEPAGE SECTIONS + FOOTER ================= */}
        <HomeSections onBackToTop={handleReset} />
      </main>
    </div>
  );
}
