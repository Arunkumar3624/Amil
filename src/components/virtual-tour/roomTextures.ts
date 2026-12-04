import * as THREE from 'three';

export interface PBRTextureSet {
  map: THREE.CanvasTexture;
  bumpMap?: THREE.CanvasTexture;
  roughnessMap?: THREE.CanvasTexture;
}

/** 1. Warm Stone-Grey / Linen Bouclé Fabric (Headboard Wall, Bed Frame, Upholstery) */
export function createBoucleTextures(baseHex = '#9e958b', repeatX = 2, repeatY = 2): PBRTextureSet {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  const b = document.createElement('canvas');
  b.width = b.height = size;
  const bctx = b.getContext('2d')!;
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  // Subtle woven linen warp & weft + bouclé slubs
  for (let y = 0; y < size; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? 'rgba(255,250,244,0.06)' : 'rgba(30,24,20,0.06)';
    ctx.fillRect(0, y, size, 1.5);
    bctx.fillStyle = y % 6 === 0 ? '#9b9b9b' : '#6b6b6b';
    bctx.fillRect(0, y, size, 1.5);
  }
  for (let x = 0; x < size; x += 4) {
    ctx.fillStyle = x % 8 === 0 ? 'rgba(255,250,244,0.04)' : 'rgba(25,20,16,0.05)';
    ctx.fillRect(x, 0, 1.5, size);
  }

  // Micro organic weave grain
  for (let i = 0; i < 4200; i++) {
    const rx = (i * 73) % size;
    const ry = (i * 137) % size;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(20,16,14,0.06)';
    ctx.fillRect(rx, ry, 2, 2);
    bctx.fillStyle = i % 2 === 0 ? '#a8a8a8' : '#5e5e5e';
    bctx.fillRect(rx, ry, 2, 2);
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(repeatX, repeatY);

  return { map, bumpMap };
}

/** 2. Vertical Fluted Dark Walnut Wood Slats + Grain */
export function createFlutedWalnutTextures(): PBRTextureSet {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;

  const b = document.createElement('canvas');
  b.width = b.height = size;
  const bctx = b.getContext('2d')!;

  const slatWidth = 16;
  for (let x = 0; x < size; x += slatWidth) {
    const g = ctx.createLinearGradient(x, 0, x + slatWidth, 0);
    g.addColorStop(0, '#22140d');
    g.addColorStop(0.22, '#5a3522');
    g.addColorStop(0.55, '#6b4029');
    g.addColorStop(0.85, '#3b2114');
    g.addColorStop(1, '#1a0f0a');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, slatWidth, size);

    const bg = bctx.createLinearGradient(x, 0, x + slatWidth, 0);
    bg.addColorStop(0, '#181818');
    bg.addColorStop(0.3, '#dcdcdc');
    bg.addColorStop(0.7, '#dcdcdc');
    bg.addColorStop(1, '#181818');
    bctx.fillStyle = bg;
    bctx.fillRect(x, 0, slatWidth, size);
  }

  // Vertical wood grain streaks
  for (let i = 0; i < 650; i++) {
    const x = (i * 29) % size;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(20,10,5,0.12)' : 'rgba(130,82,50,0.08)';
    ctx.fillRect(x, 0, 1, size);
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(1.6, 1.2);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(1.6, 1.2);

  return { map, bumpMap };
}

/** 3. Smooth Walnut Wood Grain (Desk, Frames, Balcony Chairs) */
export function createWalnutGrainTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#4e2d1b';
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? 'rgba(22,10,5,0.22)' : 'rgba(116,68,42,0.14)';
    ctx.fillRect(0, y, 512, 1.8);
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

/** 4. Textured Loop Carpet / Honed Marble Suite Floor */
export function createSuiteFloorTextures(): PBRTextureSet {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;

  const b = document.createElement('canvas');
  b.width = b.height = size;
  const bctx = b.getContext('2d')!;

  const r = document.createElement('canvas');
  r.width = r.height = size;
  const rctx = r.getContext('2d')!;

  // Rich charcoal-oatmeal architectural woven carpet texture (matching reference interior)
  ctx.fillStyle = '#3d3935';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#707070';
  bctx.fillRect(0, 0, size, size);
  rctx.fillStyle = '#d8d8d8';
  rctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 4) {
    for (let x = 0; x < size; x += 6) {
      const alt = ((x / 6 + y / 4) % 3);
      ctx.fillStyle = alt === 0 ? '#5c554d' : alt === 1 ? '#292623' : '#7b7267';
      ctx.fillRect(x, y, 4, 2.5);
      bctx.fillStyle = alt === 0 ? '#b2b2b2' : alt === 1 ? '#454545' : '#969696';
      bctx.fillRect(x, y, 4, 2.5);
    }
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(8, 7);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(8, 7);

  const roughnessMap = new THREE.CanvasTexture(r);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(8, 7);

  return { map, bumpMap, roughnessMap };
}

/** 5. Venetian Plaster Wall & Ceiling Texture */
export function createPlasterTextures(): PBRTextureSet {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#d7cfc5';
  ctx.fillRect(0, 0, size, size);

  const b = document.createElement('canvas');
  b.width = b.height = size;
  const bctx = b.getContext('2d')!;
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 90; i++) {
    const cx = (i * 97) % size;
    const cy = (i * 151) % size;
    const rad = 28 + (i % 45);
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, rad);
    g.addColorStop(0, i % 2 === 0 ? 'rgba(245,240,234,0.12)' : 'rgba(155,144,132,0.11)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fill();

    bctx.fillStyle = i % 2 === 0 ? 'rgba(170,170,170,0.08)' : 'rgba(100,100,100,0.08)';
    bctx.beginPath();
    bctx.arc(cx, cy, rad * 0.7, 0, Math.PI * 2);
    bctx.fill();
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2.5, 2);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2.5, 2);

  return { map, bumpMap };
}

/** 6. Ribbed Burnt-Terracotta Throw Blanket */
export function createRibbedThrowTextures(): PBRTextureSet {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;

  const b = document.createElement('canvas');
  b.width = b.height = size;
  const bctx = b.getContext('2d')!;

  for (let x = 0; x < size; x += 8) {
    const g = ctx.createLinearGradient(x, 0, x + 8, 0);
    g.addColorStop(0, '#5a2310');
    g.addColorStop(0.5, '#8f3f21');
    g.addColorStop(1, '#4c1c0b');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, 8, size);

    const bg = bctx.createLinearGradient(x, 0, x + 8, 0);
    bg.addColorStop(0, '#353535');
    bg.addColorStop(0.5, '#e8e8e8');
    bg.addColorStop(1, '#353535');
    bctx.fillStyle = bg;
    bctx.fillRect(x, 0, 8, size);
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 2);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 2);

  return { map, bumpMap };
}

/** 7. Honed Travertine Stone Tiles (Spa Bathroom) */
export function createTravertineTextures(): PBRTextureSet {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#ddd2c2';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 6) {
    ctx.fillStyle = y % 12 === 0 ? 'rgba(170,148,122,0.18)' : 'rgba(255,250,242,0.22)';
    ctx.fillRect(0, y, size, 3);
  }

  ctx.strokeStyle = 'rgba(120,106,90,0.28)';
  ctx.lineWidth = 1.5;
  for (let y = 0; y <= size; y += 128) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }
  for (let x = 0; x <= size; x += 256) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, size);
    ctx.stroke();
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  map.colorSpace = THREE.SRGBColorSpace;
  return { map };
}

/** 8. Soft Baked Floor Contact Shadow (Ambient Occlusion under furniture) */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(128, 128, 22, 128, 128, 126);
  g.addColorStop(0, 'rgba(8, 7, 6, 0.72)');
  g.addColorStop(0.55, 'rgba(8, 7, 6, 0.35)');
  g.addColorStop(1, 'rgba(8, 7, 6, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(c);
  return tex;
}

/** 9. Abstract Warm Ochre Gallery Artwork */
export function createAbstractArtTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#efe6d8';
  ctx.fillRect(0, 0, 512, 384);

  // Bold organic ochre, terracotta & deep espresso brush forms
  ctx.fillStyle = '#c8732a';
  ctx.beginPath();
  ctx.ellipse(220, 175, 135, 105, -0.25, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#8b2f1c';
  ctx.beginPath();
  ctx.ellipse(340, 220, 110, 88, 0.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#241a14';
  ctx.beginPath();
  ctx.arc(175, 250, 62, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#e6c27a';
  ctx.beginPath();
  ctx.ellipse(275, 120, 88, 52, 0.15, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** 10. Soft Misty Western Ghats Horizon & Botanical Trees Outside Balcony */
export function createGhatsSkylineTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  const sky = ctx.createLinearGradient(0, 0, 0, 360);
  sky.addColorStop(0, '#cfdce4');
  sky.addColorStop(0.55, '#e8efe9');
  sky.addColorStop(1, '#dce5db');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1024, 512);

  // Soft misty layered mountain ridges
  ctx.filter = 'blur(8px)';
  ctx.fillStyle = '#92a59c';
  ctx.beginPath();
  ctx.moveTo(0, 340);
  ctx.bezierCurveTo(260, 255, 520, 305, 760, 240);
  ctx.lineTo(1024, 295);
  ctx.lineTo(1024, 512);
  ctx.lineTo(0, 512);
  ctx.closePath();
  ctx.fill();

  // Foreground soft botanical treeline
  ctx.fillStyle = '#4c6554';
  ctx.beginPath();
  ctx.moveTo(0, 385);
  for (let x = 0; x <= 1024; x += 48) {
    const h = 345 + Math.sin(x * 0.018) * 22 + Math.cos(x * 0.042) * 14;
    ctx.lineTo(x, h);
  }
  ctx.lineTo(1024, 512);
  ctx.lineTo(0, 512);
  ctx.closePath();
  ctx.fill();
  ctx.filter = 'none';

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** 15. Architectural Fluted Wall Plaster-to-Amber-Cove Gradient Texture */
export function createFlutedWallCoveTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, '#ddd6cc');
  grad.addColorStop(0.55, '#e5dcd0');
  grad.addColorStop(0.82, '#edd5b4');
  grad.addColorStop(0.96, '#f6c37c');
  grad.addColorStop(1.0, '#ffba5c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 512);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** 11. Wide-Plank Natural Golden Oak Hardwood Floor */
export function createOakPlankTextures(): PBRTextureSet {
  const size = 1024;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;

  const b = document.createElement('canvas');
  b.width = b.height = size;
  const bctx = b.getContext('2d')!;

  const r = document.createElement('canvas');
  r.width = r.height = size;
  const rctx = r.getContext('2d')!;

  ctx.fillStyle = '#b48756';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#909090';
  bctx.fillRect(0, 0, size, size);
  rctx.fillStyle = '#7c7c7c';
  rctx.fillRect(0, 0, size, size);

  const plankH = 128;
  const tones = ['#b98d5c', '#a97b4c', '#c19665', '#ae8152', '#b38656'];

  for (let row = 0; row < size / plankH; row++) {
    const y = row * plankH;
    const offset = (row % 2) * 256;
    for (let col = -1; col < 3; col++) {
      const x = col * 512 + offset;
      const tone = tones[(row * 3 + col + 4) % tones.length];
      ctx.fillStyle = tone;
      ctx.fillRect(x, y, 512, plankH);

      // Fine horizontal wood grain inside each plank
      for (let gy = y + 3; gy < y + plankH - 2; gy += 4) {
        ctx.fillStyle = gy % 8 === 0 ? 'rgba(65,38,14,0.09)' : 'rgba(235,198,150,0.07)';
        ctx.fillRect(x, gy, 512, 2);
      }

      // Plank bevel seam
      ctx.strokeStyle = 'rgba(54, 34, 15, 0.45)';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(x, y, 512, plankH);

      bctx.strokeStyle = '#303030';
      bctx.lineWidth = 3;
      bctx.strokeRect(x, y, 512, plankH);
    }
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2.5, 3.2);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2.5, 3.2);

  const roughnessMap = new THREE.CanvasTexture(r);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2.5, 3.2);

  return { map, bumpMap, roughnessMap };
}

/** 12. Woven Houndstooth Check Upholstery (Lounge Chair & Accent Cushion) */
export function createHoundstoothTextures(): PBRTextureSet {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#ddd6cc';
  ctx.fillRect(0, 0, size, size);

  const b = document.createElement('canvas');
  b.width = b.height = size;
  const bctx = b.getContext('2d')!;
  bctx.fillStyle = '#909090';
  bctx.fillRect(0, 0, size, size);

  const cell = 16;
  for (let y = 0; y < size; y += cell) {
    for (let x = 0; x < size; x += cell) {
      if (((x / cell + y / cell) % 2) === 0) {
        ctx.fillStyle = '#2c2926';
        ctx.fillRect(x, y, cell * 0.55, cell * 0.55);
        ctx.fillRect(x + cell * 0.45, y + cell * 0.45, cell * 0.5, cell * 0.5);
        bctx.fillStyle = '#606060';
        bctx.fillRect(x, y, cell * 0.55, cell * 0.55);
      }
    }
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(6, 6);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(6, 6);

  return { map, bumpMap };
}

/** 13. Cognac Saddle Leather Headboard Texture */
export function createSaddleLeatherTextures(): PBRTextureSet {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;

  const g = ctx.createLinearGradient(0, 0, 512, 512);
  g.addColorStop(0, '#9c5a32');
  g.addColorStop(0.5, '#8e4d27');
  g.addColorStop(1, '#7c411f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  const b = document.createElement('canvas');
  b.width = b.height = size;
  const bctx = b.getContext('2d')!;
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 6500; i++) {
    const x = (i * 67) % size;
    const y = (i * 113) % size;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,210,175,0.035)' : 'rgba(35,14,4,0.05)';
    ctx.fillRect(x, y, 2, 2);
    bctx.fillStyle = i % 2 === 0 ? '#969696' : '#6c6c6c';
    bctx.fillRect(x, y, 2, 2);
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap };
}

/** 14. Woven Sand-Taupe Area Rug with Border Frame */
export function createFlatweaveRugTextures(): PBRTextureSet {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#b4a99d';
  ctx.fillRect(0, 0, size, size);

  // Subtle natural linen crosshatch weave
  for (let y = 0; y < size; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? 'rgba(245,238,230,0.1)' : 'rgba(65,55,48,0.08)';
    ctx.fillRect(0, y, size, 1.5);
  }
  ctx.strokeStyle = 'rgba(72, 62, 54, 0.25)';
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, size - 36, size - 36);

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  return { map };
}
