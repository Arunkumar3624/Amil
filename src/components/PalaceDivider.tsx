import React, { useEffect, useMemo, useRef, useState } from 'react';

export type PalaceDividerVariant = 'diamond-crest' | 'crown-crest' | 'tapered-rule';
export type PalaceDividerPalette = 'teak-gold' | 'emerald-gold';
export type PalaceSurface = 'ivory' | 'dark' | 'map-dark' | 'footer-dark';

interface PalaceDividerProps {
  variant?: PalaceDividerVariant;
  palette?: PalaceDividerPalette;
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
  // Primary upper inner mango leaves flanking the center star crest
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
    opacity: 0.97,
  },
  {
    d: 'M564,50 C580,27 608,29 615,47 C598,45 581,48 564,50 Z',
    veinD: 'M568,49 C584,37 599,37 612,46',
    sideVeinsD: 'M582,41 L588,35 M594,39 L600,34',
    opacity: 0.97,
  },
  // Outer tapered vine leaves
  {
    d: 'M146,52 C129,31 104,34 99,49 C115,47 130,50 146,52 Z',
    veinD: 'M142,51 C127,40 114,40 102,48',
    sideVeinsD: 'M128,43 L123,37 M117,42 L111,38',
    opacity: 0.94,
  },
  {
    d: 'M674,52 C691,31 716,34 721,49 C705,47 690,50 674,52 Z',
    veinD: 'M678,51 C693,40 706,40 718,48',
    sideVeinsD: 'M692,43 L697,37 M703,42 L709,38',
    opacity: 0.94,
  },
  // Lower counter-balanced teardrop leaves
  {
    d: 'M346,90 C330,105 308,103 305,88 C318,90 331,89 346,90 Z',
    veinD: 'M342,90 C328,96 316,96 307,89',
    sideVeinsD: 'M329,94 L323,99 M319,93 L314,97',
    opacity: 0.94,
  },
  {
    d: 'M474,90 C490,105 512,103 515,88 C502,90 489,89 474,90 Z',
    veinD: 'M478,90 C492,96 504,96 513,89',
    sideVeinsD: 'M491,94 L497,99 M501,93 L506,97',
    opacity: 0.94,
  },
];

export const PalaceDivider: React.FC<PalaceDividerProps> = ({
  variant = 'diamond-crest',
  palette = 'teak-gold',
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
      upperPts.push(`${i === 0 ? 'M' : 'L'}${x},${(y - 8.5).toFixed(2)}`);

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
          topBy: Number((my - 4.25).toFixed(2)),
        });
      }
    }

    // Closed arch ribbon band between upper rail (y - 8.5) and lower rail (y)
    const ribbonBandPath = `${upperPts.join(' ')} ${mainPts
      .slice()
      .reverse()
      .map((p) => 'L' + p.slice(1))
      .join(' ')} Z`;

    const topSilhouettePath = `M0,0 H1440 L1440,${archY(1440).toFixed(2)} ${mainPts
      .slice()
      .reverse()
      .map((p) => 'L' + p.slice(1))
      .join(' ')} Z`;

    return {
      topSilhouettePath,
      ribbonBandPath,
      mainRailPath: mainPts.join(' '),
      upperRailPath: upperPts.join(' '),
      scallops,
    };
  }, []);

  const topColor = SURFACE_HEX[from];
  const bottomColor = SURFACE_HEX[to];
  const uid = `${variant}-${palette}-${from}-${to}`;
  const railGradId = `palace-rail-${uid}`;
  const bandGradId = `palace-band-${uid}`;
  const vineGoldId = `palace-vine-gold-${uid}`;
  const vineTeakId = `palace-vine-teak-${uid}`;
  const leafGradId = `palace-leaf-${uid}`;
  const coreGradId = `palace-core-${uid}`;

  const isTeak = palette === 'teak-gold';
  const facetDarkFill = isTeak ? '#5a2a0d' : '#0f3623';
  const studHighlight = '#efd18a';

  const cardinalAngles = [0, 90, 180, 270];
  const diagAngles = [45, 135, 225, 315];

  return (
    <div
      ref={ref}
      className={`palace-seam palace-seam--${variant} palace-seam--${palette} ${visible ? 'is-visible' : ''} ${className}`.trim()}
      style={{ backgroundColor: bottomColor }}
      aria-hidden="true"
    >
      {/* Layer 1: Sculpted Palace Arch Silhouette + Dual-Tone Studded Band + Toran Scallops */}
      <svg viewBox="0 0 1440 136" preserveAspectRatio="none" className="palace-seam-bg">
        <defs>
          <linearGradient id={railGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#9f6f24" />
            <stop offset="28%" stopColor="#d4a34c" />
            <stop offset="50%" stopColor="#f2d68f" />
            <stop offset="72%" stopColor="#d4a34c" />
            <stop offset="100%" stopColor="#9f6f24" />
          </linearGradient>

          <linearGradient id={bandGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            {isTeak ? (
              <>
                <stop offset="0%" stopColor="#421d08" />
                <stop offset="50%" stopColor="#6a3412" />
                <stop offset="100%" stopColor="#421d08" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="#071a12" />
                <stop offset="50%" stopColor="#123a29" />
                <stop offset="100%" stopColor="#071a12" />
              </>
            )}
          </linearGradient>
        </defs>

        {/* Top section surface silhouette */}
        <path d={geometry.topSilhouettePath} fill={topColor} />

        {/* Teakwood or Royal Emerald Border Ribbon Band along the contour */}
        <path d={geometry.ribbonBandPath} fill={`url(#${bandGradId})`} />

        {/* Upper Gold Band Rim */}
        <path
          d={geometry.upperRailPath}
          fill="none"
          stroke={`url(#${railGradId})`}
          strokeWidth="1.9"
          className="seam-rail-thin"
        />

        {/* Lower Toran Scalloped Lace + Center Band Studs */}
        <g className="seam-lace-strip">
          {geometry.scallops.map((s, idx) => (
            <React.Fragment key={idx}>
              <path
                d={s.d}
                fill="none"
                stroke="#bf8b37"
                strokeWidth="1.55"
                strokeOpacity="0.92"
              />
              <circle cx={s.bx} cy={s.by} r="1.95" fill={studHighlight} />
              <circle
                cx={s.topBx}
                cy={s.topBy}
                r="1.55"
                fill={studHighlight}
                stroke={isTeak ? '#381605' : '#05110b'}
                strokeWidth="0.45"
              />
            </React.Fragment>
          ))}
        </g>

        {/* Main Lower Gold Band Rim */}
        <path
          d={geometry.mainRailPath}
          fill="none"
          stroke={`url(#${railGradId})`}
          strokeWidth="2.8"
          className="seam-rail-main"
        />
      </svg>

      {/* Layer 2: Intertwined Gold & Teakwood Scroll Vines, Carved Leaves, and Two-Tone Star Crest */}
      <div className="palace-seam-crest-wrap">
        <svg viewBox="0 0 820 136" fill="none" className="palace-seam-crest">
          <defs>
            {/* Primary Bright Antique Gold Vine */}
            <linearGradient id={vineGoldId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f3d896" />
              <stop offset="52%" stopColor="#cfa04b" />
              <stop offset="100%" stopColor="#946218" />
            </linearGradient>

            {/* Intertwined Warm Teakwood Vine */}
            <linearGradient id={vineTeakId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#894a1d" />
              <stop offset="55%" stopColor="#63300d" />
              <stop offset="100%" stopColor="#431d06" />
            </linearGradient>

            {/* Carved Leaf Fill: Teakwood vs. Royal Emerald */}
            <linearGradient id={leafGradId} x1="0%" y1="0%" x2="100%" y2="100%">
              {isTeak ? (
                <>
                  <stop offset="0%" stopColor="#8c4c1f" />
                  <stop offset="55%" stopColor="#66320e" />
                  <stop offset="100%" stopColor="#461f06" />
                </>
              ) : (
                <>
                  <stop offset="0%" stopColor="#246947" />
                  <stop offset="55%" stopColor="#154930" />
                  <stop offset="100%" stopColor="#0a291a" />
                </>
              )}
            </linearGradient>

            {/* Bright Engraved Gold Crest Highlight */}
            <linearGradient id={coreGradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fae7b5" />
              <stop offset="52%" stopColor="#d5a44f" />
              <stop offset="100%" stopColor="#915f17" />
            </linearGradient>
          </defs>

          {/* Upper Sweeping Branches — Mixed Gold (primary) & Teakwood (shadow-braid) */}
          <path
            d="M366,68 C334,28 282,28 244,54 C208,78 168,42 126,56 C86,70 46,44 12,48"
            stroke={`url(#${vineTeakId})`}
            strokeWidth="4.2"
            strokeLinecap="round"
            className="seam-draw-left"
          />
          <path
            d="M366,68 C334,28 282,28 244,54 C208,78 168,42 126,56 C86,70 46,44 12,48"
            stroke={`url(#${vineGoldId})`}
            strokeWidth="2.1"
            strokeLinecap="round"
            className="seam-draw-left"
          />
          <path
            d="M454,68 C486,28 538,28 576,54 C612,78 652,42 694,56 C734,70 774,44 808,48"
            stroke={`url(#${vineTeakId})`}
            strokeWidth="4.2"
            strokeLinecap="round"
            className="seam-draw-right"
          />
          <path
            d="M454,68 C486,28 538,28 576,54 C612,78 652,42 694,56 C734,70 774,44 808,48"
            stroke={`url(#${vineGoldId})`}
            strokeWidth="2.1"
            strokeLinecap="round"
            className="seam-draw-right"
          />

          {/* Lower Intertwined Teakwood & Gold Counter-Ribbons */}
          <path
            d="M362,74 C336,104 286,100 278,72 C272,52 294,42 308,52 C317,59 310,70 300,67"
            stroke="#cfa04b"
            strokeWidth="3.2"
            strokeLinecap="round"
            className="seam-draw-left"
          />
          <path
            d="M362,74 C336,104 286,100 278,72 C272,52 294,42 308,52 C317,59 310,70 300,67"
            stroke={`url(#${vineTeakId})`}
            strokeWidth="1.75"
            strokeLinecap="round"
            className="seam-draw-left"
          />
          <path
            d="M458,74 C484,104 534,100 542,72 C548,52 526,42 512,52 C503,59 510,70 520,67"
            stroke="#cfa04b"
            strokeWidth="3.2"
            strokeLinecap="round"
            className="seam-draw-right"
          />
          <path
            d="M458,74 C484,104 534,100 542,72 C548,52 526,42 512,52 C503,59 510,70 520,67"
            stroke={`url(#${vineTeakId})`}
            strokeWidth="1.75"
            strokeLinecap="round"
            className="seam-draw-right"
          />

          {/* Outer Spiral Curls (Teakwood Ribbon + Gold Rim) */}
          <path
            d="M224,60 C198,88 162,82 154,62 C148,48 164,40 174,49"
            stroke={`url(#${vineTeakId})`}
            strokeWidth="3"
            strokeLinecap="round"
            className="seam-draw-left"
          />
          <path
            d="M224,60 C198,88 162,82 154,62 C148,48 164,40 174,49"
            stroke={`url(#${vineGoldId})`}
            strokeWidth="1.3"
            strokeLinecap="round"
            className="seam-draw-left"
          />
          <path
            d="M596,60 C622,88 658,82 666,62 C672,48 656,40 646,49"
            stroke={`url(#${vineTeakId})`}
            strokeWidth="3"
            strokeLinecap="round"
            className="seam-draw-right"
          />
          <path
            d="M596,60 C622,88 658,82 666,62 C672,48 656,40 646,49"
            stroke={`url(#${vineGoldId})`}
            strokeWidth="1.3"
            strokeLinecap="round"
            className="seam-draw-right"
          />

          {/* Carved Teakwood or Emerald Mango Leaves with Gold Border & Ribbing */}
          <g className="seam-leaves">
            {SCULPTED_LEAVES.map((leaf, idx) => (
              <g key={idx} opacity={leaf.opacity ?? 1}>
                <path
                  d={leaf.d}
                  fill={`url(#${leafGradId})`}
                  stroke="#e5bd6c"
                  strokeWidth="1.25"
                  strokeLinejoin="round"
                />
                <path
                  d={leaf.veinD}
                  stroke="#f5dc9f"
                  strokeWidth="1.05"
                  strokeLinecap="round"
                  opacity="0.9"
                />
                <path
                  d={leaf.sideVeinsD}
                  stroke="#e5bd6c"
                  strokeWidth="0.85"
                  strokeLinecap="round"
                  opacity="0.72"
                />
              </g>
            ))}
          </g>

          {/* Flanking Gold & Teakwood Scroll Studs */}
          <g className="seam-bead-1">
            <circle cx="350" cy="68" r="3.4" fill="#efd18a" stroke="#4c2308" strokeWidth="1" />
            <circle cx="470" cy="68" r="3.4" fill="#efd18a" stroke="#4c2308" strokeWidth="1" />
            <circle cx="204" cy="62" r="3" fill="#cfa04b" stroke="#4c2308" strokeWidth="0.9" />
            <circle cx="616" cy="62" r="3" fill="#cfa04b" stroke="#4c2308" strokeWidth="0.9" />
            <circle cx="88" cy="54" r="2.5" fill="#d8aa54" stroke="#4c2308" strokeWidth="0.7" />
            <circle cx="732" cy="54" r="2.5" fill="#d8aa54" stroke="#4c2308" strokeWidth="0.7" />
          </g>

          {/* Center Star / Lotus Crests Matched to the Uploaded Faceted 8-Point Star Style */}
          {variant === 'diamond-crest' && (
            <g className="seam-medallion">
              {/* Subtle inlaid halo ring behind compass rays */}
              <circle
                cx="410"
                cy="68"
                r="24"
                fill={facetDarkFill}
                stroke="#cfa04b"
                strokeWidth="1.35"
              />

              {/* 4 Diagonal Split Compass Points */}
              {diagAngles.map((deg) => (
                <g key={deg} transform={`rotate(${deg} 410 68)`}>
                  <path d="M410,36 L418,57 L410,68 Z" fill={`url(#${coreGradId})`} stroke="#e7c67d" strokeWidth="0.6" />
                  <path d="M410,36 L402,57 L410,68 Z" fill={facetDarkFill} stroke="#cfa04b" strokeWidth="0.6" />
                </g>
              ))}

              {/* 4 Primary Cardinal Faceted Star Points (tall crisp north/south/east/west) */}
              {cardinalAngles.map((deg) => (
                <g key={deg} transform={`rotate(${deg} 410 68)`}>
                  <path
                    d="M410,27 L420,57 L410,68 Z"
                    fill={`url(#${coreGradId})`}
                    stroke="#fae7b5"
                    strokeWidth="0.7"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M410,27 L400,57 L410,68 Z"
                    fill={facetDarkFill}
                    stroke="#cfa04b"
                    strokeWidth="0.7"
                    strokeLinejoin="round"
                  />
                </g>
              ))}

              {/* Layered Diamond Centerpiece */}
              <path
                d="M410,56 L422,68 L410,80 L398,68 Z"
                fill={facetDarkFill}
                stroke="#f5db9c"
                strokeWidth="1.6"
              />
              <path
                d="M410,60 L418,68 L410,76 L402,68 Z"
                fill="#f5db9c"
                stroke="#4a2308"
                strokeWidth="0.7"
              />
              <circle cx="410" cy="68" r="2.6" fill={facetDarkFill} />

              {/* Top & Bottom Gold Pearls */}
              <circle cx="410" cy="18" r="2.7" fill="#efd18a" stroke="#4a2308" strokeWidth="0.8" />
              <circle cx="410" cy="118" r="2.7" fill="#efd18a" stroke="#4a2308" strokeWidth="0.8" />
            </g>
          )}

          {variant === 'crown-crest' && (
            <g className="seam-medallion">
              {/* Outer 8-Point Royal Star Silhouette */}
              <path
                d="M410,25 L420,52 L447,42 L431,64 L453,68 L431,72 L447,94 L420,84 L410,111 L400,84 L373,94 L389,72 L367,68 L389,64 L373,42 L400,52 Z"
                fill={facetDarkFill}
                stroke={`url(#${coreGradId})`}
                strokeWidth="1.5"
                strokeLinejoin="round"
              />

              {/* Diagonal Engraved Rays */}
              {diagAngles.map((deg) => (
                <g key={deg} transform={`rotate(${deg} 410 68)`}>
                  <path d="M410,33 L416,56 L410,68 Z" fill={`url(#${coreGradId})`} />
                  <path d="M410,33 L404,56 L410,68 Z" fill={facetDarkFill} stroke="#cfa04b" strokeWidth="0.6" />
                </g>
              ))}

              {/* Cardinal Engraved Facet Rays */}
              {cardinalAngles.map((deg) => (
                <g key={deg} transform={`rotate(${deg} 410 68)`}>
                  <path d="M410,27 L419,56 L410,68 Z" fill="#fae7b5" stroke="#4a2308" strokeWidth="0.5" />
                  <path d="M410,27 L401,56 L410,68 Z" fill="#cfa04b" stroke="#4a2308" strokeWidth="0.5" />
                </g>
              ))}

              {/* Central Octagonal Jewel */}
              <circle cx="410" cy="68" r="10.5" fill={facetDarkFill} stroke="#fae7b5" strokeWidth="1.5" />
              <path
                d="M410,60 L418,68 L410,76 L402,68 Z"
                fill={`url(#${coreGradId})`}
                stroke="#4a2308"
                strokeWidth="0.7"
              />
              <circle cx="410" cy="68" r="2.2" fill={facetDarkFill} />

              <circle cx="410" cy="17" r="2.8" fill="#efd18a" stroke="#4a2308" strokeWidth="0.8" />
              <circle cx="410" cy="119" r="2.8" fill="#efd18a" stroke="#4a2308" strokeWidth="0.8" />
            </g>
          )}

          {variant === 'tapered-rule' && (
            <g className="seam-medallion">
              {/* Compact Engraved Royal Medallion + Compass Lotus */}
              <circle
                cx="410"
                cy="68"
                r="29"
                fill={facetDarkFill}
                stroke={`url(#${coreGradId})`}
                strokeWidth="2.2"
              />
              <circle cx="410" cy="68" r="24" stroke="#cfa04b" strokeWidth="0.9" strokeDasharray="2 2.4" />

              {diagAngles.map((deg) => (
                <g key={deg} transform={`rotate(${deg} 410 68)`}>
                  <path d="M410,41 L415,59 L410,68 L405,59 Z" fill="#cfa04b" stroke="#09130f" strokeWidth="0.6" />
                </g>
              ))}

              {cardinalAngles.map((deg) => (
                <g key={deg} transform={`rotate(${deg} 410 68)`}>
                  <path d="M410,33 L418,57 L410,68 Z" fill="#fae7b5" stroke="#4a2308" strokeWidth="0.6" />
                  <path d="M410,33 L402,57 L410,68 Z" fill={facetDarkFill} stroke="#cfa04b" strokeWidth="0.7" />
                </g>
              ))}

              <path
                d="M410,59 L419,68 L410,77 L401,68 Z"
                fill={facetDarkFill}
                stroke="#fae7b5"
                strokeWidth="1.4"
              />
              <circle cx="410" cy="68" r="2.8" fill="#efd18a" />
              <circle cx="410" cy="21" r="2.8" fill="#efd18a" stroke="#4a2308" strokeWidth="0.8" />
              <circle cx="410" cy="115" r="2.8" fill="#efd18a" stroke="#4a2308" strokeWidth="0.8" />
            </g>
          )}
        </svg>
      </div>
    </div>
  );
};
