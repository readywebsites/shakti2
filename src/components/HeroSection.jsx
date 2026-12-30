import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Moon, RotateCcw, Sun } from 'lucide-react';
import { ALL_MILESTONES, BRAND, DEVELOPMENT_TYPES } from '../data/shaktiData';
import { HeroBackdrop } from './HeroBackdrop';
import { HeroCanvas } from './HeroCanvas';
import { Navbar } from './Navbar';
import './HeroSection.css';

function getStageIndex(progress) {
  if (progress < 0.2) return 0;
  if (progress < 0.48) return 1;
  if (progress < 0.8) return 2;
  return 3;
}

const STAGE_TARGETS = [0, 0.34, 0.68, 1.0];

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export function HeroSection() {
  const sceneRef = useRef(null);
  const progressRef = useRef(0);
  const unlockedRef = useRef(false);
  const touchYRef = useRef(null);
  const stageAnimRef = useRef(0);

  const [theme, setTheme] = useState('light');
  const [devType, setDevType] = useState('apartments');
  const [progress, setProgress] = useState(0);
  const [isUnlocked, setIsUnlocked] = useState(false);

  const activeType = DEVELOPMENT_TYPES.find((d) => d.id === devType) || DEVELOPMENT_TYPES[0];
  const stageIdx = getStageIndex(progress);
  const activeStage = activeType.stages[stageIdx];

  const applyProgress = useCallback((nextVal) => {
    const val = clamp(nextVal, 0, 1);
    progressRef.current = val;
    setProgress(val);
    sceneRef.current?.setProgress(val);

    if (val >= 0.999) {
      if (!unlockedRef.current) {
        unlockedRef.current = true;
        setIsUnlocked(true);
      }
    } else if (unlockedRef.current && window.scrollY <= 4) {
      unlockedRef.current = false;
      setIsUnlocked(false);
    }
  }, []);

  const animateToProgress = useCallback(
    (goal) => {
      cancelAnimationFrame(stageAnimRef.current);
      const start = progressRef.current;
      const target = clamp(goal, 0, 1);
      const dist = Math.abs(target - start);
      if (dist < 0.002) {
        applyProgress(target);
        return;
      }
      const duration = Math.max(280, dist * 850);
      const t0 = performance.now();

      const tick = (now) => {
        const t = Math.min((now - t0) / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        applyProgress(start + (target - start) * eased);
        if (t < 1) {
          stageAnimRef.current = requestAnimationFrame(tick);
        }
      };
      stageAnimRef.current = requestAnimationFrame(tick);
    },
    [applyProgress]
  );

  // Switch between Apartments / Resort / Row Houses / Commercial Hub
  const handleSelectType = useCallback(
    (typeId) => {
      if (typeId === devType && progressRef.current < 0.02) return;
      cancelAnimationFrame(stageAnimRef.current);
      setDevType(typeId);
      sceneRef.current?.setType(typeId);
      sceneRef.current?.resetView();
      unlockedRef.current = false;
      setIsUnlocked(false);
      applyProgress(0);
      if (window.scrollY > 4) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [devType, applyProgress]
  );

  useEffect(() => {
    const shouldLock = () => window.scrollY <= 4 && !unlockedRef.current;

    const onWheel = (e) => {
      if (window.scrollY > 4) return;
      const dy = e.deltaY;
      if (Math.abs(dy) < 0.5) return;

      if (dy > 0 && progressRef.current >= 0.999) {
        unlockedRef.current = true;
        setIsUnlocked(true);
        return;
      }
      if (dy < 0 && progressRef.current <= 0.001) return;

      e.preventDefault();
      cancelAnimationFrame(stageAnimRef.current);
      applyProgress(progressRef.current + clamp(dy, -160, 160) * 0.00072);
    };

    const onTouchStart = (e) => {
      if (e.touches.length !== 1) return;
      touchYRef.current = e.touches[0].clientY;
    };

    const onTouchMove = (e) => {
      if (window.scrollY > 4 || touchYRef.current === null) return;
      const y = e.touches[0].clientY;
      const dy = touchYRef.current - y;
      touchYRef.current = y;
      if (Math.abs(dy) < 0.5) return;

      if (dy > 0 && progressRef.current >= 0.999) {
        unlockedRef.current = true;
        setIsUnlocked(true);
        return;
      }
      if (dy < 0 && progressRef.current <= 0.001) return;

      e.preventDefault();
      cancelAnimationFrame(stageAnimRef.current);
      applyProgress(progressRef.current + clamp(dy, -120, 120) * 0.0022);
    };

    const onTouchEnd = () => {
      touchYRef.current = null;
    };

    const onKeyDown = (e) => {
      if (!shouldLock()) return;
      if (['ArrowDown', 'PageDown', ' '].includes(e.key)) {
        if (progressRef.current >= 0.999) return;
        e.preventDefault();
        animateToProgress(progressRef.current + (e.key === 'ArrowDown' ? 0.14 : 0.28));
      } else if (['ArrowUp', 'PageUp'].includes(e.key)) {
        if (progressRef.current <= 0.001) return;
        e.preventDefault();
        animateToProgress(progressRef.current - (e.key === 'ArrowUp' ? 0.14 : 0.28));
      }
    };

    const onNavClick = (e) => {
      const anchor = e.target.closest?.('a[href^="#"]');
      if (!anchor) return;
      const hash = anchor.getAttribute('href');
      if (hash && hash !== '#hero') {
        cancelAnimationFrame(stageAnimRef.current);
        applyProgress(1);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('click', onNavClick);

    return () => {
      cancelAnimationFrame(stageAnimRef.current);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('click', onNavClick);
    };
  }, [applyProgress, animateToProgress]);

  const handleReset = useCallback(() => {
    sceneRef.current?.resetView();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    animateToProgress(0);
  }, [animateToProgress]);

  const handleNextAction = () => {
    if (stageIdx < 3) {
      animateToProgress(STAGE_TARGETS[stageIdx + 1]);
    } else {
      unlockedRef.current = true;
      setIsUnlocked(true);
      document.getElementById('milestones')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const pct = Math.round(progress * 100);

  return (
    <div className="shakti-shell" data-theme={theme}>
      <Navbar onReset={handleReset} />

      <main>
        {/* ================= STRAIGHT-ON 3D SCROLL HERO (4 TYPES) ================= */}
        <section
          id="hero"
          className={`hero-stage-locked${isUnlocked ? ' is-unlocked' : ''}`}
          aria-label="Scroll-locked 3D construction showcase"
        >
          <HeroBackdrop image={activeType.image} alt={activeType.alt} progress={progress} />

          <div className="hero-canvas-wrap">
            <HeroCanvas theme={theme} type={devType} progress={progress} sceneRef={sceneRef} />
          </div>

          <div className="scroll-progress-rail" aria-hidden="true">
            <div
              className="scroll-progress-fill"
              style={{ transform: `scaleY(${Math.max(0.02, progress)})` }}
            />
          </div>

          <div className="hero-inner">
            <div className="hero-copy" aria-live="polite">
              <p className="hero-eyebrow">
                <span>{activeStage.eyebrow}</span>
                <span className="dot" aria-hidden="true" />
                <span>{pct}%</span>
              </p>

              <h1 className="hero-title" key={`${devType}-${stageIdx}`}>
                {activeStage.title} <em>{activeStage.accent}</em>
              </h1>

              <p className="hero-desc">{activeStage.copy}</p>

              <div className="hero-actions">
                <button type="button" className="btn-cta" onClick={handleNextAction}>
                  <span>{isUnlocked ? 'Continue to Milestones' : 'Build Next Stage'}</span>
                  {isUnlocked ? (
                    <ArrowUpRight size={14} aria-hidden="true" />
                  ) : (
                    <ArrowDown size={14} aria-hidden="true" />
                  )}
                </button>

                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
                  aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} studio theme`}
                >
                  {theme === 'light' ? (
                    <Moon size={13} aria-hidden="true" />
                  ) : (
                    <Sun size={13} aria-hidden="true" />
                  )}
                  <span>{theme === 'light' ? 'Dark' : 'Light'}</span>
                </button>
              </div>

              <p className="scroll-hint">
                {isUnlocked
                  ? 'Complete — scroll down to continue'
                  : 'Scroll to build · Pick a type below · Drag to rotate'}
              </p>
            </div>
          </div>

          {/* Bottom 4-Type Selector Rail */}
          <div className="hero-rail">
            <div className="hero-rail-inner">
              <div className="pillar-tabs" role="tablist" aria-label="Select development type">
                {DEVELOPMENT_TYPES.map((item) => {
                  const selected = item.id === devType;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      className={`pillar-tab${selected ? ' is-selected' : ''}`}
                      onClick={() => handleSelectType(item.id)}
                    >
                      <span className="tab-num">{item.num}</span>
                      <span className="tab-label">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="rail-right">
                <div className="project-peek" aria-live="polite">
                  <img src={activeType.image} alt={activeType.alt} className="peek-thumb" />
                  <div className="peek-meta">
                    <span className="peek-title">{activeType.project}</span>
                    <span className="peek-sub">{activeType.detail}</span>
                  </div>
                  <span className="peek-year">{activeType.status}</span>
                </div>

                <button
                  type="button"
                  className="mini-btn"
                  onClick={handleReset}
                  aria-label="Reset camera and return to rough land"
                  title="Reset view"
                >
                  <RotateCcw size={12} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ================= VERIFIED MILESTONES ================= */}
        <section id="milestones" className="milestones-section" aria-label="Company Milestones">
          <div className="section-inner">
            <div id="vision" className="section-head">
              <p className="section-eyebrow">Understanding Land · Creating Possibilities</p>
              <h2 className="section-title">
                Building trust across <em>South Gujarat</em> since 2007.
              </h2>
              <p className="section-copy">
                Evolving from Brahmani Corporation into Shakti Corporations under Chairman{' '}
                <strong>{BRAND.chairman}</strong> and Director <strong>{BRAND.director}</strong>.
              </p>
            </div>

            <div className="stats-grid">
              {ALL_MILESTONES.map((m) => (
                <div key={m.label} className="stat-item">
                  <span className="stat-value">{m.value}</span>
                  <span className="stat-label">{m.label}</span>
                </div>
              ))}
            </div>

            <footer id="contact" className="site-footer">
              <span>
                <strong>Shakti Corporations</strong> — {BRAND.address}
              </span>
              <div className="footer-links">
                <a href={`tel:${BRAND.phone.replace(/\s+/g, '')}`}>{BRAND.phone}</a>
                <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>
              </div>
            </footer>
          </div>
        </section>
      </main>
    </div>
  );
}
