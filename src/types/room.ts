export interface RoomHotspot {
  id: string;
  label: string;
  category: 'bed' | 'balcony' | 'workspace' | 'bath' | 'amenity';
  description: string;
  /** 3D position in room space */
  position: [number, number, number];
  /** Optional camera viewpoint when inspecting this hotspot */
  cameraPosition?: [number, number, number];
  /** Optional real room photograph matching this feature */
  photoUrl?: string;
}

export interface VirtualTourConfig {
  enabled: boolean;
  /** GLB/GLTF 3D model URL (or object URL uploaded via Admin CMS). If omitted, our true-to-life 3D Hotel Amil Suite is rendered. */
  model3dUrl?: string;
  /** True when model3dUrl is a real uploaded/external GLB/GLTF model */
  hasRealModel: boolean;
  hotspots: RoomHotspot[];
}

export interface Room {
  id: string;
  name: string;
  tagline: string;
  pricePerNight: number;
  maxGuests: number;
  sizeSqFt: number;
  bedType: string;
  featured?: boolean;
  heroImage: string;
  description: string;
  amenities: string[];
  galleryImages: { url: string; caption: string }[];
  virtualTour: VirtualTourConfig;
}

export interface BookingDraft {
  roomId: string;
  roomName: string;
  pricePerNight: number;
  checkIn: string;
  checkOut: string;
  guests: string;
  guestName?: string;
  guestPhone?: string;
  notes?: string;
}
