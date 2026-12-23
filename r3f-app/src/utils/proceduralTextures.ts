import * as THREE from 'three';

/* Deterministic hash & FBM value noise for 100% reproducible pure-code PBR textures
 * Follows CloudAI-X/threejs-skills & EnzeD/r3f-skills:
 * - sRGB colorSpace strictly on albedo maps; linear on normal & roughness maps
 * - Sobel height-to-tangent-space normal maps for crisp micro-relief under IBL
 * - Anisotropic filtering (8x) to avoid oblique-angle blur on isometric slabs
 */
function hash2(x: number, y: number, seed = 0): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function smoothNoise(x: number, y: number, seed = 0): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy, seed);
  const b = hash2(ix + 1, iy, seed);
  const c = hash2(ix, iy + 1, seed);
  const d = hash2(ix + 1, iy + 1, seed);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x: number, y: number, octaves = 4, seed = 0): number {
  let v = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    v += amp * smoothNoise(x * freq, y * freq, seed + i * 19);
    freq *= 2.03;
    amp *= 0.5;
  }
  return v;
}

/* Stochastic anti-tiling coordinate perturbation (inspired by nwpointer/three-landscape)
 * Combines rotated domain warping + low-frequency macro drift so sandstone, gravel & clay
 * never exhibit visible grid repetition seams across large terraces.
 */
function stochasticPerturb(x: number, y: number, size: number, seed: number): { sx: number; sy: number; macro: number } {
  const nx = x / size;
  const ny = y / size;
  const angle = fbm(nx * 3.1, ny * 3.1, 2, seed) * Math.PI * 2;
  const warpR = 14 + fbm(nx * 5.2, ny * 5.2, 2, seed + 17) * 18;
  const sx = x + Math.cos(angle) * warpR * 0.55;
  const sy = y + Math.sin(angle) * warpR * 0.55;
  const macro = fbm(nx * 2.4 + 0.7, ny * 2.4 + 1.3, 3, seed + 41) - 0.5;
  return { sx, sy, macro };
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/* Convert a Float32 height field [0..1] into a tangent-space RGB normal map via Sobel filter */
function heightFieldToNormalTexture(
  height: Float32Array,
  size: number,
  strength: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);

  const sample = (x: number, y: number) => {
    const wx = ((x % size) + size) % size;
    const wy = ((y % size) + size) % size;
    return height[wy * size + wx];
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dz = 1.0;
      const invLen = 1 / Math.sqrt(dx * dx + dy * dy + dz * dz);

      const idx = (y * size + x) * 4;
      img.data[idx] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      img.data[idx + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255);
      img.data[idx + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255);
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return finalizeTexture(canvas, false, repeatX, repeatY);
}

function makeCanvasTexture(
  size: number,
  draw: (ctx: CanvasRenderingContext2D, size: number) => void,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, size);
  return finalizeTexture(canvas, isColor, repeatX, repeatY);
}

export interface ProceduralPBRMaps {
  soilColor: THREE.CanvasTexture;
  soilNormal: THREE.CanvasTexture;
  soilBump: THREE.CanvasTexture;
  sandstoneColor: THREE.CanvasTexture;
  sandstoneNormal: THREE.CanvasTexture;
  sandstoneRoughness: THREE.CanvasTexture;
  sandstoneBump: THREE.CanvasTexture;
  timberColor: THREE.CanvasTexture;
  timberNormal: THREE.CanvasTexture;
  timberRoughness: THREE.CanvasTexture;
  timberBump: THREE.CanvasTexture;
  pipeNormal: THREE.CanvasTexture;
  pipeBump: THREE.CanvasTexture;
  barkColor: THREE.CanvasTexture;
  gravelColor: THREE.CanvasTexture;
  gravelNormal: THREE.CanvasTexture;
  graniteColor: THREE.CanvasTexture;
  graniteNormal: THREE.CanvasTexture;
  graniteRoughness: THREE.CanvasTexture;
  artworkColor: THREE.CanvasTexture;
  fabricColor: THREE.CanvasTexture;
  lightPoolTex: THREE.CanvasTexture;
  barkNormal: THREE.CanvasTexture;
  dispose: () => void;
}

export function createProceduralPBRMaps(): ProceduralPBRMaps {
  const S = 512;

  /* 1. Stratified Australian Clay & DGB20 Soil Cutaway (512px) */
  const soilHeight = new Float32Array(S * S);
  const soilColor = makeCanvasTexture(S, (ctx, s) => {
    const img = ctx.createImageData(s, s);
    for (let y = 0; y < s; y++) {
      const ny = y / s;
      const strata = Math.sin(ny * Math.PI * 7 + fbm(y * 0.02, 1.3, 3, 2) * 2.4) * 0.5 + 0.5;
      for (let x = 0; x < s; x++) {
        const { sx, sy, macro } = stochasticPerturb(x, y, s, 91);
        const n = fbm(sx * 0.032, sy * 0.032, 4, 7);
        const fine = fbm(sx * 0.14, sy * 0.14, 2, 13);
        const grit = hash2(Math.floor(sx), Math.floor(sy), 11);
        const h = n * 0.65 + fine * 0.25 + (grit > 0.93 ? 0.18 : 0);
        soilHeight[y * s + x] = Math.max(0, Math.min(1, h));

        const idx = (y * s + x) * 4;
        const pebble = grit > 0.945 ? 36 : 0;
        const tint = macro * 26;
        img.data[idx] = Math.max(0, Math.min(255, 86 + strata * 36 + n * 38 + pebble + tint));
        img.data[idx + 1] = Math.max(0, Math.min(255, 68 + strata * 24 + n * 28 + pebble * 0.85 + tint * 0.82));
        img.data[idx + 2] = Math.max(0, Math.min(255, 52 + strata * 16 + n * 20 + pebble * 0.72 + tint * 0.65));
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }, true, 2, 1);

  const soilNormal = heightFieldToNormalTexture(soilHeight, S, 3.2, 2, 1);
  const soilBump = soilNormal;

  /* 2. Honed Sydney Sandstone (512px sedimentary veins + mineral flecks + roughness map) */
  const sandHeight = new Float32Array(S * S);
  const sandRoughCanvas = document.createElement('canvas');
  sandRoughCanvas.width = S;
  sandRoughCanvas.height = S;
  const sandRoughCtx = sandRoughCanvas.getContext('2d')!;
  const sandRoughImg = sandRoughCtx.createImageData(S, S);

  const sandstoneColor = makeCanvasTexture(S, (ctx, s) => {
    const img = ctx.createImageData(s, s);
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const { sx, sy, macro } = stochasticPerturb(x, y, s, 127);
        const warp = fbm(sx * 0.016, sy * 0.016, 4, 31) * 38;
        const vein = Math.sin((sy + warp) * 0.072 + macro * 2.8) * 0.5 + 0.5;
        const grain = fbm(sx * 0.065, sy * 0.065, 4, 37);
        const micro = fbm(x * 0.22, y * 0.22, 2, 43);
        const pit = hash2(x, y, 41) > 0.972 ? -24 : 0;
        const tint = macro * 22;

        const h = grain * 0.55 + micro * 0.3 + vein * 0.15 + (pit < 0 ? -0.18 : 0);
        sandHeight[y * s + x] = Math.max(0, Math.min(1, h));

        const idx = (y * s + x) * 4;
        img.data[idx] = Math.min(255, Math.max(0, 198 + vein * 26 + grain * 18 + pit + tint));
        img.data[idx + 1] = Math.min(255, Math.max(0, 179 + vein * 21 + grain * 15 + pit + tint * 0.88));
        img.data[idx + 2] = Math.min(255, Math.max(0, 147 + vein * 15 + grain * 12 + pit + tint * 0.72));
        img.data[idx + 3] = 255;

        // Roughness: honed stone satin (0.58-0.78), pits matte (0.94)
        const rv = pit < 0 ? 240 : Math.round((0.58 + (1 - vein) * 0.14 + micro * 0.1) * 255);
        sandRoughImg.data[idx] = sandRoughImg.data[idx + 1] = sandRoughImg.data[idx + 2] = rv;
        sandRoughImg.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }, true, 1, 1);

  sandRoughCtx.putImageData(sandRoughImg, 0, 0);
  const sandstoneRoughness = finalizeTexture(sandRoughCanvas, false, 1, 1);
  const sandstoneNormal = heightFieldToNormalTexture(sandHeight, S, 2.2, 1, 1);
  const sandstoneBump = sandstoneNormal;

  /* 3. Charred Shou Sugi Ban Timber (512px longitudinal grain + brushed char sheen) */
  const timberHeight = new Float32Array(S * S);
  const timberRoughCanvas = document.createElement('canvas');
  timberRoughCanvas.width = S;
  timberRoughCanvas.height = S;
  const timberRoughCtx = timberRoughCanvas.getContext('2d')!;
  const timberRoughImg = timberRoughCtx.createImageData(S, S);

  const timberColor = makeCanvasTexture(S, (ctx, s) => {
    const img = ctx.createImageData(s, s);
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const fiber = fbm(x * 0.014, y * 0.14, 4, 53);
        const ring = Math.sin(y * 0.19 + fiber * 5.2) * 0.5 + 0.5;
        const crack = Math.sin(x * 0.22 + fiber * 3.8) > 0.94 ? 1 : 0;

        timberHeight[y * s + x] = Math.max(0, Math.min(1, fiber * 0.65 + ring * 0.35 - crack * 0.45));

        const idx = (y * s + x) * 4;
        const base = 24 + ring * 22 + fiber * 16 - crack * 14;
        img.data[idx] = Math.max(8, Math.min(255, base + 10));
        img.data[idx + 1] = Math.max(6, Math.min(255, base + 5));
        img.data[idx + 2] = Math.max(5, Math.min(255, base));
        img.data[idx + 3] = 255;

        // Brushed char ridges catch subtle satin sheen; cracks stay deep matte
        const rv = crack ? 245 : Math.round((0.55 + (1 - ring) * 0.28) * 255);
        timberRoughImg.data[idx] = timberRoughImg.data[idx + 1] = timberRoughImg.data[idx + 2] = rv;
        timberRoughImg.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }, true, 2, 1);

  timberRoughCtx.putImageData(timberRoughImg, 0, 0);
  const timberRoughness = finalizeTexture(timberRoughCanvas, false, 2, 1);
  const timberNormal = heightFieldToNormalTexture(timberHeight, S, 3.0, 2, 1);
  const timberBump = timberNormal;

  /* 4. Corrugated Slotted 100mm Ag-Pipe Normal Map (256px) */
  const PS = 256;
  const pipeHeight = new Float32Array(PS * PS);
  for (let y = 0; y < PS; y++) {
    const rib = Math.sin((y / PS) * Math.PI * 56) * 0.5 + 0.5;
    for (let x = 0; x < PS; x++) {
      const slot = rib < 0.2 && x % 32 > 7 && x % 32 < 23 ? 0.08 : rib;
      pipeHeight[y * PS + x] = slot;
    }
  }
  const pipeNormal = heightFieldToNormalTexture(pipeHeight, PS, 3.6, 1, 2);
  const pipeBump = pipeNormal;

  /* 5. Peeling Australian Eucalyptus Bark (256px) */
  const BS = 256;
  const barkHeight = new Float32Array(BS * BS);
  const barkColor = makeCanvasTexture(BS, (ctx, s) => {
    const img = ctx.createImageData(s, s);
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const strip = fbm(x * 0.075, y * 0.018, 4, 71);
        const peel = Math.sin(x * 0.14 + strip * 4.2) * 0.5 + 0.5;
        barkHeight[y * s + x] = strip * 0.7 + peel * 0.3;
        const idx = (y * s + x) * 4;
        img.data[idx] = Math.floor(124 + strip * 52 + peel * 14);
        img.data[idx + 1] = Math.floor(114 + strip * 46 + peel * 10);
        img.data[idx + 2] = Math.floor(100 + strip * 38 + peel * 6);
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }, true, 1, 2);
  const barkNormal = heightFieldToNormalTexture(barkHeight, BS, 2.5, 1, 2);

  /* 6. Stochastic Anti-Tiling 20mm Blue Metal Gravel (256px) */
  const GS = 256;
  const gravelHeight = new Float32Array(GS * GS);
  const gravelColor = makeCanvasTexture(GS, (ctx, s) => {
    const img = ctx.createImageData(s, s);
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const { sx, sy, macro } = stochasticPerturb(x, y, s, 211);
        const agg = fbm(sx * 0.24, sy * 0.24, 3, 223);
        const fleck = hash2(Math.floor(sx * 0.9), Math.floor(sy * 0.9), 229);
        const chip = fleck > 0.82 ? 26 : fleck < 0.14 ? -18 : 0;
        const h = Math.max(0, Math.min(1, agg * 0.7 + (fleck > 0.82 ? 0.28 : 0)));
        gravelHeight[y * s + x] = h;
        const idx = (y * s + x) * 4;
        const base = 74 + agg * 34 + chip + macro * 20;
        img.data[idx] = Math.max(12, Math.min(255, base - 4));
        img.data[idx + 1] = Math.max(14, Math.min(255, base + 2));
        img.data[idx + 2] = Math.max(18, Math.min(255, base + 10));
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }, true, 3, 3);
  const gravelNormal = heightFieldToNormalTexture(gravelHeight, GS, 3.0, 3, 3);

  /* 7. Speckled Architectural Granite (for Door Thresholds, Jambs & Coping, 512px) */
  const GR = 512;
  const granHeight = new Float32Array(GR * GR);
  const granRoughCanvas = document.createElement('canvas');
  granRoughCanvas.width = GR;
  granRoughCanvas.height = GR;
  const granRoughCtx = granRoughCanvas.getContext('2d')!;
  const granRoughImg = granRoughCtx.createImageData(GR, GR);

  const graniteColor = makeCanvasTexture(GR, (ctx, s) => {
    const img = ctx.createImageData(s, s);
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const { sx, sy, macro } = stochasticPerturb(x, y, s, 307);
        const baseN = fbm(sx * 0.08, sy * 0.08, 3, 311);
        const crystal = hash2(Math.floor(sx * 1.4), Math.floor(sy * 1.4), 317);
        const mica = hash2(x, y, 331);
        const isQuartz = crystal > 0.84;
        const isBiotite = crystal < 0.19;
        const isMicaGlint = mica > 0.965;

        let lum = 68 + baseN * 26 + macro * 18;
        if (isQuartz) lum += 44;
        if (isBiotite) lum -= 34;
        if (isMicaGlint) lum += 55;

        granHeight[y * s + x] = Math.max(0, Math.min(1, 0.5 + (isQuartz ? 0.22 : isBiotite ? -0.2 : 0) + (baseN - 0.5) * 0.35));
        const idx = (y * s + x) * 4;
        img.data[idx] = Math.max(12, Math.min(255, lum + 2));
        img.data[idx + 1] = Math.max(12, Math.min(255, lum + 1));
        img.data[idx + 2] = Math.max(14, Math.min(255, lum + 4));
        img.data[idx + 3] = 255;

        // Honed granite: crystalline mica glints glossy (0.28), stone matrix satin (0.62)
        const rv = isMicaGlint ? 72 : isQuartz ? 132 : Math.round((0.58 + (1 - baseN) * 0.16) * 255);
        granRoughImg.data[idx] = granRoughImg.data[idx + 1] = granRoughImg.data[idx + 2] = rv;
        granRoughImg.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }, true, 2, 2);
  granRoughCtx.putImageData(granRoughImg, 0, 0);
  const graniteRoughness = finalizeTexture(granRoughCanvas, false, 2, 2);
  const graniteNormal = heightFieldToNormalTexture(granHeight, GR, 2.1, 2, 2);

  /* 8. High-Craft Abstract Australian Gallery Mural / Artwork (512px) */
  const artworkColor = makeCanvasTexture(512, (ctx, s) => {
    // Warm linen canvas base
    const bg = ctx.createLinearGradient(0, 0, s, s);
    bg.addColorStop(0, '#efe6d5');
    bg.addColorStop(0.55, '#e2d3ba');
    bg.addColorStop(1, '#d2be9f');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, s, s);

    // Subtle canvas weave
    ctx.strokeStyle = 'rgba(90, 72, 52, 0.05)';
    ctx.lineWidth = 1;
    for (let i = 0; i < s; i += 4) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(s, i); ctx.stroke();
    }

    // Terracotta sun & ochre landscape arc
    ctx.fillStyle = '#b45834';
    ctx.beginPath();
    ctx.arc(s * 0.62, s * 0.34, s * 0.17, 0, Math.PI * 2);
    ctx.fill();

    // Deep eucalyptus sage organic sweep
    ctx.fillStyle = '#33463c';
    ctx.beginPath();
    ctx.moveTo(0, s * 0.68);
    ctx.bezierCurveTo(s * 0.28, s * 0.52, s * 0.52, s * 0.78, s, s * 0.58);
    ctx.lineTo(s, s);
    ctx.lineTo(0, s);
    ctx.closePath();
    ctx.fill();

    // Charcoal architectural brush lines + gold leaf accent
    ctx.fillStyle = '#1f1d1a';
    ctx.fillRect(s * 0.14, s * 0.22, s * 0.22, s * 0.42);
    ctx.strokeStyle = '#d4a356';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(s * 0.18, s * 0.78);
    ctx.quadraticCurveTo(s * 0.48, s * 0.42, s * 0.84, s * 0.72);
    ctx.stroke();

    // Fine ochre horizon dot accents
    ctx.fillStyle = '#d99a4e';
    ctx.beginPath();
    ctx.arc(s * 0.25, s * 0.38, 16, 0, Math.PI * 2);
    ctx.fill();
  }, true, 1, 1);

  /* 9. Boucle / Woven Architectural Upholstery Fabric (256px) */
  const fabricColor = makeCanvasTexture(256, (ctx, s) => {
    const img = ctx.createImageData(s, s);
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const weft = Math.sin(x * 1.1) * 0.5 + 0.5;
        const warp = Math.sin(y * 1.1) * 0.5 + 0.5;
        const weave = ((x + y) % 2 === 0 ? weft : warp) * 14;
        const n = fbm(x * 0.08, y * 0.08, 3, 401) * 18;
        const idx = (y * s + x) * 4;
        const v = Math.max(0, Math.min(255, 198 + weave + n - 16));
        img.data[idx] = v;
        img.data[idx + 1] = Math.max(0, v - 5);
        img.data[idx + 2] = Math.max(0, v - 12);
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }, true, 3, 3);

  /* 10. Soft Baked Radial Warm Light Pool / AO Decal Texture (256px) */
  const lightPoolTex = makeCanvasTexture(256, (ctx, s) => {
    const cx = s / 2;
    const g = ctx.createRadialGradient(cx, cx, 0, cx, cx, cx);
    g.addColorStop(0, 'rgba(255, 214, 152, 0.95)');
    g.addColorStop(0.32, 'rgba(255, 178, 92, 0.48)');
    g.addColorStop(0.68, 'rgba(235, 146, 60, 0.14)');
    g.addColorStop(1, 'rgba(235, 146, 60, 0.0)');
    ctx.clearRect(0, 0, s, s);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  }, true, 1, 1);

  return {
    soilColor,
    soilNormal,
    soilBump,
    sandstoneColor,
    sandstoneNormal,
    sandstoneRoughness,
    sandstoneBump,
    timberColor,
    timberNormal,
    timberRoughness,
    timberBump,
    pipeNormal,
    pipeBump,
    gravelColor,
    gravelNormal,
    graniteColor,
    graniteNormal,
    graniteRoughness,
    artworkColor,
    fabricColor,
    lightPoolTex,
    barkColor,
    barkNormal,
    dispose: () => {
      soilColor.dispose();
      soilNormal.dispose();
      sandstoneColor.dispose();
      sandstoneNormal.dispose();
      sandstoneRoughness.dispose();
      timberColor.dispose();
      timberNormal.dispose();
      timberRoughness.dispose();
      pipeNormal.dispose();
      gravelColor.dispose();
      gravelNormal.dispose();
      graniteColor.dispose();
      graniteNormal.dispose();
      graniteRoughness.dispose();
      artworkColor.dispose();
      fabricColor.dispose();
      lightPoolTex.dispose();
      barkColor.dispose();
      barkNormal.dispose();
    },
  };
}
