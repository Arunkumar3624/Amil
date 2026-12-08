import React, { useEffect, useRef, useState } from 'react';

export type PalaceCornerPos = 'tl' | 'tr' | 'br' | 'bl';

interface PalaceCardEdgesProps {
  tone?: 'gold' | 'dark-gold';
  corners?: readonly PalaceCornerPos[];
}

const DEFAULT_CORNERS: readonly PalaceCornerPos[] = ['tl', 'tr', 'br', 'bl'];

export const PalaceCardEdges: React.FC<PalaceCardEdgesProps> = ({
  tone = 'gold',
  corners = DEFAULT_CORNERS,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof window === 'undefined' ||
      !('IntersectionObserver' in window) ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`palace-card-edges palace-card-edges--${tone} ${visible ? 'is-visible' : ''}`}
      aria-hidden="true"
    >
      {corners.map((pos) => (
        <svg
          key={pos}
          viewBox="0 0 112 112"
          fill="none"
          className={`palace-edge-corner palace-edge-corner--${pos}`}
        >
          {/* Outer Embossed Stepped Royal Frame Molding */}
          <path
            d="M8,100 V30 C8,15 15,8 30,8 H100"
            className="edge-draw-outer"
          />

          {/* Secondary Inner Palace Bead Rail */}
          <path
            d="M15,86 V32 C15,20 20,15 32,15 H86"
            className="edge-draw-inner"
          />

          {/* Third Delicate Inner Cusp Line */}
          <path
            d="M22,64 V34 C22,25 25,22 34,22 H64"
            className="edge-draw-scroll"
          />

          {/* Twin Cascading Mango-Paisley S-Scroll Vines */}
          <path
            d="M19,62 C19,44 35,38 41,49 C44,55 37,61 31,56"
            className="edge-draw-scroll"
          />
          <path
            d="M62,19 C44,19 38,35 49,41 C55,44 61,37 56,31"
            className="edge-draw-scroll"
          />

          {/* Extended Side Scroll Loops Ending in Buds */}
          <path
            d="M15,78 C24,78 27,71 22,67"
            className="edge-draw-scroll"
          />
          <path
            d="M78,15 C78,24 71,27 67,22"
            className="edge-draw-scroll"
          />

          {/* Ornate 5-Petal Sculpted Corner Lotus Fan with Engraved Veins */}
          <g className="edge-bloom">
            <path
              d="M19,19 C32,20 40,28 42,42 C28,40 20,32 19,19 Z"
              className="edge-fill-primary edge-leaf-outline"
            />
            <line x1="22" y1="22" x2="39" y2="39" className="edge-leaf-vein" />
            <path
              d="M17,25 C23,32 26,39 23,48 C16,42 14,33 17,25 Z"
              className="edge-fill-accent edge-leaf-outline"
            />
            <line x1="18" y1="28" x2="21" y2="44" className="edge-leaf-vein" />
            <path
              d="M25,17 C32,23 39,26 48,23 C42,16 33,14 25,17 Z"
              className="edge-fill-accent edge-leaf-outline"
            />
            <line x1="28" y1="18" x2="44" y2="21" className="edge-leaf-vein" />
            {/* Outer Carved Wing Buds */}
            <path
              d="M16,46 C22,49 25,54 20,59 C16,54 15,50 16,46 Z"
              className="edge-fill-primary edge-leaf-outline"
            />
            <path
              d="M46,16 C49,22 54,25 59,20 C54,16 50,15 46,16 Z"
              className="edge-fill-primary edge-leaf-outline"
            />
            {/* Corner Diamond Core & Pearl Constellation */}
            <path d="M12,12 L19,15 L15,19 Z" className="edge-pearl" />
            <circle cx="15" cy="15" r="2.8" className="edge-pearl" />
            <circle cx="70" cy="15" r="2.4" className="edge-pearl" />
            <circle cx="82" cy="15" r="1.9" className="edge-pearl" />
            <circle cx="94" cy="15" r="1.4" className="edge-pearl" />
            <circle cx="15" cy="70" r="2.4" className="edge-pearl" />
            <circle cx="15" cy="82" r="1.9" className="edge-pearl" />
            <circle cx="15" cy="94" r="1.4" className="edge-pearl" />
          </g>
        </svg>
      ))}
    </div>
  );
};
