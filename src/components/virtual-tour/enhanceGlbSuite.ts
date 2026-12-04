import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { createGhatsSkylineTexture, createWalnutGrainTexture } from './roomTextures';

/**
 * Remasters an oversaturated embedded glTF fabric texture into quiet-luxury hospitality tones
 * while preserving 100% of its woven micro-texture, pleats, and check/stripe shading.
 */
function retintTexturePreserveDetail(
  srcTex: THREE.Texture | null,
  targetHex: number,
  saturationKeep = 0.14
): THREE.Texture | null {
  const img = srcTex?.image as HTMLImageElement | HTMLCanvasElement | ImageBitmap | undefined;
  if (!srcTex || !img || typeof document === 'undefined') return null;

  const w = img instanceof HTMLImageElement ? img.naturalWidth || img.width : img.width;
  const h = img instanceof HTMLImageElement ? img.naturalHeight || img.height : img.height;
  if (!w || !h) return null;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.drawImage(img, 0, 0, w, h);
  const frame = ctx.getImageData(0, 0, w, h);
  const data = frame.data;
  const tr = ((targetHex >> 16) & 0xff) / 255;
  const tg = ((targetHex >> 8) & 0xff) / 255;
  const tb = (targetHex & 0xff) / 255;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    // Preserve high-frequency weave luminosity while pulling garish red/pink chroma toward luxury neutral
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    const liftedLum = Math.min(255, lum * 1.12 + 22);
    const nr = liftedLum * tr;
    const ng = liftedLum * tg;
    const nb = liftedLum * tb;
    data[i] = Math.round(nr * (1 - saturationKeep) + r * saturationKeep);
    data[i + 1] = Math.round(ng * (1 - saturationKeep) + g * saturationKeep);
    data[i + 2] = Math.round(nb * (1 - saturationKeep) + b * saturationKeep);
  }
  ctx.putImageData(frame, 0, 0);

  const nextTex = new THREE.CanvasTexture(canvas);
  nextTex.wrapS = srcTex.wrapS;
  nextTex.wrapT = srcTex.wrapT;
  nextTex.repeat.copy(srcTex.repeat);
  nextTex.offset.copy(srcTex.offset);
  nextTex.flipY = srcTex.flipY;
  nextTex.colorSpace = THREE.SRGBColorSpace;
  return nextTex;
}

/**
 * Scales, lights, material-remasters, and seals window/door voids on an imported GLB room model
 * so it presents at architectural eye-level (2.87m ceiling, 8.40 × 5.20m footprint) with
 * quiet-luxury finishes, interior shadow casting, and horizontal slice-plane cutaway support.
 */
export function enhanceLoadedGlbSuite(
  model: THREE.Object3D,
  scene: THREE.Scene,
  rootGroup: THREE.Group,
  ceilingGroup: THREE.Group,
  cutawayGroup: THREE.Group,
  ceilingSlicePlane: THREE.Plane,
  teleportTargets: THREE.Mesh[],
  texturesToDispose: THREE.Texture[]
): void {
  model.updateMatrixWorld(true);
  const rawBox = new THREE.Box3().setFromObject(model);
  const rawSize = rawBox.getSize(new THREE.Vector3());
  const rawCenter = rawBox.getCenter(new THREE.Vector3());
  const maxDim = Math.max(rawSize.x, rawSize.y, rawSize.z) || 1;

  // Normalize to architectural luxury suite proportions (~8.40m span, ~2.87m ceiling)
  const scale = 8.4 / maxDim;
  model.scale.setScalar(scale);
  model.position.set(-rawCenter.x * scale, -rawBox.min.y * scale, -rawCenter.z * scale);
  model.updateMatrixWorld(true);

  const normBox = new THREE.Box3().setFromObject(model);
  const normMin = normBox.min;
  const normMax = normBox.max;

  const walnutTex = createWalnutGrainTexture();
  const ghatsTex = createGhatsSkylineTexture();
  texturesToDispose.push(walnutTex, ghatsTex);

  // Calibrate FBX-converted Sketchfab PBR parameters -> realistic luxury hospitality finishes
  model.traverse((child) => {
    if (!(child as THREE.Mesh).isMesh) return;
    const mesh = child as THREE.Mesh;
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    mats.forEach((rawMat) => {
      if (!rawMat || !(rawMat as THREE.MeshStandardMaterial).isMeshStandardMaterial) return;
      const mat = rawMat as THREE.MeshStandardMaterial;
      const mName = (mat.name || '').toLowerCase();

      if (mat.map) texturesToDispose.push(mat.map);
      if (mat.normalMap) texturesToDispose.push(mat.normalMap);
      if (mat.roughnessMap) texturesToDispose.push(mat.roughnessMap);

      // Enable clean ceiling slicing in 3D Cutaway Plan mode
      mat.clippingPlanes = [ceilingSlicePlane];
      mat.clipShadows = true;

      if (mName === '12_-_default') {
        // Sofa frame: rich cognac saddle leather
        mat.color.setHex(0x6e4326);
        mat.roughness = 0.44;
        mat.metalness = 0.05;
      } else if (mName === '11_-_default' || mName === '05_-_default') {
        // Bedding quilt, sofa upholstery & mattress throw -> Warm Ivory-Oatmeal Woven Linen
        const remastered = retintTexturePreserveDetail(mat.map, 0xf2ebe0, 0.08);
        if (remastered) {
          mat.map = remastered;
          texturesToDispose.push(remastered);
        }
        mat.color.setHex(0xffffff);
        mat.roughness = 0.9;
        mat.metalness = 0.0;
      } else if (mName === '24_-_default') {
        // Sofa scatter pillows -> Warm Espresso-Bronze Weave
        const remastered = retintTexturePreserveDetail(mat.map, 0x8d6346, 0.14);
        if (remastered) {
          mat.map = remastered;
          texturesToDispose.push(remastered);
        }
        mat.color.setHex(0xffffff);
        mat.roughness = 0.88;
        mat.metalness = 0.0;
      } else if (mName === '20_-_defaultwe') {
        // Botanical leaf wallpaper -> Warm Stone Plaster Linen
        mat.color.setHex(0xede6dc);
        mat.roughness = 0.88;
        mat.metalness = 0.02;
      } else if (mName === '08_-_default23' || mName === '15_-_default' || mName === '21_-_default') {
        // Dining set, carved wardrobes, doors, bedframe: oiled solid teak/mahogany
        mat.metalness = 0.04;
        mat.roughness = 0.42;
      } else if (mName === '14_-_default' || mName === '14_-_defaultf' || mName === '20_-_default') {
        // Architectural coffer ceiling, baseboards, oak parquet floor
        mat.metalness = 0.02;
        mat.roughness = mName === '20_-_default' ? 0.36 : 0.72;
      } else if (mName === 'curtain' || mName === '09_-_default' || mName === '09_-_defaultd') {
        // Linen sheer curtains & woven area rugs
        mat.metalness = 0.0;
        mat.roughness = 0.92;
      } else if (mName === 'gold') {
        // Chandeliers, lamps, filigree headboard & brass doors
        mat.color.setHex(0xe5c377);
        mat.metalness = 0.9;
        mat.roughness = 0.22;
      } else if (mName === 'stov') {
        // Warm silk lamp shades & illuminated sconces
        mat.emissive.setHex(0xffd28c);
        mat.emissiveIntensity = 1.45;
      } else if (mName === '22_-_defaultsss') {
        // Fireplace embers
        mat.emissive.setHex(0xff7728);
        mat.emissiveIntensity = 1.55;
      } else {
        if (mat.metalness > 0.3 && mName !== '03_-_default' && mName !== 'material_0') {
          mat.metalness = 0.06;
        }
        if (mat.roughness < 0.2) {
          mat.roughness = 0.38;
        }
      }
      mat.needsUpdate = true;
    });
  });

  rootGroup.add(model);

  // 1. Exterior Tropical Ghats Horizon Panorama & Clear Glass behind 3 North Windows (-Z)
  // Placed inside ceilingGroup so Cutaway Plan remains a clean floating architectural model!
  const windowDepth = normMin.z - 0.12;
  const glassPane = new THREE.Mesh(
    new THREE.PlaneGeometry(normMax.x - normMin.x - 0.6, normMax.y * 0.75),
    new THREE.MeshPhysicalMaterial({
      color: 0xe6f2ef,
      transparent: true,
      opacity: 0.14,
      roughness: 0.06,
      reflectivity: 0.9,
    })
  );
  glassPane.position.set(0, normMax.y * 0.5, normMin.z + 0.05);
  ceilingGroup.add(glassPane);

  const exteriorVista = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 7.5),
    new THREE.MeshBasicMaterial({ map: ghatsTex })
  );
  exteriorVista.position.set(0, 2.32, windowDepth - 1.35);
  ceilingGroup.add(exteriorVista);

  // 2. South Vestibule Hallway Corridor behind Entry Doorway (inside ceilingGroup)
  const foyerGroup = new THREE.Group();
  const foyerPlasterMat = new THREE.MeshStandardMaterial({
    color: 0xe9e1d4,
    roughness: 0.85,
  });
  const walnutWallMat = new THREE.MeshStandardMaterial({
    map: walnutTex,
    color: 0x7b5234,
    roughness: 0.44,
  });

  const foyerBack = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.8, 0.14), foyerPlasterMat);
  foyerBack.position.set(0.4, 1.4, normMax.z + 0.75);
  foyerBack.receiveShadow = true;
  foyerGroup.add(foyerBack);

  const foyerSideWall = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.8, 1.0), foyerPlasterMat);
  foyerSideWall.position.set(2.8, 1.4, normMax.z + 0.35);
  foyerGroup.add(foyerSideWall);

  const foyerFloor = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.08, 0.95),
    new THREE.MeshStandardMaterial({ color: 0xc29969, roughness: 0.45 })
  );
  foyerFloor.position.set(0.4, 0.04, normMax.z + 0.32);
  foyerGroup.add(foyerFloor);

  // Flush Honey-Teak Corridor Door + Framed Brass Wall Art + Sconce directly visible through Entryway
  const entryDoor = new THREE.Mesh(
    new RoundedBoxGeometry(1.02, 2.28, 0.05, 2, 0.01),
    walnutWallMat
  );
  entryDoor.position.set(1.52, 1.14, normMax.z + 0.65);
  foyerGroup.add(entryDoor);

  const sconceGlow = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 0.28, 16),
    new THREE.MeshStandardMaterial({ color: 0xfff0cc, emissive: 0xffc66e, emissiveIntensity: 2.2 })
  );
  sconceGlow.position.set(1.52, 1.68, normMax.z + 0.58);
  foyerGroup.add(sconceGlow);
  ceilingGroup.add(foyerGroup);

  // 3. Soft Architectural Studio Ground Base for 3D Cutaway Plan Mode
  const cutawayPlinth = new THREE.Mesh(
    new THREE.PlaneGeometry(22, 22),
    new THREE.MeshStandardMaterial({ color: 0xd0dbe0, roughness: 0.95 })
  );
  cutawayPlinth.rotation.x = -Math.PI / 2;
  cutawayPlinth.position.set(0, -0.02, 0);
  cutawayPlinth.receiveShadow = true;
  cutawayGroup.add(cutawayPlinth);

  // 4. Warm Interior Architectural Lighting
  const centerSpot = new THREE.SpotLight(0xfff1dc, 22, 14, Math.PI * 0.46, 0.65, 1.2);
  centerSpot.position.set(0.2, 2.65, 0.15);
  centerSpot.target.position.set(-0.4, 0.0, -0.35);
  centerSpot.castShadow = true;
  centerSpot.shadow.mapSize.set(1024, 1024);
  centerSpot.shadow.bias = -0.0006;
  scene.add(centerSpot);
  scene.add(centerSpot.target);

  const lightSpecs: Array<{ pos: [number, number, number]; color: number; intensity: number; dist: number }> = [
    { pos: [-2.85, 2.35, -0.1], color: 0xffe4be, intensity: 4.5, dist: 7.5 },
    { pos: [-3.45, 1.28, 0.92], color: 0xffc978, intensity: 2.4, dist: 3.8 },
    { pos: [-3.45, 1.28, -1.12], color: 0xffc978, intensity: 2.4, dist: 3.8 },
    { pos: [2.55, 2.35, -0.4], color: 0xfff0da, intensity: 4.2, dist: 7.5 },
    { pos: [-0.15, 1.55, -2.05], color: 0xf4f9ff, intensity: 3.6, dist: 7.0 },
    { pos: [-0.05, 0.62, 1.75], color: 0xff893b, intensity: 3.2, dist: 4.5 },
    { pos: [1.52, 1.85, normMax.z + 0.35], color: 0xffe5b8, intensity: 3.4, dist: 4.5 },
  ];
  lightSpecs.forEach(({ pos, color, intensity, dist }) => {
    const pl = new THREE.PointLight(color, intensity, dist, 1.4);
    pl.position.set(...pos);
    scene.add(pl);
  });

  // 5. Interactive Floor Walk Teleport Rings
  [
    { pos: [3.25, 0.02, 1.35] as [number, number, number], target: [-1.1, 0.98, -0.35] as [number, number, number] },
    { pos: [-0.15, 0.02, 0.45] as [number, number, number], target: [-2.85, 1.02, -0.12] as [number, number, number] },
    { pos: [-0.15, 0.02, 1.25] as [number, number, number], target: [-0.1, 1.02, -2.05] as [number, number, number] },
    { pos: [0.15, 0.02, 0.15] as [number, number, number], target: [3.05, 1.02, -0.95] as [number, number, number] },
  ].forEach((tp) => {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.14, 0.19, 32),
      new THREE.MeshBasicMaterial({ color: 0xe7cb92, side: THREE.DoubleSide, transparent: true, opacity: 0.72 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(...tp.pos);
    ring.userData = { teleportPos: [tp.pos[0], 1.44, tp.pos[2]], teleportTarget: tp.target };
    rootGroup.add(ring);
    teleportTargets.push(ring);
  });
}
