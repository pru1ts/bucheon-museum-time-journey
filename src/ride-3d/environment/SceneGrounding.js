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

/** Max elevation samples (raycasts) spent inside one alignNear call. */
const RAYCAST_BUDGET = 28;
/** Instanced meshes: how many instances to ground per alignNear call. */
const INSTANCE_CHUNK = 18;
/** Vertex patches: how many vertices to drape per alignNear call. */
const PATCH_CHUNK = 12;
/** Quantize XZ for elevation reuse within a single alignNear pass. */
const ELEV_CELL = 0.35;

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
    this._box = new THREE.Box3();
    this._size = new THREE.Vector3();
    this._center = new THREE.Vector3();
    this._anchor = new THREE.Vector3();
    this._forward = new THREE.Vector3();
    this._sample = new THREE.Vector3();
    this._color = new THREE.Color();
    this._instanceBounds = new THREE.Box3();
    this._localBox = new THREE.Box3();
    this._tempBox = new THREE.Box3();
    this._inverse = new THREE.Matrix4();
    this._localMatrix = new THREE.Matrix4();
    this._vertex = new THREE.Vector3();
    this._corner = new THREE.Vector3();
    this._footprint = [
      new THREE.Vector3(),
      new THREE.Vector3(),
      new THREE.Vector3(),
      new THREE.Vector3(),
    ];
    this._levels = [0, 0, 0, 0, 0];
    /** @type {THREE.Object3D[]} */
    this._activeSurfaces = [];
    /** @type {Map<number, number>} */
    this._elevCache = new Map();
    this._raycastsLeft = RAYCAST_BUDGET;
    this._alignU = 0;
  }

  register(root) {
    root.updateWorldMatrix(true, true);
    root.traverse((object) => {
      const { terrainSpan, groundMode, railU, groundInstances } = object.userData;
      if (terrainSpan) {
        const bounds = new THREE.Box3().setFromObject(object);
        this.surfaces.push({ object, bounds, span: terrainSpan, root });
      }
      if (groundInstances) {
        const entry = { object, root, ...groundInstances, nextIndex: 0, visibleCount: 0 };
        this._markPending(entry);
        this.pending.push(entry);
      } else if (groundMode && Number.isFinite(railU)) {
        const entry = { object, root, start: railU, end: railU, mode: groundMode };
        this._markPending(entry);
        this.pending.push(entry);
        if (groundMode === 'display') {
          const bounds = this.boundsOf(object);
          const center = bounds.getCenter(this._center);
          const radius = Math.max(0.52, (bounds.max.x - bounds.min.x) * 0.5,
            (bounds.max.z - bounds.min.z) * 0.5) + 0.31;
          this.exhibits.push({ x: center.x, z: center.z, u: railU, radius, root });
        }
      }
    });
  }

  /** Drop grounding entries that belonged to a released segment group. */
  unregister(root) {
    this.surfaces = this.surfaces.filter((entry) => entry.root !== root);
    this.pending = this.pending.filter((entry) => entry.root !== root);
    this.exhibits = this.exhibits.filter((entry) => entry.root !== root);
  }

  /**
   * Align pending grounded objects near rail progress `u`.
   * `limit` caps how many pending entries may start/continue work this frame;
   * heavy instance/patch work is further chunked by RAYCAST_BUDGET.
   */
  alignNear(u, limit = Infinity) {
    this._alignU = u;
    // Sync ensure/seek paths pass Infinity and must finish in one call.
    this._raycastsLeft = Number.isFinite(limit) ? RAYCAST_BUDGET : Infinity;
    this._elevCache.clear();
    this._refreshActiveSurfaces(u);

    // Finish in-flight chunked work before starting new entries.
    this.pending.sort((a, b) => Number(isInFlight(b)) - Number(isInFlight(a)));

    let started = 0;
    this.pending = this.pending.filter((entry) => {
      if (u < entry.start - 0.068 || u > entry.end + 0.068) return true;
      if (this._raycastsLeft <= 0) return true;
      const flying = isInFlight(entry);
      if (started >= limit && !flying) return true;

      const { object } = entry;
      // Defer multi-sample placements until enough raycast budget remains.
      if (!flying && Number.isFinite(this._raycastsLeft)) {
        const need = entry.mode === 'display' || entry.mode === 'foundation' ? 6
          : entry.mode === 'instances' || entry.mode === 'patch' ? 1
            : 1;
        if (this._raycastsLeft < need) return true;
      }

      if (!entry._matrixReady) {
        object.updateWorldMatrix(true, true);
        entry._matrixReady = true;
      }

      let finished = true;
      if (entry.mode === 'instances') {
        started += 1;
        finished = this.placeInstances(entry);
      } else if (entry.mode === 'patch') {
        started += 1;
        finished = this.drapePatch(entry);
      } else if (entry.mode === 'display') {
        started += 1;
        this.placeDisplay(object, entry.start);
      } else if (entry.mode === 'foundation') {
        started += 1;
        this.placeFoundation(object, entry.start);
      } else {
        started += 1;
        this.placeOnTerrain(object, entry.start);
      }

      if (!finished) return true;
      this._clearPending(entry);
      object.dispatchEvent({ type: 'groundingaligned' });
      return false;
    });
  }

  _markPending(entry) {
    const { object } = entry;
    if (object.userData.groundPending) return;
    object.userData.groundPending = true;
    // Hide until grounded so chunked work never shows floating props.
    object.visible = false;
  }

  _clearPending(entry) {
    const { object } = entry;
    object.userData.groundPending = false;
    // Segment.setVisibility owns the final on/off; restore so weight can show it.
    object.visible = true;
    entry._matrixReady = false;
  }

  _refreshActiveSurfaces(u) {
    const list = this._activeSurfaces;
    list.length = 0;
    for (const surface of this.surfaces) {
      const { span } = surface;
      if (u < span[0] - 0.018 || u > span[1] + 0.018) continue;
      list.push(surface);
    }
  }

  elevation(x, z, u, reference) {
    const qx = Math.round(x / ELEV_CELL);
    const qz = Math.round(z / ELEV_CELL);
    // Pack into a single key; u band is implied by the current alignNear pass.
    const key = (qx * 73856093) ^ (qz * 19349663);
    const cached = this._elevCache.get(key);
    if (cached !== undefined) return cached;

    this._raycastsLeft -= 1;
    this.ray.set(this.point.set(x, reference + 13, z), down);
    this.ray.far = 27;
    let top = -Infinity;
    const surfaces = this._activeSurfaces.length ? this._activeSurfaces : this.surfaces;
    for (let i = 0; i < surfaces.length; i++) {
      const { object, bounds, span } = surfaces[i];
      if (!this._activeSurfaces.length) {
        if (u < span[0] - 0.018 || u > span[1] + 0.018) continue;
      }
      if (x < bounds.min.x || x > bounds.max.x || z < bounds.min.z || z > bounds.max.z) continue;
      if (bounds.max.y <= top) continue;
      this.hits.length = 0;
      object.raycast(this.ray, this.hits);
      for (let h = 0; h < this.hits.length; h++) {
        top = Math.max(top, this.hits[h].point.y);
      }
    }
    const y = Number.isFinite(top)
      ? top
      : this.curve.getPointAt(THREE.MathUtils.clamp(u, 0, 1), this.railPoint).y - 0.38;
    this._elevCache.set(key, y);
    return y;
  }

  placeOnTerrain(object, u) {
    const base = this.boundsOf(object);
    const anchor = object.getWorldPosition(this._anchor);
    const ground = this.elevation(anchor.x, anchor.z, u, anchor.y);
    this.moveVertically(object, ground - base.min.y - 0.065);
  }

  boundsOf(object) {
    this.objectBounds.makeEmpty();
    object.traverse((part) => {
      if (!part.isMesh) return;
      const bounds = meshBounds(part);
      if (bounds) this.objectBounds.union(this._box.copy(bounds).applyMatrix4(part.matrixWorld));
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
    this._localBox.makeEmpty();
    this._inverse.copy(object.matrixWorld).invert();
    object.traverse((part) => {
      if (!part.isMesh) return;
      const bounds = meshBounds(part);
      if (!bounds) return;
      this._localMatrix.multiplyMatrices(this._inverse, part.matrixWorld);
      this._localBox.union(this._tempBox.copy(bounds).applyMatrix4(this._localMatrix));
    });
    const center = this._localBox.getCenter(this._center);
    const halfW = (this._localBox.max.x - this._localBox.min.x) * 0.5 * widthFactor;
    const halfD = (this._localBox.max.z - this._localBox.min.z) * 0.5 * depthFactor;
    const minY = this._localBox.min.y;
    for (let i = 0; i < 4; i++) {
      const [cx, cz] = corners[i];
      this._footprint[i].set(
        center.x + (2 * cx - 1) * halfW,
        minY,
        center.z + (2 * cz - 1) * halfD,
      );
      object.localToWorld(this._footprint[i]);
    }
    return this._footprint;
  }

  placeFoundation(object, u) {
    const forward = object.getWorldDirection(this._forward);
    if (forward.x * forward.x + forward.z * forward.z > 0.00001) {
      object.rotation.set(0, Math.atan2(forward.x, forward.z), 0);
      object.updateWorldMatrix(false, true);
    }
    const footprint = this.footprint(object, 0.82, 0.84);
    const reference = object.getWorldPosition(this._anchor);
    for (let i = 0; i < 4; i++) {
      this._levels[i] = this.elevation(footprint[i].x, footprint[i].z, u, reference.y);
    }
    this._levels[4] = this.elevation(reference.x, reference.z, u, reference.y);
    let maxLevel = this._levels[0];
    let minLevel = this._levels[0];
    for (let i = 1; i < 5; i++) {
      maxLevel = Math.max(maxLevel, this._levels[i]);
      if (i < 4) minLevel = Math.min(minLevel, this._levels[i]);
    }
    const base = maxLevel - 0.035;
    this.moveVertically(object, base - footprint[0].y);

    // A low stone skirt follows the slope underneath a level building.
    if (base - minLevel < 0.095) return;
    const positions = [];
    const uv = [];
    this._inverse.copy(object.parent.matrixWorld).invert();
    for (let ring = 0; ring < 2; ring++) {
      for (let i = 0; i < 4; i++) {
        const corner = footprint[i];
        const y = ring === 0 ? base + 0.07 : this._levels[i] - 0.11;
        this._corner.set(corner.x, y, corner.z).applyMatrix4(this._inverse);
        positions.push(this._corner.x, this._corner.y, this._corner.z);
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
    const center = bounds.getCenter(this._center);
    const size = bounds.getSize(this._size);
    const ground = this.elevation(center.x, center.z, u, center.y);
    const top = ground + Math.max(0.60, Math.min(1.05, bounds.min.y - ground));
    const width = Math.max(0.64, size.x + 0.22);
    const depth = Math.max(0.64, size.z + 0.22);
    const halfW = width / 2;
    const halfD = depth / 2;
    let floor = ground;
    for (let i = 0; i < 4; i++) {
      const [cx, cz] = corners[i];
      floor = Math.min(
        floor,
        this.elevation(
          center.x + (2 * cx - 1) * halfW,
          center.z + (2 * cz - 1) * halfD,
          u,
          center.y,
        ),
      );
    }
    floor -= 0.06;
    const bodyHeight = top - floor - 0.10;
    const body = addSupport(object, new THREE.BoxGeometry(width * 0.85, bodyHeight, depth * 0.86),
      surfaceMaterial('wood', 0x675647), 'exhibit-plinth');
    body.position.copy(body.parent.worldToLocal(this._anchor.set(center.x, floor + bodyHeight / 2, center.z)));
    const cap = addSupport(object, new THREE.BoxGeometry(width, 0.10, depth),
      surfaceMaterial('stone', 0x9a8a73), 'exhibit-top');
    cap.position.copy(cap.parent.worldToLocal(this._anchor.set(center.x, top - 0.05, center.z)));
    this.moveVertically(object, top - bounds.min.y + 0.007);
  }

  /**
   * @returns {boolean} true when all instances are grounded
   */
  placeInstances(entry) {
    const { object, progress, sink, start, end, avoidExhibits } = entry;
    if (entry.totalCount == null) entry.totalCount = object.count;
    const total = entry.totalCount;
    const from = entry.nextIndex || 0;
    if (from === 0) {
      this._inverse.copy(object.matrixWorld).invert();
      entry._inverse = this._inverse.clone();
      entry.visibleCount = 0;
    }
    const inverse = entry._inverse;
    const sample = this._sample;
    const color = this._color;
    const instanceBounds = this._instanceBounds;
    const bounds = meshBounds(object, false);
    const chunkEnd = Math.min(total, from + INSTANCE_CHUNK);
    let visibleCount = entry.visibleCount || 0;

    for (let i = from; i < chunkEnd; i++) {
      if (this._raycastsLeft <= 0) {
        entry.nextIndex = i;
        entry.visibleCount = visibleCount;
        return false;
      }
      object.getMatrixAt(i, this.instance);
      this.worldMatrix.multiplyMatrices(object.matrixWorld, this.instance);
      sample.setFromMatrixPosition(this.worldMatrix);
      const u = progress?.[i] ?? THREE.MathUtils.lerp(start, end, 0.5);
      instanceBounds.copy(bounds).applyMatrix4(this.worldMatrix);
      if (avoidExhibits) {
        const spread = Math.max(instanceBounds.max.x - instanceBounds.min.x,
          instanceBounds.max.z - instanceBounds.min.z) * 0.5;
        let overlapsDisplay = false;
        for (let e = 0; e < this.exhibits.length; e++) {
          const exhibit = this.exhibits[e];
          if (Math.abs(exhibit.u - u) < 0.030 &&
            Math.hypot(exhibit.x - sample.x, exhibit.z - sample.z) < exhibit.radius + spread) {
            overlapsDisplay = true;
            break;
          }
        }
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

    entry.visibleCount = visibleCount;
    entry.nextIndex = chunkEnd;
    if (chunkEnd < total && this._raycastsLeft > 0) {
      // More instances remain — continue next frame.
      return false;
    }
    if (chunkEnd < total) {
      return false;
    }

    object.count = visibleCount;
    object.instanceMatrix.needsUpdate = true;
    if (object.instanceColor) object.instanceColor.needsUpdate = true;
    object.computeBoundingBox();
    object.computeBoundingSphere();
    return true;
  }

  /**
   * @returns {boolean} true when the patch is fully draped
   */
  drapePatch(entry) {
    const object = entry.object;
    if (!entry._patched) {
      object.geometry = object.geometry.clone();
      entry._patched = true;
      entry.vertexIndex = 0;
      this._inverse.copy(object.matrixWorld).invert();
      entry._inverse = this._inverse.clone();
    }
    const pos = object.geometry.attributes.position;
    const inverse = entry._inverse;
    const vertex = this._vertex;
    const u = entry.start;
    const from = entry.vertexIndex || 0;
    const chunkEnd = Math.min(pos.count, from + PATCH_CHUNK);
    for (let i = from; i < chunkEnd; i++) {
      if (this._raycastsLeft <= 0) {
        entry.vertexIndex = i;
        return false;
      }
      vertex.fromBufferAttribute(pos, i).applyMatrix4(object.matrixWorld);
      vertex.y = this.elevation(vertex.x, vertex.z, u, vertex.y) + 0.022;
      vertex.applyMatrix4(inverse);
      pos.setXYZ(i, vertex.x, vertex.y, vertex.z);
    }
    entry.vertexIndex = chunkEnd;
    if (chunkEnd < pos.count) return false;

    pos.needsUpdate = true;
    object.geometry.computeVertexNormals();
    object.geometry.computeBoundingBox();
    object.geometry.computeBoundingSphere();
    return true;
  }
}

function isInFlight(entry) {
  return (entry.nextIndex > 0) || (entry.vertexIndex > 0);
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
