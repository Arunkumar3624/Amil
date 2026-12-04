import React, { useEffect, useImperativeHandle, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import type { RoomHotspot } from '../../types/room';
import { RoomHotspots, type ProjectedHotspot } from './RoomHotspots';
import { RoomTourLoader } from './RoomTourLoader';
import {
  AERIAL_TARGET_BOUNDS,
  GLB_TOUR_ZONES,
  SUITE_DIMENSIONS,
  clampCameraAlongRay,
  clampCoordToBox,
  getInteriorCameraBounds,
  getInteriorTargetBounds,
} from './suiteBlueprint';
import { enhanceLoadedGlbSuite } from './enhanceGlbSuite';
import {
  createAbstractArtTexture,
  createBoucleTextures,
  createContactShadowTexture,
  createFlatweaveRugTextures,
  createFlutedWallCoveTexture,
  createFlutedWalnutTextures,
  createGhatsSkylineTexture,
  createHoundstoothTextures,
  createOakPlankTextures,
  createPlasterTextures,
  createRibbedThrowTextures,
  createSaddleLeatherTextures,
  createTravertineTextures,
  createWalnutGrainTexture,
} from './roomTextures';

export interface ThreeDRoomViewerHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  resetCamera: () => void;
  goToView: (pos: [number, number, number], target: [number, number, number], aerial?: boolean) => void;
}

interface ThreeDRoomViewerProps {
  roomName: string;
  model3dUrl?: string;
  hasRealModel: boolean;
  hotspots: RoomHotspot[];
  showHotspots: boolean;
  defaultView?: {
    cameraPos: [number, number, number];
    cameraTarget: [number, number, number];
  };
}

function getZoneKey(p: THREE.Vector3): string {
  if (p.y > 4.0) return 'aerial';
  if (p.x >= 0.92) {
    if (p.z < -0.35) return 'bath';
    if (p.z < 1.4) return 'vanity';
    return 'wc';
  }
  if (p.z > 1.52) return 'dressing';
  return 'suite';
}

function addContactShadow(
  parent: THREE.Object3D,
  tex: THREE.Texture,
  x: number,
  z: number,
  w: number,
  d: number,
  y = 0.015,
  opacity = 0.72
) {
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  parent.add(mesh);
}

function createPinchedPillow(w: number, h: number, d: number, mat: THREE.Material): THREE.Mesh {
  const geo = new THREE.SphereGeometry(0.5, 24, 18);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    // Gentle rectangular fullness so hotel pillows look plush rather than diamond-tapered
    const sx = Math.sign(x) * Math.pow(Math.abs(x * 2), 0.72) * 0.5;
    const sz = Math.sign(z) * Math.pow(Math.abs(z * 2), 0.72) * 0.5;
    const edgeFactor = Math.min(1, Math.hypot(x * 2, z * 2));
    const pinch = Math.pow(1 - edgeFactor * 0.36, 0.34);
    y *= pinch * (1 + 0.05 * Math.cos(z * 5));
    x = sx;
    z = sz;
    pos.setXYZ(i, x * d, y * h, z * w);
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function createDrapedThrow(width: number, length: number, mat: THREE.Material): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(width, length, 28, 28);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const u = (x + width / 2) / width;
    let y = Math.sin(z * 11.5) * 0.012 + Math.cos(x * 16.0 + z * 5.0) * 0.008;
    // Soft drape over the right edge of the mattress
    if (u > 0.72) {
      const dropT = (u - 0.72) / 0.28;
      y -= Math.pow(dropT, 1.55) * 0.22;
    }
    pos.setY(i, y);
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function addWall(
  parent: THREE.Object3D,
  cutawayGroup: THREE.Group | null,
  x1: number,
  z1: number,
  x2: number,
  z2: number,
  thickness: number,
  height: number,
  mat: THREE.Material,
  yBottom = 0
) {
  const len = Math.hypot(x2 - x1, z2 - z1);
  if (len < 0.01) return;
  const cx = (x1 + x2) / 2;
  const cz = (z1 + z2) / 2;
  const rotY = -Math.atan2(z2 - z1, x2 - x1);

  const mesh = new THREE.Mesh(new THREE.BoxGeometry(len, height, thickness), mat);
  mesh.position.set(cx, yBottom + height / 2, cz);
  mesh.rotation.y = rotY;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);

  // Architectural blue section-cut rim visible ONLY in 3D Cutaway Plan mode
  if (cutawayGroup && yBottom + height >= 2.75) {
    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(len + 0.004, 0.02, thickness + 0.004),
      new THREE.MeshBasicMaterial({ color: 0x1e88e5 })
    );
    cap.position.set(cx, yBottom + height + 0.008, cz);
    cap.rotation.y = rotY;
    cutawayGroup.add(cap);
  }
}

/** Builds a flush floor-to-ceiling oak door with perimeter trim, lever handle & keyhole */
function addFlushDoor(
  parent: THREE.Object3D,
  x: number,
  z: number,
  rotY: number,
  width: number,
  oakMat: THREE.Material,
  steelMat: THREE.Material,
  ajarAngle = 0
) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  // Recessed floor-to-ceiling frame jambs + head transom
  const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.035, 2.78, 0.08), oakMat);
  jambL.position.set(-width / 2 - 0.017, 1.39, 0);
  g.add(jambL);
  const jambR = new THREE.Mesh(new THREE.BoxGeometry(0.035, 2.78, 0.08), oakMat);
  jambR.position.set(width / 2 + 0.017, 1.39, 0);
  g.add(jambR);
  const headerPanel = new THREE.Mesh(new THREE.BoxGeometry(width + 0.04, 0.24, 0.075), oakMat);
  headerPanel.position.set(0, 2.66, 0);
  g.add(headerPanel);

  // Leaf hinged at left jamb
  const leafPivot = new THREE.Group();
  leafPivot.position.set(-width / 2, 0, 0);
  leafPivot.rotation.y = ajarAngle;

  const panel = new THREE.Mesh(new RoundedBoxGeometry(width, 2.54, 0.045, 2, 0.008), oakMat);
  panel.position.set(width / 2, 1.27, 0);
  panel.castShadow = true;
  leafPivot.add(panel);

  // Matte-black lever handle & keyhole escutcheon (both sides)
  [-0.03, 0.03].forEach((sideZ) => {
    const rose = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.012, 16), steelMat);
    rose.rotation.x = Math.PI / 2;
    rose.position.set(width * 0.88, 1.02, sideZ);
    leafPivot.add(rose);

    const lever = new THREE.Mesh(new RoundedBoxGeometry(0.11, 0.016, 0.018, 2, 0.004), steelMat);
    lever.position.set(width * 0.88 - 0.04, 1.02, sideZ + (sideZ > 0 ? 0.025 : -0.025));
    leafPivot.add(lever);

    const keyhole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.008, 12), steelMat);
    keyhole.rotation.x = Math.PI / 2;
    keyhole.position.set(width * 0.88, 0.94, sideZ);
    leafPivot.add(keyhole);
  });

  g.add(leafPivot);
  parent.add(g);
}

/**
 * Photorealistic 1:1 Architectural 3D Suite (573 cm x 715 cm x 280 cm)
 */
function buildPhotorealSuite(
  rootGroup: THREE.Group,
  ceilingGroup: THREE.Group,
  cutawayGroup: THREE.Group,
  teleportTargets: THREE.Mesh[],
  texturesToDispose: THREE.Texture[]
) {
  const { halfW, halfD, ceilingHeight, wallThick, partitionThick, wetWingDividerX, dressingWallZ, bathVanityZ, vanityWcZ } =
    SUITE_DIMENSIONS;

  const oakSet = createOakPlankTextures();
  const rugSet = createFlatweaveRugTextures();
  const houndSet = createHoundstoothTextures();
  const leatherSet = createSaddleLeatherTextures();
  const creamBoucleSet = createBoucleTextures('#d6cec2', 2, 2);
  const linenDuvetSet = createBoucleTextures('#ece8e1', 2, 2);
  const flutedSet = createFlutedWalnutTextures();
  const fluteCoveTex = createFlutedWallCoveTexture();
  const walnutMap = createWalnutGrainTexture();
  const plasterSet = createPlasterTextures();
  const throwSet = createRibbedThrowTextures();
  const travSet = createTravertineTextures();
  const shadowTex = createContactShadowTexture();
  const artTex = createAbstractArtTexture();
  const ghatsTex = createGhatsSkylineTexture();

  [
    oakSet.map,
    oakSet.bumpMap,
    oakSet.roughnessMap,
    rugSet.map,
    houndSet.map,
    houndSet.bumpMap,
    leatherSet.map,
    leatherSet.bumpMap,
    creamBoucleSet.map,
    creamBoucleSet.bumpMap,
    linenDuvetSet.map,
    linenDuvetSet.bumpMap,
    flutedSet.map,
    flutedSet.bumpMap,
    fluteCoveTex,
    walnutMap,
    plasterSet.map,
    plasterSet.bumpMap,
    throwSet.map,
    throwSet.bumpMap,
    travSet.map,
    shadowTex,
    artTex,
    ghatsTex,
  ].forEach((t) => t && texturesToDispose.push(t));

  // Physically calibrated PBR materials
  const oakFloorMat = new THREE.MeshStandardMaterial({
    map: oakSet.map,
    bumpMap: oakSet.bumpMap,
    bumpScale: 0.008,
    roughnessMap: oakSet.roughnessMap,
    roughness: 0.42,
    metalness: 0.04,
  });

  const rugMat = new THREE.MeshStandardMaterial({
    map: rugSet.map,
    bumpMap: creamBoucleSet.bumpMap,
    bumpScale: 0.015,
    roughness: 0.92,
  });

  const plasterMat = new THREE.MeshStandardMaterial({
    map: plasterSet.map,
    bumpMap: plasterSet.bumpMap,
    bumpScale: 0.006,
    color: 0xe6dfd6,
    roughness: 0.85,
  });

  const fluteCreamMat = new THREE.MeshStandardMaterial({
    map: fluteCoveTex,
    roughness: 0.8,
  });

  const honeyWalnutMat = new THREE.MeshStandardMaterial({
    map: flutedSet.map,
    bumpMap: flutedSet.bumpMap,
    bumpScale: 0.032,
    color: 0xd19a5e,
    roughness: 0.5,
  });

  const saddleLeatherMat = new THREE.MeshStandardMaterial({
    map: leatherSet.map,
    bumpMap: leatherSet.bumpMap,
    bumpScale: 0.014,
    roughness: 0.44,
    metalness: 0.05,
  });

  const houndstoothMat = new THREE.MeshStandardMaterial({
    map: houndSet.map,
    bumpMap: houndSet.bumpMap,
    bumpScale: 0.016,
    roughness: 0.88,
  });

  const creamUpholsteryMat = new THREE.MeshStandardMaterial({
    map: creamBoucleSet.map,
    bumpMap: creamBoucleSet.bumpMap,
    bumpScale: 0.014,
    roughness: 0.88,
  });

  const duvetLinenMat = new THREE.MeshStandardMaterial({
    map: linenDuvetSet.map,
    bumpMap: linenDuvetSet.bumpMap,
    bumpScale: 0.014,
    roughness: 0.9,
  });

  const walnutMat = new THREE.MeshStandardMaterial({
    map: walnutMap,
    color: 0xba8b5e,
    roughness: 0.36,
    metalness: 0.06,
  });

  const darkOakMat = new THREE.MeshStandardMaterial({
    map: walnutMap,
    color: 0x452b1d,
    roughness: 0.38,
    metalness: 0.06,
  });

  const plumThrowMat = new THREE.MeshStandardMaterial({
    map: throwSet.map,
    bumpMap: throwSet.bumpMap,
    bumpScale: 0.022,
    color: 0x5c3641,
    roughness: 0.88,
    side: THREE.DoubleSide,
  });

  const velvetCushionMat = new THREE.MeshStandardMaterial({
    color: 0x734625,
    roughness: 0.82,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd8b36d,
    roughness: 0.2,
    metalness: 0.92,
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe4e9ee,
    roughness: 0.12,
    metalness: 0.95,
  });

  const blackSteelMat = new THREE.MeshStandardMaterial({
    color: 0x181a1c,
    roughness: 0.32,
    metalness: 0.68,
  });

  const sheerCurtainMat = new THREE.MeshStandardMaterial({
    color: 0xf7f2ea,
    emissive: 0xffe4bd,
    emissiveIntensity: 0.28,
    transparent: true,
    opacity: 0.88,
    roughness: 0.92,
    side: THREE.DoubleSide,
  });

  const mochaCurtainMat = new THREE.MeshStandardMaterial({
    map: creamBoucleSet.map,
    color: 0x7a6a5d,
    roughness: 0.9,
    side: THREE.DoubleSide,
  });

  const ceramicMat = new THREE.MeshPhysicalMaterial({
    color: 0xfaf9f6,
    roughness: 0.1,
    clearcoat: 0.85,
    clearcoatRoughness: 0.08,
  });

  const travertineMat = new THREE.MeshStandardMaterial({
    map: travSet.map,
    roughness: 0.4,
    metalness: 0.04,
  });

  const clearGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xeaf4f2,
    transparent: true,
    opacity: 0.22,
    roughness: 0.05,
    metalness: 0.05,
    reflectivity: 0.95,
  });

  /* ========================================================================
     1. NATURAL OAK FLOOR + FLATWEAVE AREA RUG + CEILING WITH AC SLOT DIFFUSERS
     ======================================================================== */
  const leftFloor = new THREE.Mesh(
    new THREE.BoxGeometry(wetWingDividerX + halfW, 0.12, SUITE_DIMENSIONS.extDepth),
    oakFloorMat
  );
  leftFloor.position.set((-halfW + wetWingDividerX) / 2, -0.06, 0);
  leftFloor.receiveShadow = true;
  rootGroup.add(leftFloor);

  // Woven Flatweave Rug framing the Bed, Chaise Lounge & Accent Chair
  const flatRug = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.01, 3.85), rugMat);
  flatRug.position.set(-0.98, 0.005, -1.25);
  flatRug.receiveShadow = true;
  rootGroup.add(flatRug);

  // Right Wet Wing Travertine Stone Floor
  const wetFloor = new THREE.Mesh(
    new THREE.BoxGeometry(halfW - wetWingDividerX, 0.12, SUITE_DIMENSIONS.extDepth),
    travertineMat
  );
  wetFloor.position.set((wetWingDividerX + halfW) / 2, -0.06, 0);
  wetFloor.receiveShadow = true;
  rootGroup.add(wetFloor);

  // Full Plaster Ceiling + Linear AC Slot Diffusers + Pinhole LED Spots
  const ceiling = new THREE.Mesh(
    new THREE.BoxGeometry(SUITE_DIMENSIONS.extWidth, 0.12, SUITE_DIMENSIONS.extDepth),
    plasterMat
  );
  ceiling.position.set(0, ceilingHeight + 0.06, 0);
  ceiling.receiveShadow = true;
  ceilingGroup.add(ceiling);

  // Two recessed black linear AC slot grilles + 5 architectural pinhole ceiling downlights
  [-2.05, 0.15].forEach((ax) => {
    const slotFrame = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.015, 2.25), ceramicMat);
    slotFrame.position.set(ax, ceilingHeight - 0.006, -1.35);
    ceilingGroup.add(slotFrame);

    [-0.025, 0.025].forEach((sx) => {
      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.018, 2.18), blackSteelMat);
      slot.position.set(ax + sx, ceilingHeight - 0.008, -1.35);
      ceilingGroup.add(slot);
    });
  });

  [
    [-1.25, -1.25],
    [-0.95, -1.25],
    [-0.65, -1.25],
    [-1.78, -2.55],
    [-0.42, -2.55],
  ].forEach(([px, pz]) => {
    const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.014, 18), blackSteelMat);
    bezel.position.set(px, ceilingHeight - 0.006, pz);
    ceilingGroup.add(bezel);
    const optic = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.024, 0.016, 16),
      new THREE.MeshStandardMaterial({ color: 0xfff8ea, emissive: 0xffdf9e, emissiveIntensity: 2.2 })
    );
    optic.position.set(px, ceilingHeight - 0.008, pz);
    ceilingGroup.add(optic);
  });

  /* ========================================================================
     2. EXTERIOR WALLS, PARTITIONS & FLUSH OAK DOORS WITH LEVER HANDLES
     ======================================================================== */
  addWall(rootGroup, cutawayGroup, -halfW + wallThick / 2, -halfD, -halfW + wallThick / 2, halfD, wallThick, ceilingHeight, plasterMat);
  addWall(rootGroup, cutawayGroup, halfW - wallThick / 2, -halfD, halfW - wallThick / 2, halfD, wallThick, ceilingHeight, plasterMat);

  // North Terrace Window Wall
  addWall(rootGroup, cutawayGroup, -halfW, -halfD + wallThick / 2, -2.55, -halfD + wallThick / 2, wallThick, ceilingHeight, plasterMat);
  addWall(rootGroup, cutawayGroup, 0.72, -halfD + wallThick / 2, 1.15, -halfD + wallThick / 2, wallThick, ceilingHeight, plasterMat);
  addWall(rootGroup, cutawayGroup, 2.48, -halfD + wallThick / 2, halfW, -halfD + wallThick / 2, wallThick, ceilingHeight, plasterMat);
  addWall(rootGroup, cutawayGroup, -2.55, -halfD + wallThick / 2, 0.72, -halfD + wallThick / 2, wallThick, 0.3, plasterMat, ceilingHeight - 0.3);
  addWall(rootGroup, cutawayGroup, 1.15, -halfD + wallThick / 2, 2.48, -halfD + wallThick / 2, wallThick, 0.45, plasterMat, ceilingHeight - 0.45);
  addWall(rootGroup, cutawayGroup, 1.15, -halfD + wallThick / 2, 2.48, -halfD + wallThick / 2, wallThick, 1.1, plasterMat, 0);

  // South Wall & Main Vestibule Flush Oak Door
  addWall(rootGroup, cutawayGroup, -halfW, halfD - wallThick / 2, -0.18, halfD - wallThick / 2, wallThick, ceilingHeight, plasterMat);
  addWall(rootGroup, cutawayGroup, 0.85, halfD - wallThick / 2, halfW, halfD - wallThick / 2, wallThick, ceilingHeight, plasterMat);
  addWall(rootGroup, cutawayGroup, -0.18, halfD - wallThick / 2, 0.85, halfD - wallThick / 2, wallThick, 0.42, plasterMat, 2.38);
  addFlushDoor(rootGroup, 0.33, halfD - wallThick / 2, 0, 0.96, walnutMat, blackSteelMat, 0);

  // Spine Wall (x = 0.92) + Tall Flush Oak Bathroom Door (ajar toward Wet Wing) + Decorative Passage Trim
  addWall(rootGroup, cutawayGroup, wetWingDividerX, -halfD + wallThick, wetWingDividerX, 0.25, partitionThick, ceilingHeight, plasterMat);
  addWall(rootGroup, cutawayGroup, wetWingDividerX, 1.25, wetWingDividerX, halfD - wallThick, partitionThick, ceilingHeight, plasterMat);
  addWall(rootGroup, cutawayGroup, wetWingDividerX, 0.25, wetWingDividerX, 1.25, partitionThick, 0.42, plasterMat, 2.38);
  addFlushDoor(rootGroup, wetWingDividerX, 0.75, Math.PI / 2, 0.92, walnutMat, blackSteelMat, -1.18);
  // Secondary architectural flush wardrobe/suite closet door along East vestibule wall
  addFlushDoor(rootGroup, wetWingDividerX - 0.04, 2.08, Math.PI / 2, 0.88, walnutMat, blackSteelMat, 0);

  // Dressing Room Walls
  addWall(rootGroup, cutawayGroup, -halfW + wallThick, dressingWallZ, -0.18, dressingWallZ, partitionThick, ceilingHeight, plasterMat);
  addWall(rootGroup, cutawayGroup, -0.18, dressingWallZ, -0.18, 2.05, partitionThick, ceilingHeight, plasterMat);
  addWall(rootGroup, cutawayGroup, -0.18, 2.98, -0.18, halfD - wallThick, partitionThick, ceilingHeight, plasterMat);
  addWall(rootGroup, cutawayGroup, -0.18, 2.05, -0.18, 2.98, partitionThick, 0.42, plasterMat, 2.38);

  // Wet Wing Dividers & Travertine East Cladding
  addWall(rootGroup, cutawayGroup, 1.85, bathVanityZ, halfW - wallThick, bathVanityZ, partitionThick, ceilingHeight, travertineMat);
  addWall(rootGroup, cutawayGroup, wetWingDividerX, bathVanityZ, 1.85, bathVanityZ, partitionThick, 0.42, travertineMat, 2.38);
  addWall(rootGroup, cutawayGroup, 1.82, vanityWcZ, halfW - wallThick, vanityWcZ, partitionThick, ceilingHeight, travertineMat);
  addWall(rootGroup, cutawayGroup, wetWingDividerX, vanityWcZ, 1.82, vanityWcZ, partitionThick, 0.42, travertineMat, 2.38);

  const wetEastClad = new THREE.Mesh(new THREE.BoxGeometry(0.02, ceilingHeight, 6.8), travertineMat);
  wetEastClad.position.set(halfW - wallThick - 0.01, ceilingHeight / 2, 0);
  wetEastClad.receiveShadow = true;
  rootGroup.add(wetEastClad);

  // Architectural Matte-Black Curtain Track + Translucent Pleated Sheer + Heavy Mocha Drapes
  [-2.55, -0.92, 0.72].forEach((mx) => {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.055, ceilingHeight - 0.3, 0.07), blackSteelMat);
    mullion.position.set(mx, (ceilingHeight - 0.3) / 2, -halfD + wallThick / 2);
    rootGroup.add(mullion);
  });
  const terraceGlass = new THREE.Mesh(new THREE.PlaneGeometry(3.26, ceilingHeight - 0.3), clearGlassMat);
  terraceGlass.position.set(-0.915, (ceilingHeight - 0.3) / 2, -halfD + wallThick / 2);
  rootGroup.add(terraceGlass);

  const buildWaveCurtain = (centerX: number, width: number, mat: THREE.Material, zPos: number, freq = 42, segs = 110) => {
    const geo = new THREE.PlaneGeometry(width, ceilingHeight - 0.04, segs, 6);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      pos.setZ(i, Math.sin(vx * freq) * 0.038 * (1 + (1.35 - vy) * 0.04));
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(centerX, (ceilingHeight - 0.04) / 2, zPos);
    rootGroup.add(mesh);
  };
  buildWaveCurtain(-0.92, 3.35, sheerCurtainMat, -halfD + 0.22, 52, 128);
  buildWaveCurtain(-2.36, 0.64, mochaCurtainMat, -halfD + 0.3, 28, 48);
  buildWaveCurtain(0.52, 0.64, mochaCurtainMat, -halfD + 0.3, 28, 48);

  // Hidden Warm Pelmet LED Cove Strip above Curtain Track
  const pelmetGlow = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.025, 0.04),
    new THREE.MeshStandardMaterial({ color: 0xffebc2, emissive: 0xffc66e, emissiveIntensity: 2.5 })
  );
  pelmetGlow.position.set(-0.92, ceilingHeight - 0.02, -halfD + 0.25);
  rootGroup.add(pelmetGlow);

  const vista = new THREE.Mesh(new THREE.PlaneGeometry(16, 8), new THREE.MeshBasicMaterial({ map: ghatsTex }));
  vista.position.set(0, 2.0, -8.5);
  ceilingGroup.add(vista);

  /* ========================================================================
     4. 3D FLUTED HEADBOARD WALL + HORIZONTAL AMBER LED + 3D WALNUT SLATS
     ======================================================================== */
  // Silky Upper Plaster Flutes & Lower Honey-Walnut Slats via InstancedMesh (2 draw calls total)
  const fluteCount = Math.floor((1.4 - -3.38) / 0.094) + 1;
  const fluteGeo = new THREE.CylinderGeometry(0.046, 0.046, 1.74, 14, 1, false, 0, Math.PI);
  const fluteInst = new THREE.InstancedMesh(fluteGeo, fluteCreamMat, fluteCount);
  fluteInst.receiveShadow = true;
  const fluteDummy = new THREE.Object3D();
  for (let i = 0; i < fluteCount; i++) {
    fluteDummy.position.set(-halfW + wallThick + 0.004, 1.93, -3.38 + i * 0.094);
    fluteDummy.rotation.set(0, 0, 0);
    fluteDummy.updateMatrix();
    fluteInst.setMatrixAt(i, fluteDummy.matrix);
  }
  rootGroup.add(fluteInst);

  // Lower Honey-Walnut Fluted Wainscoting (y = 0 to 1.04m)
  const lowerWainscot = new THREE.Mesh(new THREE.BoxGeometry(0.032, 1.04, 4.82), honeyWalnutMat);
  lowerWainscot.position.set(-halfW + wallThick + 0.016, 0.52, -0.98);
  lowerWainscot.receiveShadow = true;
  rootGroup.add(lowerWainscot);

  const slatCount = Math.floor((1.4 - -3.38) / 0.048) + 1;
  const walnutSlatGeo = new THREE.CylinderGeometry(0.022, 0.022, 1.04, 10, 1, false, 0, Math.PI);
  const slatInst = new THREE.InstancedMesh(walnutSlatGeo, honeyWalnutMat, slatCount);
  for (let i = 0; i < slatCount; i++) {
    fluteDummy.position.set(-halfW + wallThick + 0.03, 0.52, -3.38 + i * 0.048);
    fluteDummy.rotation.set(0, 0, 0);
    fluteDummy.updateMatrix();
    slatInst.setMatrixAt(i, fluteDummy.matrix);
  }
  rootGroup.add(slatInst);

  // Horizontal Glowing Amber LED Light Shelf + Aluminum Extrusion Cap at y = 1.055m
  const ledShelf = new THREE.Mesh(
    new THREE.BoxGeometry(0.055, 0.024, 4.82),
    new THREE.MeshStandardMaterial({ color: 0xffe4aa, emissive: 0xffab3b, emissiveIntensity: 3.0 })
  );
  ledShelf.position.set(-halfW + wallThick + 0.03, 1.055, -0.98);
  rootGroup.add(ledShelf);

  /* ========================================================================
     5. COGNAC SADDLE-LEATHER BED + FLOATING NIGHTSTANDS + CHAISE + CHAIR
     ======================================================================== */
  // KING BED centered at z = -1.25m on West Wall
  addContactShadow(rootGroup, shadowTex, -1.68, -1.25, 2.35, 2.15, 0.015, 0.72);

  // Cognac Saddle-Leather Wing-Wrap Headboard
  const leatherHead = new THREE.Mesh(
    new RoundedBoxGeometry(0.11, 1.18, 2.02, 4, 0.045),
    saddleLeatherMat
  );
  leatherHead.position.set(-2.62, 0.62, -1.25);
  leatherHead.castShadow = true;
  rootGroup.add(leatherHead);

  // Wing-Wrap Side Bolsters on Headboard
  [-2.24, -0.26].forEach((wz) => {
    const wing = new THREE.Mesh(new RoundedBoxGeometry(0.24, 1.16, 0.08, 4, 0.035), saddleLeatherMat);
    wing.position.set(-2.54, 0.61, wz);
    wing.castShadow = true;
    rootGroup.add(wing);
  });

  const bedFrame = new THREE.Mesh(new RoundedBoxGeometry(2.04, 0.28, 1.88, 4, 0.055), creamUpholsteryMat);
  bedFrame.position.set(-1.66, 0.14, -1.25);
  bedFrame.castShadow = true;
  rootGroup.add(bedFrame);

  const mattress = new THREE.Mesh(new RoundedBoxGeometry(1.94, 0.22, 1.76, 5, 0.055), duvetLinenMat);
  mattress.position.set(-1.68, 0.39, -1.25);
  mattress.castShadow = true;
  rootGroup.add(mattress);

  const duvet = new THREE.Mesh(new RoundedBoxGeometry(1.42, 0.12, 1.8, 5, 0.05), duvetLinenMat);
  duvet.position.set(-1.42, 0.48, -1.25);
  duvet.castShadow = true;
  rootGroup.add(duvet);

  // Casually draped espresso-plum linen throw blanket across corner & mattress drop
  const throwFold = createDrapedThrow(0.84, 1.18, plumThrowMat);
  throwFold.position.set(-1.05, 0.56, -0.88);
  throwFold.rotation.y = 0.06;
  rootGroup.add(throwFold);

  // Back Cognac Leather Cushions + Plump Pinched Linen Pillows
  [-1.66, -0.84].forEach((pz, pIdx) => {
    const backLeatherPad = createPinchedPillow(0.74, 0.44, 0.16, saddleLeatherMat);
    backLeatherPad.rotation.z = -0.22;
    backLeatherPad.position.set(-2.45, 0.68, pz);
    rootGroup.add(backLeatherPad);

    const pillow = createPinchedPillow(0.68, 0.36, 0.18, duvetLinenMat);
    pillow.rotation.z = -0.36;
    pillow.rotation.y = pIdx === 0 ? 0.04 : -0.05;
    pillow.position.set(-2.23, 0.64, pz);
    rootGroup.add(pillow);
  });

  // Flanking Nightstands (Black body + Cognac interior tray + thin steel legs)
  [-2.62, 0.12].forEach((nz, idx) => {
    const nsGroup = new THREE.Group();
    nsGroup.position.set(-2.42, 0, nz);

    const nsFrame = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.34, 0.56, 3, 0.02), saddleLeatherMat);
    nsFrame.position.set(0, 0.32, 0);
    nsFrame.castShadow = true;
    nsGroup.add(nsFrame);

    const nsDrawer = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.28, 0.52, 2, 0.015), blackSteelMat);
    nsDrawer.position.set(0.03, 0.31, 0);
    nsGroup.add(nsDrawer);

    [-0.22, 0.22].forEach((lz) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.01, 0.15, 8), blackSteelMat);
      leg.position.set(0.14, 0.075, lz);
      nsGroup.add(leg);
    });

    if (idx === 0) {
      // Ribbed Ceramic Vase + Olive Twig Stems + Small Vessel
      const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.062, 0.17, 18), ceramicMat);
      vase.position.set(0.02, 0.575, -0.06);
      nsGroup.add(vase);
      const miniVase = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.038, 0.1, 14), ceramicMat);
      miniVase.position.set(0.07, 0.54, 0.08);
      nsGroup.add(miniVase);
      const oliveMat = new THREE.MeshStandardMaterial({ color: 0x566847, roughness: 0.72 });
      [-0.25, 0.05, 0.32].forEach((ang, sIdx) => {
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.004, 0.28, 6), oliveMat);
        stem.position.set(0.02 + sIdx * 0.01, 0.72, -0.06 + (sIdx - 1) * 0.02);
        stem.rotation.z = ang;
        nsGroup.add(stem);
      });
    } else {
      // Minimalist Brass Ceiling Canopy + Slender Rod + Curved Brass J-Hook + Frosted Globe
      const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.018, 16), brassMat);
      canopy.position.set(0.06, 2.79, -0.02);
      nsGroup.add(canopy);

      const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 1.88, 8), blackSteelMat);
      wire.position.set(0.06, 1.85, -0.02);
      nsGroup.add(wire);

      const jHook = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.005, 8, 18, Math.PI * 1.15), brassMat);
      jHook.position.set(0.06, 0.91, -0.02);
      jHook.rotation.z = -Math.PI * 0.1;
      nsGroup.add(jHook);

      const globe = new THREE.Mesh(
        new THREE.SphereGeometry(0.064, 24, 24),
        new THREE.MeshStandardMaterial({ color: 0xfff8e6, emissive: 0xffd27a, emissiveIntensity: 3.0 })
      );
      globe.position.set(0.06, 0.84, -0.02);
      nsGroup.add(globe);
    }

    rootGroup.add(nsGroup);
  });

  // MODERNIST CHAISE BENCH SOFA (12cm clear of footboard at x = -0.18, zero collision!)
  addContactShadow(rootGroup, shadowTex, -0.18, -1.25, 0.82, 1.82, 0.015, 0.68);
  const chaiseGroup = new THREE.Group();
  chaiseGroup.position.set(-0.18, 0, -1.25);

  // Two-cushion tailored base on sculpted plinth rail
  [-0.38, 0.38].forEach((cz) => {
    const cushion = new THREE.Mesh(new RoundedBoxGeometry(0.68, 0.21, 0.74, 4, 0.055), creamUpholsteryMat);
    cushion.position.set(0, 0.27, cz);
    cushion.castShadow = true;
    cushion.receiveShadow = true;
    chaiseGroup.add(cushion);
  });

  const plinthRail = new THREE.Mesh(new RoundedBoxGeometry(0.66, 0.045, 1.5, 3, 0.012), darkOakMat);
  plinthRail.position.set(0, 0.16, 0);
  chaiseGroup.add(plinthRail);

  // Continuous wrap-around backrest + side arm
  const chaiseBack = new THREE.Mesh(new RoundedBoxGeometry(0.15, 0.36, 1.02, 4, 0.055), creamUpholsteryMat);
  chaiseBack.position.set(-0.265, 0.48, -0.24);
  chaiseBack.castShadow = true;
  chaiseGroup.add(chaiseBack);

  const chaiseReturnArm = new THREE.Mesh(new RoundedBoxGeometry(0.68, 0.34, 0.15, 4, 0.055), creamUpholsteryMat);
  chaiseReturnArm.position.set(0, 0.47, -0.675);
  chaiseReturnArm.castShadow = true;
  chaiseGroup.add(chaiseReturnArm);

  // Walnut Armrest Serving Tray on open chaise end
  const chaiseTray = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.03, 0.28, 2, 0.008), darkOakMat);
  chaiseTray.position.set(-0.08, 0.39, 0.44);
  chaiseGroup.add(chaiseTray);

  // Plump Tilted Houndstooth & Velvet Pillows tucked against Backrest
  const chaiseP1 = createPinchedPillow(0.38, 0.32, 0.13, houndstoothMat);
  chaiseP1.position.set(-0.12, 0.49, -0.44);
  chaiseP1.rotation.z = -0.28;
  chaiseP1.rotation.y = 0.22;
  chaiseGroup.add(chaiseP1);

  const chaiseP2 = createPinchedPillow(0.42, 0.28, 0.12, velvetCushionMat);
  chaiseP2.position.set(-0.12, 0.47, -0.05);
  chaiseP2.rotation.z = -0.28;
  chaiseGroup.add(chaiseP2);

  // Thin Black Metal Legs
  [
    [-0.29, -0.7],
    [0.29, -0.7],
    [-0.29, 0.7],
    [0.29, 0.7],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.01, 0.15, 8), blackSteelMat);
    leg.position.set(lx, 0.075, lz);
    chaiseGroup.add(leg);
  });
  rootGroup.add(chaiseGroup);

  // HOUNDSTOOTH LOUNGE CHAIR + TRAVERTINE PEDESTAL SIDE TABLE (Top-Left Corner by Window)
  addContactShadow(rootGroup, shadowTex, -1.68, -2.88, 0.95, 0.95, 0.015, 0.65);
  const loungeChair = new THREE.Group();
  loungeChair.position.set(-1.68, 0, -2.88);
  loungeChair.rotation.y = 0.42;

  const lcSeat = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.16, 0.6, 4, 0.06), houndstoothMat);
  lcSeat.position.set(0, 0.34, 0);
  lcSeat.castShadow = true;
  loungeChair.add(lcSeat);

  const lcBack = new THREE.Mesh(new RoundedBoxGeometry(0.58, 0.5, 0.14, 4, 0.06), houndstoothMat);
  lcBack.position.set(0, 0.62, -0.24);
  lcBack.rotation.x = -0.18;
  lcBack.castShadow = true;
  loungeChair.add(lcBack);

  // Dark Sculpted Wooden Side Frames & Armrests
  [-0.32, 0.32].forEach((ax) => {
    const rail = new THREE.Mesh(new RoundedBoxGeometry(0.055, 0.06, 0.64, 3, 0.02), darkOakMat);
    rail.position.set(ax, 0.2, 0);
    loungeChair.add(rail);
    const arm = new THREE.Mesh(new RoundedBoxGeometry(0.065, 0.045, 0.44, 3, 0.02), darkOakMat);
    arm.position.set(ax, 0.54, -0.02);
    loungeChair.add(arm);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.018, 0.36, 10), darkOakMat);
    post.position.set(ax, 0.36, 0.15);
    loungeChair.add(post);
  });
  rootGroup.add(loungeChair);

  // Tapered Travertine Pedestal Side Table + Stacked Book & Gold Bowl
  const pedTable = new THREE.Group();
  pedTable.position.set(-1.1, 0, -2.55);
  const pedBase = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.15, 0.46, 24), travertineMat);
  pedBase.position.y = 0.23;
  pedBase.castShadow = true;
  pedTable.add(pedBase);
  const pedTop = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.025, 28), darkOakMat);
  pedTop.position.y = 0.47;
  pedTop.castShadow = true;
  pedTable.add(pedTop);
  const pedBook = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.032, 0.16, 2, 0.005), ceramicMat);
  pedBook.position.set(-0.02, 0.5, 0.02);
  pedTable.add(pedBook);
  const goldBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.04, 0.065, 20), brassMat);
  goldBowl.position.set(0.04, 0.55, -0.03);
  pedTable.add(goldBowl);
  rootGroup.add(pedTable);

  // SCULPTED BARREL SWIVEL CHAIR + EXECUTIVE DESK (Against Dressing Wall z = +1.16)
  addContactShadow(rootGroup, shadowTex, -1.78, 0.95, 1.6, 1.15, 0.015, 0.65);
  const deskTop = new THREE.Mesh(new RoundedBoxGeometry(1.42, 0.05, 0.58, 3, 0.02), darkOakMat);
  deskTop.position.set(-1.78, 0.74, 1.16);
  deskTop.castShadow = true;
  rootGroup.add(deskTop);
  [-2.42, -1.14].forEach((lx) => {
    const leg = new THREE.Mesh(new RoundedBoxGeometry(0.05, 0.72, 0.52, 2, 0.01), blackSteelMat);
    leg.position.set(lx, 0.36, 1.16);
    rootGroup.add(leg);
  });
  const deskLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.3, 14), brassMat);
  deskLamp.position.set(-2.25, 0.915, 1.25);
  rootGroup.add(deskLamp);

  const deskChair = new THREE.Group();
  deskChair.position.set(-1.78, 0, 0.58);
  const dcColumn = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.34, 12), blackSteelMat);
  dcColumn.position.y = 0.21;
  deskChair.add(dcColumn);
  for (let b = 0; b < 4; b++) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.024, 0.46), blackSteelMat);
    arm.position.y = 0.035;
    arm.rotation.y = (b * Math.PI) / 4;
    deskChair.add(arm);
  }
  const dcSeat = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.25, 0.11, 28), creamUpholsteryMat);
  dcSeat.position.y = 0.43;
  dcSeat.castShadow = true;
  deskChair.add(dcSeat);
  const dcInnerMat = creamUpholsteryMat.clone();
  dcInnerMat.side = THREE.DoubleSide;
  const dcShell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.285, 0.27, 0.38, 28, 1, true, Math.PI * 0.22, Math.PI * 1.56),
    dcInnerMat
  );
  dcShell.position.y = 0.61;
  dcShell.castShadow = true;
  deskChair.add(dcShell);
  const dcOuterMat = walnutMat.clone();
  dcOuterMat.side = THREE.DoubleSide;
  const dcOuterShell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.292, 0.278, 0.39, 28, 1, true, Math.PI * 0.22, Math.PI * 1.56),
    dcOuterMat
  );
  dcOuterShell.position.y = 0.61;
  deskChair.add(dcOuterShell);
  rootGroup.add(deskChair);

  // Right Bedroom Spine Wall: Compact Boucle Loveseat (tucked at window corner) + Walnut TV Credenza + Mini-Bar
  const cornerLoveseat = new THREE.Group();
  cornerLoveseat.position.set(0.46, 0, -2.55);
  const clSeat = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.22, 1.15, 4, 0.06), creamUpholsteryMat);
  clSeat.position.set(0, 0.27, 0);
  clSeat.castShadow = true;
  cornerLoveseat.add(clSeat);
  const clBack = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.38, 1.15, 4, 0.05), creamUpholsteryMat);
  clBack.position.set(0.25, 0.5, 0);
  cornerLoveseat.add(clBack);
  [-0.24, 0.24].forEach((lx) =>
    [-0.48, 0.48].forEach((lz) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.01, 0.16, 8), blackSteelMat);
      leg.position.set(lx, 0.08, lz);
      cornerLoveseat.add(leg);
    })
  );
  rootGroup.add(cornerLoveseat);

  const tvConsole = new THREE.Mesh(new RoundedBoxGeometry(0.38, 0.44, 1.38, 3, 0.025), darkOakMat);
  tvConsole.position.set(0.68, 0.22, -1.05);
  tvConsole.castShadow = true;
  rootGroup.add(tvConsole);

  const flatTv = new THREE.Mesh(new RoundedBoxGeometry(0.035, 0.66, 1.18, 2, 0.01), blackSteelMat);
  flatTv.position.set(0.84, 1.16, -1.05);
  rootGroup.add(flatTv);
  const tvScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.12, 0.6),
    new THREE.MeshStandardMaterial({ map: artTex, roughness: 0.25, metalness: 0.1 })
  );
  tvScreen.rotation.y = -Math.PI / 2;
  tvScreen.position.set(0.818, 1.16, -1.05);
  rootGroup.add(tvScreen);

  const frigo = new THREE.Mesh(new RoundedBoxGeometry(0.38, 0.72, 0.48, 3, 0.02), darkOakMat);
  frigo.position.set(0.68, 0.36, -0.05);
  frigo.castShadow = true;
  rootGroup.add(frigo);

  const artFrame = new THREE.Mesh(new RoundedBoxGeometry(1.18, 0.92, 0.04, 2, 0.01), blackSteelMat);
  artFrame.position.set(-1.78, 1.72, 1.45);
  rootGroup.add(artFrame);
  const artCanvas = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.84), new THREE.MeshStandardMaterial({ map: artTex }));
  artCanvas.rotation.y = Math.PI;
  artCanvas.position.set(-1.78, 1.72, 1.425);
  rootGroup.add(artCanvas);

  /* ========================================================================
     6. WALK-IN DRESSING CLOSET (4.09 m², 255 x 174 cm — Tailored Suites & Cubbies)
     ======================================================================== */
  [1.76, 3.22].forEach((wz, cIdx) => {
    const cab = new THREE.Mesh(new RoundedBoxGeometry(2.25, 2.38, 0.42, 3, 0.02), walnutMat);
    cab.position.set(-1.54, 1.19, wz);
    cab.castShadow = true;
    rootGroup.add(cab);

    // Interior recessed illuminated alcove backing
    const innerZ = cIdx === 0 ? wz + 0.195 : wz - 0.195;
    const ledStrip = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.02, 0.03),
      new THREE.MeshStandardMaterial({ color: 0xffebc2, emissive: 0xffc66e, emissiveIntensity: 2.2 })
    );
    ledStrip.position.set(-1.54, 2.24, innerZ);
    rootGroup.add(ledStrip);

    // Brass hanging rail & tailored suit coats / cashmere folds
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.98, 10), brassMat);
    rod.rotation.z = Math.PI / 2;
    rod.position.set(-1.54, 1.88, innerZ);
    rootGroup.add(rod);

    const suitColors = [0x26292d, 0x3b332c, 0xcac3b8, 0x1b2421, 0x5c4738, 0xdad4ca];
    for (let g = 0; g < 6; g++) {
      const gx = -2.35 + g * 0.19;
      const garment = new THREE.Mesh(
        new RoundedBoxGeometry(0.08, 0.72, 0.34, 2, 0.02),
        new THREE.MeshStandardMaterial({ color: suitColors[g % suitColors.length], roughness: 0.85 })
      );
      garment.position.set(gx, 1.46, innerZ);
      garment.castShadow = true;
      rootGroup.add(garment);
    }

    // Folded cashmere knitwear shelf stacks + leather valet boxes on right half
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.03, 0.38), walnutMat);
    shelf.position.set(-0.92, 1.28, innerZ);
    rootGroup.add(shelf);
    [0, 0.08].forEach((sy, kIdx) => {
      const knit = new THREE.Mesh(
        new RoundedBoxGeometry(0.32, 0.075, 0.28, 2, 0.015),
        kIdx === 0 ? creamUpholsteryMat : velvetCushionMat
      );
      knit.position.set(-0.92, 1.335 + sy, innerZ);
      rootGroup.add(knit);
    });
  });

  // Full-Height Illuminated Dressing Mirror at West End Wall
  const closetMirrorHalo = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 2.15),
    new THREE.MeshBasicMaterial({ color: 0xffe4ad })
  );
  closetMirrorHalo.rotation.y = Math.PI / 2;
  closetMirrorHalo.position.set(-2.71, 1.25, 2.5);
  rootGroup.add(closetMirrorHalo);

  const closetMirror = new THREE.Mesh(
    new THREE.PlaneGeometry(0.88, 2.08),
    new THREE.MeshStandardMaterial({ color: 0xe6ecea, emissive: 0x3f4946, emissiveIntensity: 0.42, metalness: 0.35, roughness: 0.12 })
  );
  closetMirror.rotation.y = Math.PI / 2;
  closetMirror.position.set(-2.695, 1.25, 2.5);
  rootGroup.add(closetMirror);

  const dressingOttoman = new THREE.Mesh(new RoundedBoxGeometry(0.75, 0.42, 0.48, 4, 0.08), saddleLeatherMat);
  dressingOttoman.position.set(-1.55, 0.21, 2.5);
  dressingOttoman.castShadow = true;
  rootGroup.add(dressingOttoman);

  /* ========================================================================
     7. RIGHT WET WING: BATH (5.52 m²) + DOUBLE VANITY (2.96 m²) + WC (2.67 m²)
     ======================================================================== */
  // Frosted Aluminum Mullion Frame on Bath North Window
  [1.15, 1.815, 2.48].forEach((bx) => {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.25, 0.07), blackSteelMat);
    mullion.position.set(bx, 1.72, -halfD + wallThick / 2);
    rootGroup.add(mullion);
  });
  const frostedPrivacyGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(1.33, 1.24),
    new THREE.MeshPhysicalMaterial({ color: 0xeaf0ed, transparent: true, opacity: 0.56, roughness: 0.55 })
  );
  frostedPrivacyGlass.position.set(1.815, 1.72, -halfD + wallThick / 2);
  rootGroup.add(frostedPrivacyGlass);

  const waterHeater = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.85, 24), ceramicMat);
  waterHeater.position.set(1.22, 1.75, -3.14);
  rootGroup.add(waterHeater);

  const tubPoints: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.36, 0.0),
    new THREE.Vector2(0.43, 0.14),
    new THREE.Vector2(0.45, 0.48),
    new THREE.Vector2(0.42, 0.54),
    new THREE.Vector2(0.37, 0.54),
    new THREE.Vector2(0.35, 0.12),
    new THREE.Vector2(0.0, 0.1),
  ];
  const tubGeo = new THREE.LatheGeometry(tubPoints, 48);
  const bathtub = new THREE.Mesh(tubGeo, ceramicMat);
  bathtub.scale.set(0.84, 1.0, 1.72);
  bathtub.position.set(2.26, 0.02, -2.38);
  bathtub.castShadow = true;
  rootGroup.add(bathtub);

  const tubWater = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.36, 0.02, 32),
    new THREE.MeshPhysicalMaterial({ color: 0xa4dce8, transparent: true, opacity: 0.72, roughness: 0.06, clearcoat: 1 })
  );
  tubWater.scale.set(0.82, 1, 1.68);
  tubWater.position.set(2.26, 0.44, -2.38);
  rootGroup.add(tubWater);

  // Teak Spa Bath Caddy + Rolled Towel + Amber Candle
  const bathCaddy = new THREE.Mesh(new RoundedBoxGeometry(0.82, 0.025, 0.22, 2, 0.006), walnutMat);
  bathCaddy.position.set(2.26, 0.555, -2.35);
  rootGroup.add(bathCaddy);
  const bathTowel = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.28, 16), duvetLinenMat);
  bathTowel.rotation.z = Math.PI / 2;
  bathTowel.position.set(2.14, 0.615, -2.35);
  rootGroup.add(bathTowel);

  // Freestanding Brass Tub Filler Column with Floor Flange + Hand Shower Wand
  const tapFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.068, 0.022, 20), brassMat);
  tapFlange.position.set(2.62, 0.015, -2.38);
  rootGroup.add(tapFlange);
  const tubTap = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.84, 16), brassMat);
  tubTap.position.set(2.62, 0.42, -2.38);
  rootGroup.add(tubTap);
  const tubNeck = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.015, 10, 18, Math.PI), brassMat);
  tubNeck.position.set(2.53, 0.84, -2.38);
  rootGroup.add(tubNeck);

  // Walk-In Frameless Shower + Linear Trench Drain + Thermostatic Valve + Recessed Niche
  const showerTray = new THREE.Mesh(new RoundedBoxGeometry(0.92, 0.04, 0.92, 2, 0.01), ceramicMat);
  showerTray.position.set(2.24, 0.02, -0.88);
  rootGroup.add(showerTray);

  const showerDrain = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.01, 0.06), chromeMat);
  showerDrain.position.set(2.24, 0.045, -0.52);
  rootGroup.add(showerDrain);

  const showerGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 2.2), clearGlassMat);
  showerGlass.position.set(2.24, 1.12, -1.34);
  rootGroup.add(showerGlass);

  const glassClamp = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.025, 0.03), brassMat);
  glassClamp.position.set(2.24, 0.03, -1.34);
  rootGroup.add(glassClamp);

  const mixerPlate = new THREE.Mesh(new RoundedBoxGeometry(0.02, 0.24, 0.11, 2, 0.004), brassMat);
  mixerPlate.position.set(2.71, 1.12, -0.88);
  rootGroup.add(mixerPlate);

  const rainHead = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 24), brassMat);
  rainHead.position.set(2.24, 2.25, -0.88);
  rootGroup.add(rainHead);

  // Double Vanity + Under-Vanity Fluted Walnut Drawers + Real-Time Reflector Mirror + Potted Olive Planter
  const vanityCabinet = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.36, 1.48, 3, 0.018), honeyWalnutMat);
  vanityCabinet.position.set(2.41, 0.54, 0.52);
  vanityCabinet.castShadow = true;
  rootGroup.add(vanityCabinet);

  const vanityTop = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.12, 1.54, 3, 0.02), travertineMat);
  vanityTop.position.set(2.4, 0.78, 0.52);
  vanityTop.castShadow = true;
  rootGroup.add(vanityTop);

  [0.14, 0.9].forEach((vz) => {
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.13, 28), ceramicMat);
    basin.position.set(2.38, 0.9, vz);
    basin.castShadow = true;
    rootGroup.add(basin);

    const tapPost = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.24, 12), brassMat);
    tapPost.position.set(2.58, 0.96, vz);
    rootGroup.add(tapPost);
    const tapSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.12, 10), brassMat);
    tapSpout.rotation.z = Math.PI / 2;
    tapSpout.position.set(2.52, 1.06, vz);
    rootGroup.add(tapSpout);
  });

  // Amber Glass Soap Dispensers + Rolled Guest Towels on Vanity Counter
  const soapBottle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.034, 0.14, 14),
    new THREE.MeshPhysicalMaterial({ color: 0x8f4d18, roughness: 0.12, clearcoat: 1 })
  );
  soapBottle.position.set(2.42, 0.91, 0.52);
  rootGroup.add(soapBottle);

  const vanityTowel = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.045, 0.22, 2, 0.01), duvetLinenMat);
  vanityTowel.position.set(2.35, 0.86, -0.14);
  rootGroup.add(vanityTowel);

  const mirrorHalo = new THREE.Mesh(new THREE.PlaneGeometry(1.46, 0.96), new THREE.MeshBasicMaterial({ color: 0xffdf9e }));
  mirrorHalo.rotation.y = -Math.PI / 2;
  mirrorHalo.position.set(2.695, 1.56, 0.52);
  rootGroup.add(mirrorHalo);

  const realMirror = new Reflector(new THREE.PlaneGeometry(1.4, 0.9), {
    clipBias: 0.003,
    textureWidth: 512,
    textureHeight: 512,
    color: 0xcfd6d8,
  });
  realMirror.rotation.y = -Math.PI / 2;
  realMirror.position.set(2.685, 1.56, 0.52);
  rootGroup.add(realMirror);

  const planter = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.34, 20), ceramicMat);
  planter.position.set(1.92, 0.17, 1.15);
  rootGroup.add(planter);
  const foliageMat = new THREE.MeshStandardMaterial({ color: 0x3b5c42, roughness: 0.75 });
  for (let f = 0; f < 5; f++) {
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.36, 7), foliageMat);
    leaf.position.set(1.92 + Math.cos(f * 1.25) * 0.08, 0.45 + (f % 2) * 0.06, 1.15 + Math.sin(f * 1.25) * 0.08);
    leaf.rotation.z = (f - 2) * 0.18;
    rootGroup.add(leaf);
  }

  // Private WC: Cantilevered Sculpted Porcelain Toilet + Brass Dual-Flush Wall Actuator + Anchored Corner Basin
  const toiletBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.13, 0.36, 28), ceramicMat);
  toiletBowl.scale.set(1.28, 1, 0.92);
  toiletBowl.position.set(2.3, 0.28, 2.42);
  toiletBowl.castShadow = true;
  rootGroup.add(toiletBowl);

  const toiletSeat = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.032, 28), ceramicMat);
  toiletSeat.scale.set(1.26, 1, 0.9);
  toiletSeat.position.set(2.3, 0.47, 2.42);
  rootGroup.add(toiletSeat);

  const cisternPier = new THREE.Mesh(new RoundedBoxGeometry(0.18, 1.15, 0.62, 2, 0.01), travertineMat);
  cisternPier.position.set(2.63, 0.575, 2.42);
  cisternPier.receiveShadow = true;
  rootGroup.add(cisternPier);

  const flushPlate = new THREE.Mesh(new RoundedBoxGeometry(0.015, 0.14, 0.22, 2, 0.004), brassMat);
  flushPlate.position.set(2.535, 0.94, 2.42);
  rootGroup.add(flushPlate);

  const tpArm = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.14, 10), brassMat);
  tpArm.rotation.z = Math.PI / 2;
  tpArm.position.set(2.65, 0.56, 2.02);
  rootGroup.add(tpArm);

  const tpHolder = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.11, 16), duvetLinenMat);
  tpHolder.rotation.x = Math.PI / 2;
  tpHolder.position.set(2.58, 0.56, 2.02);
  rootGroup.add(tpHolder);

  // Wall-Mounted Travertine Corner Vanity + Vessel Basin + Chrome Trap + Backlit Round Mirror
  const wcVanityShelf = new THREE.Mesh(new RoundedBoxGeometry(0.38, 0.06, 0.48, 2, 0.01), travertineMat);
  wcVanityShelf.position.set(2.53, 0.78, 3.08);
  wcVanityShelf.castShadow = true;
  rootGroup.add(wcVanityShelf);

  const wcSink = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.12, 24), ceramicMat);
  wcSink.position.set(2.51, 0.87, 3.08);
  rootGroup.add(wcSink);

  const wcTrap = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.24, 10), chromeMat);
  wcTrap.position.set(2.52, 0.64, 3.08);
  rootGroup.add(wcTrap);

  const wcTap = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.18, 10), brassMat);
  wcTap.position.set(2.64, 0.89, 3.08);
  rootGroup.add(wcTap);

  const wcMirrorHalo = new THREE.Mesh(new THREE.CircleGeometry(0.28, 32), new THREE.MeshBasicMaterial({ color: 0xffe4ae }));
  wcMirrorHalo.rotation.y = -Math.PI / 2;
  wcMirrorHalo.position.set(2.71, 1.48, 3.08);
  rootGroup.add(wcMirrorHalo);

  const wcMirror = new THREE.Mesh(
    new THREE.CircleGeometry(0.25, 32),
    new THREE.MeshStandardMaterial({ color: 0xe6ecea, emissive: 0x3f4946, emissiveIntensity: 0.45, metalness: 0.35, roughness: 0.12 })
  );
  wcMirror.rotation.y = -Math.PI / 2;
  wcMirror.position.set(2.7, 1.48, 3.08);
  rootGroup.add(wcMirror);

  // Soft Studio Ground Base visible ONLY in 3D Cutaway Plan Mode
  const studioPlinth = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 18),
    new THREE.MeshStandardMaterial({ color: 0xd0dbe0, roughness: 0.94 })
  );
  studioPlinth.rotation.x = -Math.PI / 2;
  studioPlinth.position.set(0, -0.13, 0);
  studioPlinth.receiveShadow = true;
  cutawayGroup.add(studioPlinth);

  /* ========================================================================
     8. VR FLOOR TELEPORT RINGS
     ======================================================================== */
  [
    { pos: [0.42, 0.015, 1.32] as [number, number, number], target: [-1.68, 1.04, -1.72] as [number, number, number] },
    { pos: [-0.25, 0.015, -1.4] as [number, number, number], target: [-1.75, 0.68, -1.25] as [number, number, number] },
    { pos: [-0.42, 0.015, 2.5] as [number, number, number], target: [-2.2, 1.18, 2.5] as [number, number, number] },
    { pos: [1.35, 0.015, -0.78] as [number, number, number], target: [2.25, 0.72, -2.38] as [number, number, number] },
  ].forEach((tp) => {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.14, 0.19, 32),
      new THREE.MeshBasicMaterial({ color: 0xe7cb92, side: THREE.DoubleSide, transparent: true, opacity: 0.68 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(...tp.pos);
    ring.userData = { teleportPos: [tp.pos[0], 1.5, tp.pos[2]], teleportTarget: tp.target };
    rootGroup.add(ring);
    teleportTargets.push(ring);
  });
}

export const ThreeDRoomViewer = React.forwardRef<ThreeDRoomViewerHandle, ThreeDRoomViewerProps>(
  ({ roomName, model3dUrl, hasRealModel, hotspots, showHotspots, defaultView }, ref) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const sceneRef = useRef<THREE.Scene | null>(null);
    const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
    const controlsRef = useRef<OrbitControls | null>(null);
    const ceilingGroupRef = useRef<THREE.Group | null>(null);
    const cutawayGroupRef = useRef<THREE.Group | null>(null);
    const isAerialRef = useRef<boolean>(false);
    const ceilingSlicePlaneRef = useRef<THREE.Plane>(new THREE.Plane(new THREE.Vector3(0, -1, 0), 99));
    const desiredCamPos = useRef<THREE.Vector3 | null>(null);
    const desiredTarget = useRef<THREE.Vector3 | null>(null);

    const [loading, setLoading] = useState(true);
    const [progress, setProgress] = useState(15);
    const [error, setError] = useState<string | null>(null);
    const [retryTick, setRetryTick] = useState(0);
    const [activeHotspot, setActiveHotspot] = useState<RoomHotspot | null>(null);
    const [projectedHotspots, setProjectedHotspots] = useState<ProjectedHotspot[]>([]);

    const startPos = defaultView?.cameraPos ?? (hasRealModel ? GLB_TOUR_ZONES[0].cameraPos : [0.42, 1.42, 1.15]);
    const startTarget = defaultView?.cameraTarget ?? (hasRealModel ? GLB_TOUR_ZONES[0].cameraTarget : [-1.65, 1.04, -1.72]);

    const enforceCameraContainment = () => {
      const cam = cameraRef.current;
      const ctrl = controlsRef.current;
      if (!cam || !ctrl) return;

      if (isAerialRef.current) {
        clampCoordToBox(ctrl.target, AERIAL_TARGET_BOUNDS);
        cam.position.y = Math.max(5.5, Math.min(13.5, cam.position.y));
        return;
      }

      const bounds = getInteriorCameraBounds(cam.position.x, cam.position.z, hasRealModel);
      clampCoordToBox(ctrl.target, getInteriorTargetBounds(hasRealModel));
      clampCameraAlongRay(cam.position, ctrl.target, bounds);
    };

    const goToView = (
      pos: [number, number, number],
      target: [number, number, number],
      aerial = false
    ) => {
      isAerialRef.current = aerial;
      if (ceilingGroupRef.current) {
        ceilingGroupRef.current.visible = !aerial;
      }
      if (cutawayGroupRef.current) {
        cutawayGroupRef.current.visible = aerial;
      }
      ceilingSlicePlaneRef.current.constant = aerial ? 2.38 : 99;
      if (sceneRef.current) {
        sceneRef.current.background = new THREE.Color(aerial ? 0xd7e1e6 : 0x0b1210);
      }
      if (controlsRef.current) {
        controlsRef.current.enablePan = aerial;
        controlsRef.current.minDistance = aerial ? 6.0 : 0.35;
        controlsRef.current.maxDistance = aerial ? 12.0 : hasRealModel ? 5.2 : 3.4;
        controlsRef.current.minPolarAngle = aerial ? 0.08 : 0.28;
        controlsRef.current.maxPolarAngle = aerial ? Math.PI * 0.24 : Math.PI * 0.68;
      }
      const nextPos = new THREE.Vector3(...pos);
      const nextTarget = new THREE.Vector3(...target);
      if (!aerial) {
        const bounds = getInteriorCameraBounds(nextPos.x, nextPos.z, hasRealModel);
        clampCoordToBox(nextTarget, getInteriorTargetBounds(hasRealModel));
        clampCoordToBox(nextPos, bounds);
      }
      if (
        cameraRef.current &&
        controlsRef.current &&
        (aerial !== (cameraRef.current.position.y > 4.0) ||
          (!hasRealModel && getZoneKey(cameraRef.current.position) !== getZoneKey(nextPos)))
      ) {
        cameraRef.current.position.copy(nextPos);
        controlsRef.current.target.copy(nextTarget);
        controlsRef.current.update();
        enforceCameraContainment();
        desiredCamPos.current = null;
        desiredTarget.current = null;
        return;
      }
      desiredCamPos.current = nextPos;
      desiredTarget.current = nextTarget;
    };

    const resetCamera = () => {
      goToView(startPos, startTarget, false);
    };

    useImperativeHandle(ref, () => ({
      zoomIn: () => {
        if (!cameraRef.current || !controlsRef.current) return;
        desiredCamPos.current = null;
        const dir = new THREE.Vector3().subVectors(
          controlsRef.current.target,
          cameraRef.current.position
        );
        cameraRef.current.position.addScaledVector(dir, 0.18);
        controlsRef.current.update();
        enforceCameraContainment();
      },
      zoomOut: () => {
        if (!cameraRef.current || !controlsRef.current) return;
        desiredCamPos.current = null;
        const dir = new THREE.Vector3().subVectors(
          controlsRef.current.target,
          cameraRef.current.position
        );
        cameraRef.current.position.addScaledVector(dir, -0.18);
        controlsRef.current.update();
        enforceCameraContainment();
      },
      resetCamera,
      goToView,
    }));

    const handleSelectHotspot = (hs: RoomHotspot | null) => {
      setActiveHotspot(hs);
      if (hs) {
        const camPos = hs.cameraPosition ?? [
          hs.position[0] + 1.6,
          1.48,
          hs.position[2] + 1.6,
        ];
        goToView(camPos, hs.position, false);
      }
    };

    useEffect(() => {
      const container = containerRef.current;
      if (!container) return;

      setLoading(true);
      setError(null);
      setProgress(20);

      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x0b1210);
      sceneRef.current = scene;

      const camera = new THREE.PerspectiveCamera(54, width / height, 0.08, 100);
      camera.position.set(...startPos);
      cameraRef.current = camera;

      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.localClippingEnabled = true;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = hasRealModel ? 1.08 : 1.04;
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
      scene.environment = envRT.texture;
      scene.environmentIntensity = hasRealModel ? 0.72 : 0.5;
      roomEnv.dispose();
      pmremGenerator.dispose();

      isAerialRef.current = false;
      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.06;
      controls.enablePan = false;
      controls.screenSpacePanning = false;
      controls.minDistance = 0.35;
      controls.maxDistance = hasRealModel ? 5.2 : 3.4;
      controls.minPolarAngle = 0.28;
      controls.maxPolarAngle = Math.PI * 0.68;
      controls.target.set(...startTarget);
      controls.update();
      controlsRef.current = controls;

      const cancelLerp = () => {
        desiredCamPos.current = null;
        desiredTarget.current = null;
      };
      controls.addEventListener('start', cancelLerp);

      // Warm Architectural Interior Illumination
      const hemiLight = new THREE.HemisphereLight(0xfff4e6, 0x3a2c20, hasRealModel ? 0.58 : 0.45);
      scene.add(hemiLight);

      if (!hasRealModel) {
        const sunKey = new THREE.DirectionalLight(0xfff1dc, 1.12);
        sunKey.position.set(-0.8, 3.2, -5.8);
        sunKey.target.position.set(-1.2, 0.4, 0.4);
        sunKey.castShadow = true;
        sunKey.shadow.mapSize.set(1024, 1024);
        sunKey.shadow.bias = -0.0005;
        scene.add(sunKey);
        scene.add(sunKey.target);

        [-2.15, -0.55].forEach((az) => {
          const amberWash = new THREE.PointLight(0xffb44c, 1.05, 4.4, 1.25);
          amberWash.position.set(-2.35, 1.22, az);
          scene.add(amberWash);
        });

        const curtainGlow = new THREE.PointLight(0xffe1ae, 1.35, 4.5, 1.4);
        curtainGlow.position.set(-1.1, 2.4, -3.05);
        scene.add(curtainGlow);

        const dressingLight = new THREE.PointLight(0xffdca0, 1.85, 4.8, 1.3);
        dressingLight.position.set(-1.45, 2.45, 2.5);
        scene.add(dressingLight);

        const bathLight = new THREE.PointLight(0xfff5e4, 1.8, 5.2, 1.4);
        bathLight.position.set(1.85, 2.45, -1.8);
        scene.add(bathLight);

        const vanityLight = new THREE.PointLight(0xffe8c4, 1.75, 4.5, 1.4);
        vanityLight.position.set(1.85, 2.4, 0.52);
        scene.add(vanityLight);

        const wcLight = new THREE.PointLight(0xfff0d4, 1.65, 4.2, 1.4);
        wcLight.position.set(1.85, 2.4, 2.48);
        scene.add(wcLight);
      }

      const rootGroup = new THREE.Group();
      const ceilingGroup = new THREE.Group();
      ceilingGroupRef.current = ceilingGroup;
      rootGroup.add(ceilingGroup);

      const cutawayGroup = new THREE.Group();
      cutawayGroup.visible = false;
      cutawayGroupRef.current = cutawayGroup;
      rootGroup.add(cutawayGroup);

      scene.add(rootGroup);

      const teleportTargets: THREE.Mesh[] = [];
      const texturesToDispose: THREE.Texture[] = [];
      let isDisposed = false;

      if (hasRealModel && model3dUrl) {
        ceilingSlicePlaneRef.current.constant = 99;
        const loader = new GLTFLoader();
        loader.load(
          model3dUrl,
          (gltf) => {
            if (isDisposed) return;
            enhanceLoadedGlbSuite(
              gltf.scene,
              scene,
              rootGroup,
              ceilingGroup,
              cutawayGroup,
              ceilingSlicePlaneRef.current,
              teleportTargets,
              texturesToDispose
            );
            setProgress(100);
            setLoading(false);
          },
          (xhr) => {
            if (xhr.total > 0) setProgress(Math.round((xhr.loaded / xhr.total) * 100));
          },
          () => {
            if (isDisposed) return;
            setError('Failed to load GLB/GLTF 3D model.');
            setLoading(false);
          }
        );
      } else {
        buildPhotorealSuite(rootGroup, ceilingGroup, cutawayGroup, teleportTargets, texturesToDispose);
        setProgress(100);
        setLoading(false);
      }

      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();
      let downPos = { x: 0, y: 0 };

      const onPointerDown = (e: PointerEvent) => {
        downPos = { x: e.clientX, y: e.clientY };
      };
      const onPointerUp = (e: PointerEvent) => {
        const moved = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
        if (moved > 6 || teleportTargets.length === 0) return;

        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(teleportTargets);
        if (hits.length > 0) {
          const { teleportPos, teleportTarget } = hits[0].object.userData;
          if (teleportPos && teleportTarget) {
            goToView(teleportPos, teleportTarget, false);
          }
        }
      };

      renderer.domElement.addEventListener('pointerdown', onPointerDown);
      renderer.domElement.addEventListener('pointerup', onPointerUp);

      const pressedKeys = new Set<string>();
      const onKeyDown = (e: KeyboardEvent) => pressedKeys.add(e.key.toLowerCase());
      const onKeyUp = (e: KeyboardEvent) => pressedKeys.delete(e.key.toLowerCase());
      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('keyup', onKeyUp);

      const handleResize = () => {
        if (!container) return;
        const w = container.clientWidth;
        const h = container.clientHeight;
        if (!w || !h) return;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      const resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(container);

      let frameId = 0;
      let lastTime = performance.now();
      let lastProjSig = '';
      const tempVec = new THREE.Vector3();
      const forward = new THREE.Vector3();
      const right = new THREE.Vector3();

      const animate = () => {
        frameId = requestAnimationFrame(animate);
        const now = performance.now();
        const dt = Math.min(0.1, (now - lastTime) / 1000);
        lastTime = now;

        if (pressedKeys.size > 0) {
          camera.getWorldDirection(forward);
          forward.y = 0;
          forward.normalize();
          right.crossVectors(forward, camera.up).normalize();
          const speed = 2.6 * dt;
          const delta = new THREE.Vector3();
          if (pressedKeys.has('w') || pressedKeys.has('arrowup')) delta.addScaledVector(forward, speed);
          if (pressedKeys.has('s') || pressedKeys.has('arrowdown')) delta.addScaledVector(forward, -speed);
          if (pressedKeys.has('d') || pressedKeys.has('arrowright')) delta.addScaledVector(right, speed);
          if (pressedKeys.has('a') || pressedKeys.has('arrowleft')) delta.addScaledVector(right, -speed);

          if (delta.lengthSq() > 0) {
            desiredCamPos.current = null;
            if (isAerialRef.current) {
              camera.position.add(delta);
              controls.target.add(delta);
              clampCoordToBox(controls.target, AERIAL_TARGET_BOUNDS);
            } else {
              const walkBounds = getInteriorCameraBounds(camera.position.x, camera.position.z, hasRealModel);
              const nextCam = camera.position.clone().add(delta);
              clampCoordToBox(nextCam, walkBounds);
              const safeDelta = nextCam.sub(camera.position);
              camera.position.add(safeDelta);
              controls.target.add(safeDelta);
            }
          }
        }

        if (desiredCamPos.current && desiredTarget.current) {
          const alpha = 1 - Math.exp(-7.5 * dt);
          camera.position.lerp(desiredCamPos.current, alpha);
          controls.target.lerp(desiredTarget.current, alpha);
          if (camera.position.distanceTo(desiredCamPos.current) < 0.03) {
            camera.position.copy(desiredCamPos.current);
            controls.target.copy(desiredTarget.current);
            desiredCamPos.current = null;
            desiredTarget.current = null;
          }
        }

        controls.update();
        enforceCameraContainment();
        renderer.render(scene, camera);

        const nextProjected: ProjectedHotspot[] = hotspots.map((hs) => {
          tempVec.set(hs.position[0], hs.position[1], hs.position[2]);
          tempVec.project(camera);
          return {
            hotspot: hs,
            x: (tempVec.x * 0.5 + 0.5) * 100,
            y: (-tempVec.y * 0.5 + 0.5) * 100,
            visible:
              tempVec.z < 1 &&
              tempVec.x >= -0.92 &&
              tempVec.x <= 0.92 &&
              tempVec.y >= -0.88 &&
              tempVec.y <= 0.88,
          };
        });
        const sig = nextProjected
          .map((p) => `${p.hotspot.id}:${Math.round(p.x * 5)},${Math.round(p.y * 5)},${p.visible ? 1 : 0}`)
          .join('|');
        if (sig !== lastProjSig) {
          lastProjSig = sig;
          setProjectedHotspots(nextProjected);
        }
      };

      animate();

      return () => {
        isDisposed = true;
        cancelAnimationFrame(frameId);
        resizeObserver.disconnect();
        renderer.domElement.removeEventListener('pointerdown', onPointerDown);
        renderer.domElement.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
        controls.removeEventListener('start', cancelLerp);
        controls.dispose();
        envRT.dispose();
        texturesToDispose.forEach((t) => t.dispose());
        rootGroup.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const mesh = obj as THREE.Mesh;
            mesh.geometry?.dispose();
            if (Array.isArray(mesh.material)) {
              mesh.material.forEach((m) => m.dispose());
            } else {
              mesh.material?.dispose();
            }
          }
        });
        renderer.dispose();
      };
    }, [roomName, model3dUrl, hasRealModel, hotspots, retryTick]);

    return (
      <div className="tour-canvas-stage">
        <div ref={containerRef} className="tour-webgl-mount" />
        <RoomHotspots
          projectedHotspots={projectedHotspots}
          activeHotspot={activeHotspot}
          showHotspots={showHotspots && !loading && !error}
          onSelectHotspot={handleSelectHotspot}
        />
        <RoomTourLoader
          loading={loading}
          progress={progress}
          error={error}
          roomName={roomName}
          modeLabel={hasRealModel ? 'Photorealistic 3D Room Model' : 'Architectural 3D Suite'}
          onRetry={() => setRetryTick((t) => t + 1)}
        />
      </div>
    );
  }
);

ThreeDRoomViewer.displayName = 'ThreeDRoomViewer';
