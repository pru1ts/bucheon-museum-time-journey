import * as THREE from 'three';
import { surfaceMaterial } from '../graphics/MaterialManager.js';

const down = new THREE.Vector3(0, -1, 0);
const corners = [[0, 0], [1, 0], [1, 1], [0, 1]];
const skirtFaces = [
  0, 3, 1, 1, 3, 2, // top
  0, 1, 4, 1, 5, 4,
  1, 2, 5, 2, 6, 5,
  2, 3, 6, 3, 7, 6,
  3, 0, 7, 0, 4, 7,
];

export class SceneGrounding {
  constructor(curve) {
    this.curve = curve;
    this.surfaces = [];
    this.pending = [];
    this.exhibits = [];
    this.ray = new THREE.Raycaster();
    this.hits = [];
    this.point = new THREE.Vector3();
    this.reference = new THREE.Vector3();
    this.railPoint = new THREE.Vector3();
    this.instance = new THREE.Matrix4();
    this.worldMatrix = new THREE.Matrix4();
    this.objectBounds = new THREE.Box3();
  }

  register(root) {
    root.updateWorldMatrix(true, true);
    root.traverse((object) => {
      const { terrainSpan, groundMode, railU, groundInstances } = object.userData;
      if (terrainSpan) {
        const bounds = new THREE.Box3().setFromObject(object);
        this.surfaces.push({ object, bounds, span: terrainSpan });
      }
      if (groundInstances) this.pending.push({ object, ...groundInstances });
      else if (groundMode && Number.isFinite(railU)) {
        this.pending.push({ object, start: railU, end: railU, mode: groundMode });
        if (groundMode === 'display') {
          const bounds = this.boundsOf(object);
          const center = bounds.getCenter(new THREE.Vector3());
          const radius = Math.max(0.52, (bounds.max.x - bounds.min.x) * 0.5,
            (bounds.max.z - bounds.min.z) * 0.5) + 0.31;
          this.exhibits.push({ x: center.x, z: center.z, u: railU, radius });
        }
      }
    });
  }

  alignNear(u) {
    this.pending = this.pending.filter((entry) => {
      if (u < entry.start - 0.068 || u > entry.end + 0.068) return true;
      const { object } = entry;
      object.updateWorldMatrix(true, true);
      if (entry.mode === 'instances') this.placeInstances(entry);
      else if (entry.mode === 'patch') this.drapePatch(object, entry.start);
      else if (entry.mode === 'display') this.placeDisplay(object, entry.start);
      else if (entry.mode === 'foundation') this.placeFoundation(object, entry.start);
      else this.placeOnTerrain(object, entry.start);
      object.dispatchEvent({ type: 'groundingaligned' });
      return false;
    });
  }

  elevation(x, z, u, reference) {
    this.ray.set(this.point.set(x, reference + 13, z), down);
    this.ray.far = 27;
    let top = -Infinity;
    for (const { object, bounds, span } of this.surfaces) {
      if (u < span[0] - 0.018 || u > span[1] + 0.018) continue;
      if (x < bounds.min.x || x > bounds.max.x || z < bounds.min.z || z > bounds.max.z) continue;
      if (bounds.max.y <= top) continue;
      this.hits.length = 0;
      object.raycast(this.ray, this.hits);
      for (const hit of this.hits) top = Math.max(top, hit.point.y);
    }
    return Number.isFinite(top) ? top : this.curve.getPointAt(THREE.MathUtils.clamp(u, 0, 1), this.railPoint).y - 0.38;
  }

  placeOnTerrain(object, u) {
    const base = this.boundsOf(object);
    const anchor = object.getWorldPosition(new THREE.Vector3());
    const ground = this.elevation(anchor.x, anchor.z, u, anchor.y);
    this.moveVertically(object, ground - base.min.y - 0.065);
  }

  boundsOf(object) {
    this.objectBounds.makeEmpty();
    const box = new THREE.Box3();
    object.traverse((part) => {
      if (!part.isMesh) return;
      const bounds = meshBounds(part);
      if (bounds) this.objectBounds.union(box.copy(bounds).applyMatrix4(part.matrixWorld));
    });
    return this.objectBounds;
  }

  moveVertically(object, by) {
    object.getWorldPosition(this.reference);
    this.reference.y += by;
    object.position.copy(object.parent.worldToLocal(this.reference));
    object.updateWorldMatrix(false, true);
  }

  footprint(object, widthFactor, depthFactor) {
    const local = new THREE.Box3();
    const inverse = object.matrixWorld.clone().invert();
    const temp = new THREE.Box3();
    const localMatrix = new THREE.Matrix4();
    object.traverse((part) => {
      if (!part.isMesh) return;
      const bounds = meshBounds(part);
      if (bounds) local.union(temp.copy(bounds).applyMatrix4(localMatrix.multiplyMatrices(inverse, part.matrixWorld)));
    });
    const center = local.getCenter(new THREE.Vector3());
    const halfW = (local.max.x - local.min.x) * 0.5 * widthFactor;
    const halfD = (local.max.z - local.min.z) * 0.5 * depthFactor;
    return corners.map(([x, z]) => object.localToWorld(new THREE.Vector3(
      center.x + (2 * x - 1) * halfW, local.min.y, center.z + (2 * z - 1) * halfD
    )));
  }

  placeFoundation(object, u) {
    const forward = object.getWorldDirection(new THREE.Vector3());
    if (forward.x * forward.x + forward.z * forward.z > 0.00001) {
      object.rotation.set(0, Math.atan2(forward.x, forward.z), 0);
      object.updateWorldMatrix(false, true);
    }
    const footprint = this.footprint(object, 0.82, 0.84);
    const reference = object.getWorldPosition(new THREE.Vector3());
    const levels = footprint.map(({ x, z }) => this.elevation(x, z, u, reference.y));
    levels.push(this.elevation(reference.x, reference.z, u, reference.y));
    const base = Math.max(...levels) - 0.035;
    this.moveVertically(object, base - footprint[0].y);

    // A low stone skirt follows the slope underneath a level building.
    if (base - Math.min(...levels) < 0.095) return;
    const positions = [];
    const uv = [];
    const inverse = object.parent.matrixWorld.clone().invert();
    for (let ring = 0; ring < 2; ring++) {
      for (const [i, corner] of footprint.entries()) {
        const y = ring === 0 ? base + 0.07 : levels[i] - 0.11;
        const local = new THREE.Vector3(corner.x, y, corner.z).applyMatrix4(inverse);
        positions.push(local.x, local.y, local.z);
        uv.push((i % 2) * 1.6, y * 0.86);
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geometry.setIndex(skirtFaces);
    geometry.computeVertexNormals();
    addSupport(object, geometry, surfaceMaterial('stone', 0x796d59, THREE.DoubleSide), 'stone-footing');
  }

  placeDisplay(object, u) {
    const bounds = this.boundsOf(object);
    const center = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3());
    const ground = this.elevation(center.x, center.z, u, center.y);
    const top = ground + Math.max(0.60, Math.min(1.05, bounds.min.y - ground));
    const width = Math.max(0.64, size.x + 0.22);
    const depth = Math.max(0.64, size.z + 0.22);
    const halfW = width / 2;
    const halfD = depth / 2;
    const floor = Math.min(ground, ...corners.map(([x, z]) => this.elevation(
      center.x + (2 * x - 1) * halfW, center.z + (2 * z - 1) * halfD, u, center.y
    ))) - 0.06;
    const bodyHeight = top - floor - 0.10;
    const body = addSupport(object, new THREE.BoxGeometry(width * 0.85, bodyHeight, depth * 0.86),
      surfaceMaterial('wood', 0x675647), 'exhibit-plinth');
    body.position.copy(body.parent.worldToLocal(new THREE.Vector3(center.x, floor + bodyHeight / 2, center.z)));
    const cap = addSupport(object, new THREE.BoxGeometry(width, 0.10, depth),
      surfaceMaterial('stone', 0x9a8a73), 'exhibit-top');
    cap.position.copy(cap.parent.worldToLocal(new THREE.Vector3(center.x, top - 0.05, center.z)));
    this.moveVertically(object, top - bounds.min.y + 0.007);
  }

  placeInstances({ object, progress, sink, start, end, avoidExhibits }) {
    const inverse = object.matrixWorld.clone().invert();
    const sample = new THREE.Vector3();
    const color = new THREE.Color();
    const instanceBounds = new THREE.Box3();
    const bounds = meshBounds(object, false);
    let visibleCount = 0;
    for (let i = 0; i < object.count; i++) {
      object.getMatrixAt(i, this.instance);
      this.worldMatrix.multiplyMatrices(object.matrixWorld, this.instance);
      sample.setFromMatrixPosition(this.worldMatrix);
      const u = progress?.[i] ?? THREE.MathUtils.lerp(start, end, 0.5);
      instanceBounds.copy(bounds).applyMatrix4(this.worldMatrix);
      if (avoidExhibits) {
        const spread = Math.max(instanceBounds.max.x - instanceBounds.min.x,
          instanceBounds.max.z - instanceBounds.min.z) * 0.5;
        const overlapsDisplay = this.exhibits.some((exhibit) =>
          Math.abs(exhibit.u - u) < 0.030 &&
          Math.hypot(exhibit.x - sample.x, exhibit.z - sample.z) < exhibit.radius + spread);
        if (overlapsDisplay) continue;
      }
      const ground = this.elevation(sample.x, sample.z, u, sample.y);
      sample.y += ground - instanceBounds.min.y - sink;
      this.instance.setPosition(sample.applyMatrix4(inverse));
      object.setMatrixAt(visibleCount, this.instance);
      if (visibleCount !== i && object.instanceColor) {
        object.getColorAt(i, color);
        object.setColorAt(visibleCount, color);
      }
      visibleCount++;
    }
    object.count = visibleCount;
    object.instanceMatrix.needsUpdate = true;
    if (object.instanceColor) object.instanceColor.needsUpdate = true;
    object.computeBoundingBox();
    object.computeBoundingSphere();
  }

  drapePatch(object, u) {
    object.geometry = object.geometry.clone();
    const pos = object.geometry.attributes.position;
    const inverse = object.matrixWorld.clone().invert();
    const vertex = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      vertex.fromBufferAttribute(pos, i).applyMatrix4(object.matrixWorld);
      vertex.y = this.elevation(vertex.x, vertex.z, u, vertex.y) + 0.022;
      vertex.applyMatrix4(inverse);
      pos.setXYZ(i, vertex.x, vertex.y, vertex.z);
    }
    pos.needsUpdate = true;
    object.geometry.computeVertexNormals();
    object.geometry.computeBoundingBox();
    object.geometry.computeBoundingSphere();
  }
}

function meshBounds(object, includeInstances = true) {
  if (object.isInstancedMesh && includeInstances) {
    if (!object.boundingBox) object.computeBoundingBox();
    return object.boundingBox;
  }
  if (!object.geometry.boundingBox) object.geometry.computeBoundingBox();
  return object.geometry.boundingBox;
}

function addSupport(object, geometry, material, name) {
  const support = new THREE.Mesh(geometry, material);
  support.name = name;
  support.castShadow = true;
  support.receiveShadow = true;
  object.parent.add(support);
  return support;
}
