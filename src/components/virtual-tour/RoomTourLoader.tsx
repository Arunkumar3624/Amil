import React from 'react';
import { AlertCircle } from 'lucide-react';

interface RoomTourLoaderProps {
  loading: boolean;
  progress: number;
  error: string | null;
  roomName: string;
  modeLabel: string;
  onRetry?: () => void;
}

export const RoomTourLoader: React.FC<RoomTourLoaderProps> = ({
  loading,
  progress,
  error,
  roomName,
  modeLabel,
  onRetry,
}) => {
  if (!loading && !error) return null;

  return (
    <div className="tour-loader-overlay" role="status" aria-live="polite">
      {error ? (
        <div className="tour-error-card">
          <AlertCircle size={32} className="tour-error-icon" />
          <h3>Unable to Load Virtual Asset</h3>
          <p>{error}</p>
          {onRetry && (
            <button type="button" className="btn-gold btn-sm" onClick={onRetry}>
              Retry Loading
            </button>
          )}
        </div>
      ) : (
        <div className="tour-loader-card">
          <span className="eyebrow">Preparing {modeLabel}</span>
          <h3>{roomName}</h3>
          <div className="tour-progress-track">
            <div
              className="tour-progress-fill"
              style={{ width: `${Math.min(100, Math.max(8, progress))}%` }}
            />
          </div>
          <p className="tour-progress-pct">{Math.round(progress)}% • Optimizing WebGL Scene</p>
        </div>
      )}
    </div>
  );
};
