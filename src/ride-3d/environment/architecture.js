import * as THREE from 'three';
import { surfaceMaterial } from '../graphics/MaterialManager.js';

const unitBox = new THREE.BoxGeometry(1, 1, 1);
const marker = new THREE.Object3D();
const glass = new THREE.MeshPhysicalMaterial({
  color: 0xc4dee5, roughness: 0.23, metalness: 0.22,
  clearcoat: 0.6, emissive: 0x28454e, emissiveIntensity: 0.29,
});
const windowMetal = new THREE.MeshStandardMaterial({ color: 0x384b50, metalness: 0.40, roughness: 0.42 });

function box(group, label, material, x, y, z, width, height, depth) {
  const mesh = new THREE.Mesh(unitBox, material);
  mesh.name = label;
  mesh.position.set(x, y, z);
  mesh.scale.set(width, height, depth);
  group.add(mesh);
  return mesh;
}

function details(group, name, material, boxes) {
  const mesh = new THREE.InstancedMesh(unitBox, material, boxes.length);
  mesh.name = name;
  const tint = new THREE.Color();
  for (let i = 0; i < boxes.length; i++) {
    const [x, y, z, width, height, depth, color] = boxes[i];
    marker.position.set(x, y, z);
    marker.scale.set(width, height, depth);
    marker.updateMatrix();
    mesh.setMatrixAt(i, marker.matrix);
    if (color !== undefined) mesh.setColorAt(i, tint.set(color));
  }
  mesh.instanceMatrix.needsUpdate = true;
  group.add(mesh);
}

function masonry(group, name, material, width, height, depth, tileWidth, tileHeight) {
  const geometry = new THREE.BoxGeometry(width, height, depth);
  const uv = geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    const face = Math.floor(i / 4);
    const faceWidth = face < 2 ? depth : width;
    uv.setXY(i, uv.getX(i) * faceWidth / tileWidth, uv.getY(i) * (face === 2 || face === 3 ? depth : height) / tileHeight);
  }
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = name;
  mesh.position.y = height * 0.5;
  group.add(mesh);
}

export function createMuseumBlock(width, height, depth, color) {
  const g = new THREE.Group();
  g.name = 'museum-facade';
  g.userData.groundMode = 'foundation';
  const stone = surfaceMaterial('paver', color);
  const roof = surfaceMaterial('concrete', 0xdce1dc);
  const front = depth * 0.5;
  masonry(g, 'limestone-walls', stone, width, height, depth, 4.5, 2.7);
  box(g, 'roof-coping', roof, 0, height + 0.06, 0, width + 0.32, 0.32, depth + 0.30);

  const bays = Math.max(4, Math.round(width / 2.15));
  const pitch = width * 0.88 / bays;
  const panels = [];
  const fins = [];
  for (let i = 0; i < bays; i++) {
    const x = (i - (bays - 1) * 0.5) * pitch;
    panels.push([x, height * 0.59, front + 0.03, pitch * 0.95, height * 0.62, 0.10,
      [0x77a6b4, 0x91bac0, 0x5d8fa2, 0x85b5c4][i % 4]]);
    fins.push([x - pitch * 0.48, height * 0.59, front + 0.12, 0.11, height * 0.63, 0.25]);
  }
  fins.push([(bays * 0.5 - 0.02) * pitch, height * 0.59, front + 0.12, 0.11, height * 0.63, 0.25]);
  details(g, 'glazing', glass, panels);
  details(g, 'window-mullions', windowMetal, fins);
  box(g, 'glazing-transom', windowMetal, 0, height * 0.59, front + 0.10, width * 0.89, 0.10, 0.13);
  box(g, 'entrance-doors', glass, 0, height * 0.19, front + 0.12, width * 0.24, height * 0.36, 0.18);
  box(g, 'entrance-canopy', windowMetal, 0, height * 0.42, front + 0.81, width * 0.39, 0.16, 1.65);
  box(g, 'threshold', stone, 0, 0.16, front + 0.58, width * 0.36, 0.33, 1.16);
  return g;
}

export function createSchoolBuilding(scale = 1) {
  const g = new THREE.Group();
  g.name = 'brick-school';
  g.userData.groundMode = 'foundation';
  const width = 14;
  const depth = 7;
  const height = 6;
  const front = depth * 0.5;
  const brick = surfaceMaterial('brick', 0xb88363);
  const trim = surfaceMaterial('stone', 0xd8cbb0);
  const roof = surfaceMaterial('tile', 0x55514b);
  const slate = surfaceMaterial('wood', 0x624333);
  masonry(g, 'brick-walls', brick, width, height, depth, 2.8, 1.65);
  box(g, 'stone-plinth', trim, 0, 0.27, 0, width + 0.12, 0.54, depth + 0.12);
  box(g, 'cornice', trim, 0, 5.83, 0, width + 0.23, 0.16, depth + 0.23);
  const roofRise = 1.66;
  const run = 3.92;
  for (const sign of [-1, 1]) {
    const pitch = box(g, 'tile-roof', roof, 0, height + roofRise / 2, run * 0.5 * sign,
      width + 0.70, 0.18, Math.hypot(run, roofRise));
    pitch.rotation.x = sign * Math.atan2(roofRise, run);
  }
  const end = new THREE.Shape();
  end.moveTo(-front, 0);
  end.lineTo(front, 0);
  end.lineTo(0, roofRise);
  end.closePath();
  const gable = new THREE.Mesh(new THREE.ExtrudeGeometry(end, { depth: width, bevelEnabled: false }), brick);
  gable.name = 'brick-gables';
  gable.rotation.y = Math.PI / 2;
  gable.position.set(-width / 2, height - 0.04, 0);
  g.add(gable);
  box(g, 'ridge-cap', roof, 0, height + roofRise, 0, width + 0.78, 0.16, 0.21);

  const glazing = [];
  const openings = [];
  const sills = [];
  for (const x of [-5.4, -3.0, 3.0, 5.4]) {
    for (const y of [1.93, 4.30]) {
      openings.push([x, y, front + 0.04, 1.37, 1.78, 0.13]);
      glazing.push([x, y, front + 0.12, 1.09, 1.48, 0.08, y > 3 ? 0x7a9aa0 : 0x807366]);
      sills.push([x, y - 0.91, front + 0.12, 1.53, 0.12, 0.30]);
    }
  }
  const sash = [];
  for (const [x, y] of glazing) {
    sash.push([x, y, front + 0.18, 0.064, 1.49, 0.07]);
    sash.push([x, y + 0.13, front + 0.18, 1.10, 0.062, 0.07]);
  }
  details(g, 'window-surrounds', trim, openings);
  details(g, 'glazing', glass, glazing);
  details(g, 'window-sills', trim, sills);
  details(g, 'window-sashes', slate, sash);
  box(g, 'school-entrance', slate, 0, 1.46, front + 0.13, 1.65, 2.77, 0.16);
  box(g, 'school-entrance-surround', trim, 0, 2.91, front + 0.18, 2.78, 0.24, 0.40);
  box(g, 'entrance-step', trim, 0, 0.11, front + 0.42, 2.4, 0.21, 0.82);
  g.scale.setScalar(scale);
  return g;
}

export function createApartment(scale = 1, { width = 6, height = 14, depth = 5, color = 0xc4c8ce } = {}) {
  const g = new THREE.Group();
  g.name = 'apartments';
  g.userData.groundMode = 'foundation';
  const body = surfaceMaterial('concrete', color);
  const trim = surfaceMaterial('concrete', 0xaeb7b3);
  const front = depth * 0.5;
  masonry(g, 'apartment-walls', body, width, height, depth, 4, 3);
  box(g, 'roof-coping', trim, 0, height + 0.03, 0, width + 0.23, 0.16, depth + 0.22);
  box(g, 'stairwell', trim, width * 0.24, height + 0.78, -depth * 0.17, width * 0.26, 1.45, depth * 0.39);
  const rows = Math.max(4, Math.floor(height / 2.2));
  const windows = [];
  const ledges = [];
  const panels = [];
  for (let i = 0; i < rows; i++) {
    const y = 0.85 + (i + 0.5) * (height - 1.35) / rows;
    for (let j = 0; j < 3; j++) {
      const x = (j - 1) * width * 0.30;
      windows.push([x, y, front + 0.07, width * 0.23, 0.87, 0.11,
        [0x6d8d94, 0x9fb7be, 0xa29782][(j + i * 2) % 3]]);
    }
    ledges.push([0, y - 0.52, front + 0.19, width * 0.92, 0.11, 0.40]);
    panels.push([width * 0.29, y, front + 0.27, width * 0.23, 0.43, 0.092]);
  }
  details(g, 'window-glazing', glass, windows);
  details(g, 'floor-ledges', trim, ledges);
  details(g, 'balcony-rails', windowMetal, panels);
  g.scale.setScalar(scale);
  return g;
}
