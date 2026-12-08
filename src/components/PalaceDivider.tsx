import React, { useEffect, useMemo, useRef, useState } from 'react';

export type PalaceDividerVariant = 'diamond-crest' | 'crown-crest' | 'tapered-rule';
export type PalaceSurface = 'ivory' | 'dark' | 'map-dark' | 'footer-dark';

interface PalaceDividerProps {
  variant?: PalaceDividerVariant;
  from?: PalaceSurface;
  to?: PalaceSurface;
  className?: string;
}

const SURFACE_HEX: Record<PalaceSurface, string> = {
  ivory: '#f5efe4',
  dark: '#0e1a16',
  'map-dark': '#0d1a15',
  'footer-dark': '#07100d',
};

/** Smooth symmetrical South Indian palace arch contour across 1440px width */
function archY(x: number): number {
  const norm = Math.max(0, Math.min(1, x / 1440));
  return 34 + 54 * Math.pow(Math.sin(Math.PI * norm), 2.1);
}

interface LeafSpec {
  d: string;
  veinD: string;
  sideVeinsD: string;
  opacity?: number;
}

const SCULPTED_LEAVES: LeafSpec[] = [
  // Primary flanking upper mango leaves (with crisp midrib & side rib engravings)
  {
    d: 'M356,48 C338,23 306,25 298,46 C318,44 337,47 356,48 Z',
    veinD: 'M352,47 C334,35 316,35 301,45',
    sideVeinsD: 'M336,39 L330,32 M324,37 L317,31 M330,41 L322,45',
  },
  {
    d: 'M464,48 C482,23 514,25 522,46 C502,44 483,47 464,48 Z',
    veinD: 'M468,47 C486,35 504,35 519,45',
    sideVeinsD: 'M484,39 L490,32 M496,37 L503,31 M490,41 L498,45',
  },
  // Middle wing mango leaves
  {
    d: 'M256,50 C240,27 212,29 205,47 C222,45 239,48 256,50 Z',
    veinD: 'M252,49 C236,37 221,37 208,46',
    sideVeinsD: 'M238,41 L232,35 M226,39 L220,34',
    opacity: 0.96,
  },
  {
    d: 'M564,50 C580,27 608,29 615,47 C598,45 581,48 564,50 Z',
    veinD: 'M568,49 C584,37 599,37 612,46',
    sideVeinsD: 'M582,41 L588,35 M594,39 L600,34',
    opacity: 0.96,
  },
  // Outer tapered vine leaves
  {
    d: 'M146,52 C129,31 104,34 99,49 C115,47 130,50 146,52 Z',
    veinD: 'M142,51 C127,40 114,40 102,48',
    sideVeinsD: 'M128,43 L123,37 M117,42 L111,38',
    opacity: 0.92,
  },
  {
    d: 'M674,52 C691,31 716,34 721,49 C705,47 690,50 674,52 Z',
    veinD: 'M678,51 C693,40 706,40 718,48',
    sideVeinsD: 'M692,43 L697,37 M703,42 L709,38',
    opacity: 0.92,
  },
  // Lower counter-balanced teardrop leaves
  {
    d: 'M346,90 C330,105 308,103 305,88 C318,90 331,89 346,90 Z',
    veinD: 'M342,90 C328,96 316,96 307,89',
    sideVeinsD: 'M329,94 L323,99 M319,93 L314,97',
    opacity: 0.9,
  },
  {
    d: 'M474,90 C490,105 512,103 515,88 C502,90 489,89 474,90 Z',
    veinD: 'M478,90 C492,96 504,96 513,89',
    sideVeinsD: 'M491,94 L497,99 M501,93 L506,97',
    opacity: 0.9,
  },
];

export const PalaceDivider: React.FC<PalaceDividerProps> = ({
  variant = 'diamond-crest',
  from = 'ivory',
  to = 'dark',
  className = '',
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
      { threshold: 0.06, rootMargin: '0px 0px -15px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const geometry = useMemo(() => {
    const steps = 48;
    const dx = 1440 / steps;
    const mainPts: string[] = [];
    const upperPts: string[] = [];
    const scallops: { d: string; bx: number; by: number; topBx: number; topBy: number }[] = [];

    for (let i = 0; i <= steps; i++) {
      const x = Number((i * dx).toFixed(2));
      const y = Number(archY(x).toFixed(2));
      mainPts.push(`${i === 0 ? 'M' : 'L'}${x},${y}`);
      upperPts.push(`${i === 0 ? 'M' : 'L'}${x},${(y - 8).toFixed(2)}`);

      if (i < steps) {
        const nx = Number(((i + 1) * dx).toFixed(2));
        const ny = Number(archY(nx).toFixed(2));
        const mx = Number(((x + nx) / 2).toFixed(2));
        const my = Number(archY(mx).toFixed(2));
        const dropY = Number((my + 11.5).toFixed(2));
        scallops.push({
          d: `M${x},${y} Q${mx},${dropY} ${nx},${ny}`,
          bx: mx,
          by: Number((my + 10.5).toFixed(2)),
          topBx: mx,
          topBy: Number((my - 4).toFixed(2)),
        });
      }
    }

    const topSilhouettePath = `M0,0 H1440 L1440,${archY(1440).toFixed(2)} ${mainPts
      .slice()
      .reverse()
      .map((p) => 'L' + p.slice(1))
      .join(' ')} Z`;

    return {
      topSilhouettePath,
      mainRailPath: mainPts.join(' '),
      upperRailPath: upperPts.join(' '),
      scallops,
    };
  }, []);

  const topColor = SURFACE_HEX[from];
  const bottomColor = SURFACE_HEX[to];
  const uid = `${variant}-${from}-${to}`;
  const railGradId = `palace-rail-${uid}`;
  const vineGradId = `palace-vine-${uid}`;
  const leafGradId = `palace-leaf-${uid}`;
  const coreGradId = `palace-core-${uid}`;

  // Compact medallion radius kept clean (no oversized circle) with intricate internal engraving
  const haloRays = Array.from({ length: 16 }, (_, idx) => (idx * 360) / 16);
  const cardinalAngles = [0, 90, 180, 270];
  const diagAngles = [45, 135, 225, 315];

  return (
    <div
      ref={ref}
      className={`palace-seam palace-seam--${variant} ${visible ? 'is-visible' : ''} ${className}`.trim()}
      style={{ backgroundColor: bottomColor }}
      aria-hidden="true"
    >
      {/* Layer 1: Full-Bleed Sculpted Palace Arch Silhouette + Contour-Following Toran Scallops */}
      <svg
        viewBox="0 0 1440 136"
        preserveAspectRatio="none"
        className="palace-seam-bg"
      >
        <defs>
          {/* High-contrast antique gold rail that stays crisp on both Ivory and Dark surfaces */}
          <linearGradient id={railGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#9d6d24" />
            <stop offset="28%" stopColor="#c89643" />
            <stop offset="50%" stopColor="#dfb96d" />
            <stop offset="72%" stopColor="#c89643" />
            <stop offset="100%" stopColor="#9d6d24" />
          </linearGradient>
        </defs>

        <path d={geometry.topSilhouettePath} fill={topColor} />

        <path
          d={geometry.upperRailPath}
          fill="none"
          stroke={`url(#${railGradId})`}
          strokeWidth="1.5"
          strokeOpacity="0.92"
          className="seam-rail-thin"
        />

        <g className="seam-lace-strip">
          {geometry.scallops.map((s, idx) => (
            <React.Fragment key={idx}>
              <path
                d={s.d}
                fill="none"
                stroke="#b88433"
                strokeWidth="1.65"
                strokeOpacity="0.9"
              />
              <circle cx={s.bx} cy={s.by} r="2" fill="#d9b263" />
              <circle cx={s.topBx} cy={s.topBy} r="1.4" fill="#8e5f1a" />
            </React.Fragment>
          ))}
        </g>

        <path
          d={geometry.mainRailPath}
          fill="none"
          stroke={`url(#${railGradId})`}
          strokeWidth="3.2"
          className="seam-rail-main"
        />
      </svg>

      {/* Layer 2: High-Contrast Carved Leaves + Deeply Engraved Center Medallion (compact diameter) */}
      <div className="palace-seam-crest-wrap">
        <svg viewBox="0 0 820 136" fill="none" className="palace-seam-crest">
          <defs>
            {/* Deepened bronze-gold tones so elements NEVER wash out on Ivory backgrounds */}
            <linearGradient id={vineGradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#d9b162" />
              <stop offset="50%" stopColor="#b5802e" />
              <stop offset="100%" stopColor="#7b5012" />
            </linearGradient>
            <linearGradient id={leafGradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#cc9a45" />
              <stop offset="58%" stopColor="#9c6b1f" />
              <stop offset="100%" stopColor="#6c450d" />
            </linearGradient>
            <linearGradient id={coreGradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f3d999" />
              <stop offset="50%" stopColor="#d1a04d" />
              <stop offset="100%" stopColor="#8d5d18" />
            </linearGradient>
          </defs>

          {/* Sweeping Double Mango-Paisley Scroll Vines */}
          <path
            d="M366,68 C334,28 282,28 244,54 C208,78 168,42 126,56 C86,70 46,44 12,48"
            stroke={`url(#${vineGradId})`}
            strokeWidth="2.8"
            strokeLinecap="round"
            className="seam-draw-left"
          />
          <path
            d="M454,68 C486,28 538,28 576,54 C612,78 652,42 694,56 C734,70 774,44 808,48"
            stroke={`url(#${vineGradId})`}
            strokeWidth="2.8"
            strokeLinecap="round"
            className="seam-draw-right"
          />

          {/* Lower Counter-Sweeping Filigree Ribbons */}
          <path
            d="M362,74 C336,104 286,100 278,72 C272,52 294,42 308,52 C317,59 310,70 300,67"
            stroke={`url(#${vineGradId})`}
            strokeWidth="2.1"
            strokeLinecap="round"
            className="seam-draw-left"
          />
          <path
            d="M458,74 C484,104 534,100 542,72 C548,52 526,42 512,52 C503,59 510,70 520,67"
            stroke={`url(#${vineGradId})`}
            strokeWidth="2.1"
            strokeLinecap="round"
            className="seam-draw-right"
          />

          {/* Outer Spiral Curls */}
          <path
            d="M224,60 C198,88 162,82 154,62 C148,48 164,40 174,49"
            stroke={`url(#${vineGradId})`}
            strokeWidth="1.8"
            strokeLinecap="round"
            className="seam-draw-left"
          />
          <path
            d="M596,60 C622,88 658,82 666,62 C672,48 656,40 646,49"
            stroke={`url(#${vineGradId})`}
            strokeWidth="1.8"
            strokeLinecap="round"
            className="seam-draw-right"
          />

          {/* Sculpted Leaves with Crisp Carved Midrib & Side Vein Engravings */}
          <g className="seam-leaves">
            {SCULPTED_LEAVES.map((leaf, idx) => (
              <g key={idx} opacity={leaf.opacity ?? 1}>
                <path
                  d={leaf.d}
                  fill={`url(#${leafGradId})`}
                  stroke="#5e3c0c"
                  strokeWidth="1.1"
                  strokeLinejoin="round"
                />
                <path
                  d={leaf.veinD}
                  stroke="#f4d896"
                  strokeWidth="1.05"
                  strokeLinecap="round"
                  opacity="0.88"
                />
                <path
                  d={leaf.sideVeinsD}
                  stroke="#5e3c0c"
                  strokeWidth="0.9"
                  strokeLinecap="round"
                  opacity="0.72"
                />
              </g>
            ))}
          </g>

          {/* Graduated Antique Gold Beads Along Vines */}
          <g className="seam-bead-1">
            <circle cx="350" cy="68" r="3.6" fill="#d9b162" stroke="#5e3c0c" strokeWidth="0.8" />
            <circle cx="470" cy="68" r="3.6" fill="#d9b162" stroke="#5e3c0c" strokeWidth="0.8" />
            <circle cx="204" cy="62" r="3.3" fill="#c89643" stroke="#5e3c0c" strokeWidth="0.7" />
            <circle cx="616" cy="62" r="3.3" fill="#c89643" stroke="#5e3c0c" strokeWidth="0.7" />
            <circle cx="88" cy="54" r="2.8" fill="#a87628" />
            <circle cx="732" cy="54" r="2.8" fill="#a87628" />
          </g>

          {/* Centered Medallion Heart — Compact Circle (r=34) + Deeply Detailed Petals & Faceted Diamond */}
          {variant === 'diamond-crest' && (
            <g className="seam-medallion">
              {/* Outer Ring Kept Compact (r=34) with Perimeter Pearl Corona */}
              <circle cx="410" cy="68" r="34" fill={bottomColor} stroke={`url(#${coreGradId})`} strokeWidth="2.4" />
              {haloRays.map((deg) => (
                <circle
                  key={deg}
                  cx="410"
                  cy="31"
                  r="1.6"
                  fill="#d9b162"
                  transform={`rotate(${deg} 410 68)`}
                />
              ))}
              <circle cx="410" cy="68" r="28" stroke="#c89643" strokeWidth="1" strokeDasharray="2 2.4" />

              {/* 4 Diagonal Fine Carved Petals (engraved inner vein + dark outline) */}
              {diagAngles.map((deg) => (
                <g key={deg} transform={`rotate(${deg} 410 68)`}>
                  <path
                    d="M410,43 C416,52 416,59 410,68 C404,59 404,52 410,43 Z"
                    fill="#b88433"
                    stroke="#09130f"
                    strokeWidth="0.9"
                  />
                  <line x1="410" y1="47" x2="410" y2="63" stroke="#f7e3b0" strokeWidth="0.9" />
                </g>
              ))}

              {/* 4 Cardinal Rich Engraved Lotus Petals */}
              {cardinalAngles.map((deg) => (
                <g key={deg} transform={`rotate(${deg} 410 68)`}>
                  <path
                    d="M410,39 C418,50 417,59 410,68 C403,59 402,50 410,39 Z"
                    fill={`url(#${coreGradId})`}
                    stroke="#09130f"
                    strokeWidth="1"
                  />
                  {/* Inner teardrop filigree engraving + central petal spine */}
                  <path
                    d="M410,45 C414,52 413,58 410,63 C407,58 406,52 410,45 Z"
                    fill="none"
                    stroke="#4b3009"
                    strokeWidth="0.85"
                  />
                  <line x1="410" y1="46" x2="410" y2="62" stroke="#fff4d6" strokeWidth="0.95" />
                  <circle cx="410" cy="43" r="1.2" fill="#09130f" />
                </g>
              ))}

              {/* Faceted Multi-Layer Heart Diamond + Micro Cross Engraving */}
              <path
                d="M410,56 L422,68 L410,80 L398,68 Z"
                fill={bottomColor}
                stroke="#f3d999"
                strokeWidth="1.6"
              />
              <path
                d="M410,59 L419,68 L410,77 L401,68 Z"
                fill={`url(#${coreGradId})`}
                stroke="#4b3009"
                strokeWidth="0.8"
              />
              <path
                d="M410,62 L416,68 L410,74 L404,68 Z"
                fill={bottomColor}
                stroke="#fff4d6"
                strokeWidth="0.9"
              />
              <line x1="406" y1="68" x2="414" y2="68" stroke="#f3d999" strokeWidth="0.8" />
              <line x1="410" y1="64" x2="410" y2="72" stroke="#f3d999" strokeWidth="0.8" />
              <circle cx="410" cy="68" r="2" fill="#fff4d6" />

              {/* Safe-Cleared Top & Bottom Crown Pearls */}
              <circle cx="410" cy="24" r="3" fill="#d9b162" stroke="#5e3c0c" strokeWidth="0.8" />
              <circle cx="410" cy="112" r="3" fill="#d9b162" stroke="#5e3c0c" strokeWidth="0.8" />
            </g>
          )}

          {variant === 'crown-crest' && (
            <g className="seam-medallion">
              {/* Compact Engraved 8-Point Carved Royal Mandala Star */}
              <path
                d="M410,27 L424,52 L449,68 L424,84 L410,109 L396,84 L371,68 L396,52 Z"
                fill={bottomColor}
                stroke={`url(#${coreGradId})`}
                strokeWidth="2.4"
              />
              {/* 4 Diagonal Recessed Facet Triangles with Inner Ribbing */}
              {diagAngles.map((deg) => (
                <g key={deg} transform={`rotate(${deg} 410 68)`}>
                  <path
                    d="M410,36 L418,56 L410,68 L402,56 Z"
                    fill="#a87628"
                    stroke="#09130f"
                    strokeWidth="0.9"
                  />
                  <line x1="410" y1="40" x2="410" y2="62" stroke="#f7e3b0" strokeWidth="0.85" />
                </g>
              ))}
              {/* 4 Cardinal Nested Engraved Star Points */}
              {cardinalAngles.map((deg) => (
                <g key={deg} transform={`rotate(${deg} 410 68)`}>
                  <path
                    d="M410,34 L419,56 L410,68 L401,56 Z"
                    fill={`url(#${coreGradId})`}
                    stroke="#09130f"
                    strokeWidth="1"
                  />
                  <path
                    d="M410,41 L415,56 L410,64 L405,56 Z"
                    fill="none"
                    stroke="#4b3009"
                    strokeWidth="0.9"
                  />
                  <line x1="410" y1="43" x2="410" y2="62" stroke="#fff4d6" strokeWidth="0.95" />
                </g>
              ))}
              {/* Heart Mandala Octagonal Diamond Core */}
              <circle cx="410" cy="68" r="10.5" fill={bottomColor} stroke="#f3d999" strokeWidth="1.5" />
              <path d="M410,60 L418,68 L410,76 L402,68 Z" fill={`url(#${coreGradId})`} stroke="#4b3009" strokeWidth="0.8" />
              <path d="M410,63.5 L414.5,68 L410,72.5 L405.5,68 Z" fill={bottomColor} stroke="#fff4d6" strokeWidth="0.85" />
              <circle cx="410" cy="68" r="1.8" fill="#fff4d6" />
              <circle cx="410" cy="19" r="3" fill="#d9b162" stroke="#5e3c0c" strokeWidth="0.8" />
              <circle cx="410" cy="117" r="3" fill="#d9b162" stroke="#5e3c0c" strokeWidth="0.8" />
            </g>
          )}

          {variant === 'tapered-rule' && (
            <g className="seam-medallion">
              {/* Compact Engraved Lotus & Faceted Jewel Disc (r=33) */}
              <circle cx="410" cy="68" r="33" fill={bottomColor} stroke={`url(#${coreGradId})`} strokeWidth="2.4" />
              <circle cx="410" cy="68" r="27" stroke="#c89643" strokeWidth="1" strokeDasharray="2 2.4" />
              {/* Center Rising Lotus Crown + Flanking Carved Petals */}
              <path
                d="M410,39 C419,51 428,59 410,91 C392,59 401,51 410,39 Z"
                fill={`url(#${coreGradId})`}
                stroke="#09130f"
                strokeWidth="1"
              />
              <path
                d="M410,46 C415,54 419,61 410,83 C401,61 405,54 410,46 Z"
                fill="none"
                stroke="#4b3009"
                strokeWidth="0.9"
              />
              <line x1="410" y1="45" x2="410" y2="84" stroke="#fff4d6" strokeWidth="0.95" />
              {/* Side Petals with Carved Veins */}
              <path
                d="M408,88 C395,77 386,65 391,52 C398,59 404,70 408,88 Z"
                fill="#b88433"
                stroke="#09130f"
                strokeWidth="0.9"
              />
              <path
                d="M412,88 C425,77 434,65 429,52 C422,59 416,70 412,88 Z"
                fill="#b88433"
                stroke="#09130f"
                strokeWidth="0.9"
              />
              <line x1="395" y1="59" x2="404" y2="79" stroke="#f7e3b0" strokeWidth="0.8" />
              <line x1="425" y1="59" x2="416" y2="79" stroke="#f7e3b0" strokeWidth="0.8" />
              {/* Center Diamond Core */}
              <path d="M410,60 L417,67 L410,74 L403,67 Z" fill={bottomColor} stroke="#fff4d6" strokeWidth="1.4" />
              <circle cx="410" cy="67" r="2.2" fill="#f3d999" />
              <circle cx="410" cy="24" r="3" fill="#d9b162" stroke="#5e3c0c" strokeWidth="0.8" />
              <circle cx="410" cy="110" r="3" fill="#d9b162" stroke="#5e3c0c" strokeWidth="0.8" />
              <circle cx="410" cy="119" r="2" fill="#c89643" />
            </g>
          )}
        </svg>
      </div>
    </div>
  );
};
