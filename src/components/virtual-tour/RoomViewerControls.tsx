import React from 'react';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  Minimize2,
  MapPin,
} from 'lucide-react';

interface RoomViewerControlsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
  showHotspotToggle: boolean;
  showHotspots: boolean;
  onToggleHotspots: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

export const RoomViewerControls: React.FC<RoomViewerControlsProps> = ({
  onZoomIn,
  onZoomOut,
  onReset,
  showHotspotToggle,
  showHotspots,
  onToggleHotspots,
  isFullscreen,
  onToggleFullscreen,
}) => {
  return (
    <div className="viewer-floating-controls" role="toolbar" aria-label="Camera Controls">
      <button type="button" onClick={onZoomIn} title="Zoom In" aria-label="Zoom In">
        <ZoomIn size={17} />
      </button>
      <button type="button" onClick={onZoomOut} title="Zoom Out" aria-label="Zoom Out">
        <ZoomOut size={17} />
      </button>
      <button type="button" onClick={onReset} title="Reset Camera" aria-label="Reset Camera">
        <RotateCcw size={17} />
      </button>
      {showHotspotToggle && (
        <>
          <div className="ctrl-divider" />
          <button
            type="button"
            className={showHotspots ? 'active' : ''}
            onClick={onToggleHotspots}
            title="Toggle Room Hotspots"
            aria-label="Toggle Room Hotspots"
          >
            <MapPin size={17} />
          </button>
        </>
      )}
      <button
        type="button"
        onClick={onToggleFullscreen}
        title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
        aria-label={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
      >
        {isFullscreen ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
      </button>
    </div>
  );
};
