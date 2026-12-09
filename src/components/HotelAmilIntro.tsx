import React, { useEffect } from 'react';

interface HotelAmilIntroProps {
  visible: boolean;
  onComplete: () => void;
}

const OUTER_CROWNS = Array.from({ length: 24 }, (_, i) => i * 15);
const FRIEZE_STUDS = Array.from({ length: 48 }, (_, i) => i * 7.5);
const ARCH_SPIRES = Array.from({ length: 16 }, (_, i) => i * 22.5);
const COMPASS_AXES = Array.from({ length: 8 }, (_, i) => i * 45);
const INNER_COLLAR_MOTIFS = Array.from({ length: 48 }, (_, i) => i * 7.5);
const DEGREE_TICKS = Array.from({ length: 96 }, (_, i) => i * 3.75);

const SPARKLE_MOTES = [
  { cx: 88, cy: 210, r: 2.1, delay: '0s' },
  { cx: 814, cy: 195, r: 2.2, delay: '0.6s' },
  { cx: 112, cy: 690, r: 1.9, delay: '1.2s' },
  { cx: 795, cy: 705, r: 2.2, delay: '0.4s' },
  { cx: 190, cy: 96, r: 1.8, delay: '1.5s' },
  { cx: 715, cy: 92, r: 1.8, delay: '0.9s' },
  { cx: 64, cy: 455, r: 2.0, delay: '1.1s' },
  { cx: 838, cy: 445, r: 2.0, delay: '0.3s' },
  { cx: 215, cy: 808, r: 1.8, delay: '0.7s' },
  { cx: 695, cy: 812, r: 2.1, delay: '1.4s' },
];

export const HotelAmilIntro: React.FC<HotelAmilIntroProps> = ({ visible, onComplete }) => {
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
    }, 3900);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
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
      onClick={onComplete}
    >
      {/* Multi-Angle Volumetric Spotlight Cones & Soft Emerald Depth */}
      <div className="intro-backdrop-pattern" aria-hidden="true" />
      <div className="intro-spotlight-stage" aria-hidden="true">
        <div className="intro-spot-beam intro-spot-beam--tl" />
        <div className="intro-spot-beam intro-spot-beam--br" />
        <div className="intro-spot-beam intro-spot-beam--tr" />
        <div className="intro-spot-beam intro-spot-beam--bl" />
        <div className="intro-radial-aura" />
      </div>

      {/* Centered Enlarged High-Detail Gold Filigree Mandala + Logo */}
      <div className="intro-mandala-viewport">
        <div className="intro-mandala-svg-wrap" aria-hidden="true">
          <svg viewBox="0 0 900 900" fill="none" className="intro-mandala-master">
            <defs>
              <linearGradient id="mGoldRich" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fff2c2" />
                <stop offset="30%" stopColor="#e2b761" />
                <stop offset="68%" stopColor="#a77225" />
                <stop offset="100%" stopColor="#f6dc96" />
              </linearGradient>

              <linearGradient id="mGoldBevel" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#fae7b2" />
                <stop offset="50%" stopColor="#c8943c" />
                <stop offset="100%" stopColor="#7b4e12" />
              </linearGradient>

              <linearGradient id="mTeakInlay" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#4f260c" />
                <stop offset="50%" stopColor="#6c3614" />
                <stop offset="100%" stopColor="#3c1b07" />
              </linearGradient>

              <linearGradient id="mSpotArcA" x1="15%" y1="10%" x2="85%" y2="90%">
                <stop offset="0%" stopColor="#fff7dd" stopOpacity="0.96" />
                <stop offset="20%" stopColor="#e7c375" stopOpacity="0.68" />
                <stop offset="50%" stopColor="#9c6b21" stopOpacity="0.1" />
                <stop offset="80%" stopColor="#f7df9d" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#fff7dd" stopOpacity="0.96" />
              </linearGradient>

              <linearGradient id="mSpotArcB" x1="85%" y1="15%" x2="15%" y2="85%">
                <stop offset="0%" stopColor="#fff3cb" stopOpacity="0.9" />
                <stop offset="28%" stopColor="#c99542" stopOpacity="0.2" />
                <stop offset="54%" stopColor="#855a19" stopOpacity="0.06" />
                <stop offset="76%" stopColor="#e9c87c" stopOpacity="0.76" />
                <stop offset="100%" stopColor="#fff3cb" stopOpacity="0.9" />
              </linearGradient>

              <radialGradient id="mInnerWell" cx="50%" cy="46%" r="55%">
                <stop offset="0%" stopColor="#183529" />
                <stop offset="68%" stopColor="#0c1d16" />
                <stop offset="100%" stopColor="#07120e" />
              </radialGradient>

              <filter id="mSpecularGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="4.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* RING 1 (Outermost Counter-Clockwise): Rich Sculpted Paisley & Lotus Scallop Crown */}
            <g className="intro-mandala-ring intro-mandala-outer">
              {/* Outer Ornamental Belt */}
              <circle cx="450" cy="450" r="392" stroke="#11271e" strokeWidth="14" strokeOpacity="0.92" />
              <circle cx="450" cy="450" r="399" stroke="url(#mGoldRich)" strokeWidth="1.8" />
              <circle cx="450" cy="450" r="385" stroke="url(#mGoldRich)" strokeWidth="1.35" strokeOpacity="0.88" />
              <circle cx="450" cy="450" r="392" stroke="#c89b54" strokeWidth="0.9" strokeOpacity="0.48" strokeDasharray="3 5" />

              {/* 48 Studs Inside Outer Gold Belt */}
              {FRIEZE_STUDS.map((deg) => (
                <circle
                  key={deg}
                  cx="450"
                  cy="58"
                  r={deg % 15 === 0 ? '2.4' : '1.4'}
                  fill={deg % 15 === 0 ? '#fae7b2' : '#d6a44e'}
                  transform={`rotate(${deg} 450 450)`}
                />
              ))}

              {/* 24 Layered Carved Lotus Crowns + Acanthus Scrolls + Flanking Mango Petals */}
              {OUTER_CROWNS.map((deg) => (
                <g key={deg} transform={`rotate(${deg} 450 450)`}>
                  {/* Scalloped connecting toran garland between adjacent crowns */}
                  <path
                    d="M420,51 Q435,41 450,50 Q465,41 480,51"
                    stroke="url(#mGoldRich)"
                    strokeWidth="1.25"
                    strokeOpacity="0.85"
                  />

                  {/* Carved Center Lotus Bud with Inner Veining */}
                  <path
                    d="M450,15 C456,28 459,37 450,51 C441,37 444,28 450,15 Z"
                    fill="#142d22"
                    stroke="#f6dc96"
                    strokeWidth="1.3"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M450,21 C452.5,30 453,36 450,46 C447,36 447.5,30 450,21 Z"
                    fill="url(#mGoldBevel)"
                  />

                  {/* Side Carved Petal Wings */}
                  <path
                    d="M446,49 C439,40 434,30 437,24 C442,29 445,39 446,49 Z"
                    fill="url(#mTeakInlay)"
                    stroke="#e7c375"
                    strokeWidth="1.05"
                  />
                  <path
                    d="M454,49 C461,40 466,30 463,24 C458,29 455,39 454,49 Z"
                    fill="url(#mTeakInlay)"
                    stroke="#e7c375"
                    strokeWidth="1.05"
                  />

                  {/* Sculpted Paisley Volute Curls */}
                  <path
                    d="M441,51 C433,43 423,36 420,44 C418,50 426,54 431,49"
                    stroke="url(#mGoldRich)"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                  <path
                    d="M459,51 C467,43 477,36 480,44 C482,50 474,54 469,49"
                    stroke="url(#mGoldRich)"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />

                  {/* Crown Tip & Cluster Pearls */}
                  <circle cx="450" cy="10" r="2.2" fill="#fff2c2" />
                  <circle cx="420" cy="34" r="1.45" fill="#e7c375" />
                  <circle cx="480" cy="34" r="1.45" fill="#e7c375" />
                </g>
              ))}
            </g>

            {/* RING 2 (Clockwise): Temple Kudu Arches, Precision Scale Ring & Faceted Compass Spires */}
            <g className="intro-mandala-ring intro-mandala-arches">
              {/* Engraved Degree Ring */}
              <circle cx="450" cy="450" r="368" stroke="url(#mGoldRich)" strokeWidth="1.2" strokeOpacity="0.72" />
              <circle cx="450" cy="450" r="356" stroke="#c89b54" strokeWidth="0.9" strokeOpacity="0.48" />

              {DEGREE_TICKS.map((deg) => (
                <line
                  key={deg}
                  x1="450"
                  y1={deg % 15 === 0 ? '82' : '87'}
                  x2="450"
                  y2="94"
                  stroke="#f4d894"
                  strokeWidth={deg % 15 === 0 ? '1.45' : '0.8'}
                  strokeOpacity={deg % 15 === 0 ? '0.8' : '0.35'}
                  transform={`rotate(${deg} 450 450)`}
                />
              ))}

              {/* 16 Multi-Cusp South Indian Temple Kudu Arches */}
              {ARCH_SPIRES.map((deg) => (
                <g key={deg} transform={`rotate(${deg} 450 450)`}>
                  {/* Outer sweeping pointed cusp arch */}
                  <path
                    d="M372,166 Q424,142 450,90 Q476,142 528,166"
                    stroke="url(#mGoldRich)"
                    strokeWidth="1.45"
                    strokeOpacity="0.92"
                  />
                  {/* Inner engraved parallel rib */}
                  <path
                    d="M385,171 Q428,149 450,103 Q472,149 515,171"
                    stroke="#d4a34c"
                    strokeWidth="0.9"
                    strokeOpacity="0.65"
                  />
                  {/* Carved lotus keystone inside every arch apex */}
                  <path
                    d="M450,94 L455,107 L450,119 L445,107 Z"
                    fill="url(#mTeakInlay)"
                    stroke="#fae6b1"
                    strokeWidth="0.9"
                  />
                  <circle cx="450" cy="86" r="2.1" fill="#fae6b1" />
                </g>
              ))}

              {/* 8 Carved Cardinal & Diagonal Faceted Compass Spires (kept OUTSIDE inner circle) */}
              {COMPASS_AXES.map((deg) => (
                <g key={deg} transform={`rotate(${deg} 450 450)`}>
                  <path
                    d="M450,62 L456,112 L450,136 L444,112 Z"
                    fill="url(#mGoldBevel)"
                    stroke="#11241b"
                    strokeWidth="0.9"
                  />
                  <path
                    d="M450,62 L450,136"
                    stroke="#fff3cc"
                    strokeWidth="0.95"
                  />
                  <path
                    d="M442,102 C436,97 432,103 437,108"
                    stroke="#e7c375"
                    strokeWidth="1"
                    strokeLinecap="round"
                  />
                  <path
                    d="M458,102 C464,97 468,103 463,108"
                    stroke="#e7c375"
                    strokeWidth="1"
                    strokeLinecap="round"
                  />
                </g>
              ))}
            </g>

            {/* RING 3 (Clockwise Specular Halo): Multi-Angle Brushed Gold Light Streaks */}
            <g className="intro-mandala-ring intro-mandala-halo" filter="url(#mSpecularGlow)">
              <circle cx="450" cy="450" r="294" stroke="url(#mSpotArcA)" strokeWidth="2.8" />
              <circle cx="450" cy="450" r="283" stroke="url(#mSpotArcB)" strokeWidth="1.9" />
              <circle cx="450" cy="450" r="272" stroke="url(#mSpotArcA)" strokeWidth="1.25" strokeOpacity="0.72" />

              <g transform="rotate(36 450 450)">
                <ellipse cx="450" cy="156" rx="30" ry="3.4" fill="#fff8de" fillOpacity="0.9" />
                <ellipse cx="450" cy="744" rx="28" ry="3.2" fill="#fff8de" fillOpacity="0.85" />
              </g>
              <g transform="rotate(138 450 450)">
                <ellipse cx="450" cy="167" rx="22" ry="2.6" fill="#ffe7a3" fillOpacity="0.78" />
                <ellipse cx="450" cy="733" rx="22" ry="2.6" fill="#ffe7a3" fillOpacity="0.74" />
              </g>
            </g>

            {/* RING 4 (Counter-Clockwise): Detailed 48-Unit Palmette & Teakwood Collar Border */}
            <g className="intro-mandala-ring intro-mandala-lace">
              <circle cx="450" cy="450" r="246" stroke="url(#mTeakInlay)" strokeWidth="24" strokeOpacity="0.88" />
              <circle cx="450" cy="450" r="259" stroke="url(#mGoldRich)" strokeWidth="1.8" />
              <circle cx="450" cy="450" r="234" stroke="url(#mGoldRich)" strokeWidth="1.7" />
              <circle cx="450" cy="450" r="228" stroke="#c89b54" strokeWidth="0.95" strokeOpacity="0.65" />

              {INNER_COLLAR_MOTIFS.map((deg) => (
                <g key={deg} transform={`rotate(${deg} 450 450)`}>
                  {/* Carved Trefoil Arch inside the collar */}
                  <path
                    d="M441,214 C444,200 450,193 450,193 C450,193 456,200 459,214"
                    fill="#142d22"
                    stroke="#f4d894"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M445,213 L450,199 L455,213"
                    stroke="#cfa04b"
                    strokeWidth="0.85"
                  />
                  {/* Pearl between every motif */}
                  <g transform="rotate(3.75 450 450)">
                    <circle cx="450" cy="204" r="1.4" fill="#fae6b1" />
                  </g>
                </g>
              ))}
            </g>

            {/* CLEAN VELVET EMERALD CENTER MEDALLION WELL (NO INWARD LINES) */}
            <circle cx="450" cy="450" r="227" fill="url(#mInnerWell)" />
            <circle
              cx="450"
              cy="450"
              r="221"
              stroke="url(#mGoldRich)"
              strokeWidth="0.95"
              strokeOpacity="0.52"
              strokeDasharray="3 4.5"
            />

            {/* Floating Golden Sparkle Motes Outside & Around Rings */}
            <g className="intro-sparkle-group">
              {SPARKLE_MOTES.map((m, idx) => (
                <circle
                  key={idx}
                  cx={m.cx}
                  cy={m.cy}
                  r={m.r}
                  fill="#fff3cb"
                  className="intro-mote"
                  style={{ animationDelay: m.delay }}
                />
              ))}
            </g>
          </svg>
        </div>

        {/* Clean Centered Crest + Minimal Progress Line (No Button Clutter) */}
        <div className="intro-center-stack">
          <div className="intro-crest-wrap">
            <img
              src="/images/hotel-amil-crest.png"
              alt="Hotel Amil — Royal South Indian Heritage, Rajapalayam NH-744"
              className="intro-crest-img"
            />
          </div>

          <div className="intro-progress-wrap" aria-hidden="true">
            <div className="intro-progress-bar">
              <span className="intro-progress-spark" />
            </div>
          </div>
        </div>
      </div>

      <p className="intro-bottom-motto" aria-hidden="true">
        RAJAPALAYAM · NH-744 · HOSPITALITY IN THE FOOTHILLS OF THE WESTERN GHATS
      </p>
    </div>
  );
};
