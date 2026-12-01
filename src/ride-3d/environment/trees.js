import * as THREE from 'three';
import { surfaceMaterial } from '../graphics/MaterialManager.js';
import { windMesh } from '../graphics/shaders/wind.js';
import { fbm2, hash2 } from './utils.js';

const branchGeometry = new THREE.CylinderGeometry(0.57, 1, 1, 7);
const leafGeometry = new THREE.SphereGeometry(1, 12, 8);
const positions = leafGeometry.attributes.position;
for (let i = 0; i < positions.count; i++) {
  const x = positions.getX(i);
  const y = positions.getY(i);
  const z = positions.getZ(i);
  const radius = 0.84 + fbm2(x * 2.1 + y, z * 2.1 - y, 3) * 0.38;
  positions.setXYZ(i, x * radius, y * radius, z * radius);
}
leafGeometry.computeVertexNormals();

const vertical = new THREE.Vector3(0, 1, 0);
const marker = new THREE.Object3D();
const delta = new THREE.Vector3();
const start = new THREE.Vector3();
const end = new THREE.Vector3();
const tint = new THREE.Color();

function branch(mesh, index, from, to, radius) {
  start.set(...from);
  end.set(...to);
  delta.subVectors(end, start);
  marker.position.copy(start).lerp(end, 0.5);
  marker.scale.set(radius, delta.length(), radius);
  marker.quaternion.setFromUnitVectors(vertical, delta.normalize());
  marker.updateMatrix();
  mesh.setMatrixAt(index, marker.matrix);
}

function foliage(mesh, index, x, y, z, radius, palette) {
  marker.position.set(x, y, z);
  marker.scale.set(radius * 1.16, radius * (0.72 + hash2(index, 48) * 0.32), radius);
  marker.rotation.set(0.12, index * 2.4, hash2(index, 4) * 0.22);
  marker.updateMatrix();
  mesh.setMatrixAt(index, marker.matrix);
  mesh.setColorAt(index, tint.set(palette[Math.floor(hash2(index, 32) * palette.length)]));
}

const peach = {
  height: 2.3, reach: 1.48, radius: 0.22, crown: 0.81, seed: 42, bark: 0x674737,
  colors: [0xc58493, 0xeaacb8, 0xf5c5c9, 0xf4d4ce, 0xc58b89, 0xe4a1ab],
};
const zelkova = {
  height: 4.8, reach: 2.52, radius: 0.55, crown: 1.43, seed: 61, bark: 0x624d38,
  colors: [0x506946, 0x759353, 0x8d9e56, 0x657d47, 0xb2a66d, 0x829b5c],
};

function tree(scale, { height, reach, radius, crown, seed, bark, colors }) {
  const group = new THREE.Group();
  group.userData.groundMode = 'rest';
  const limbs = 6;
  const wood = new THREE.InstancedMesh(branchGeometry, surfaceMaterial('wood', bark), 1 + limbs * 2);
  const leaves = new THREE.InstancedMesh(leafGeometry, surfaceMaterial('grass', 0xf3f2ed), 1 + limbs * 3);
  wood.name = 'trunk-and-branches';
  leaves.name = 'foliage';
  branch(wood, 0, [0, 0, 0], [0.12, height * 0.99, 0.10], radius);
  foliage(leaves, 0, 0, height * 1.2, 0, crown * 1.20, colors);

  for (let i = 0; i < limbs; i++) {
    const angle = i * 2.39996 + hash2(seed, i) * 0.38;
    const reachScale = 0.72 + hash2(i, seed) * 0.43;
    const x = Math.cos(angle) * reach * reachScale;
    const z = Math.sin(angle) * reach * reachScale;
    const y = height * (0.87 + hash2(i, seed + 9) * 0.29);
    branch(wood, 1 + i * 2, [0, height * (0.43 + i * 0.05), 0], [x * 0.68, y * 0.92, z * 0.68], radius * 0.48);
    branch(wood, 2 + i * 2, [x * 0.68, y * 0.92, z * 0.68], [x * 1.04, y, z * 1.04], radius * 0.30);
    foliage(leaves, 1 + i * 3, x * 0.87, y + crown * 0.24, z * 0.87, crown, colors);
    foliage(leaves, 2 + i * 3, x * 1.10, y + crown * 0.40, z * 0.86, crown * 0.57, colors);
    foliage(leaves, 3 + i * 3, x * 0.66, y + crown * 0.83, z * 0.67, crown * 0.61, colors);
  }

  wood.instanceMatrix.needsUpdate = true;
  leaves.instanceMatrix.needsUpdate = true;
  leaves.instanceColor.needsUpdate = true;
  windMesh(leaves, -0.72, 0.68, 0.16);
  group.scale.setScalar(scale);
  group.add(wood, leaves);
  return group;
}

export function createPeachTree(scale = 1) {
  return tree(scale, peach);
}

export function createZelkova(scale = 1) {
  return tree(scale, zelkova);
}
