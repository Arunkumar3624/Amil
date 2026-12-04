/**
 * Step 1 — Exact Architectural Measurements (1 Three.js unit = 1.00 meter)
 * Derived directly from the dimensioned floor plan:
 *   - Exterior Envelope: 573 cm (W) x 715 cm (D)
 *   - Interior Ceiling Height (HSP): 280 cm (2.80 m)
 *   - Left Bedroom & Lounge: ~355 cm x 490 cm
 *   - Bottom-Left Dressing Room (Armoire penderie): 255 cm x 174 cm (4.09 m²)
 *   - Right Wet Wing (180 cm interior width):
 *       • Bath & Shower: 180 cm x 307 cm (5.52 m²)
 *       • Double Vanity: 180 cm x 165 cm (2.96 m²)
 *       • Private WC:    180 cm x 149 cm (2.67 m²)
 */

export const SUITE_DIMENSIONS = {
  extWidth: 5.73,
  extDepth: 7.15,
  wallThick: 0.14,
  partitionThick: 0.1,
  ceilingHeight: 2.8,
  // Coordinate bounds centered at (0, 0)
  halfW: 5.73 / 2, // 2.865 m
  halfD: 7.15 / 2, // 3.575 m
  /** Spine separating left living/dressing wing from 1.80m right wet wing */
  wetWingDividerX: 0.92,
  /** Horizontal divider separating top bedroom from bottom dressing + vestibule */
  dressingWallZ: 1.52,
  /** Bath <-> Vanity divider Z */
  bathVanityZ: -0.35,
  /** Vanity <-> WC divider Z */
  vanityWcZ: 1.4,
};

export interface BlueprintZone {
  id: string;
  label: string;
  areaSqM: string;
  dimensions: string;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  aerial?: boolean;
  /** CSS percentage box for partitioned multi-room blueprint HUD */
  hudBox: { left: number; top: number; width: number; height: number };
  /** Camera vantage pin coordinate inside single open-plan GLB suite */
  pinPos?: { x: number; y: number; shortLabel: string };
}

export const BLUEPRINT_ZONES: BlueprintZone[] = [
  {
    id: 'suite-vr',
    label: 'Room & Sitting',
    areaSqM: '36.55 m²',
    dimensions: '355 × 490 cm',
    cameraPos: [0.42, 1.42, 1.15],
    cameraTarget: [-1.65, 1.04, -1.72],
    hudBox: { left: 4, top: 4, width: 61, height: 67 },
  },
  {
    id: 'dressing',
    label: 'Wardrobe',
    areaSqM: '4.09 m²',
    dimensions: '255 × 174 cm',
    cameraPos: [-0.3, 1.45, 2.5],
    cameraTarget: [-2.2, 1.18, 2.5],
    hudBox: { left: 4, top: 72, width: 44, height: 24 },
  },
  {
    id: 'bath',
    label: 'Bathtub & Shower',
    areaSqM: '5.52 m²',
    dimensions: '180 × 307 cm',
    cameraPos: [1.35, 1.48, -0.78],
    cameraTarget: [2.25, 0.72, -2.38],
    hudBox: { left: 66, top: 4, width: 30, height: 42 },
  },
  {
    id: 'vanity',
    label: 'Twin Wash Basin',
    areaSqM: '2.96 m²',
    dimensions: '180 × 165 cm',
    cameraPos: [1.18, 1.42, 0.52],
    cameraTarget: [2.48, 1.16, 0.52],
    hudBox: { left: 66, top: 47, width: 30, height: 24 },
  },
  {
    id: 'wc',
    label: 'Restroom',
    areaSqM: '2.67 m²',
    dimensions: '180 × 149 cm',
    cameraPos: [1.18, 1.4, 2.25],
    cameraTarget: [2.45, 0.85, 2.58],
    hudBox: { left: 66, top: 72, width: 30, height: 24 },
  },
  {
    id: 'plan',
    label: '3D Top View',
    areaSqM: '573 × 715 cm',
    dimensions: 'HSP 280 cm',
    cameraPos: [-4.6, 9.2, 6.6],
    cameraTarget: [0.0, 0.2, -0.05],
    aerial: true,
    hudBox: { left: 49, top: 72, width: 16, height: 24 },
  },
];

/** Curated camera viewpoints inside the Deluxe Garden Room (8.40 × 5.20 m) */
export const GLB_TOUR_ZONES: BlueprintZone[] = [
  {
    id: 'suite-vr',
    label: 'Room Overview',
    areaSqM: '43.6 m² Open Room',
    dimensions: '840 × 520 cm',
    cameraPos: [3.25, 1.52, 1.35],
    cameraTarget: [-1.1, 0.98, -0.35],
    hudBox: { left: 4, top: 4, width: 92, height: 92 },
    pinPos: { x: 82, y: 78, shortLabel: 'Overview' },
  },
  {
    id: 'bed',
    label: 'King Bed & Artwork',
    areaSqM: 'Sleeping Side',
    dimensions: 'Open Room · West',
    cameraPos: [-0.15, 1.42, 0.45],
    cameraTarget: [-2.85, 1.02, -0.12],
    hudBox: { left: 4, top: 4, width: 92, height: 92 },
    pinPos: { x: 20, y: 49, shortLabel: 'Bed' },
  },
  {
    id: 'lounge',
    label: 'Sitting Sofa & Windows',
    areaSqM: 'Garden Window Side',
    dimensions: 'Open Room · North',
    cameraPos: [-0.15, 1.4, 1.25],
    cameraTarget: [-0.1, 1.02, -2.05],
    hudBox: { left: 4, top: 4, width: 92, height: 92 },
    pinPos: { x: 50, y: 21, shortLabel: 'Sitting' },
  },
  {
    id: 'dining',
    label: 'Dining & Wardrobe',
    areaSqM: 'East Side',
    dimensions: 'Open Room · East',
    cameraPos: [0.15, 1.42, 0.15],
    cameraTarget: [3.05, 1.02, -0.95],
    hudBox: { left: 4, top: 4, width: 92, height: 92 },
    pinPos: { x: 75, y: 34, shortLabel: 'Dining' },
  },
  {
    id: 'hearth',
    label: 'Fireplace & Entry',
    areaSqM: 'South Wall',
    dimensions: 'Open Room · South',
    cameraPos: [0.05, 1.36, -0.85],
    cameraTarget: [0.1, 0.78, 2.3],
    hudBox: { left: 4, top: 4, width: 92, height: 92 },
    pinPos: { x: 48, y: 80, shortLabel: 'Entry' },
  },
  {
    id: 'plan',
    label: '3D Top View',
    areaSqM: '840 × 520 cm',
    dimensions: 'Top Room View',
    cameraPos: [0.0, 9.6, 3.8],
    cameraTarget: [0.0, 0.35, -0.15],
    aerial: true,
    hudBox: { left: 4, top: 4, width: 92, height: 92 },
  },
];

export interface InteriorBoxBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
}

/** Strict walkable camera bounds inside Jungle Villa Suite (840 × 520 cm, 35–45cm wall margin, above furniture) */
export const GLB_INTERIOR_CAM_BOUNDS: InteriorBoxBounds = {
  minX: -3.55,
  maxX: 3.5,
  minY: 0.9,
  maxY: 2.3,
  minZ: -1.98,
  maxZ: 1.8,
};

export const GLB_TARGET_BOUNDS: InteriorBoxBounds = {
  minX: -3.45,
  maxX: 3.45,
  minY: 0.35,
  maxY: 2.1,
  minZ: -2.15,
  maxZ: 2.32,
};

export const AERIAL_TARGET_BOUNDS: InteriorBoxBounds = {
  minX: -1.2,
  maxX: 1.2,
  minY: 0.1,
  maxY: 0.8,
  minZ: -1.2,
  maxZ: 1.2,
};

/** Returns strict interior bounds matching the room zone the camera occupies */
export function getInteriorCameraBounds(x: number, z: number, hasRealModel: boolean): InteriorBoxBounds {
  if (hasRealModel) return GLB_INTERIOR_CAM_BOUNDS;
  if (x >= 0.92) {
    if (z < -0.35) return { minX: 1.14, maxX: 2.42, minY: 0.88, maxY: 2.35, minZ: -3.1, maxZ: -0.56 };
    if (z < 1.4) return { minX: 1.12, maxX: 2.02, minY: 0.92, maxY: 2.35, minZ: -0.2, maxZ: 1.24 };
    return { minX: 1.14, maxX: 2.06, minY: 0.92, maxY: 2.35, minZ: 1.56, maxZ: 3.12 };
  }
  if (x < -0.18 && z > 1.52) {
    return { minX: -2.35, maxX: -0.25, minY: 0.92, maxY: 2.35, minZ: 2.04, maxZ: 2.96 };
  }
  return { minX: -2.12, maxX: 0.44, minY: 0.92, maxY: 2.35, minZ: -2.85, maxZ: 1.18 };
}

export function getInteriorTargetBounds(hasRealModel: boolean): InteriorBoxBounds {
  return hasRealModel
    ? GLB_TARGET_BOUNDS
    : { minX: -2.55, maxX: 2.6, minY: 0.3, maxY: 2.3, minZ: -3.25, maxZ: 3.25 };
}

export function clampCoordToBox(v: { x: number; y: number; z: number }, b: InteriorBoxBounds): void {
  v.x = Math.min(b.maxX, Math.max(b.minX, v.x));
  v.y = Math.min(b.maxY, Math.max(b.minY, v.y));
  v.z = Math.min(b.maxZ, Math.max(b.minZ, v.z));
}

/**
 * Pulls camera inward along its exact sightline (anchor -> cam) so orbiting or zooming near
 * walls never clips behind plaster or views the exterior shell.
 */
export function clampCameraAlongRay(
  cam: { x: number; y: number; z: number },
  target: { x: number; y: number; z: number },
  bounds: InteriorBoxBounds
): void {
  const ax = Math.min(bounds.maxX, Math.max(bounds.minX, target.x));
  const ay = Math.min(bounds.maxY, Math.max(bounds.minY, target.y));
  const az = Math.min(bounds.maxZ, Math.max(bounds.minZ, target.z));

  const dx = cam.x - ax;
  const dy = cam.y - ay;
  const dz = cam.z - az;

  let tMax = 1.0;
  if (dx > 1e-5) tMax = Math.min(tMax, (bounds.maxX - ax) / dx);
  else if (dx < -1e-5) tMax = Math.min(tMax, (bounds.minX - ax) / dx);

  if (dy > 1e-5) tMax = Math.min(tMax, (bounds.maxY - ay) / dy);
  else if (dy < -1e-5) tMax = Math.min(tMax, (bounds.minY - ay) / dy);

  if (dz > 1e-5) tMax = Math.min(tMax, (bounds.maxZ - az) / dz);
  else if (dz < -1e-5) tMax = Math.min(tMax, (bounds.minZ - az) / dz);

  tMax = Math.max(0, Math.min(1, tMax));
  cam.x = ax + dx * tMax;
  cam.y = ay + dy * tMax;
  cam.z = az + dz * tMax;
  clampCoordToBox(cam, bounds);
}
