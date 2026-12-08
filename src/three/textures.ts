import * as THREE from 'three';

export interface ProceduralTextures {
  curtainWallMap: THREE.CanvasTexture;
  curtainWallEmissive: THREE.CanvasTexture;
  apartmentMap: THREE.CanvasTexture;
  apartmentEmissive: THREE.CanvasTexture;
  brickMap: THREE.CanvasTexture;
  pavingMap: THREE.CanvasTexture;
  solarMap: THREE.CanvasTexture;
  turfMap: THREE.CanvasTexture;
  awningMap: THREE.CanvasTexture;
  clockDialMap: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
  srgb = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  if (srgb) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextures {
  const aniso = Math.min(8, Math.max(1, maxAnisotropy));

  // 1. Curtain Wall Glass & Emissive Night Map
  const [cwCanvas, cwCtx] = makeCanvas(256, 512);
  const [cwEmCanvas, cwEmCtx] = makeCanvas(256, 512);

  cwCtx.fillStyle = '#4f7496';
  cwCtx.fillRect(0, 0, 256, 512);
  cwEmCtx.fillStyle = '#000000';
  cwEmCtx.fillRect(0, 0, 256, 512);

  const cols = 8;
  const rows = 16;
  const padX = 4;
  const padY = 5;
  const cellW = 256 / cols;
  const cellH = 512 / rows;

  for (let r = 0; r < rows; r++) {
    // Spandrel band every floor
    cwCtx.fillStyle = '#2d3b4a';
    cwCtx.fillRect(0, r * cellH, 256, 6);
    for (let c = 0; c < cols; c++) {
      const x = c * cellW + padX * 0.5;
      const y = r * cellH + 6;
      const w = cellW - padX;
      const h = cellH - 8;

      const shade = ((r * 7 + c * 13) % 5) * 8;
      cwCtx.fillStyle = `rgb(${95 + shade}, ${142 + shade}, ${178 + shade})`;
      cwCtx.fillRect(x, y, w, h);

      // Mullion highlight
      cwCtx.fillStyle = 'rgba(255,255,255,0.16)';
      cwCtx.fillRect(x, y, 2, h);

      // Night lit windows (~48% lit with warm/cool variation)
      const hash = ((r * 31 + c * 17 + r * c) % 19) / 19;
      if (hash > 0.48) {
        cwEmCtx.fillStyle = hash > 0.8 ? '#ffe7b3' : '#ffd28a';
        cwEmCtx.fillRect(x + 1, y + 1, w - 2, h - 2);
      }
    }
  }

  const curtainWallMap = finalizeTexture(cwCanvas, aniso, 1, 1, true);
  const curtainWallEmissive = finalizeTexture(cwEmCanvas, aniso, 1, 1, true);

  // 2. Mid-Rise Apartment Facade
  const [apCanvas, apCtx] = makeCanvas(256, 256);
  const [apEmCanvas, apEmCtx] = makeCanvas(256, 256);
  apCtx.fillStyle = '#ddd6cc';
  apCtx.fillRect(0, 0, 256, 256);
  apEmCtx.fillStyle = '#000000';
  apEmCtx.fillRect(0, 0, 256, 256);

  for (let r = 0; r < 5; r++) {
    const floorY = r * 51;
    apCtx.fillStyle = '#cfc6b8';
    apCtx.fillRect(0, floorY, 256, 4);
    for (let c = 0; c < 4; c++) {
      const wx = 14 + c * 60;
      const wy = floorY + 11;
      apCtx.fillStyle = '#364454';
      apCtx.fillRect(wx - 2, wy - 2, 36, 30);
      apCtx.fillStyle = '#5c7c96';
      apCtx.fillRect(wx, wy, 32, 26);
      // Window divider
      apCtx.fillStyle = '#e8e2d9';
      apCtx.fillRect(wx + 15, wy, 2, 26);

      if (((r * 11 + c * 7) % 10) > 3) {
        apEmCtx.fillStyle = '#ffcf86';
        apEmCtx.fillRect(wx + 1, wy + 1, 30, 24);
      }
    }
  }
  const apartmentMap = finalizeTexture(apCanvas, aniso, 1, 1, true);
  const apartmentEmissive = finalizeTexture(apEmCanvas, aniso, 1, 1, true);

  // 3. Brick Masonry
  const [brCanvas, brCtx] = makeCanvas(128, 128);
  brCtx.fillStyle = '#b95a46';
  brCtx.fillRect(0, 0, 128, 128);
  const brickH = 8;
  const brickW = 20;
  for (let row = 0; row < 16; row++) {
    const offset = (row % 2) * (brickW / 2);
    for (let col = -1; col < 8; col++) {
      const v = ((row * 13 + col * 29) % 24) - 12;
      brCtx.fillStyle = `rgb(${182 + v}, ${88 + Math.floor(v * 0.5)}, ${68 + Math.floor(v * 0.4)})`;
      brCtx.fillRect(col * brickW + offset + 1, row * brickH + 1, brickW - 2, brickH - 2);
    }
  }
  const brickMap = finalizeTexture(brCanvas, aniso, 2, 2, true);

  // 4. Architectural Stone Plaza Paving
  const [pvCanvas, pvCtx] = makeCanvas(256, 256);
  pvCtx.fillStyle = '#d4d0c7';
  pvCtx.fillRect(0, 0, 256, 256);
  const tile = 32;
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const delta = ((x * 19 + y * 23) % 14) - 7;
      const base = 212 + delta;
      pvCtx.fillStyle = `rgb(${base}, ${base - 3}, ${base - 9})`;
      pvCtx.fillRect(x * tile + 1, y * tile + 1, tile - 2, tile - 2);
    }
  }
  const pavingMap = finalizeTexture(pvCanvas, aniso, 2, 2, true);

  // 5. Solar Panel Grid
  const [solCanvas, solCtx] = makeCanvas(128, 128);
  solCtx.fillStyle = '#142c4c';
  solCtx.fillRect(0, 0, 128, 128);
  solCtx.strokeStyle = '#6088b8';
  solCtx.lineWidth = 2;
  for (let i = 0; i <= 128; i += 16) {
    solCtx.beginPath();
    solCtx.moveTo(i, 0);
    solCtx.lineTo(i, 128);
    solCtx.stroke();
    solCtx.beginPath();
    solCtx.moveTo(0, i);
    solCtx.lineTo(128, i);
    solCtx.stroke();
  }
  const solarMap = finalizeTexture(solCanvas, aniso, 1, 1, true);

  // 6. Turf Ground Texture
  const [trCanvas, trCtx] = makeCanvas(256, 256);
  trCtx.fillStyle = '#8cb372';
  trCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) {
    const x = (i * 73) % 256;
    const y = (i * 137) % 256;
    const shade = (i % 3) === 0 ? 'rgba(110,152,86,0.22)' : 'rgba(162,196,132,0.18)';
    trCtx.fillStyle = shade;
    trCtx.fillRect(x, y, 3, 3);
  }
  const turfMap = finalizeTexture(trCanvas, aniso, 20, 20, true);

  // 7. Bistro Striped Awning
  const [awCanvas, awCtx] = makeCanvas(128, 64);
  for (let i = 0; i < 8; i++) {
    awCtx.fillStyle = i % 2 === 0 ? '#c84b31' : '#f7f3eb';
    awCtx.fillRect(i * 16, 0, 16, 64);
  }
  const awningMap = finalizeTexture(awCanvas, aniso, 1, 1, true);

  // 8. Clock Dial
  const [ckCanvas, ckCtx] = makeCanvas(128, 128);
  ckCtx.fillStyle = '#f8f4e8';
  ckCtx.beginPath();
  ckCtx.arc(64, 64, 60, 0, Math.PI * 2);
  ckCtx.fill();
  ckCtx.strokeStyle = '#334155';
  ckCtx.lineWidth = 6;
  ckCtx.stroke();
  for (let h = 0; h < 12; h++) {
    const a = (h / 12) * Math.PI * 2;
    ckCtx.beginPath();
    ckCtx.moveTo(64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44);
    ckCtx.lineTo(64 + Math.cos(a) * 52, 64 + Math.sin(a) * 52);
    ckCtx.lineWidth = h % 3 === 0 ? 4 : 2;
    ckCtx.stroke();
  }
  // Clock hands
  ckCtx.strokeStyle = '#1e293b';
  ckCtx.lineWidth = 4;
  ckCtx.beginPath();
  ckCtx.moveTo(64, 64);
  ckCtx.lineTo(64, 28);
  ckCtx.stroke();
  ckCtx.beginPath();
  ckCtx.moveTo(64, 64);
  ckCtx.lineTo(90, 64);
  ckCtx.stroke();
  const clockDialMap = finalizeTexture(ckCanvas, aniso, 1, 1, true);

  // 9. Soft Contact Shadow Radial Alpha Map
  const [csCanvas, csCtx] = makeCanvas(128, 128);
  const grad = csCtx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.42)');
  grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.16)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  csCtx.fillStyle = grad;
  csCtx.fillRect(0, 0, 128, 128);
  const contactShadowMap = new THREE.CanvasTexture(csCanvas);
  contactShadowMap.colorSpace = THREE.SRGBColorSpace;
  contactShadowMap.needsUpdate = true;

  return {
    curtainWallMap,
    curtainWallEmissive,
    apartmentMap,
    apartmentEmissive,
    brickMap,
    pavingMap,
    solarMap,
    turfMap,
    awningMap,
    clockDialMap,
    contactShadowMap,
    dispose: () => {
      curtainWallMap.dispose();
      curtainWallEmissive.dispose();
      apartmentMap.dispose();
      apartmentEmissive.dispose();
      brickMap.dispose();
      pavingMap.dispose();
      solarMap.dispose();
      turfMap.dispose();
      awningMap.dispose();
      clockDialMap.dispose();
      contactShadowMap.dispose();
    },
  };
}
