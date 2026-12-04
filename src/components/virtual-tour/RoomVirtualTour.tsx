import React, { useEffect, useRef, useState } from 'react';
import { X, Compass, Layers } from 'lucide-react';
import type { Room } from '../../types/room';
import { ThreeDRoomViewer, type ThreeDRoomViewerHandle } from './ThreeDRoomViewer';
import { RoomViewerControls } from './RoomViewerControls';
import { BLUEPRINT_ZONES, GLB_TOUR_ZONES } from './suiteBlueprint';

interface RoomVirtualTourProps {
  room: Room | null;
  onClose: () => void;
  onReserveRoom: (room: Room) => void;
}

export const RoomVirtualTour: React.FC<RoomVirtualTourProps> = ({
  room,
  onClose,
  onReserveRoom,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const threeDRef = useRef<ThreeDRoomViewerHandle>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  const [activePreset, setActivePreset] = useState<string>('suite-vr');
  const [showHotspots, setShowHotspots] = useState(true);
  const [showMiniPlan, setShowMiniPlan] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth > 768 : true
  );
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (room) {
      openerRef.current = (document.activeElement as HTMLElement) ?? null;
      setActivePreset('suite-vr');
      setShowHotspots(true);
      setShowMiniPlan(window.innerWidth > 768);
      requestAnimationFrame(() => closeBtnRef.current?.focus());
    } else if (openerRef.current) {
      openerRef.current.focus();
      openerRef.current = null;
    }
  }, [room]);

  useEffect(() => {
    if (!room) return;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.fullscreenElement) {
        onClose();
      }
    };
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('fullscreenchange', onFullscreenChange);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
    };
  }, [room, onClose]);

  if (!room) return null;

  const zones = room.virtualTour.hasRealModel ? GLB_TOUR_ZONES : BLUEPRINT_ZONES;

  const handleSelectPreset = (id: string) => {
    setActivePreset(id);
    const zone = zones.find((z) => z.id === id);
    if (zone && threeDRef.current) {
      threeDRef.current.goToView(zone.cameraPos, zone.cameraTarget, Boolean(zone.aerial));
    }
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && containerRef.current) {
        await containerRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen restriction
    }
  };

  const activeZone = zones.find((z) => z.id === activePreset) ?? zones[0];

  return (
    <div
      ref={containerRef}
      className="virtual-tour-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={room.name}
    >
      {/* Top Bar */}
      <header className="tour-top-bar">
        <div className="tour-room-meta">
          <h2>{room.name}</h2>
        </div>

        <div className="tour-top-actions">
          <div className="tour-price-block">
            <span className="tour-price-val">₹{room.pricePerNight.toLocaleString('en-IN')}</span>
            <span className="tour-price-unit">/ night</span>
          </div>
          <button
            type="button"
            className="btn-gold btn-sm"
            onClick={() => onReserveRoom(room)}
          >
            Book This Room
          </button>
          <button
            ref={closeBtnRef}
            type="button"
            className="tour-close-btn"
            onClick={onClose}
            aria-label="Close room viewer"
          >
            <X size={20} />
          </button>
        </div>
      </header>

      {/* Main Architectural Stage */}
      <div className="tour-stage-wrapper">
        {room.virtualTour.enabled ? (
          <>
            <ThreeDRoomViewer
              ref={threeDRef}
              roomName={room.name}
              model3dUrl={room.virtualTour.model3dUrl}
              hasRealModel={room.virtualTour.hasRealModel}
              hotspots={room.virtualTour.hotspots}
              showHotspots={showHotspots}
              defaultView={zones[0]}
            />

            {/* Single Unified Architectural Mini-Plan Navigator (No Duplicate Bars) */}
            {showMiniPlan ? (
              <aside className="blueprint-hud" aria-label="Floor Plan Room Navigator">
                <div className="blueprint-hud-head">
                  <span className="num">
                    {room.virtualTour.hasRealModel
                      ? '840 × 520 cm · HSP 287 cm'
                      : `Reference Layout · ${room.sizeSqFt} sq.ft`}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowMiniPlan(false)}
                    aria-label="Minimize Floor Plan"
                  >
                    <X size={13} />
                  </button>
                </div>
                {room.virtualTour.hasRealModel ? (
                  <div className="bp-open-room-map" aria-label="Single Open Suite Floor Plan">
                    <svg
                      className="bp-room-svg"
                      viewBox="0 0 210 130"
                      fill="none"
                      aria-hidden="true"
                    >
                      {/* Exterior single-room perimeter with North window bays & South entry */}
                      <path
                        d="M12 10 H24 M58 10 H78 M124 10 H144 M180 10 H198 V120 H156 M128 120 H12 V10"
                        stroke="rgba(200, 155, 84, 0.65)"
                        strokeWidth="1.6"
                      />
                      {/* Glazed north window sills */}
                      <line x1="25" y1="10" x2="57" y2="10" stroke="rgba(242, 211, 152, 0.35)" strokeWidth="3" />
                      <line x1="79" y1="10" x2="123" y2="10" stroke="rgba(242, 211, 152, 0.35)" strokeWidth="3" />
                      <line x1="145" y1="10" x2="179" y2="10" stroke="rgba(242, 211, 152, 0.35)" strokeWidth="3" />
                      {/* Architectural furniture silhouettes (open-plan layout) */}
                      <rect x="18" y="42" width="46" height="44" rx="2" stroke="rgba(200, 155, 84, 0.34)" strokeWidth="1" />
                      <rect x="82" y="46" width="52" height="46" rx="2" stroke="rgba(200, 155, 84, 0.22)" strokeDasharray="3 2" />
                      <rect x="88" y="16" width="38" height="16" rx="3" stroke="rgba(200, 155, 84, 0.34)" strokeWidth="1" />
                      <circle cx="158" cy="36" r="11" stroke="rgba(200, 155, 84, 0.34)" strokeWidth="1" />
                      <rect x="184" y="48" width="9" height="44" rx="1" stroke="rgba(200, 155, 84, 0.3)" strokeWidth="1" />
                      <rect x="86" y="111" width="38" height="6" rx="1" stroke="rgba(200, 155, 84, 0.34)" strokeWidth="1" />
                      {/* South door swing arc */}
                      <path d="M130 120 A24 24 0 0 1 154 96" stroke="rgba(200, 155, 84, 0.26)" strokeWidth="0.9" strokeDasharray="2 2" />
                    </svg>
                    {zones
                      .filter((z) => z.id !== 'plan' && z.pinPos)
                      .map((zone) => (
                        <button
                          key={zone.id}
                          type="button"
                          className={`bp-vantage-pin ${activePreset === zone.id ? 'active' : ''}`}
                          style={{ left: `${zone.pinPos!.x}%`, top: `${zone.pinPos!.y}%` }}
                          onClick={() => handleSelectPreset(zone.id)}
                          title={`${zone.label} (${zone.areaSqM})`}
                        >
                          <span className="bp-pin-dot" />
                          <span>{zone.pinPos!.shortLabel}</span>
                        </button>
                      ))}
                  </div>
                ) : (
                  <div className="blueprint-grid-map">
                    {zones
                      .filter((z) => z.id !== 'plan')
                      .map((zone) => (
                        <button
                          key={zone.id}
                          type="button"
                          className={`bp-zone-btn ${activePreset === zone.id ? 'active' : ''}`}
                          style={{
                            left: `${zone.hudBox.left}%`,
                            top: `${zone.hudBox.top}%`,
                            width: `${zone.hudBox.width}%`,
                            height: `${zone.hudBox.height}%`,
                          }}
                          onClick={() => handleSelectPreset(zone.id)}
                          title={`${zone.label} (${zone.areaSqM})`}
                        >
                          <strong>{zone.label}</strong>
                          <span className="num">{zone.areaSqM}</span>
                        </button>
                      ))}
                  </div>
                )}
                <div className="blueprint-hud-foot">
                  <span>{activeZone.label}</span>
                  <strong className="num">{activeZone.dimensions}</strong>
                </div>
                <button
                  type="button"
                  className={`bp-aerial-btn ${activePreset === 'plan' ? 'active' : ''}`}
                  onClick={() =>
                    handleSelectPreset(activePreset === 'plan' ? 'suite-vr' : 'plan')
                  }
                >
                  <Layers size={13} />
                  <span>{activePreset === 'plan' ? 'Walk Inside Room' : '3D Top View'}</span>
                </button>
              </aside>
            ) : (
              <button
                type="button"
                className="blueprint-reopen-btn"
                onClick={() => setShowMiniPlan(true)}
              >
                <Compass size={14} />
                <span>Floor Plan</span>
              </button>
            )}

            <RoomViewerControls
              onZoomIn={() => threeDRef.current?.zoomIn()}
              onZoomOut={() => threeDRef.current?.zoomOut()}
              onReset={() => {
                setActivePreset('suite-vr');
                threeDRef.current?.resetCamera();
              }}
              showHotspotToggle={room.virtualTour.hotspots.length > 0}
              showHotspots={showHotspots}
              onToggleHotspots={() => setShowHotspots((s) => !s)}
              isFullscreen={isFullscreen}
              onToggleFullscreen={toggleFullscreen}
            />
          </>
        ) : (
          <div className="tour-gallery-fallback">
            <div className="gallery-fallback-inner">
              <h3>{room.name}</h3>
              <p>{room.description}</p>

              <div className="fallback-cards-grid">
                {room.galleryImages.map((img) => (
                  <div key={img.caption} className="fallback-photo-card real-photo">
                    <img src={img.url} alt={img.caption} />
                    <p>{img.caption}</p>
                  </div>
                ))}
              </div>

              <button
                type="button"
                className="btn-gold"
                onClick={() => onReserveRoom(room)}
              >
                Book {room.name} — ₹{room.pricePerNight.toLocaleString('en-IN')}/night
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
