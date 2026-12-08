import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Box, ChevronRight, Clock, Compass, MapPin, Navigation, X } from 'lucide-react';
import { PalaceCardEdges } from './PalaceCardEdges';
import {
  HOTEL_AMIL_ROAD_PINS,
  NEARBY_HOTSPOTS_FROM_AMIL,
  type AmilRoadPin,
  type NearbyHotspot,
} from '../data/hotelData';

interface LocationsRoadMapProps {
  onLaunch3D: () => void;
}

interface ActivePopupState {
  pin: AmilRoadPin;
  hotspot: NearbyHotspot | null;
}

interface Pt {
  x: number;
  y: number;
}

function cubicPoint(p0: Pt, c1: Pt, c2: Pt, p1: Pt, t: number): { xPct: number; yPct: number } {
  const mt = 1 - t;
  const x =
    mt * mt * mt * p0.x + 3 * mt * mt * t * c1.x + 3 * mt * t * t * c2.x + t * t * t * p1.x;
  const y =
    mt * mt * mt * p0.y + 3 * mt * mt * t * c1.y + 3 * mt * t * t * c2.y + t * t * t * p1.y;
  return { xPct: Number((x / 10).toFixed(2)), yPct: Number((y / 3.8).toFixed(2)) };
}

// Wide, graceful double S-curve highway in 1000x380 viewBox (only 3 smooth gentle bends)
const SEG_A: [Pt, Pt, Pt, Pt] = [
  { x: 25, y: 252 },
  { x: 115, y: 252 },
  { x: 175, y: 128 },
  { x: 270, y: 128 },
];
const SEG_B: [Pt, Pt, Pt, Pt] = [
  { x: 270, y: 128 },
  { x: 375, y: 128 },
  { x: 455, y: 262 },
  { x: 560, y: 262 },
];
const SEG_C: [Pt, Pt, Pt, Pt] = [
  { x: 560, y: 262 },
  { x: 655, y: 262 },
  { x: 720, y: 134 },
  { x: 815, y: 134 },
];
const SEG_D: [Pt, Pt, Pt, Pt] = [
  { x: 815, y: 134 },
  { x: 875, y: 134 },
  { x: 920, y: 205 },
  { x: 980, y: 205 },
];

const SMOOTH_ROAD_PATH = [
  `M${SEG_A[0].x},${SEG_A[0].y}`,
  `C${SEG_A[1].x},${SEG_A[1].y} ${SEG_A[2].x},${SEG_A[2].y} ${SEG_A[3].x},${SEG_A[3].y}`,
  `C${SEG_B[1].x},${SEG_B[1].y} ${SEG_B[2].x},${SEG_B[2].y} ${SEG_B[3].x},${SEG_B[3].y}`,
  `C${SEG_C[1].x},${SEG_C[1].y} ${SEG_C[2].x},${SEG_C[2].y} ${SEG_C[3].x},${SEG_C[3].y}`,
  `C${SEG_D[1].x},${SEG_D[1].y} ${SEG_D[2].x},${SEG_D[2].y} ${SEG_D[3].x},${SEG_D[3].y}`,
].join(' ');

const HOTEL_CURVE_COORDS = [
  cubicPoint(...SEG_A, 0.22),
  cubicPoint(...SEG_A, 0.68),
  cubicPoint(...SEG_B, 0.18),
  cubicPoint(...SEG_B, 0.58),
  cubicPoint(...SEG_B, 0.98),
];

const HOTSPOT_CURVE_COORDS = [
  cubicPoint(...SEG_C, 0.48),
  cubicPoint(...SEG_C, 0.96),
  cubicPoint(...SEG_D, 0.64),
];

export const LocationsRoadMap: React.FC<LocationsRoadMapProps> = ({ onLaunch3D }) => {
  const [popup, setPopup] = useState<ActivePopupState | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!popup) {
      if (lastTriggerRef.current) {
        lastTriggerRef.current.focus();
        lastTriggerRef.current = null;
      }
      return;
    }

    lastTriggerRef.current = (document.activeElement as HTMLElement) ?? null;
    closeBtnRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPopup(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [popup]);

  const flagshipPin = HOTEL_AMIL_ROAD_PINS[0];
  const roadsideHotspots = NEARBY_HOTSPOTS_FROM_AMIL.filter((h) => h.onRoad);

  const openHotelPin = (pin: AmilRoadPin) => {
    setPopup({ pin, hotspot: null });
  };

  const openHotelNearHotspot = (hotspot: NearbyHotspot) => {
    setPopup({ pin: flagshipPin, hotspot });
  };

  return (
    <>
      <section id="explore" className="section route-map-section">
        <div className="container">
          <div className="route-head-row reveal-sheet">
            <div>
              <h2>
                Hotel Amil Locations<br />
                <em>&amp; Nearby Hotspots</em>
              </h2>
            </div>
            <p className="route-head-sub">
              Every gold pin marks a <strong>Hotel Amil</strong> wing at{' '}
              <strong className="num">259-A Tenkasi Main Road (NH-744)</strong>. Tap any pin along the road for timings, directions, and nearby landmarks.
            </p>
          </div>

          <div className="route-road-stage reveal-sheet">
            <PalaceCardEdges tone="gold" />
            <div className="route-corridor-bar">
              <span className="num">← Madurai Approach</span>
              <span className="route-hwy-badge num">
                Hotel Amil · NH-744 Corridor (Rajapalayam)
              </span>
              <span className="num">Nearby Sights &amp; Courtallam →</span>
            </div>

            {/* DESKTOP: Wide Smooth Horizontal S-Curve Road Map */}
            <div className="route-canvas-wrap">
              <div className="route-road-track">
                <svg
                  className="route-road-svg"
                  viewBox="0 0 1000 380"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M0,78 Q260,36 520,84 T1000,62"
                    stroke="rgba(200,155,84,0.08)"
                    strokeWidth="1.2"
                    fill="none"
                  />
                  <path
                    d="M0,332 Q320,296 620,338 T1000,312"
                    stroke="rgba(200,155,84,0.08)"
                    strokeWidth="1.2"
                    fill="none"
                  />
                  <path
                    d={SMOOTH_ROAD_PATH}
                    stroke="rgba(200,155,84,0.2)"
                    strokeWidth="56"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <path
                    d={SMOOTH_ROAD_PATH}
                    stroke="#1b2d25"
                    strokeWidth="42"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <path
                    d={SMOOTH_ROAD_PATH}
                    stroke="#e7cb92"
                    strokeWidth="2.4"
                    strokeDasharray="12 12"
                    strokeLinecap="round"
                    fill="none"
                  />
                </svg>

                {HOTEL_AMIL_ROAD_PINS.map((pin, idx) => {
                  const pos = HOTEL_CURVE_COORDS[idx] ?? { xPct: pin.x, yPct: pin.y };
                  const isSelected = popup?.pin.id === pin.id && !popup.hotspot;
                  return (
                    <button
                      key={pin.id}
                      type="button"
                      className={`route-map-pin is-hotel ${isSelected ? 'active' : ''}`}
                      style={{ left: `${pos.xPct}%`, top: `${pos.yPct}%` }}
                      onClick={() => openHotelPin(pin)}
                      aria-label={`${pin.name} (${pin.km}) — View Hotel Amil hours and details`}
                    >
                      <span className="pin-teardrop">
                        <img src={pin.image} alt={pin.name} />
                        <span className="pin-badge-km num">{pin.km}</span>
                      </span>
                      <span className="pin-caption">
                        <strong>{pin.shortLabel}</strong>
                        <small>{pin.badgeTag}</small>
                      </span>
                    </button>
                  );
                })}

                {roadsideHotspots.map((hotspot, idx) => {
                  const pos = HOTSPOT_CURVE_COORDS[idx] ?? { xPct: 72 + idx * 10, yPct: 48 };
                  const isActive = popup?.hotspot?.id === hotspot.id;
                  return (
                    <button
                      key={hotspot.id}
                      type="button"
                      className={`route-map-pin is-nearby-pin ${isActive ? 'active' : ''}`}
                      style={{ left: `${pos.xPct}%`, top: `${pos.yPct}%` }}
                      onClick={() => openHotelNearHotspot(hotspot)}
                      aria-label={`Hotel Amil location near ${hotspot.name} (${hotspot.km})`}
                    >
                      <span className="pin-teardrop">
                        <img src={hotspot.image} alt={`${hotspot.name} near Hotel Amil`} />
                        <span className="pin-badge-km num">Near {hotspot.km}</span>
                      </span>
                      <span className="pin-caption">
                        <strong>{hotspot.shortLabel}</strong>
                        <small>Near Hotel Amil</small>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* MOBILE: Vertical Highway Road Timeline */}
            <div className="route-vertical-mobile">
              <div className="route-vert-road" aria-hidden="true">
                <div className="route-vert-asphalt" />
                <div className="route-vert-dashes" />
              </div>

              <div className="route-vert-list">
                {HOTEL_AMIL_ROAD_PINS.map((pin) => {
                  const isSelected = popup?.pin.id === pin.id && !popup.hotspot;
                  return (
                    <button
                      key={pin.id}
                      type="button"
                      className={`route-vert-item is-hotel ${isSelected ? 'active' : ''}`}
                      onClick={() => openHotelPin(pin)}
                    >
                      <span className="vert-pin-teardrop">
                        <img src={pin.image} alt={pin.name} />
                      </span>
                      <span className="vert-item-card">
                        <span className="vert-item-top">
                          <span className="vert-km-pill num">{pin.km}</span>
                          <small>{pin.badgeTag}</small>
                        </span>
                        <strong>{pin.shortLabel}</strong>
                        <span className="vert-hours num">{pin.hours}</span>
                      </span>
                      <ChevronRight size={16} className="vert-arrow" aria-hidden="true" />
                    </button>
                  );
                })}

                {roadsideHotspots.map((hotspot) => {
                  const isActive = popup?.hotspot?.id === hotspot.id;
                  return (
                    <button
                      key={hotspot.id}
                      type="button"
                      className={`route-vert-item is-nearby ${isActive ? 'active' : ''}`}
                      onClick={() => openHotelNearHotspot(hotspot)}
                    >
                      <span className="vert-pin-teardrop nearby">
                        <img src={hotspot.image} alt={`${hotspot.name} near Hotel Amil`} />
                      </span>
                      <span className="vert-item-card">
                        <span className="vert-item-top">
                          <span className="vert-km-pill num">Near {hotspot.km}</span>
                          <small>Near Hotel Amil</small>
                        </span>
                        <strong>{hotspot.shortLabel}</strong>
                        <span className="vert-hours num">{hotspot.travelTime} from Hotel</span>
                      </span>
                      <ChevronRight size={16} className="vert-arrow" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="route-stage-note">
              <span className="num">
                Madurai Airport (IXM): 93 km (~1.5–2 hrs via NH-744) · Sathuragiri: 23 km · Courtallam: 68 km
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Hotel Amil Location Popup (always tells about Hotel Amil + shows nearby hotspots) */}
      {popup && (
        <div className="route-popup-backdrop" onClick={() => setPopup(null)}>
          <div
            className="route-popup-card"
            role="dialog"
            aria-modal="true"
            aria-label={popup.pin.name}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              ref={closeBtnRef}
              type="button"
              className="route-popup-close"
              onClick={() => setPopup(null)}
              aria-label="Close Hotel Amil location details"
            >
              <X size={16} />
            </button>

            <div className="route-popup-media">
              <img src={popup.pin.image} alt={popup.pin.name} />
              <span className="route-popup-dist num">
                <Navigation size={12} /> Hotel Amil · {popup.pin.km}
              </span>
            </div>

            <div className="route-popup-body">
              <h3>{popup.pin.name}</h3>

              {popup.hotspot && (
                <div className="popup-near-banner">
                  <Compass size={13} />
                  <span>
                    <strong>
                      Near {popup.hotspot.name} ({popup.hotspot.km})
                    </strong>{' '}
                    — {popup.hotspot.noteFromHotel}
                  </span>
                </div>
              )}

              <p className="route-popup-one-line">{popup.pin.oneLine}</p>

              <div className="route-popup-meta">
                <div className="popup-meta-item">
                  <Clock size={14} />
                  <div>
                    <small>Opening &amp; Closing Hours</small>
                    <strong className="num">{popup.pin.hours}</strong>
                  </div>
                </div>
                <div className="popup-meta-item">
                  <MapPin size={14} />
                  <div>
                    <small>Hotel Amil Address</small>
                    <span>{popup.pin.address}</span>
                  </div>
                </div>
              </div>

              <div className="popup-nearby-box">
                <small className="popup-nearby-title">Nearby Hotspots from Hotel Amil</small>
                <div className="popup-nearby-chips">
                  {NEARBY_HOTSPOTS_FROM_AMIL.map((hotspot) => (
                    <button
                      key={hotspot.id}
                      type="button"
                      className={`popup-nearby-chip ${
                        popup.hotspot?.id === hotspot.id ? 'active' : ''
                      }`}
                      onClick={() => setPopup({ pin: popup.pin, hotspot })}
                    >
                      <strong className="num">{hotspot.km}</strong>
                      <span>{hotspot.shortLabel}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="route-popup-actions">
                {popup.pin.has3DTour && (
                  <button
                    type="button"
                    className="btn-gold btn-sm"
                    onClick={() => {
                      setPopup(null);
                      onLaunch3D();
                    }}
                  >
                    <Box size={14} />
                    <span>See Room in 3D</span>
                  </button>
                )}
                <a
                  href={popup.pin.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline btn-sm route-maps-btn"
                >
                  <span>Hotel Amil on Maps</span>
                  <ArrowUpRight size={14} />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
