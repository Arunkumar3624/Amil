import React, { useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Clock, MapPin } from 'lucide-react';
import { TRAVEL_COLLAGE_FRAMES, type TravelCollageFrame } from '../data/hotelData';
import { PalaceCardEdges } from './PalaceCardEdges';

const DestinationWizardCard: React.FC<{ card: TravelCollageFrame }> = ({ card }) => {
  const [slideIdx, setSlideIdx] = useState(0);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');

  const totalSlides = card.slides.length;
  const activeSlide = card.slides[slideIdx] ?? card.slides[0];

  const stepSlide = (next: number) => {
    const normalized = (next + totalSlides) % totalSlides;
    setDirection(normalized >= slideIdx || (slideIdx === totalSlides - 1 && normalized === 0) ? 'next' : 'prev');
    setSlideIdx(normalized);
  };

  return (
    <article className="dest-wizard-card reveal-sheet">
      {/* Full-Width 3-Slide Interactive Image Screen with Dedicated Per-Slide Content */}
      <div className="dest-screen-viewport">
        <div
          key={`${card.id}-${slideIdx}`}
          className={`dest-screen-slide slide-${direction}`}
        >
          <img
            src={activeSlide.url}
            alt={`${activeSlide.slideTitle} — ${activeSlide.city}`}
            className="dest-screen-img"
            loading="lazy"
          />

          {/* Top Bar Inside Screen: Role Pill + Desktop Slide Controls */}
          <div className="dest-screen-topbar">
            <span className="dest-role-badge">{activeSlide.roleTag}</span>

            <div className="dest-screen-nav">
              <button
                type="button"
                className="dest-arrow-btn"
                onClick={() => stepSlide(slideIdx - 1)}
                aria-label={`Previous slide for ${card.title}`}
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                className="dest-arrow-btn"
                onClick={() => stepSlide(slideIdx + 1)}
                aria-label={`Next slide for ${card.title}`}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* Dedicated Per-Slide Structured Details Rendered Inside the Full-Width Image Screen */}
          <div className="dest-screen-overlay-card">
            <div className="dest-overlay-meta">
              <span className="dest-overlay-city">
                <MapPin size={12} aria-hidden="true" />
                <span>{activeSlide.city}</span>
              </span>
              <span className="dest-overlay-hours num">
                <Clock size={12} aria-hidden="true" />
                <span>{activeSlide.openingHours}</span>
              </span>
            </div>

            <h3>{activeSlide.slideTitle}</h3>
            <p className="dest-overlay-desc">{activeSlide.slideDetails}</p>
          </div>
        </div>
      </div>

      {/* Bottom Wizard Controls + Route Footer */}
      <div className="dest-card-footer">
        <PalaceCardEdges tone="dark-gold" corners={['bl', 'br']} />
        {/* Desktop 3-Step Tabs (unnumbered) */}
        <div className="dest-slide-tabs" role="tablist" aria-label={`${card.title} photo slides`}>
          {card.slides.map((s, idx) => (
            <button
              key={s.stepLabel + idx}
              type="button"
              role="tab"
              aria-selected={idx === slideIdx}
              className={`dest-step-pill ${idx === slideIdx ? 'active' : ''}`}
              onClick={() => stepSlide(idx)}
            >
              <span>{s.stepLabel}</span>
            </button>
          ))}
        </div>

        {/* Mobile Compact < Active Label > Switcher Inside Card */}
        <div className="dest-mobile-switcher">
          <button
            type="button"
            className="dest-mob-arrow"
            onClick={() => stepSlide(slideIdx - 1)}
            aria-label={`Previous slide for ${card.title}`}
          >
            <ChevronLeft size={16} />
          </button>
          <div className="dest-mob-center" aria-live="polite">
            <strong>{activeSlide.stepLabel}</strong>
          </div>
          <button
            type="button"
            className="dest-mob-arrow"
            onClick={() => stepSlide(slideIdx + 1)}
            aria-label={`Next slide for ${card.title}`}
          >
            <ChevronRight size={16} />
          </button>
        </div>

        <div className="dest-route-summary">
          <span className="dest-distance num">{card.distance}</span>
          <a
            href={card.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="collage-map-cta"
          >
            <span>Open Directions</span>
            <ArrowUpRight size={14} />
          </a>
        </div>
      </div>
    </article>
  );
};

export const ExploreCollageSection: React.FC = () => {
  return (
    <section id="destinations" className="section section-ivory collage-showcase-section">
      <div className="container">
        <div className="wizard-section-top reveal-sheet">
          <div>
            <span className="eyebrow dark">Campus &amp; Regional Guide</span>
            <h2>
              From Our Gates to <em>Regional Hotspots</em>
            </h2>
          </div>
          <p className="wizard-top-sub">
            Discover nearby temples, Western Ghats waterfalls, and hill trails around Rajapalayam with cities, visiting hours, and travel distances.
          </p>
        </div>

        <div className="dest-wizard-grid">
          {TRAVEL_COLLAGE_FRAMES.map((card) => (
            <DestinationWizardCard key={card.id} card={card} />
          ))}
        </div>
      </div>
    </section>
  );
};
