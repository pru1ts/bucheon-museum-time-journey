import * as THREE from 'three';

const SIZE = 128;
const TAU = 2 * Math.PI;
const cache = new Map();

function fract(value) {
  return value - Math.floor(value);
}

function gridNoise(x, y, columns, rows) {
  const hash = (i, j) => fract(Math.sin(
    ((i % columns + columns) % columns) * 127.1 +
    ((j % rows + rows) % rows) * 311.7 + 17.3
  ) * 43758.5453);
  const gx = x * columns;
  const gy = y * rows;
  const i = Math.floor(gx);
  const j = Math.floor(gy);
  const t = THREE.MathUtils.smoothstep(fract(gx), 0, 1);
  const s = THREE.MathUtils.smoothstep(fract(gy), 0, 1);
  return THREE.MathUtils.lerp(
    THREE.MathUtils.lerp(hash(i, j), hash(i + 1, j), t),
    THREE.MathUtils.lerp(hash(i, j + 1), hash(i + 1, j + 1), t), s
  );
}

function surface(kind, x, y, broad, grain, fine) {
  switch (kind) {
    case 'brick': {
      const row = Math.floor(y * 6);
      const u = fract(x * 3 + (row % 2) * 0.5);
      const v = fract(y * 6);
      const edge = Math.min(u, 1 - u, v, 1 - v) + grain * 0.025;
      const relief = THREE.MathUtils.smoothstep(edge, 0.033, 0.11);
      const brick = gridNoise((Math.floor(x * 3 + row % 2 * 0.5) + 0.5) / 3, (row + 0.5) / 6, 3, 6);
      return [0.49 + relief * (0.23 + brick * 0.24) + fine * 0.09, relief * 0.72 + grain * 0.25];
    }
    case 'wood': {
      const grainLine = Math.sin(TAU * (x * 17 + broad * 0.85 + grain * 0.14));
      const seam = THREE.MathUtils.smoothstep(Math.abs(fract(x * 4) - 0.5), 0.44, 0.5);
      return [0.76 + grainLine * 0.11 + broad * 0.14 - seam * 0.25, 0.5 + grainLine * 0.22 - seam * 0.35];
    }
    case 'tile': {
      const flute = 0.5 + 0.5 * Math.cos(TAU * x * 12);
      const overlap = THREE.MathUtils.smoothstep(fract(y * 4), 0.04, 0.21);
      return [0.51 + flute * 0.22 + overlap * 0.13 + fine * 0.12, flute * 0.65 + overlap * 0.19];
    }
    case 'stamped-clay': {
      const height = 1 - y;
      const row = Math.floor((height - 0.19) * 15);
      const repeatX = fract(x * 15 + (row % 2) * 0.5) - 0.5;
      const repeatY = fract((height - 0.19) * 15) - 0.5;
      const d = Math.hypot(repeatX, repeatY);
      const rings = 1 - THREE.MathUtils.smoothstep(Math.abs(d - 0.27), 0.028, 0.065);
      const dot = 1 - THREE.MathUtils.smoothstep(d, 0.045, 0.098);
      const band = THREE.MathUtils.smoothstep(height, 0.195, 0.224) *
        (1 - THREE.MathUtils.smoothstep(height, 0.405, 0.44));
      const border = 1 - THREE.MathUtils.smoothstep(
        Math.min(Math.abs(height - 0.175), Math.abs(height - 0.453)), 0.004, 0.011);
      const stamp = ((rings * 0.78 + dot * 0.65) * band + border * 0.71) * (0.82 + grain * 0.18);
      return [0.74 + broad * 0.15 + fine * 0.11 - stamp * 0.34,
        0.55 + grain * 0.14 + fine * 0.16 - stamp * 0.43];
    }
    case 'ceramic': {
      const wheel = 0.5 + 0.5 * Math.sin(TAU * (y * 19 + broad * 0.16));
      return [0.64 + broad * 0.24 + grain * 0.10 + wheel * 0.075, wheel * 0.33 + grain * 0.3];
    }
    case 'paper':
      return [0.82 + broad * 0.15 + fine * 0.06, 0.65 * fine + grain * 0.25];
    case 'cloth': {
      const weave = (Math.cos(TAU * 24 * x) * Math.cos(TAU * 24 * y) + 1) * 0.5;
      return [0.78 + weave * 0.13 + broad * 0.09, weave * 0.65 + grain * 0.25];
    }
    case 'stone':
      return [0.58 + broad * 0.23 + grain * 0.17 + fine * 0.12, broad * 0.33 + grain * 0.43 + fine * 0.24];
    case 'paver': {
      const row = Math.floor(y * 3);
      const u = fract(x * 3 + row * 0.33);
      const v = fract(y * 3);
      const gap = Math.min(u, 1 - u, v, 1 - v);
      const relief = THREE.MathUtils.smoothstep(gap + grain * 0.018, 0.018, 0.057);
      const tileTone = gridNoise((Math.floor(x * 3 + row * 0.33) + 0.5) / 3, (row + 0.5) / 3, 3, 3);
      return [0.62 + relief * (0.20 + tileTone * 0.16) + fine * 0.055, relief * 0.7 + fine * 0.14];
    }
    case 'gravel': {
      const pebble = THREE.MathUtils.smoothstep(grain + fine * 0.21, 0.61, 0.94);
      return [0.62 + broad * 0.19 + fine * 0.12 + pebble * 0.19, broad * 0.23 + pebble * 0.68];
    }
    case 'asphalt':
      return [0.64 + broad * 0.11 + fine * 0.22 + grain * 0.075, fine * 0.56 + grain * 0.26];
    case 'concrete':
      return [0.78 + broad * 0.10 + grain * 0.08 + fine * 0.07, grain * 0.25 + fine * 0.4];
    case 'grass':
      return [0.57 + broad * 0.22 + grain * 0.19 + fine * 0.08, grain * 0.43 + fine * 0.34];
    default:
      return [0.66 + broad * 0.17 + grain * 0.13 + fine * 0.12, broad * 0.23 + grain * 0.34 + fine * 0.39];
  }
}

function newCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  return canvas.getContext('2d');
}

function makeTexture(ctx, pixels, colorSpace = THREE.NoColorSpace) {
  ctx.putImageData(pixels, 0, 0);
  const texture = new THREE.CanvasTexture(ctx.canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = colorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function getTextureSet(kind) {
  if (cache.has(kind)) return cache.get(kind);
  const color = newCanvas();
  const relief = newCanvas();
  const colorPixels = color.createImageData(SIZE, SIZE);
  const reliefPixels = relief.createImageData(SIZE, SIZE);
  for (let j = 0; j < SIZE; j++) {
    for (let i = 0; i < SIZE; i++) {
      const x = (i + 0.5) / SIZE;
      const y = (j + 0.5) / SIZE;
      const broad = gridNoise(x, y, 5, 5);
      const grain = gridNoise(x, y, 25, 20);
      const fine = gridNoise(x, y, 83, 79);
      const [shade, height] = surface(kind, x, y, broad, grain, fine);
      const offset = (j * SIZE + i) * 4;
      colorPixels.data.set([255 * shade, 255 * shade, 255 * shade, 255], offset);
      reliefPixels.data.set([height * 255, (0.81 + (1 - height) * 0.19) * 255, height * 255, 255], offset);
    }
  }
  const textures = {
    map: makeTexture(color, colorPixels, THREE.SRGBColorSpace),
    // Three.js reads the red channel for bump and the green channel for roughness.
    detail: makeTexture(relief, reliefPixels),
  };
  cache.set(kind, textures);
  return textures;
}
