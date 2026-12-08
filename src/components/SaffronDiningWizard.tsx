import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import { SAFFRON_WIZARD_SLIDES } from '../data/hotelData';
import { PalaceCardEdges } from './PalaceCardEdges';

export const SaffronDiningWizard: React.FC = () => {
  const [slideIdx, setSlideIdx] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const total = SAFFRON_WIZARD_SLIDES.length;
  const slide = SAFFRON_WIZARD_SLIDES[slideIdx] ?? SAFFRON_WIZARD_SLIDES[0];

  const handleSelect = (next: number) => {
    setSlideIdx((next + total) % total);
  };

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let target: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      target = (idx + 1) % total;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      target = (idx - 1 + total) % total;
    } else if (e.key === 'Home') {
      target = 0;
    } else if (e.key === 'End') {
      target = total - 1;
    }
    if (target !== null) {
      e.preventDefault();
      handleSelect(target);
      tabRefs.current[target]?.focus();
    }
  };

  return (
    <section id="dining" className="section dining-wizard-section">
      <div className="container">
        <div className="dining-wizard-head reveal-sheet">
          <div>
            <span className="eyebrow dark">All-Day Hospitality Kitchen</span>
            <h2>
              Saffron Dining <em>&amp; Amil Bakery</em>
            </h2>
          </div>

          <div className="dining-wizard-controls">
            <button
              type="button"
              className="dining-nav-circle"
              onClick={() => handleSelect(slideIdx - 1)}
              aria-label="Previous Saffron menu slide"
            >
              <ChevronLeft size={18} />
            </button>
            <div className="dining-mobile-title-box" aria-live="polite">
              <strong>{slide.tabLabel}</strong>
            </div>
            <button
              type="button"
              className="dining-nav-circle"
              onClick={() => handleSelect(slideIdx + 1)}
              aria-label="Next Saffron menu slide"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {/* Compact 3-Step Wizard Pills */}
        <div
          className="dining-step-pills reveal-sheet"
          role="tablist"
          aria-label="Saffron Dining Wizard Steps"
        >
          {SAFFRON_WIZARD_SLIDES.map((s, idx) => {
            const active = idx === slideIdx;
            return (
              <button
                key={s.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                id={`dining-tab-${s.id}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={`dining-panel-${s.id}`}
                tabIndex={active ? 0 : -1}
                className={`dining-pill-btn ${active ? 'active' : ''}`}
                onClick={() => handleSelect(idx)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
              >
                <span>{s.tabLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Single Animated Wizard Slide Deck */}
        <div
          key={slide.id}
          id={`dining-panel-${slide.id}`}
          role="tabpanel"
          aria-labelledby={`dining-tab-${slide.id}`}
          tabIndex={0}
          className={`dining-wizard-stage ${slide.themeClass} ${slide.animClass}`}
        >
          <PalaceCardEdges
            tone={slide.themeClass === 'slide-theme-chettinad' ? 'gold' : 'dark-gold'}
          />
          <div className="dining-stage-media">
            <img src={slide.heroImage} alt={slide.title} />
            <div className="dining-media-caption">
              <span className="dining-hours-chip num">
                <Clock size={12} aria-hidden="true" /> {slide.hours}
              </span>
            </div>
          </div>

          <div className="dining-stage-content">
            <div className="dining-content-top">
              <h3>{slide.title}</h3>
              <p>{slide.intro}</p>
            </div>

            <div className="dining-compact-grid">
              {slide.items.map((entry) => (
                <div key={entry.name} className="dining-menu-tile">
                  <div className="dining-tile-head">
                    <h4>{entry.name}</h4>
                    <span className="dining-tile-price num">{entry.price}</span>
                  </div>
                  <p>{entry.desc}</p>
                </div>
              ))}
            </div>

            <div className="dining-stage-bottom">
              <span className="dining-bottom-note">
                Prepared fresh to order · Dine-in &amp; 24-hour room delivery
              </span>
              <button
                type="button"
                className="btn-gold btn-sm"
                onClick={() => handleSelect(slideIdx + 1)}
              >
                <span>
                  {slideIdx < total - 1
                    ? `Next: ${SAFFRON_WIZARD_SLIDES[slideIdx + 1].tabLabel}`
                    : 'Back to Breakfast & Bakery'}
                </span>
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
