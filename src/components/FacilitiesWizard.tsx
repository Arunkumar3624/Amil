import React, { useRef, useState } from 'react';
import { ArrowRight, Check, ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import { FACILITIES_WIZARD_DATA, type FacilityWizardItem } from '../data/hotelData';
import { PalaceCardEdges } from './PalaceCardEdges';

interface FacilitiesWizardProps {
  onAction: (facility: FacilityWizardItem) => void;
}

export const FacilitiesWizard: React.FC<FacilitiesWizardProps> = ({ onAction }) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [angleIdx, setAngleIdx] = useState(0);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const total = FACILITIES_WIZARD_DATA.length;
  const current = FACILITIES_WIZARD_DATA[activeIdx] ?? FACILITIES_WIZARD_DATA[0];
  const currentImages = current.images;
  const activePhoto = currentImages[angleIdx] ?? currentImages[0];

  const goToIndex = (nextIndex: number) => {
    const normalized = (nextIndex + total) % total;
    setDirection(normalized >= activeIdx || (activeIdx === total - 1 && normalized === 0) ? 'next' : 'prev');
    setActiveIdx(normalized);
    setAngleIdx(0);
  };

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let targetIdx: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      targetIdx = (idx + 1) % total;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      targetIdx = (idx - 1 + total) % total;
    } else if (e.key === 'Home') {
      targetIdx = 0;
    } else if (e.key === 'End') {
      targetIdx = total - 1;
    }
    if (targetIdx !== null) {
      e.preventDefault();
      goToIndex(targetIdx);
      tabRefs.current[targetIdx]?.focus();
    }
  };

  return (
    <section id="facilities" className="section section-ivory facilities-wizard-section">
      <div className="container">
        <div className="wizard-section-top reveal-sheet">
          <div>
            <span className="eyebrow dark">Campus Amenities · Rajapalayam</span>
            <h2>
              Six Signature <em>Facilities</em>
            </h2>
          </div>
          <p className="wizard-top-sub">
            Select any campus wing below to view photo angles, daily operating hours, and guest amenities included with your stay.
          </p>
        </div>

        {/* Desktop 6-Tab Selector Strip + Mobile < Title > Arrow Switcher */}
        <div className="facility-wizard-nav-wrap reveal-sheet">
          <div className="facility-mobile-switcher">
            <button
              type="button"
              className="facility-mob-arrow"
              onClick={() => goToIndex(activeIdx - 1)}
              aria-label="Previous facility"
            >
              <ChevronLeft size={18} />
            </button>
            <div className="facility-mob-title-box" aria-live="polite">
              <strong>{current.tabLabel}</strong>
            </div>
            <button
              type="button"
              className="facility-mob-arrow"
              onClick={() => goToIndex(activeIdx + 1)}
              aria-label="Next facility"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          <div
            className="facility-wizard-steps"
            role="tablist"
            aria-label="Hotel Amil Six Facilities"
          >
            {FACILITIES_WIZARD_DATA.map((item, idx) => {
              const isSelected = idx === activeIdx;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  id={`facility-tab-${item.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls={`facility-panel-${item.id}`}
                  tabIndex={isSelected ? 0 : -1}
                  className={`fac-step-btn ${isSelected ? 'active' : ''}`}
                  onClick={() => goToIndex(idx)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                >
                  <span className="fac-step-label">{item.tabLabel}</span>
                </button>
              );
            })}
          </div>

          <div className="wizard-progress-track" aria-hidden="true">
            <div
              className="wizard-progress-fill"
              style={{ width: `${((activeIdx + 1) / total) * 100}%` }}
            />
          </div>
        </div>

        {/* Animated Slide Card */}
        <div
          key={current.id}
          id={`facility-panel-${current.id}`}
          role="tabpanel"
          aria-labelledby={`facility-tab-${current.id}`}
          tabIndex={0}
          className={`facility-wizard-card theme-${current.accentTheme} slide-${direction}`}
        >
          <PalaceCardEdges tone="dark-gold" />
          {/* Left Stage: Multi-Angle Photo Frame */}
          <div className="facility-pov-stage">
            <div className="facility-pov-main">
              <img key={activePhoto.url} src={activePhoto.url} alt={`${current.title} - ${activePhoto.angleLabel}`} />
              <div className="pov-main-overlay">
                <span className="pov-angle-badge">{activePhoto.angleLabel}</span>
              </div>
            </div>

            {/* 3 Viewpoint Thumbnails */}
            <div className="facility-pov-thumbs" role="group" aria-label={`Camera viewpoints for ${current.title}`}>
              {currentImages.map((img, iIdx) => (
                <button
                  key={img.url + iIdx}
                  type="button"
                  className={`pov-thumb-card ${iIdx === angleIdx ? 'active' : ''}`}
                  onClick={() => setAngleIdx(iIdx)}
                  aria-pressed={iIdx === angleIdx}
                >
                  <img src={img.url} alt={`${current.title} ${img.angleLabel}`} />
                  <span className="pov-thumb-cap">{img.angleLabel}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Right Panel: Concise Facility Details */}
          <div className="facility-detail-body">
            <div className="facility-meta-top">
              <span className="fac-hours-pill num">
                <Clock size={12} aria-hidden="true" /> {current.hours}
              </span>
            </div>

            <span className="fac-subtitle">{current.subtitle}</span>
            <h3>{current.title}</h3>

            <p className="fac-desc-prose fac-desc-desktop">{current.description}</p>
            <p className="fac-desc-prose fac-desc-mobile">{current.mobileDescription}</p>

            <ul className="fac-highlights-list">
              {current.highlights.map((hl) => (
                <li key={hl}>
                  <Check size={14} className="fac-check-icon" aria-hidden="true" />
                  <span>{hl}</span>
                </li>
              ))}
            </ul>

            <div className="fac-footer-actions">
              <button
                type="button"
                className={`${current.actionType === 'banquet' ? 'btn-coral' : 'btn-gold'} btn-sm`}
                onClick={() => onAction(current)}
              >
                <span>{current.actionLabel}</span>
                <ArrowRight size={15} />
              </button>

              <div className="wizard-arrow-group">
                <button
                  type="button"
                  className="wizard-arrow-btn"
                  onClick={() => goToIndex(activeIdx - 1)}
                  aria-label="Previous facility"
                >
                  <ChevronLeft size={18} />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  className="wizard-arrow-btn"
                  onClick={() => goToIndex(activeIdx + 1)}
                  aria-label="Next facility"
                >
                  <span>Next</span>
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
