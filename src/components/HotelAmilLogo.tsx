import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

interface HotelAmilLogoProps {
  variant?: 'full' | 'compact';
  tone?: 'crimson' | 'gold' | 'light';
  animated?: boolean;
  className?: string;
}

/**
 * Architectural crest SVG for Hotel Amil:
 * - Corner towers with flared cornices & recessed vertical window piers
 * - Clear gutter separation between wing window bays and the central portico
 * - Building elevations seated cleanly atop the tapered sweeping horizon arc (zero line collision)
 * - Classic italic "Hotel Amıl" wordmark with 8-point starburst crowning the dotless "ı"
 * - 3-strand calligraphic infinity ribbon flourish, flanking arrows, and "For Your Comfort..."
 */
export const HotelAmilLogo: React.FC<HotelAmilLogoProps> = ({
  variant = 'full',
  tone = 'gold',
  animated = false,
  className = '',
}) => {
  const uid = React.useId().replace(/:/g, '');
  const gradId = `amil-foil-${uid}`;
  const textRef = useRef<SVGTextElement | null>(null);

  const [starPos, setStarPos] = useState<{ x: number; y: number }>(() =>
    variant === 'compact' ? { x: 152, y: 40.5 } : { x: 294, y: 141 }
  );

  useLayoutEffect(() => {
    let cancelled = false;
    const measureGlyph = () => {
      const textEl = textRef.current;
      if (!textEl || cancelled) return;
      try {
        // Index 8 in "Hotel Amıl" is the dotless 'ı'
        const extent = textEl.getExtentOfChar(8);
        if (extent && extent.width > 0) {
          setStarPos({
            x: extent.x + extent.width * 0.56,
            y: variant === 'compact' ? extent.y + 1.2 : extent.y + 0.5,
          });
        }
      } catch {
        // Fallback already set
      }
    };

    measureGlyph();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(measureGlyph);
    }
    return () => {
      cancelled = true;
    };
  }, [variant]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      const textEl = textRef.current;
      if (!textEl) return;
      try {
        const extent = textEl.getExtentOfChar(8);
        if (extent && extent.width > 0) {
          setStarPos({
            x: extent.x + extent.width * 0.56,
            y: variant === 'compact' ? extent.y + 1.2 : extent.y + 0.5,
          });
        }
      } catch {
        // Ignore
      }
    }, 350);
    return () => window.clearTimeout(t);
  }, [variant]);

  const primary =
    tone === 'crimson' ? '#B11E26' : tone === 'gold' ? `url(#${gradId})` : '#F6F2EA';
  const solidAccent = tone === 'crimson' ? '#B11E26' : '#D4AF6A';
  const subtleFill = tone === 'crimson' ? 'rgba(177, 30, 38, 0.06)' : 'rgba(212, 175, 106, 0.06)';

  if (variant === 'compact') {
    return (
      <svg
        viewBox="0 0 250 86"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-label="Hotel Amil — For Your Comfort..."
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F6E6C2" />
            <stop offset="50%" stopColor="#D4AF6A" />
            <stop offset="100%" stopColor="#A67C38" />
          </linearGradient>
        </defs>

        {/* Clean non-overlapping miniature building elevation sitting above horizon arc */}
        <g stroke={primary} strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M52 34 V8 H70 V12 H115 V6 H135 V12 H180 V8 H198 V34 Q125 23 52 34 Z"
            fill={subtleFill}
            stroke="none"
          />

          {/* Left & Right Corner Towers (seated at y=33.5 on arc slope) */}
          <path strokeWidth="1.05" d="M52 33.5 V8 L48 5 H74 L70 8 V30.5" />
          <path strokeWidth="1.05" d="M180 30.5 V8 L176 5 H202 L198 8 V33.5" />
          {/* Tower Pilaster Frames */}
          <rect strokeWidth="0.65" x="55" y="10.5" width="12" height="19" />
          <rect strokeWidth="0.65" x="183" y="10.5" width="12" height="19" />

          {/* Main Wings & Central Stepped Crest */}
          <path strokeWidth="0.95" d="M70 12 H115 V6 L111 3.5 H139 L135 6 V12 H180" />
          <rect strokeWidth="0.8" x="118" y="8" width="14" height="10.5" />

          {/* Wing Windows (strictly clear of towers & portico x=104..146) */}
          {[14.5, 21.5].map((y) => (
            <g key={`cw-${y}`} strokeWidth="0.65">
              <rect x="75" y={y} width="10" height="4.2" />
              <rect x="89" y={y} width="10" height="4.2" />
              <rect x="151" y={y} width="10" height="4.2" />
              <rect x="165" y={y} width="10" height="4.2" />
            </g>
          ))}

          {/* Grand Central Portico (cleanly centered inside x=104..146, stops at y=28.5 above arc) */}
          <path strokeWidth="0.95" d="M104 28.5 V20.5 L101 18.8 H149 L146 20.5 V28.5" />
          <line strokeWidth="1.35" x1="114" y1="22.5" x2="136" y2="22.5" />
          <rect strokeWidth="0.7" x="115" y="24.5" width="20" height="4" />
        </g>

        {/* Sweeping Tapered Horizon Arc */}
        <path d="M22 40 Q125 22 228 40 Q125 26 22 40 Z" fill={primary} />

        {/* Classic Serif Italic Wordmark */}
        <text
          ref={textRef}
          x="123"
          y="65"
          textAnchor="middle"
          fill={primary}
          style={{
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            fontStyle: 'italic',
            fontWeight: 700,
            fontSize: '33px',
            letterSpacing: '0.02em',
          }}
        >
          {'Hotel Am\u0131l'}
        </text>

        {/* 8-Point Starburst over dotless ı */}
        <g transform={`translate(${starPos.x}, ${starPos.y})`}>
          <path
            d="M0 -6 L1.3 -1.9 L5.6 -3.2 L2.5 0 L5.6 3.2 L1.3 1.9 L0 6 L-1.3 1.9 L-5.6 3.2 L-2.5 0 L-5.6 -3.2 L-1.3 -1.9 Z"
            fill={solidAccent}
          />
          <circle r="1.05" fill="#FFF7DF" />
        </g>

        {/* Calligraphic Infinity Ribbon & Arrows */}
        <g>
          <path d="M18 76.5 H96" stroke={solidAccent} strokeWidth="0.95" strokeLinecap="round" />
          <path d="M15 76.5 L21 74.5 V78.5 Z" fill={solidAccent} />
          <path
            d="M101 76.5 C101 71, 114 71, 125 76.5 C136 82, 149 82, 149 76.5 C149 71, 136 71, 125 76.5 C114 82, 101 82, 101 76.5 Z"
            stroke={solidAccent}
            strokeWidth="1.15"
            fill="none"
          />
          <path
            d="M105 76.5 C109 73, 118 73.5, 125 76.5 C132 79.5, 141 80, 145 76.5"
            stroke={solidAccent}
            strokeWidth="0.7"
            opacity="0.75"
            fill="none"
          />
          <path d="M154 76.5 H232" stroke={solidAccent} strokeWidth="0.95" strokeLinecap="round" />
          <path d="M235 76.5 L229 74.5 V78.5 Z" fill={solidAccent} />
        </g>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 460 278"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${animated ? 'amil-svg-animated' : ''} ${className}`}
      role="img"
      aria-label="Hotel Amil — For Your Comfort..."
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F6E6C2" />
          <stop offset="48%" stopColor="#D6B067" />
          <stop offset="100%" stopColor="#9E7332" />
        </linearGradient>
      </defs>

      {/* 1. Detailed Architectural Building Facade — seated cleanly above arc with clear gutters */}
      <g className="logo-facade" stroke={primary} strokeLinecap="round" strokeLinejoin="round">
        {/* Soft Architectural Silhouette Fill terminating smoothly along arc */}
        <path
          className="facade-fill"
          d="M84 118 V22 H122 V29 H208 V16 H252 V29 H338 V22 H376 V118 Q230 92 84 118 Z"
          fill={subtleFill}
          stroke="none"
        />

        {/* Corner Towers with Flared Cornices & Recessed Vertical Piers */}
        <path className="draw-line draw-tower" strokeWidth="1.6" d="M84 118 V22 L75 14 H130 L122 22 V111" />
        <path className="draw-line draw-tower" strokeWidth="1.6" d="M338 111 V22 L330 14 H385 L376 22 V118" />
        {/* Recessed Vertical Tower Framing Piers */}
        <rect className="draw-line draw-tower" strokeWidth="0.9" x="90" y="28" width="26" height="79" />
        <rect className="draw-line draw-tower" strokeWidth="0.9" x="344" y="28" width="26" height="79" />

        {/* Central Roofline, Coping Bands & Elevated Central Crest */}
        <path className="draw-line draw-wing" strokeWidth="1.45" d="M122 29 H208 V16 L201 10 H259 L252 16 V29 H338" />
        <line className="draw-line draw-wing" strokeWidth="0.85" x1="122" y1="34" x2="208" y2="34" />
        <line className="draw-line draw-wing" strokeWidth="0.85" x1="252" y1="34" x2="338" y2="34" />

        {/* Central Crown Panel (stops at y=60, clear above Portico cornice at y=65) */}
        <rect className="draw-line draw-portico" strokeWidth="1.15" x="214" y="20" width="32" height="40" rx="1" />
        <rect className="draw-line draw-portico" strokeWidth="0.7" x="218" y="24" width="24" height="32" rx="0.5" />

        {/* Grand Central Portico (spans x=188..272 — strictly between wing windows x<=179 and x>=281) */}
        <path className="draw-line draw-portico" strokeWidth="1.5" d="M190 103.5 V70 L184 64.5 H276 L270 70 V103.5" />
        <rect className="draw-line draw-portico" strokeWidth="0.9" x="194" y="70" width="7" height="32.5" />
        <rect className="draw-line draw-portico" strokeWidth="0.9" x="259" y="70" width="7" height="32.5" />
        {/* Heavy Dark Canopy Lintel & Double Entry Doors */}
        <rect className="draw-line draw-portico" strokeWidth="1.2" x="205" y="74" width="50" height="5" fill={subtleFill} />
        <rect className="draw-line draw-portico" strokeWidth="1.05" x="207" y="83" width="46" height="19" />
        <line className="draw-line draw-portico" strokeWidth="0.85" x1="230" y1="83" x2="230" y2="102" />

        {/* Tower Windows — 4 clean stacked levels inside tower pier (x=94..112 / 348..366) */}
        {[32, 49, 66].map((y, rowIdx) => (
          <g key={`tw-${y}`} className={`draw-windows floor-${rowIdx}`}>
            <rect x="95" y={y} width="16" height="11" strokeWidth="0.9" />
            <line x1="103" y1={y} x2="103" y2={y + 11} strokeWidth="0.65" />
            <line x1="94" y1={y + 12.5} x2="112" y2={y + 12.5} strokeWidth="0.65" />

            <rect x="349" y={y} width="16" height="11" strokeWidth="0.9" />
            <line x1="357" y1={y} x2="357" y2={y + 11} strokeWidth="0.65" />
            <line x1="348" y1={y + 12.5} x2="366" y2={y + 12.5} strokeWidth="0.65" />
          </g>
        ))}

        {/* Wing Windows — Floors 1–3: Twin 3-pane Sash Bays (x=129..179 and 281..331 — ZERO Portico Overlap!) */}
        {[39, 55, 71].map((y, rowIdx) => (
          <g key={`wing-up-${y}`} className={`draw-windows floor-${rowIdx}`}>
            {/* Left Wing */}
            <rect x="129" y={y} width="22" height="10.5" strokeWidth="0.9" />
            <line x1="136.3" y1={y} x2="136.3" y2={y + 10.5} strokeWidth="0.6" />
            <line x1="143.6" y1={y} x2="143.6" y2={y + 10.5} strokeWidth="0.6" />
            <line x1="128" y1={y + 12} x2="152" y2={y + 12} strokeWidth="0.65" />

            <rect x="157" y={y} width="22" height="10.5" strokeWidth="0.9" />
            <line x1="164.3" y1={y} x2="164.3" y2={y + 10.5} strokeWidth="0.6" />
            <line x1="171.6" y1={y} x2="171.6" y2={y + 10.5} strokeWidth="0.6" />
            <line x1="156" y1={y + 12} x2="180" y2={y + 12} strokeWidth="0.65" />

            {/* Right Wing */}
            <rect x="281" y={y} width="22" height="10.5" strokeWidth="0.9" />
            <line x1="288.3" y1={y} x2="288.3" y2={y + 10.5} strokeWidth="0.6" />
            <line x1="295.6" y1={y} x2="295.6" y2={y + 10.5} strokeWidth="0.6" />
            <line x1="280" y1={y + 12} x2="304" y2={y + 12} strokeWidth="0.65" />

            <rect x="309" y={y} width="22" height="10.5" strokeWidth="0.9" />
            <line x1="316.3" y1={y} x2="316.3" y2={y + 10.5} strokeWidth="0.6" />
            <line x1="323.6" y1={y} x2="323.6" y2={y + 10.5} strokeWidth="0.6" />
            <line x1="308" y1={y + 12} x2="332" y2={y + 12} strokeWidth="0.65" />
          </g>
        ))}

        {/* Ground Floor Sash Bays — Seated Cleanly Above Sloped Horizon Arc */}
        <g className="draw-windows floor-3" strokeWidth="0.9">
          <rect x="95" y="85" width="16" height="15" />
          <rect x="129" y="88" width="20" height="14" />
          <rect x="157" y="88" width="20" height="14" />
          <rect x="283" y="88" width="20" height="14" />
          <rect x="311" y="88" width="20" height="14" />
          <rect x="349" y="85" width="16" height="15" />
        </g>
      </g>

      {/* 2. Sweeping Tapered Horizon Arc */}
      <path
        className="logo-arc"
        d="M44 131 Q230 78 416 131 Q230 85 44 131 Z"
        fill={primary}
      />

      {/* 3. Classic Serif Italic "Hotel Amıl" + Crisp Starburst centered over dotless "ı" */}
      <g className="logo-wordmark-group">
        <text
          ref={textRef}
          x="228"
          y="196"
          textAnchor="middle"
          fill={primary}
          style={{
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            fontStyle: 'italic',
            fontWeight: 700,
            fontSize: '74px',
            letterSpacing: '0.02em',
          }}
        >
          {'Hotel Am\u0131l'}
        </text>

        <g transform={`translate(${starPos.x}, ${starPos.y})`}>
          <g className="logo-starburst-inner">
            <circle r="14" fill={subtleFill} />
            <path
              d="M0 -12.5 L2.5 -3.6 L11.8 -6.8 L4.8 0 L11.8 6.8 L2.5 3.6 L0 12.5 L-2.5 3.6 L-11.8 6.8 L-4.8 0 L-11.8 -6.8 L-2.5 -3.6 Z"
              fill={solidAccent}
            />
            <circle r="2.1" fill="#FFF7DF" />
          </g>
        </g>
      </g>

      {/* 4. Multi-Strand Calligraphic Infinity Flourish & Horizontal Arrow Rules */}
      <g className="logo-flourish">
        <path
          className="flourish-line-left"
          d="M174 224 H24"
          stroke={solidAccent}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path className="flourish-head" d="M18 224 L28 220.2 V227.8 Z" fill={solidAccent} />

        {/* Outer intertwined calligraphic infinity loop */}
        <path
          className="flourish-loop"
          d="M181 224 C181 208, 210 209, 230 224 C250 239, 279 240, 279 224 C279 208, 250 209, 230 224 C210 239, 181 240, 181 224 Z"
          stroke={solidAccent}
          strokeWidth="1.75"
          fill="none"
        />
        {/* Secondary parallel silk strand */}
        <path
          className="flourish-loop-inner"
          d="M186 223.5 C191 212, 212 214, 230 224 C248 234, 269 236, 274 223.5 C269 212, 248 214, 230 224 C212 234, 191 236, 186 223.5 Z"
          stroke={solidAccent}
          strokeWidth="1.05"
          opacity="0.82"
          fill="none"
        />
        {/* Delicate third cross-wave */}
        <path
          className="flourish-loop-inner"
          d="M192 219 C206 213, 220 218, 230 224 C240 230, 254 235, 268 229"
          stroke={solidAccent}
          strokeWidth="0.75"
          opacity="0.65"
          fill="none"
        />

        <path
          className="flourish-line-right"
          d="M286 224 H436"
          stroke={solidAccent}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path className="flourish-head" d="M442 224 L432 220.2 V227.8 Z" fill={solidAccent} />
      </g>

      {/* 5. Tagline */}
      <text
        className="logo-tagline"
        x="432"
        y="251"
        textAnchor="end"
        fill={primary}
        style={{
          fontFamily: '"Plus Jakarta Sans", sans-serif',
          fontWeight: 700,
          fontSize: '14.5px',
          letterSpacing: '0.09em',
        }}
      >
        For Your Comfort...
      </text>
    </svg>
  );
};
