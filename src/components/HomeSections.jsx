import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Mail,
  MapPin,
  Pause,
  Play,
  Phone,
} from 'lucide-react';
import {
  ALL_MILESTONES,
  ALL_PROJECTS,
  BRAND,
  FEATURED_SHOWCASE,
  FUTURE_PILLARS,
  LEADERS,
  PROCESS_STEPS,
  STORY_STEPS,
  STRENGTHS,
} from '../data/shaktiData';
import { ShaktiMark } from './ShaktiLogo';
import './HomeSections.css';

const FILTERS = ['All', 'Delivered', 'Ongoing', 'Upcoming'];

export function HomeSections({ onBackToTop }) {
  const [filter, setFilter] = useState('All');
  const [formData, setFormData] = useState({ name: '', phone: '', interest: 'Residential', message: '' });
  const [submitted, setSubmitted] = useState(false);

  // Moving carousel state for the Who We Are section
  const [carouselIdx, setCarouselIdx] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    if (carouselPaused) return;
    const id = window.setInterval(() => {
      setCarouselIdx((prev) => (prev + 1) % FEATURED_SHOWCASE.length);
    }, 3600);
    return () => window.clearInterval(id);
  }, [carouselPaused]);

  const activeSlide = FEATURED_SHOWCASE[carouselIdx];
  const stepCarousel = (dir) => {
    setCarouselIdx((prev) => (prev + dir + FEATURED_SHOWCASE.length) % FEATURED_SHOWCASE.length);
  };

  // Horizontal touch swipe for the spotlight carousel on mobile/tablets
  const swipeStartRef = useRef({ x: null, y: null });
  const handleCarouselTouchStart = (e) => {
    if (e.touches.length !== 1) return;
    swipeStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };
  const handleCarouselTouchEnd = (e) => {
    const start = swipeStartRef.current;
    if (start.x === null || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    swipeStartRef.current = { x: null, y: null };
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      stepCarousel(dx < 0 ? 1 : -1);
    }
  };

  const visibleProjects =
    filter === 'All' ? ALL_PROJECTS : ALL_PROJECTS.filter((p) => p.status === filter);

  const visibleFeatured =
    filter === 'All' ? FEATURED_SHOWCASE : FEATURED_SHOWCASE.filter((p) => p.status === filter);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="home-sections">
      {/* ================= 01: WHO WE ARE + MODERN SPOTLIGHT CAROUSEL ================= */}
      <section id="vision" className="sec sec-ivory who-section">
        <div className="sec-inner who-text-wrap">
          <div className="who-copy">
            <p className="sec-eyebrow">01 — Who We Are</p>
            <h2 className="sec-title">
              Understanding Land. <em>Creating Possibilities.</em>
            </h2>
            <p className="sec-lead">
              Shakti Corporation is a growing real estate development company committed to
              identifying opportunities, developing thoughtfully planned spaces, and creating
              lasting value across diverse segments of the real estate industry.
            </p>
          </div>

          <blockquote className="chairman-quote">
            <p>{BRAND.chairmanQuote}</p>
            <footer>
              <strong>{BRAND.chairman}</strong>
              <span>Chairman, Shakti Corporations</span>
            </footer>
          </blockquote>
        </div>

        {/* Full-bleed modern spotlight carousel (center elevated, sides peeking half!) */}
        <div
          className="spotlight-carousel"
          role="region"
          aria-roledescription="carousel"
          aria-label="Shakti Corporations featured developments"
          onTouchStart={handleCarouselTouchStart}
          onTouchEnd={handleCarouselTouchEnd}
        >
          <div className="spotlight-stage">
            {FEATURED_SHOWCASE.map((item, idx) => {
              const total = FEATURED_SHOWCASE.length;
              // Shortest circular offset so cards wrap seamlessly left & right
              let offset = idx - carouselIdx;
              if (offset > total / 2) offset -= total;
              if (offset < -total / 2) offset += total;
              const absOff = Math.abs(offset);
              const isCenter = offset === 0;
              const visible = absOff <= 2;

              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => setCarouselIdx(idx)}
                  aria-label={`Focus ${item.name}`}
                  aria-current={isCenter ? 'true' : undefined}
                  className={`spotlight-card${isCenter ? ' is-center' : ''}`}
                  data-offset={Math.abs(offset) <= 2 ? offset : 'hidden'}
                  style={{
                    '--spot-offset': offset,
                    '--spot-sign': offset === 0 ? 0 : offset > 0 ? 1 : -1,
                    opacity: !visible ? 0 : isCenter ? 1 : absOff === 1 ? 0.72 : 0.42,
                    zIndex: 10 - absOff,
                    pointerEvents: visible ? 'auto' : 'none',
                  }}
                >
                  <span className="spotlight-media">
                    <img
                      src={item.image}
                      alt={`${item.name} — ${item.location}`}
                      loading="lazy"
                    />
                    {isCenter && (
                      <span className="spotlight-caption">
                        <strong>{item.name}</strong>
                        <span>
                          {item.location} · {item.metric}
                        </span>
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="spotlight-controls">
            <button
              type="button"
              className="spot-arrow"
              onClick={() => stepCarousel(-1)}
              aria-label="Previous slide"
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>

            <div className="spot-dots" role="tablist" aria-label="Choose featured project">
              {FEATURED_SHOWCASE.map((item, idx) => (
                <button
                  key={item.name}
                  type="button"
                  role="tab"
                  aria-selected={idx === carouselIdx}
                  aria-label={`Show ${item.name}`}
                  className={`spot-dot${idx === carouselIdx ? ' is-active' : ''}`}
                  onClick={() => setCarouselIdx(idx)}
                />
              ))}
            </div>

            <button
              type="button"
              className="spot-arrow"
              onClick={() => stepCarousel(1)}
              aria-label="Next slide"
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>

            <button
              type="button"
              className="spot-arrow spot-pause"
              onClick={() => setCarouselPaused((p) => !p)}
              aria-label={carouselPaused ? 'Play carousel' : 'Pause carousel'}
              title={carouselPaused ? 'Play' : 'Pause'}
            >
              {carouselPaused ? (
                <Play size={13} aria-hidden="true" />
              ) : (
                <Pause size={13} aria-hidden="true" />
              )}
            </button>
          </div>
          <span className="sr-only" aria-live="polite">
            Showing {activeSlide.name}, {activeSlide.location}
          </span>
        </div>
      </section>

      {/* ================= 02: STORY BEHIND THE VISION ================= */}
      <section className="sec sec-warm">
        <div className="sec-inner">
          <div className="sec-head">
            <p className="sec-eyebrow">02 — The Story Behind The Vision</p>
            <h2 className="sec-title">
              From Land to <em>Lasting Value</em>
            </h2>
          </div>

          <div className="story-track">
            {STORY_STEPS.map((step) => (
              <article key={step.num} className="story-card">
                <span className="story-num">{step.num}</span>
                <span className="story-dot" aria-hidden="true" />
                <h3>{step.title}</h3>
                <p>{step.copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ================= 03: MILESTONES (DARK OBSIDIAN CONTRAST) ================= */}
      <section id="milestones" className="sec sec-obsidian">
        <div className="sec-inner">
          <div className="sec-head head-row">
            <div>
              <p className="sec-eyebrow">03 — Our Milestones</p>
              <h2 className="sec-title title-light">
                Building Trust, <em>Delivering Excellence.</em>
              </h2>
            </div>
            <p className="sec-lead lead-light">
              Nearly two decades of disciplined growth across Surat, Bharuch, Dahej, and Bhavnagar.
            </p>
          </div>

          <div className="milestone-grid">
            {ALL_MILESTONES.map((m) => (
              <div key={m.label} className="milestone-card">
                <span className="milestone-val">{m.value}</span>
                <span className="milestone-lbl">{m.label}</span>
                <span className="milestone-sub">{m.sub}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= 04: LEADERSHIP ================= */}
      <section className="sec sec-ivory">
        <div className="sec-inner">
          <div className="sec-head">
            <p className="sec-eyebrow">04 — Our Leadership</p>
            <h2 className="sec-title">
              The People Behind <em>the Journey.</em>
            </h2>
          </div>

          <div className="leaders-grid">
            {LEADERS.map((leader) => (
              <article key={leader.name} className="leader-card">
                <div className="leader-photo-wrap">
                  <img src={leader.image} alt={`${leader.name}, ${leader.role}`} loading="lazy" />
                </div>
                <div className="leader-info">
                  <span className="leader-role">{leader.role}</span>
                  <h3>{leader.name}</h3>
                  <p>{leader.bio}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ================= 05: DEVELOPMENT PROCESS ================= */}
      <section id="process" className="sec sec-warm">
        <div className="sec-inner">
          <div className="sec-head">
            <p className="sec-eyebrow">05 — Our Development Process</p>
            <h2 className="sec-title">
              Six Steps From <em>Opportunity to Landmark.</em>
            </h2>
          </div>

          <div className="six-grid">
            {PROCESS_STEPS.map((step) => (
              <article key={step.num} className="step-card">
                <span className="step-num">{step.num}</span>
                <h3>{step.title}</h3>
                <p>{step.copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ================= 06: PORTFOLIO (FEATURED + ALL 23 PROJECTS) ================= */}
      <section id="projects" className="sec sec-ivory">
        <div className="sec-inner">
          <div className="portfolio-head">
            <div>
              <p className="sec-eyebrow">06 — Our Projects</p>
              <h2 className="sec-title">
                23 Developments Across <em>Gujarat.</em>
              </h2>
            </div>

            <div className="filter-pills" role="tablist" aria-label="Filter projects by status">
              {FILTERS.map((f) => {
                const active = filter === f;
                return (
                  <button
                    key={f}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`filter-pill${active ? ' is-active' : ''}`}
                    onClick={() => setFilter(f)}
                  >
                    {f}
                  </button>
                );
              })}
            </div>
          </div>

          {visibleFeatured.length > 0 && (
            <div className="featured-grid">
              {visibleFeatured.map((proj) => (
                <article key={proj.name} className="proj-card">
                  <div className="proj-img-wrap">
                    <img src={proj.image} alt={`${proj.name} — ${proj.location}`} loading="lazy" />
                    <span className={`proj-badge badge-${proj.status.toLowerCase()}`}>
                      {proj.status}
                    </span>
                  </div>
                  <div className="proj-body">
                    <div className="proj-top">
                      <h3>{proj.name}</h3>
                      <span className="proj-type">{proj.type}</span>
                    </div>
                    <p className="proj-metric">{proj.metric}</p>
                    <p className="proj-loc">
                      <MapPin size={13} aria-hidden="true" />
                      <span>{proj.location}</span>
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Complete Verified 23-Project Directory */}
          <div className="directory-wrap">
            <div className="directory-head">
              <h3>Complete Project Directory</h3>
              <span>{visibleProjects.length} developments shown</span>
            </div>
            <div className="directory-table" role="table" aria-label="Shakti Corporations project directory">
              <div className="dir-row dir-header" role="row">
                <span role="columnheader">#</span>
                <span role="columnheader">Project</span>
                <span role="columnheader">Location</span>
                <span role="columnheader">Segment</span>
                <span role="columnheader">Scale</span>
                <span role="columnheader">Status</span>
              </div>
              {visibleProjects.map((p) => (
                <div key={p.num} className="dir-row" role="row">
                  <span role="cell" className="dir-num">{p.num}</span>
                  <div role="cell" className="dir-name-cell">
                    <strong>{p.name}</strong>
                    <span className="dir-mobile-meta">
                      {p.location} · {p.category} · {p.scale}
                    </span>
                  </div>
                  <span role="cell" className="dir-muted">{p.location}</span>
                  <span role="cell">{p.category}</span>
                  <span role="cell" className="dir-muted">{p.scale}</span>
                  <span role="cell" className={`dir-status status-${p.status.toLowerCase()}`}>
                    {p.year}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================= 07: OUR STRENGTHS ================= */}
      <section className="sec sec-warm">
        <div className="sec-inner">
          <div className="sec-head">
            <p className="sec-eyebrow">07 — Our Strengths</p>
            <h2 className="sec-title">
              Built on Experience, <em>Guided by Vision.</em>
            </h2>
          </div>

          <div className="six-grid strengths-grid">
            {STRENGTHS.map((s) => (
              <article key={s.num} className="strength-card">
                <span className="step-num">{s.num}</span>
                <h3>{s.title}</h3>
                <p>{s.copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ================= 08: FUTURE VISION ================= */}
      <section className="sec sec-obsidian">
        <div className="sec-inner">
          <div className="sec-head head-row">
            <div>
              <p className="sec-eyebrow">08 — Future Vision</p>
              <h2 className="sec-title title-light">
                The Road <em>Ahead.</em>
              </h2>
            </div>
            <p className="sec-lead lead-light">
              A focused expansion for lasting value — remaining committed to our roots while
              embracing integrated future developments.
            </p>
          </div>

          <div className="vision-grid">
            {FUTURE_PILLARS.map((item) => (
              <article key={item.num} className="vision-card">
                <span className="vision-num">{item.num}</span>
                <h3>{item.title}</h3>
                <p>{item.copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ================= 09: CONTACT & INQUIRY ================= */}
      <section id="contact" className="sec sec-ivory">
        <div className="sec-inner contact-grid">
          <div className="contact-info">
            <p className="sec-eyebrow">09 — Contact Us</p>
            <h2 className="sec-title">
              Let’s Build Something <em>That Matters.</em>
            </h2>
            <p className="sec-lead">
              Speak directly with our team for residential, commercial, plotted land, or
              hospitality inquiries across Surat and Bharuch.
            </p>

            <div className="contact-list">
              <a href={`tel:${BRAND.phone.replace(/\s+/g, '')}`} className="contact-item">
                <span className="contact-icon">
                  <Phone size={18} aria-hidden="true" />
                </span>
                <div>
                  <span className="contact-lbl">Call</span>
                  <strong>{BRAND.phone}</strong>
                </div>
              </a>

              <a href={`mailto:${BRAND.email}`} className="contact-item">
                <span className="contact-icon">
                  <Mail size={18} aria-hidden="true" />
                </span>
                <div>
                  <span className="contact-lbl">Email</span>
                  <strong>{BRAND.email}</strong>
                </div>
              </a>

              <div className="contact-item">
                <span className="contact-icon">
                  <MapPin size={18} aria-hidden="true" />
                </span>
                <div>
                  <span className="contact-lbl">Office</span>
                  <strong>{BRAND.address}</strong>
                </div>
              </div>
            </div>
          </div>

          <div className="inquiry-panel">
            {submitted ? (
              <div className="inquiry-success" role="status">
                <CheckCircle2 size={36} className="success-icon" aria-hidden="true" />
                <h3>Thank you, {formData.name}.</h3>
                <p>
                  Your inquiry regarding <strong>{formData.interest}</strong> projects has been
                  recorded. Our Surat team will contact you at <strong>{formData.phone}</strong>.
                </p>
                <button
                  type="button"
                  className="submit-btn"
                  onClick={() => {
                    setSubmitted(false);
                    setFormData({ name: '', phone: '', interest: 'Residential', message: '' });
                  }}
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="inquiry-form" noValidate>
                <h3>Request Project Details</h3>
                <label className="field">
                  <span>Full Name</span>
                  <input
                    type="text"
                    required
                    placeholder="Your name"
                    value={formData.name}
                    onChange={(e) => setFormData((d) => ({ ...d, name: e.target.value }))}
                  />
                </label>
                <label className="field">
                  <span>Phone Number</span>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98765 43210"
                    value={formData.phone}
                    onChange={(e) => setFormData((d) => ({ ...d, phone: e.target.value }))}
                  />
                </label>
                <label className="field">
                  <span>Segment of Interest</span>
                  <select
                    value={formData.interest}
                    onChange={(e) => setFormData((d) => ({ ...d, interest: e.target.value }))}
                  >
                    <option value="Residential">Residential Apartments & Villas</option>
                    <option value="Commercial">Commercial Hub & Retail</option>
                    <option value="Plots">Open Plots & Industrial</option>
                    <option value="Hospitality">Hospitality & Resort</option>
                  </select>
                </label>
                <label className="field">
                  <span>Message</span>
                  <textarea
                    rows={3}
                    placeholder="Tell us what kind of space you're looking for..."
                    value={formData.message}
                    onChange={(e) => setFormData((d) => ({ ...d, message: e.target.value }))}
                  />
                </label>
                <button type="submit" className="submit-btn">
                  <span>Submit Inquiry</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* ================= PREMIUM BRAND FOOTER ================= */}
      <footer className="site-mega-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <a href="#hero" className="footer-logo" onClick={onBackToTop}>
              <ShaktiMark size={30} className="footer-mark" />
              <div>
                <span className="footer-name">SHAKTI</span>
                <span className="footer-sub">CORPORATIONS</span>
              </div>
            </a>
            <p className="footer-tag">
              We Make <em>Land Matter.</em>
            </p>
            <p className="footer-pillars">
              Residential · Commercial · Industrial · Hospitality
            </p>
          </div>

          <div className="footer-col">
            <h4>Explore</h4>
            <ul>
              <li><a href="#hero" onClick={onBackToTop}>Showcase</a></li>
              <li><a href="#vision">Who We Are</a></li>
              <li><a href="#milestones">Milestones</a></li>
              <li><a href="#process">Development Process</a></li>
              <li><a href="#projects">All 23 Projects</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Segments</h4>
            <ul>
              <li><a href="#projects">Residential High-Rise</a></li>
              <li><a href="#projects">Commercial Hubs</a></li>
              <li><a href="#projects">Plotted Estates</a></li>
              <li><a href="#projects">Resort & Hospitality</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Connect</h4>
            <ul>
              <li><a href={`tel:${BRAND.phone.replace(/\s+/g, '')}`}>{BRAND.phone}</a></li>
              <li><a href={`mailto:${BRAND.email}`}>{BRAND.email}</a></li>
              <li className="footer-addr">{BRAND.address}</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Shakti Corporations. Est. 2007 · Surat, Gujarat.</span>
          <span>Understanding Land · Creating Possibilities</span>
        </div>
      </footer>
    </div>
  );
}
