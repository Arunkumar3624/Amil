import React, { useEffect, useRef, useState } from 'react';
import { X, Upload, Trash2, Plus, RotateCcw, Eye } from 'lucide-react';
import type { Room, RoomHotspot } from '../types/room';
import { INITIAL_ROOMS } from '../data/hotelData';

interface AdminTourManagerProps {
  open: boolean;
  rooms: Room[];
  onUpdateRooms: (rooms: Room[]) => void;
  onPreviewRoom: (room: Room) => void;
  onClose: () => void;
}

export const AdminTourManager: React.FC<AdminTourManagerProps> = ({
  open,
  rooms,
  onUpdateRooms,
  onPreviewRoom,
  onClose,
}) => {
  const [selectedRoomId, setSelectedRoomId] = useState<string>(rooms[0]?.id ?? 'deluxe-balcony');
  const [newHotspotLabel, setNewHotspotLabel] = useState('');
  const [newHotspotDesc, setNewHotspotDesc] = useState('');
  const [newHotspotCat, setNewHotspotCat] = useState<RoomHotspot['category']>('amenity');

  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open) {
      openerRef.current = (document.activeElement as HTMLElement) ?? null;
      requestAnimationFrame(() => closeBtnRef.current?.focus());

      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          onClose();
        }
      };
      window.addEventListener('keydown', onKeyDown);
      return () => window.removeEventListener('keydown', onKeyDown);
    } else if (openerRef.current) {
      openerRef.current.focus();
      openerRef.current = null;
    }
  }, [open, onClose]);

  if (!open) return null;

  const activeRoom = rooms.find((r) => r.id === selectedRoomId) ?? rooms[0];

  const updateActiveRoom = (updater: (room: Room) => Room) => {
    const next = rooms.map((r) => (r.id === activeRoom.id ? updater(r) : r));
    onUpdateRooms(next);
  };

  const handleModelUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    updateActiveRoom((r) => ({
      ...r,
      virtualTour: {
        ...r.virtualTour,
        enabled: true,
        model3dUrl: objectUrl,
        hasRealModel: true,
      },
    }));
  };

  const handleAddHotspot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHotspotLabel.trim()) return;
    const newHs: RoomHotspot = {
      id: `hs-${Date.now()}`,
      label: newHotspotLabel.trim(),
      category: newHotspotCat,
      description: newHotspotDesc.trim() || 'Signature Hotel Amil room feature.',
      position: [0.8, 0.9, -0.4],
    };
    updateActiveRoom((r) => ({
      ...r,
      virtualTour: {
        ...r.virtualTour,
        hotspots: [...r.virtualTour.hotspots, newHs],
      },
    }));
    setNewHotspotLabel('');
    setNewHotspotDesc('');
  };

  const handleDeleteHotspot = (hotspotId: string) => {
    updateActiveRoom((r) => ({
      ...r,
      virtualTour: {
        ...r.virtualTour,
        hotspots: r.virtualTour.hotspots.filter((h) => h.id !== hotspotId),
      },
    }));
  };

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label="Local 3D Room Preview Studio">
      <div className="modal-backdrop" onClick={onClose} />
      <div className="modal-box admin-modal-box">
        <button
          ref={closeBtnRef}
          className="modal-close"
          type="button"
          onClick={onClose}
          aria-label="Close Preview Studio"
        >
          <X size={20} />
        </button>

        <div className="admin-header">
          <span className="eyebrow dark">Hotel Amil • Local Preview Tool (Browser Only)</span>
          <h2>3D Model Preview Studio</h2>
          <p className="modal-sub">
            Test custom GLB/GLTF 3D room models and hotspots locally in this browser session. Uploaded local files are temporary and do not publish to live servers.
          </p>
        </div>

        <div className="admin-room-tabs">
          {rooms.map((room) => (
            <button
              key={room.id}
              type="button"
              className={`admin-room-pill ${room.id === activeRoom.id ? 'active' : ''}`}
              onClick={() => setSelectedRoomId(room.id)}
            >
              {room.name}
            </button>
          ))}
        </div>

        <div className="admin-grid">
          <div className="admin-panel">
            <h3>3D Room Configuration ({activeRoom.id})</h3>
            <label className="admin-toggle">
              <input
                type="checkbox"
                checked={activeRoom.virtualTour.enabled}
                onChange={(e) =>
                  updateActiveRoom((r) => ({
                    ...r,
                    virtualTour: { ...r.virtualTour, enabled: e.target.checked },
                  }))
                }
              />
              <span>Enable 3D Room Viewer (if unchecked, shows Room Photo Gallery)</span>
            </label>

            <div className="admin-asset-block">
              <div className="admin-asset-head">
                <strong>Custom 3D Room Model (.glb / .gltf)</strong>
                {activeRoom.virtualTour.hasRealModel && (
                  <button
                    type="button"
                    className="btn-text-danger"
                    onClick={() =>
                      updateActiveRoom((r) => ({
                        ...r,
                        virtualTour: { ...r.virtualTour, model3dUrl: undefined, hasRealModel: false },
                      }))
                    }
                  >
                    <Trash2 size={13} /> Use Built-in 3D Room
                  </button>
                )}
              </div>
              <label className="upload-drop">
                <Upload size={15} />
                <span>
                  {activeRoom.virtualTour.hasRealModel
                    ? 'Replace Custom 3D Model (.glb / .gltf)'
                    : 'Test Local .GLB / .GLTF Model (Session Only)'}
                </span>
                <input type="file" accept=".glb,.gltf" onChange={handleModelUpload} hidden />
              </label>
            </div>
          </div>

          <div className="admin-panel">
            <h3>Interactive Hotspots ({activeRoom.virtualTour.hotspots.length})</h3>
            <div className="admin-hotspots-list">
              {activeRoom.virtualTour.hotspots.map((hs) => (
                <div key={hs.id} className="admin-hotspot-item">
                  <div>
                    <strong>{hs.label}</strong>
                    <span>{hs.category}</span>
                  </div>
                  <button
                    type="button"
                    className="btn-text-danger"
                    onClick={() => handleDeleteHotspot(hs.id)}
                    aria-label={`Delete ${hs.label}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddHotspot} className="admin-hotspot-form">
              <input
                type="text"
                placeholder="Hotspot title (e.g., Jacuzzi Tub)"
                value={newHotspotLabel}
                onChange={(e) => setNewHotspotLabel(e.target.value)}
                required
              />
              <select
                value={newHotspotCat}
                onChange={(e) => setNewHotspotCat(e.target.value as RoomHotspot['category'])}
              >
                <option value="bed">Bed</option>
                <option value="balcony">Balcony</option>
                <option value="workspace">Workspace</option>
                <option value="bath">Bath</option>
                <option value="amenity">Amenity</option>
              </select>
              <input
                type="text"
                placeholder="Short description..."
                value={newHotspotDesc}
                onChange={(e) => setNewHotspotDesc(e.target.value)}
              />
              <button type="submit" className="btn-outline dark btn-sm">
                <Plus size={14} /> Add Hotspot
              </button>
            </form>
          </div>
        </div>

        <div className="admin-footer-actions">
          <button
            type="button"
            className="btn-outline dark btn-sm"
            onClick={() => onUpdateRooms(INITIAL_ROOMS)}
          >
            <RotateCcw size={14} /> Reset Defaults
          </button>
          <button
            type="button"
            className="btn-gold btn-sm"
            onClick={() => {
              onClose();
              onPreviewRoom(activeRoom);
            }}
          >
            <Eye size={14} /> Preview {activeRoom.name} 3D
          </button>
        </div>
      </div>
    </div>
  );
};
