import * as THREE from 'three';
import { getTextureSet } from './TextureManager.js';

const properties = {
  soil: [0.94, 0.09],
  gravel: [0.96, 0.06],
  paver: [0.81, 0.058],
  asphalt: [0.93, 0.033],
  grass: [0.98, 0.093],
  wood: [0.78, 0.043],
  brick: [0.9, 0.072],
  tile: [0.73, 0.06],
  stone: [0.87, 0.09],
  paper: [0.96, 0.018],
  concrete: [0.87, 0.042],
  cloth: [0.98, 0.022],
  ceramic: [0.36, 0.035],
  'stamped-clay': [0.76, 0.086],
};
const surfaces = new Map();
let useBump = true;

export function configureSurfaceDetail(enabled) {
  useBump = enabled;
}

export function surfaceMaterial(kind, color, side = THREE.FrontSide) {
  const key = `${kind}:${color}:${side}`;
  if (surfaces.has(key)) return surfaces.get(key);
  const { map, detail } = getTextureSet(kind);
  const [roughness, bumpScale] = properties[kind];
  const options = {
    color, side, map, bumpMap: useBump ? detail : null, roughnessMap: detail, bumpScale, roughness,
    metalness: kind === 'ceramic' ? 0.04 : 0,
  };
  if (kind === 'stamped-clay') {
    options.emissive = 0xcbd8cc;
    options.emissiveMap = map;
    options.emissiveIntensity = 0.18;
  }
  const material = kind === 'ceramic'
    ? new THREE.MeshPhysicalMaterial({ ...options, clearcoat: 0.68, clearcoatRoughness: 0.32 })
    : new THREE.MeshStandardMaterial(options);
  material.name = kind;
  surfaces.set(key, material);
  return material;
}
