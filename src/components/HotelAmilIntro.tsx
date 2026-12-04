import React, { useEffect, useRef } from 'react';
import { HotelAmilLogo } from './HotelAmilLogo';

interface HotelAmilIntroProps {
  visible: boolean;
  onComplete: () => void;
}

export const HotelAmilIntro: React.FC<HotelAmilIntroProps> = ({ visible, onComplete }) => {
  const enterBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!visible) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      onComplete();
      return;
    }

    document.body.style.overflow = 'hidden';
    const timer = window.setTimeout(() => {
      onComplete();
    }, 3300);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onComplete();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [visible, onComplete]);

  return (
    <div
      className={`intro-overlay ${visible ? 'animate' : 'is-hidden'}`}
      aria-label="Hotel Amil Brand Intro"
      aria-hidden={!visible}
    >
      <div className="intro-radial-aura" aria-hidden="true" />
      <div className="intro-content">
        <HotelAmilLogo variant="full" tone="gold" animated={visible} className="amil-intro-svg" />
        <div className="intro-progress-wrap" aria-hidden="true">
          <div className="intro-progress-bar" />
        </div>
        <button
          ref={enterBtnRef}
          type="button"
          className="skip-intro-btn"
          onClick={onComplete}
          tabIndex={visible ? 0 : -1}
        >
          Enter Hotel Amil
        </button>
      </div>
    </div>
  );
};
