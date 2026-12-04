import React from 'react';
import { BedDouble, Briefcase, Bath, Sun, Sparkles, X } from 'lucide-react';
import type { RoomHotspot } from '../../types/room';

export interface ProjectedHotspot {
  hotspot: RoomHotspot;
  x: number;
  y: number;
  visible: boolean;
}

interface RoomHotspotsProps {
  projectedHotspots: ProjectedHotspot[];
  activeHotspot: RoomHotspot | null;
  showHotspots: boolean;
  onSelectHotspot: (hotspot: RoomHotspot | null) => void;
}

function getCategoryIcon(category: RoomHotspot['category']) {
  switch (category) {
    case 'bed':
      return <BedDouble size={14} />;
    case 'workspace':
      return <Briefcase size={14} />;
    case 'bath':
      return <Bath size={14} />;
    case 'balcony':
      return <Sun size={14} />;
    default:
      return <Sparkles size={14} />;
  }
}

export const RoomHotspots: React.FC<RoomHotspotsProps> = ({
  projectedHotspots,
  activeHotspot,
  showHotspots,
  onSelectHotspot,
}) => {
  if (!showHotspots) return null;

  return (
    <div className="tour-hotspots-layer" aria-label="Interactive 3D Room Hotspots">
      {projectedHotspots.map(({ hotspot, x, y, visible }) => {
        if (!visible) return null;
        const isActive = activeHotspot?.id === hotspot.id;

        return (
          <button
            key={hotspot.id}
            type="button"
            className={`hotspot-pin ${isActive ? 'is-active' : ''}`}
            style={{ left: `${x}%`, top: `${y}%` }}
            onClick={(e) => {
              e.stopPropagation();
              onSelectHotspot(isActive ? null : hotspot);
            }}
            aria-label={`Inspect ${hotspot.label}`}
          >
            <span className="hotspot-pulse" />
            <span className="hotspot-icon">{getCategoryIcon(hotspot.category)}</span>
            <span className="hotspot-tooltip">{hotspot.label}</span>
          </button>
        );
      })}

      {activeHotspot && (
        <div className="hotspot-info-card" role="dialog" aria-label={activeHotspot.label}>
          <div className="hotspot-info-head">
            <span className="hotspot-cat-badge">{activeHotspot.category}</span>
            <button
              type="button"
              className="hotspot-close"
              onClick={() => onSelectHotspot(null)}
              aria-label="Close hotspot details"
            >
              <X size={16} />
            </button>
          </div>
          {activeHotspot.photoUrl && (
            <div className="hotspot-photo-wrap">
              <img src={activeHotspot.photoUrl} alt={activeHotspot.label} />
              <span>Actual Room Photo</span>
            </div>
          )}
          <h4>{activeHotspot.label}</h4>
          <p>{activeHotspot.description}</p>
        </div>
      )}
    </div>
  );
};
