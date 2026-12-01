import * as THREE from 'three';
import { surfaceMaterial } from '../graphics/MaterialManager.js';
import { waterMaterial } from '../graphics/shaders/water.js';
import { portalMaterial } from '../graphics/shaders/portal.js';
import { windMesh } from '../graphics/shaders/wind.js';
import {
  fbm2,
  hash2,
  makeLambert,
  orientFacadeOnRail,
  orientOnRail,
  sampleRail,
  setInstanceAt,
} from './utils.js';

export { createApartment, createMuseumBlock, createSchoolBuilding } from './architecture.js';
export { createPeachTree, createZelkova } from './trees.js';

const shared = {
  box: new THREE.BoxGeometry(1, 1, 1),
  sphere: new THREE.SphereGeometry(1, 10, 8),
  cone: new THREE.ConeGeometry(1, 1.6, 8),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 8),
  plane: new THREE.PlaneGeometry(1, 1, 1, 1),
};

export function getSharedGeometries() {
  return shared;
}

/** 레일 양옆 지형 띠(전경/중경/원경). */
export function createTerrainStrip(curve, options) {
  const {
    u0,
    u1,
    sideSign, // -1 left, +1 right
    lateral0,
    lateral1,
    samplesU = 18,
    samplesL = 5,
    heightScale = 2.2,
    baseY = -0.15,
    color = 0x6f8f55,
    noiseScale = 0.35,
    seed = 1,
    surface = 'grass',
    uvScale = 3.4,
    edgeVariation = 0,
  } = options;

  const positions = [];
  const uvs = [];
  const indices = [];
  const cols = samplesL;
  const rows = samplesU;

  for (let iu = 0; iu <= rows; iu++) {
    const tu = iu / rows;
    const u = THREE.MathUtils.lerp(u0, u1, tu);
    const { point, side } = sampleRail(curve, u);
    const unevenEdge = edgeVariation * (fbm2(point.x * 0.19, point.z * 0.19, 3) - 0.46);
    for (let il = 0; il <= cols; il++) {
      const tl = il / cols;
      const lateral = sideSign * THREE.MathUtils.lerp(lateral0, lateral1 + unevenEdge, tl);
      const x = point.x + side.x * lateral;
      const z = point.z + side.z * lateral;
      const n = fbm2(x * noiseScale + seed, z * noiseScale + seed * 1.7, 3);
      const edgeFalloff = Math.sin(tl * Math.PI);
      const h = point.y + baseY + n * heightScale * (0.35 + edgeFalloff * 0.65);
      positions.push(x, h, z);
      uvs.push(x / uvScale, z / uvScale);
    }
  }

  for (let iu = 0; iu < rows; iu++) {
    for (let il = 0; il < cols; il++) {
      const a = iu * (cols + 1) + il;
      const b = a + 1;
      const c = a + (cols + 1);
      const d = c + 1;
      if (sideSign * (lateral1 - lateral0) > 0) indices.push(a, c, b, b, c, d);
      else indices.push(a, b, c, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const mesh = new THREE.Mesh(geo, surfaceMaterial(surface, color));
  mesh.name = 'terrain-strip';
  mesh.userData.terrainSpan = [u0, u1];
  mesh.userData.ground = true;
  mesh.receiveShadow = true;
  return mesh;
}

/** 레일 측면의 강 표면. 양쪽 둑은 별도 지형 메시로 만든다. */
export function createRiverStrip(curve, options) {
  const {
    u0,
    u1,
    sideSign,
    lateral,
    width = 4.5,
    samples = 72,
    color = 0x4a8fb8,
  } = options;

  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const u = THREE.MathUtils.lerp(u0, u1, t);
    const { point, side } = sampleRail(curve, u, {
      point: new THREE.Vector3(),
      tangent: new THREE.Vector3(),
      side: new THREE.Vector3(),
    });
    const mid = point.clone().addScaledVector(side, sideSign * lateral);
    const a = mid.clone().addScaledVector(side, -width * 0.5);
    const b = mid.clone().addScaledVector(side, width * 0.5);
    a.y = point.y - 0.18;
    b.y = point.y - 0.18;
    positions.push(a.x, a.y, a.z, b.x, b.y, b.z);
    uvs.push(0, t * 4, 1, t * 4);
  }

  for (let i = 0; i < samples; i++) {
    const a = i * 2;
    indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const mesh = new THREE.Mesh(geo, waterMaterial(color));
  mesh.name = 'river';
  return mesh;
}

function createMountainGeometry() {
  const positions = [];
  const indices = [];
  const colors = [];
  const slices = 18;
  const rings = 7;
  for (let row = 0; row <= rings; row++) {
    const radius = 0.025 + 0.975 * row / rings;
    for (let col = 0; col < slices; col++) {
      const angle = col / slices * Math.PI * 2;
      const jagged = 0.88 + 0.09 * Math.cos(angle * 3.0) + 0.11 * hash2(col, row);
      const shift = (1 - radius) * 0.31;
      positions.push(
        Math.cos(angle) * radius * jagged + shift,
        Math.pow(1 - radius, 1.38) * (0.95 + (row === 0 ? 0.015 : 0.12) * hash2(col, 36 + row)),
        Math.sin(angle) * radius * jagged * 0.78 - shift,
      );
      const shade = 0.75 + (1 - radius) * 0.13 + hash2(col, row + 9) * 0.12;
      colors.push(shade, shade, shade);
      if (row === rings) continue;
      const a = row * slices + col;
      const b = row * slices + (col + 1) % slices;
      indices.push(a, b, a + slices, b, b + slices, a + slices);
    }
  }
  for (let col = 1; col < slices - 1; col++) indices.push(0, col + 1, col);
  const noiseGeometry = new THREE.BufferGeometry();
  noiseGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  noiseGeometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  noiseGeometry.setIndex(indices);
  noiseGeometry.computeVertexNormals();
  return noiseGeometry;
}

const mountainGeometry = createMountainGeometry();

export function createMountainRidges(curve, options) {
  const {
    u0, u1, sideSign, lateral, count = 8, color = 0x7a8a78,
    heightMin = 10, heightMax = 22, seed = 3,
  } = options;
  const mat = new THREE.MeshLambertMaterial({ color, vertexColors: true });
  const mountains = new THREE.InstancedMesh(mountainGeometry, mat, count);
  mountains.name = 'mountain-ridges';
  mountains.userData.noShadows = true;
  const progress = [];
  mountains.userData.groundInstances = { mode: 'instances', start: u0, end: u1, progress, sink: 0.56 };
  const marker = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const u = THREE.MathUtils.lerp(u0, u1, (i + 0.35) / count);
    progress.push(u);
    const height = THREE.MathUtils.lerp(heightMin, heightMax, hash2(i, seed));
    const width = height * (0.6 + hash2(seed, i) * 0.40);
    const bankOffset = lateral + 5 + hash2(i * 1.3, seed) * 8;
    orientOnRail(marker, curve, u, sideSign * bankOffset, -0.35);
    marker.scale.set(width, height * 0.72, width * 1.35);
    marker.rotateY(hash2(i, seed + 2) * Math.PI);
    marker.updateMatrix();
    mountains.setMatrixAt(i, marker.matrix);
  }
  mountains.instanceMatrix.needsUpdate = true;
  return mountains;
}

export function createBushField(curve, options) {
  const {
    u0,
    u1,
    sideSign,
    lateral0,
    lateral1,
    count = 40,
    colors = [0x4f7a3e, 0x6a8f4c, 0x3d6a38],
    seed = 9,
  } = options;

  const mesh = new THREE.InstancedMesh(shared.sphere, surfaceMaterial('grass', 0xffffff), count);
  mesh.name = 'bushes';
  const progress = [];
  mesh.userData.groundInstances = {
    mode: 'instances', start: u0, end: u1, progress, sink: 0.24, avoidExhibits: true,
  };
  windMesh(mesh, -0.5, 0.85, 0.14);
  const instanceColor = new THREE.Color();

  let n = 0;
  for (let i = 0; i < count; i++) {
    const t = hash2(i, seed);
    const u = THREE.MathUtils.lerp(u0, u1, t);
    progress.push(u);
    const lat = sideSign * THREE.MathUtils.lerp(
      lateral0,
      lateral1,
      hash2(seed + 1, i)
    );
    const s = 0.35 + hash2(i, seed + 4) * 0.7;
    setInstanceAt(mesh, n, curve, u, lat, s * 0.4, s, hash2(i, 2) * Math.PI);
    mesh.setColorAt(n, instanceColor.set(colors[i % colors.length]));
    n += 1;
  }
  mesh.count = n;
  mesh.instanceMatrix.needsUpdate = true;
  mesh.instanceColor.needsUpdate = true;
  return mesh;
}

export function createGrassBorder(curve, u0, u1, sideSign, count) {
  const position = [];
  const color = [];
  for (let i = 0; i < 6; i++) {
    const angle = i * Math.PI / 3;
    const yawX = Math.cos(angle);
    const yawZ = Math.sin(angle);
    const spread = 0.13 + i * 0.035;
    position.push(-yawZ * 0.044, 0, yawX * 0.044,
      yawZ * 0.044, 0, -yawX * 0.044,
      yawX * spread, 0.31 + 0.025 * i, yawZ * spread);
    color.push(0.37, 0.42, 0.29, 0.37, 0.42, 0.29, 0.92, 0.96, 0.62);
  }
  const blades = new THREE.BufferGeometry();
  blades.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  blades.setAttribute('color', new THREE.Float32BufferAttribute(color, 3));
  blades.computeVertexNormals();
  const material = new THREE.MeshLambertMaterial({
    color: 0x8d9f51, vertexColors: true, side: THREE.DoubleSide,
  });
  const grass = new THREE.InstancedMesh(blades, material, count);
  grass.name = 'riverbank-grass';
  windMesh(grass, 0.015, 0.36, 0.17);
  const progress = [];
  grass.userData.groundInstances = {
    mode: 'instances', start: u0, end: u1, progress, sink: 0.025, avoidExhibits: true,
  };
  for (let i = 0; i < count; i++) {
    const u = THREE.MathUtils.lerp(u0, u1, hash2(i, 73));
    progress.push(u);
    const bank = THREE.MathUtils.lerp(3.35, 4.36, hash2(i, 15));
    setInstanceAt(grass, i, curve, u, sideSign * bank, -0.075,
      0.8 + 0.88 * hash2(i, 116), hash2(i, 74) * Math.PI);
  }
  grass.userData.ground = true;
  grass.instanceMatrix.needsUpdate = true;
  return grass;
}

export function createPitHouse(scale = 1, palette = {}) {
  const group = new THREE.Group();
  group.name = 'pit-house';
  group.userData.groundMode = 'foundation';
  const wall = palette.wall ?? 0x8a6a45;
  const roof = palette.roof ?? 0x6e5340;
  const earth = palette.earth ?? 0x5c4a32;

  const mound = new THREE.Mesh(
    new THREE.SphereGeometry(1.1, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.5),
    surfaceMaterial('soil', earth)
  );
  mound.scale.set(1.4 * scale, 0.55 * scale, 1.4 * scale);
  mound.position.y = 0.02;

  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(1.05 * scale, 1.2 * scale, 1.1 * scale, 10),
    surfaceMaterial('wood', wall)
  );
  body.position.y = 0.55 * scale;

  const roofMesh = new THREE.Mesh(
    new THREE.ConeGeometry(1.55 * scale, 1.5 * scale, 10),
    surfaceMaterial('cloth', roof)
  );
  roofMesh.position.y = 1.45 * scale;

  const door = new THREE.Mesh(
    new THREE.BoxGeometry(0.55 * scale, 0.85 * scale, 0.12 * scale),
    makeLambert(0x2a2218)
  );
  door.position.set(0, 0.45 * scale, 1.15 * scale);

  group.add(mound, body, roofMesh, door);
  group.traverse((o) => {
    if (o.isMesh && o.material) {
      o.material.userData.envFade = true;
      o.material.userData.baseOpacity = 1;
    }
  });
  return group;
}

export function createDolmen(scale = 1) {
  const g = new THREE.Group();
  g.userData.groundMode = 'foundation';
  const stone = surfaceMaterial('stone', 0x8e9590);
  stone.userData.envFade = true;
  stone.userData.baseOpacity = 1;
  const legA = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.1, 0.35), stone);
  const legB = legA.clone();
  legA.position.set(-0.55, 0.55, 0);
  legB.position.set(0.55, 0.55, 0);
  const cap = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.28, 1.1), stone);
  cap.position.y = 1.2;
  g.add(legA, legB, cap);
  g.scale.setScalar(scale);
  return g;
}

export function createFieldPatches(curve, options) {
  const {
    u0,
    u1,
    sideSign,
    lateral,
    count = 6,
    color = 0xc2a85a,
    seed = 11,
  } = options;
  const group = new THREE.Group();
  const geo = new THREE.PlaneGeometry(3.2, 2.2, 3, 3);
  geo.rotateX(-Math.PI / 2);
  const mat = surfaceMaterial('soil', color);
  mat.userData.envFade = true;
  mat.userData.baseOpacity = 1;

  for (let i = 0; i < count; i++) {
    const t = (i + 0.2) / count;
    const u = THREE.MathUtils.lerp(u0, u1, t);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.userData.groundMode = 'patch';
    const lat = sideSign * (lateral + (hash2(i, seed) - 0.5) * 2.5);
    orientOnRail(mesh, curve, u, lat, 0.05);
    mesh.scale.set(0.8 + hash2(seed, i) * 0.6, 1, 0.7 + hash2(i, 4) * 0.5);
    group.add(mesh);
  }
  return group;
}

function sweepAlongRail(curve, start, end, profile, material) {
  const samples = 20;
  const columns = profile.length;
  const positions = [];
  const uv = [];
  const indices = [];
  for (let i = 0; i <= samples; i++) {
    const u = THREE.MathUtils.lerp(start, end, i / samples);
    const { point, side } = sampleRail(curve, u);
    for (let j = 0; j < columns; j++) {
      const [x, y] = profile[j];
      positions.push(point.x + side.x * x, point.y + y, point.z + side.z * x);
      uv.push(j / (columns - 1), i / samples * 4);
      if (i === samples || j === columns - 1) continue;
      const a = i * columns + j;
      const b = a + columns;
      indices.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return new THREE.Mesh(geometry, material);
}

export function createRailPassage(curve, mid, { length = 15, width, height, style, palette = {} }) {
  const hut = style === 'hut';
  const half = width * 0.5;
  const halfSpan = length / (2 * curve.getLength());
  const start = Math.max(0, mid - halfSpan);
  const end = Math.min(1, mid + halfSpan);
  const group = new THREE.Group();
  group.name = hut ? 'transition-hut' : 'transition-corridor';
  const wall = surfaceMaterial('wood', palette.wall ?? 0x5a4332, THREE.DoubleSide);
  const roof = surfaceMaterial(hut ? 'tile' : 'wood', palette.roof ?? 0x3f2e22, THREE.DoubleSide);
  const floor = surfaceMaterial('wood', palette.dark ?? 0x1a140f, THREE.DoubleSide);
  for (const sign of [-1, 1]) {
    const wallMesh = sweepAlongRail(curve, start, end, [[sign * half, 0.02], [sign * half, height]], wall);
    wallMesh.name = sign < 0 ? 'left-wall' : 'right-wall';
    group.add(wallMesh);
  }

  const floorMesh = sweepAlongRail(curve, start, end, [[-half, 0.08], [half, 0.08]], floor);
  floorMesh.name = 'passage-floor';
  floorMesh.userData.ground = true;
  group.add(floorMesh);

  const roofProfile = hut ? Array.from({ length: 9 }, (_, i) => {
    const x = i / 4 - 1;
    return [x * half, height + 0.83 * (1 - x * x)];
  }) : [[-half - 0.26, height], [half + 0.26, height]];
  const roofMesh = sweepAlongRail(curve, start, end, roofProfile, roof);
  roofMesh.name = 'passage-roof';
  group.add(roofMesh);

  if (hut) {
    const frame = surfaceMaterial('wood', 0x4a3528);
    const postGeometry = new THREE.BoxGeometry(0.32, height, 0.35);
    const beamGeometry = new THREE.BoxGeometry(width, 0.32, 0.35);
    for (const u of [start, end]) {
      for (const sign of [-1, 1]) {
        const post = new THREE.Mesh(postGeometry, frame);
        orientOnRail(post, curve, u, sign * (half - 0.18), height * 0.5);
        group.add(post);
      }
      const beam = new THREE.Mesh(beamGeometry, frame);
      orientOnRail(beam, curve, u, 0, height - 0.12);
      group.add(beam);
    }
  }
  return group;
}

export function createParkBalustrade(curve, start, end) {
  const group = new THREE.Group();
  group.name = 'park-ramp-handrails';
  const metal = surfaceMaterial('concrete', 0x525d55, THREE.DoubleSide);
  const postsPerSide = 18;
  const posts = new THREE.InstancedMesh(shared.box, metal, postsPerSide * 2);
  const marker = new THREE.Object3D();
  let index = 0;
  for (const sign of [-1, 1]) {
    const side = sign * 3.00;
    for (const y of [0.34, 0.77]) {
      const bar = sweepAlongRail(curve, start, end,
        [[side, y - 0.036], [side, y + 0.036]], metal);
      bar.name = 'guard-bar';
      group.add(bar);
    }
    for (let i = 0; i < postsPerSide; i++) {
      const u = THREE.MathUtils.lerp(start, end, i / (postsPerSide - 1));
      orientFacadeOnRail(marker, curve, u, side, 0.27);
      marker.scale.set(0.106, 1.05, 0.106);
      marker.updateMatrix();
      posts.setMatrixAt(index++, marker.matrix);
    }
  }
  posts.name = 'guard-posts';
  posts.instanceMatrix.needsUpdate = true;
  group.add(posts);
  return group;
}

export function createLobbyHall(curve, u0, u1) {
  const g = new THREE.Group();
  g.name = 'lobby';
  const wallMat = surfaceMaterial('concrete', 0xe8eef5);
  wallMat.userData.envFade = true;
  wallMat.userData.baseOpacity = 1;
  const floorMat = surfaceMaterial('stone', 0xc5d0dc);
  floorMat.userData.envFade = true;
  floorMat.userData.baseOpacity = 1;

  const samples = 10;
  for (let i = 0; i < samples; i++) {
    const t = i / (samples - 1);
    const u = THREE.MathUtils.lerp(u0, u1, t);
    for (const sign of [-1, 1]) {
      const wall = new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 5.5, 3.2),
        wallMat
      );
      orientOnRail(wall, curve, u, sign * 5.2, 0);
      wall.position.y += 2.75;
      g.add(wall);
    }
    const floor = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.15, 3.4), floorMat);
    orientOnRail(floor, curve, u, 0, 0);
    floor.userData.ground = true;
    g.add(floor);
    if (i % 4 === 1) {
      const downlight = new THREE.PointLight(0xffe6cb, 14, 12, 2);
      orientOnRail(downlight, curve, u, i === 5 ? -1.8 : 1.8, 4.2);
      g.add(downlight);
    }
  }

  // 기둥 열
  const colMat = surfaceMaterial('concrete', 0xdde5ee);
  colMat.userData.envFade = true;
  colMat.userData.baseOpacity = 1;
  for (let i = 0; i < 6; i++) {
    const u = THREE.MathUtils.lerp(u0, u1, (i + 0.5) / 6);
    for (const sign of [-1, 1]) {
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.32, 5.2, 8),
        colMat
      );
      orientOnRail(col, curve, u, sign * 3.4, 0);
      col.position.y += 2.6;
      g.add(col);
    }
  }
  return g;
}

export function createTimePortal(curve, u) {
  const g = new THREE.Group();
  g.name = 'time-portal';
  const mat = surfaceMaterial('stone', 0xf4f7fb);
  const glow = portalMaterial();

  const post = 0.48;
  const width = 6.4;
  const height = 7.6;
  const left = new THREE.Mesh(new THREE.BoxGeometry(post, height + 0.30, 0.55), mat);
  left.position.set(-width / 2, (height - 0.30) / 2, 0);
  const right = left.clone();
  right.position.x = width / 2;
  const top = new THREE.Mesh(new THREE.BoxGeometry(width + post, post, 0.55), mat);
  top.position.set(0, height, 0);
  const sill = new THREE.Mesh(new THREE.BoxGeometry(width + post, 0.06, 0.7), mat);
  sill.position.set(0, -0.28, 0);
  const veil = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 0.4, height - 0.8),
    glow
  );
  veil.position.set(0, height * 0.48, 0.05);
  g.userData.portalEnergy = glow.uniforms.energy;

  g.add(left, right, top, sill, veil);
  orientOnRail(g, curve, u, 0, 0);
  return g;
}

export function createBurialHill(curve, u, sideSign, lateral) {
  const g = new THREE.Group();
  g.userData.groundMode = 'rest';
  const hill = new THREE.Mesh(
    new THREE.SphereGeometry(4.5, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5),
    makeLambert(0x6d7a58)
  );
  hill.material.userData.envFade = true;
  hill.material.userData.baseOpacity = 1;
  hill.scale.set(1.4, 0.7, 1.1);
  hill.position.y = 0.05;

  const tomb = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 0.7, 1.3),
    surfaceMaterial('stone', 0x8a9096)
  );
  tomb.material.userData.envFade = true;
  tomb.material.userData.baseOpacity = 1;
  tomb.position.set(0.4, 1.3, 0.2);

  g.add(hill, tomb);
  orientOnRail(g, curve, u, sideSign * lateral, 0);
  return g;
}

export function createWorkshopShed(curve, u, sideSign, lateral) {
  const g = new THREE.Group();
  g.userData.groundMode = 'foundation';
  const mat = surfaceMaterial('wood', 0x9a7a55);
  const body = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.4, 3.2), mat);
  body.position.y = 1.2;
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(3.2, 1.4, 4),
    surfaceMaterial('wood', 0x6a4e38)
  );
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 2.9;
  g.add(body, roof);
  orientOnRail(g, curve, u, sideSign * lateral, 0);
  return g;
}

export function createHanok(scale = 1, palette = {}) {
  const g = new THREE.Group();
  g.userData.groundMode = 'foundation';
  const wall = surfaceMaterial('concrete', palette.wall ?? 0xf0e6d4);
  const wood = surfaceMaterial('wood', palette.wood ?? 0x6b4423);
  const roof = surfaceMaterial('tile', palette.roof ?? 0x3d3a36, THREE.DoubleSide);
  const base = new THREE.Mesh(new THREE.BoxGeometry(5.5 * scale, 2.4 * scale, 4.2 * scale), wall);
  base.position.y = 1.2 * scale;
  const posts = [];
  for (const x of [-2.2, 2.2]) {
    for (const z of [-1.6, 1.6]) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.25 * scale, 2.6 * scale, 0.25 * scale), wood);
      p.position.set(x * scale, 1.3 * scale, z * scale);
      posts.push(p);
    }
  }
  // Curved tile slopes meet at the ridge and curl upward at the eaves.
  const positions = [];
  const uvs = [];
  const indices = [];
  const columns = 18;
  const rows = 10;
  for (let row = 0; row <= rows; row++) {
    const z = row / rows * 2 - 1;
    const slope = 1 - Math.pow(Math.abs(z), 0.49);
    for (let col = 0; col <= columns; col++) {
      const x = col / columns * 2 - 1;
      positions.push(x * 3.2 * scale,
        (2.69 + slope * 0.91 + Math.pow(Math.abs(x), 4) * 0.16) * scale, z * 2.5 * scale);
      uvs.push(col / columns, row / rows * 2);
      if (row === rows || col === columns) continue;
      const a = row * (columns + 1) + col;
      indices.push(a, a + columns + 1, a + 1, a + 1, a + columns + 1, a + columns + 2);
    }
  }
  const roofGeometry = new THREE.BufferGeometry();
  roofGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  roofGeometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  roofGeometry.setIndex(indices);
  roofGeometry.computeVertexNormals();
  const roofMesh = new THREE.Mesh(roofGeometry, roof);
  const fascia = new THREE.Mesh(new THREE.BoxGeometry(6.18 * scale, 0.34 * scale, 4.96 * scale), wood);
  fascia.position.y = 2.55 * scale;
  const gable = new THREE.Shape();
  gable.moveTo(-2.48 * scale, 2.66 * scale);
  for (let row = 0; row <= rows; row++) {
    const z = row / rows * 2 - 1;
    gable.lineTo(z * 2.49 * scale, (2.81 + (1 - Math.pow(Math.abs(z), 0.49)) * 0.91) * scale);
  }
  gable.lineTo(2.48 * scale, 2.66 * scale);
  gable.closePath();
  const gableGeometry = new THREE.ShapeGeometry(gable);
  const endboards = [];
  for (const side of [-1, 1]) {
    const board = new THREE.Mesh(gableGeometry, wood);
    board.rotation.y = side * Math.PI / 2;
    board.position.x = side * 3.03 * scale;
    endboards.push(board);
  }
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(6.6 * scale, 0.25 * scale, 0.4 * scale), roof);
  ridge.position.y = 3.62 * scale;
  g.add(base, ...posts, fascia, ...endboards, roofMesh, ridge);
  return g;
}

export function createTentClassroom(scale = 1) {
  const g = new THREE.Group();
  g.name = 'canvas-classroom';
  g.userData.groundMode = 'foundation';
  const canvas = surfaceMaterial('cloth', 0xc6b79a, THREE.DoubleSide);
  const pole = surfaceMaterial('wood', 0x63513b);
  const ridge = 3.25;
  const eave = 0.68;
  const halfWidth = 2.72;
  const length = 4.62;
  const slope = Math.atan2(ridge - eave, halfWidth);
  for (const side of [-1, 1]) {
    const fabric = new THREE.PlaneGeometry(Math.hypot(ridge - eave, halfWidth), length, 7, 9);
    fabric.rotateX(-Math.PI / 2);
    fabric.rotateZ(-side * slope);
    fabric.translate(side * halfWidth / 2, (ridge + eave) / 2, 0);
    const cloth = new THREE.Mesh(fabric, canvas);
    cloth.name = 'canvas-roof';
    windMesh(cloth, eave, ridge, 0.105);
    g.add(cloth);

    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.068, ridge, 7), pole);
    mast.position.set(0, ridge * 0.5, side * (length * 0.47));
    g.add(mast);
  }

  const wall = new THREE.Shape();
  wall.moveTo(-halfWidth, eave);
  wall.lineTo(0, ridge);
  wall.lineTo(halfWidth, eave);
  wall.lineTo(halfWidth, 0.18);
  wall.lineTo(-halfWidth, 0.18);
  wall.closePath();
  const back = new THREE.Mesh(new THREE.ShapeGeometry(wall, 1), canvas);
  back.position.z = -length * 0.49;
  g.add(back);

  const roofBar = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.11, length + 0.18), pole);
  roofBar.position.y = ridge - 0.09;
  g.add(roofBar);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(5.22, 0.11, 4.26), surfaceMaterial('wood', 0x9b8464));
  deck.position.y = 0.035;
  deck.userData.ground = true;
  g.add(deck);

  const seats = new THREE.InstancedMesh(shared.box, pole, 12);
  const marker = new THREE.Object3D();
  let index = 0;
  for (const z of [-1.15, 0.20, 1.48]) {
    for (const side of [-1, 1]) {
      const x = side * 1.07;
      marker.position.set(x, 0.46, z);
      marker.scale.set(1.45, 0.13, 0.36);
      marker.updateMatrix();
      seats.setMatrixAt(index++, marker.matrix);
      marker.position.y = 0.21;
      marker.scale.set(0.93, 0.39, 0.11);
      marker.updateMatrix();
      seats.setMatrixAt(index++, marker.matrix);
    }
  }
  seats.name = 'classroom-benches';
  seats.instanceMatrix.needsUpdate = true;
  g.add(seats);
  g.scale.setScalar(scale);
  return g;
}

export function createChimneyStack(scale = 1) {
  const g = new THREE.Group();
  g.userData.groundMode = 'foundation';
  const stack = new THREE.Mesh(
    new THREE.CylinderGeometry(0.7 * scale, 0.95 * scale, 10 * scale, 8),
    surfaceMaterial('brick', 0x7a6a5a)
  );
  stack.position.y = 5 * scale;
  const top = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95 * scale, 0.7 * scale, 0.6 * scale, 8),
    surfaceMaterial('brick', 0x4a4038)
  );
  top.position.y = 10.2 * scale;
  g.add(stack, top);
  return g;
}

export function createOnggiJar(scale = 1, color = 0xc18453) {
  const profile = [
    [0.18, 0.01], [0.30, 0.01], [0.34, 0.06], [0.36, 0.15], [0.43, 0.24],
    [0.50, 0.38], [0.52, 0.52], [0.50, 0.66], [0.45, 0.80], [0.37, 0.91],
    [0.31, 0.97], [0.31, 1.06], [0.35, 1.08], [0.35, 1.12], [0.28, 1.12],
    [0.27, 1.06], [0.27, 0.98], [0.34, 0.87], [0.41, 0.73], [0.45, 0.58],
    [0.45, 0.42], [0.39, 0.27], [0.29, 0.14], [0.16, 0.09], [0.001, 0.09],
  ].map(([r, y]) => new THREE.Vector2(r * scale, y * scale));
  const jar = new THREE.Mesh(new THREE.LatheGeometry(profile, 30), surfaceMaterial('ceramic', color));
  return jar;
}

const displayGlass = new THREE.MeshPhysicalMaterial({
  color: 0xd5e9ed, roughness: 0.18, metalness: 0.12, clearcoat: 1,
  transparent: true, opacity: 0.16, depthWrite: false,
});

export function createDisplayCase(scale = 1, type = 'ceramic') {
  const g = new THREE.Group();
  g.name = 'museum-vitrine';
  g.userData.groundMode = 'foundation';
  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.92, 1.23), surfaceMaterial('wood', 0x786353));
  cabinet.position.y = 0.46;
  const deck = new THREE.Mesh(new THREE.BoxGeometry(2.10, 0.095, 1.16), surfaceMaterial('paver', 0xf4e6ce));
  deck.position.y = 0.95;
  const glass = new THREE.Mesh(new THREE.BoxGeometry(2.00, 1.02, 1.08), displayGlass);
  glass.position.y = 1.48;
  const frameMaterial = surfaceMaterial('wood', 0x4c4440);
  const uprights = new THREE.InstancedMesh(shared.box, frameMaterial, 4);
  const marker = new THREE.Object3D();
  let index = 0;
  for (const x of [-1.0, 1.0]) {
    for (const z of [-0.54, 0.54]) {
      marker.position.set(x, 1.47, z);
      marker.scale.set(0.055, 1.03, 0.055);
      marker.updateMatrix();
      uprights.setMatrixAt(index++, marker.matrix);
    }
  }
  uprights.instanceMatrix.needsUpdate = true;
  const coping = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.07, 1.12), frameMaterial);
  coping.position.y = 2.02;
  g.add(cabinet, deck, glass, uprights, coping);

  let item;
  if (type === 'ceramic') {
    item = createOnggiJar(0.66, 0xe1e5dc);
  } else if (type === 'stone') {
    item = new THREE.Mesh(new THREE.DodecahedronGeometry(0.37, 1), surfaceMaterial('stone', 0x747b71));
    item.scale.set(1.3, 0.7, 0.71);
    item.rotation.y = 0.38;
    item.position.y = 0.26;
  } else {
    item = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.07, 0.61), surfaceMaterial('paper', 0xd5bd95));
    item.rotation.x = -0.25;
    item.position.y = 0.14;
  }
  item.position.y += 1.00;
  g.add(item);
  g.scale.setScalar(scale);
  return g;
}
