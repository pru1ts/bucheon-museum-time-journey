import * as THREE from 'three';
import { createTerrainStrip } from './primitives.js';
import { applyMeshShadows } from '../graphics/ShadowManager.js';
import { rideTime } from '../graphics/shaders/wind.js';
import { createPhaseOneSegments } from './segments.js';
import { SceneGrounding } from './SceneGrounding.js';
import { clamp01, smoothstep } from './utils.js';
import { isRidePerfEnabled, ridePerfAdd, ridePerfBuild, ridePerfTime } from '../graphics/RidePerf.js';

const groundProfiles = [
  { shoulder: 0x9a9f92, path: 0xc5bca4, surface: 'paver', width: 3.05, uvScale: 3.6 },
  { shoulder: 0x81764f, path: 0xb4a17d, surface: 'gravel', width: 2.35, uvScale: 2.4, edge: 0.66 },
  { shoulder: 0x908165, path: 0xa6997c, surface: 'gravel', width: 2.45, uvScale: 2.6, edge: 0.51 },
  { shoulder: 0x8f765d, path: 0x9a8060, surface: 'soil', width: 2.62, uvScale: 3.1, edge: 0.57 },
  { shoulder: 0x92836b, path: 0x9f947f, surface: 'gravel', width: 2.85, uvScale: 2.8, edge: 0.40 },
  { shoulder: 0x968566, path: 0xb4a07d, surface: 'soil', width: 2.46, uvScale: 2.8, edge: 0.59 },
  { shoulder: 0x8a9083, path: 0x777f80, surface: 'asphalt', width: 2.75, uvScale: 4 },
  { shoulder: 0x96988d, path: 0xd0c6af, surface: 'paver', width: 3.05, uvScale: 3.6 },
];

/** How far ahead of the camera to start preparing the next segment. */
const PRELOAD_AHEAD = 0.12;
/** Overlap margin used when deciding a segment is near the camera. */
const NEAR_MARGIN = 0.08;
/** Must-build margin — scenery would pop in if skipped. */
const URGENT_MARGIN = 0.02;
/** Keep built segments this far behind before releasing GPU resources. */
const RETIRE_BEHIND = 0.20;
/** Max segment builds per update tick (preload). Urgent may still force one more. */
const BUILD_BUDGET = 1;
/** Max new grounding entries started per update tick (chunked work may continue). */
const GROUND_ALIGN_BUDGET = 1;

/**
 * 레일 진행도(u) 기준으로 시대 배경 세그먼트를 관리한다.
 * 나레이션 위치를 공유해 구간 점프와 일시정지에서 효과를 동기화한다.
 * 시크/점프 시에도 u만 맞으면 즉시 올바른 가중치로 복원된다.
 */
export class EnvironmentManager {
  /**
   * @param {object} options
   * @param {THREE.Scene} options.scene
   * @param {THREE.CatmullRomCurve3} options.curve
   * @param {number} options.stopCount
   * @param {THREE.AmbientLight} options.ambient
   * @param {THREE.DirectionalLight} options.sun
   */
  constructor(options) {
    this.scene = options.scene;
    this.curve = options.curve;
    this.stopCount = options.stopCount;
    this.ambient = options.ambient;
    this.sun = options.sun;

    this.root = new THREE.Group();
    this.root.name = 'EnvironmentRoot';
    this.scene.add(this.root);

    this.segments = createPhaseOneSegments();
    this._builtIds = new Set();
    this._lastU = 0;
    this._grounding = new SceneGrounding(this.curve);

    this._fogColor = new THREE.Color();
    this._bgColor = new THREE.Color();
    this._lightColor = new THREE.Color();
    this._tmpFog = new THREE.Color();
    this._tmpBg = new THREE.Color();
    this._tmpLight = new THREE.Color();
    this._ambientTint = new THREE.Color(0xd5e2ed);

    // 세그먼트가 없는 후반 구간용 기본 대기
    this._fallback = {
      light: { color: '#ffffff', intensity: 1.1 },
      fog: { color: '#dfe9f2', near: 250, far: 500, bg: '#cfe0ef' },
    };

    this._ctx = {
      scene: this.scene,
      curve: this.curve,
      stopCount: this.stopCount,
      particleScale: options.particleScale,
    };

    for (const seg of this.segments) {
      this.root.add(seg.group);
    }

    this.ground = [];
    for (let index = 0; index < this.stopCount; index++) {
      const section = new THREE.Group();
      section.name = 'rail-ground-' + index;
      const profile = groundProfiles[index] || groundProfiles[0];
      const u0 = index / this.stopCount;
      const u1 = (index + 1) / this.stopCount;
      for (const sideSign of [-1, 1]) {
        section.add(createTerrainStrip(this.curve, {
          u0, u1, sideSign, lateral0: 0, lateral1: 27, samplesU: 52, samplesL: 6,
          heightScale: 0, baseY: -0.38, surface: 'soil',
          color: profile.shoulder, uvScale: 5.5,
        }));
        const trail = createTerrainStrip(this.curve, {
          u0, u1, sideSign, lateral0: 0, lateral1: profile.width, samplesU: 52, samplesL: 4,
          heightScale: profile.edge ? 0.025 : 0,
          baseY: -0.27, surface: profile.surface, color: profile.path,
          uvScale: profile.uvScale, edgeVariation: profile.edge,
        });
        trail.name = 'ride-path';
        section.add(trail);
      }
      this.root.add(section);
      this._grounding.register(section);
      this.ground.push(section);
    }

    for (const stop of options.stopGroups || []) this._grounding.register(stop);

    // 시작 구간은 로딩 시 한꺼번에 준비해도 괜찮다.
    this._ensureAround(0, { budget: Infinity });
    this._grounding.alignNear(0);
    this.update({ u: 0, dt: 0, paused: true, cameraPos: null });
  }

  /** 전역 레일 진행도 u (0~1) — 시크/점프용 동기 보장 */
  ensureForProgress(u) {
    this._ensureAround(u, { budget: Infinity });
    this._grounding.alignNear(u);
  }

  _buildSegment(seg) {
    if (this._builtIds.has(seg.id)) return;
    if (isRidePerfEnabled()) {
      const t0 = performance.now();
      seg.build(this._ctx);
      ridePerfBuild(seg.id, performance.now() - t0);
    } else {
      seg.build(this._ctx);
    }
    this._grounding.register(seg.group);
    applyMeshShadows(seg.group);
    this._builtIds.add(seg.id);
  }

  /**
   * Build nearby / upcoming segments with a per-frame budget so multiple
   * heavy `_build()` calls do not land on the same tick.
   */
  _ensureAround(u, { budget = BUILD_BUDGET } = {}) {
    const run = () => {
      const preloadU = Math.min(1, u + PRELOAD_AHEAD);
      const candidates = [];
      for (const seg of this.segments) {
        if (this._builtIds.has(seg.id)) continue;
        const urgent = seg.overlaps(u, URGENT_MARGIN);
        const near = seg.overlaps(u, NEAR_MARGIN);
        const preload = seg.overlaps(preloadU, NEAR_MARGIN);
        if (!urgent && !near && !preload) continue;
        // Prefer segments closest ahead of the camera.
        const distance = Math.max(0, seg.start - u);
        candidates.push({ seg, urgent, near, distance });
      }

      candidates.sort((a, b) => {
        if (a.urgent !== b.urgent) return a.urgent ? -1 : 1;
        if (a.near !== b.near) return a.near ? -1 : 1;
        return a.distance - b.distance;
      });

      let built = 0;
      for (const { seg, urgent } of candidates) {
        if (built >= budget) {
          // Allow one emergency build so the camera never enters empty scenery.
          if (!urgent) break;
          this._buildSegment(seg);
          break;
        }
        this._buildSegment(seg);
        built += 1;
      }
    };
    ridePerfTime('EnvironmentManager._ensureAround', run);
  }

  /**
   * Release segments far behind the camera so draw calls and GPU memory
   * do not grow for the whole ride. Re-entry rebuilds via `_ensureAround`.
   */
  _retireFarSegments(u) {
    for (const seg of this.segments) {
      if (!this._builtIds.has(seg.id)) continue;
      if (seg.end + RETIRE_BEHIND >= u) continue;
      // Still overlapping the camera (e.g. long fade) — keep.
      if (seg.overlaps(u, NEAR_MARGIN)) continue;
      this._grounding.unregister(seg.group);
      seg.release();
      this._builtIds.delete(seg.id);
    }
  }

  /**
   * @param {object} state
   * @param {number} state.u
   * @param {number} state.time 전체 나레이션 재생 위치(초)
   * @param {number} state.dt  일시정지면 0
   * @param {boolean} state.paused
   * @param {THREE.Vector3|null} state.cameraPos
   * @param {object|null} state.baseLight  stops.json 조명(보조 블렌드)
   */
  update(state) {
    const run = () => {
      const u = clamp01(state.u ?? 0);
      const dt = state.paused ? 0 : Math.max(0, state.dt || 0);
      rideTime.value = state.time ?? 0;
      this._lastU = u;
      const current = Math.min(this.stopCount - 1, Math.floor(u * this.stopCount));
      for (let i = 0; i < this.ground.length; i++) {
        this.ground[i].visible = Math.abs(i - current) <= 1;
      }

      this._ensureAround(u, { budget: BUILD_BUDGET });
      this._retireFarSegments(u);
      // Prefer finishing grounding for newly built segments before they enter view.
      if (isRidePerfEnabled()) {
        const t0 = performance.now();
        this._grounding.alignNear(u, GROUND_ALIGN_BUDGET);
        ridePerfAdd('SceneGrounding.alignNear', performance.now() - t0);
      } else {
        this._grounding.alignNear(u, GROUND_ALIGN_BUDGET);
      }

      for (const seg of this.segments) {
        if (!this._builtIds.has(seg.id)) continue;
        const w = seg.computeWeight(u);
        seg.setVisibility(w);
        if (seg.group.visible) {
          seg.update({
            u,
            dt,
            paused: !!state.paused,
            time: rideTime.value,
            cameraPos: state.cameraPos,
          });
        }
      }

      this._applyAtmosphere(u, state.baseLight || null);
    };
    ridePerfTime('EnvironmentManager.update', run);
  }

  _applyAtmosphere(u, baseLight) {
    let totalW = 0;
    let intensity = 0;
    let fogWeight = 0;
    let fogNear = 0;
    let fogFar = 0;
    this._fogColor.setRGB(0, 0, 0);
    this._bgColor.setRGB(0, 0, 0);
    this._lightColor.setRGB(0, 0, 0);

    for (const seg of this.segments) {
      const sample = seg.sampleAtmosphere(u);
      if (!sample) continue;
      const w = sample.weight;
      totalW += w;
      if (sample.fog) {
        const atmosphere = sample.fog;
        this._tmpBg.set(atmosphere.bg || atmosphere.color);
        this._tmpFog.set(atmosphere.color).lerp(this._tmpBg, 0.81);
        this._fogColor.r += this._tmpFog.r * w;
        this._fogColor.g += this._tmpFog.g * w;
        this._fogColor.b += this._tmpFog.b * w;
        fogWeight += w;
        fogNear += (atmosphere.near * 0.31 - 20 * sample.transitionBoost) * w;
        fogFar += (atmosphere.far * 0.34 - 20 * sample.transitionBoost) * w;
        this._bgColor.r += this._tmpBg.r * w;
        this._bgColor.g += this._tmpBg.g * w;
        this._bgColor.b += this._tmpBg.b * w;
      }
      if (sample.light) {
        this._tmpLight.set(sample.light.color);
        this._lightColor.r += this._tmpLight.r * w;
        this._lightColor.g += this._tmpLight.g * w;
        this._lightColor.b += this._tmpLight.b * w;
        intensity += (sample.light.intensity ?? 1) * w;
      }
    }

    // 세그먼트 영향이 약하면 stops 기본 조명과 섞음
    const envW = clamp01(totalW);
    if (envW < 0.001 && baseLight) {
      this.sun.color.set(baseLight.color);
      this.sun.intensity = baseLight.intensity;
      this.ambient.color.set(baseLight.color).lerp(this._ambientTint, 0.58);
      this.ambient.intensity = 0.42;
      this.scene.background.set(baseLight.bg);
      this.scene.fog.color.copy(baseLight.bg).lerp(baseLight.fog, 0.19);
      this.scene.fog.near = 85;
      this.scene.fog.far = 180;
      return;
    }

    if (totalW > 0) {
      this._bgColor.multiplyScalar(1 / totalW);
      this._lightColor.multiplyScalar(1 / totalW);
      intensity /= totalW;
    } else {
      this._bgColor.set(this._fallback.fog.bg);
      this._lightColor.set(this._fallback.light.color);
      intensity = this._fallback.light.intensity;
    }

    if (baseLight && envW < 0.95) {
      const k = smoothstep(envW);
      this._tmpLight.set(baseLight.color);
      this._lightColor.lerp(this._tmpLight, 1 - k);
      intensity = THREE.MathUtils.lerp(baseLight.intensity, intensity, k);
      this._tmpBg.set(baseLight.bg);
      this._bgColor.lerp(this._tmpBg, 1 - k);
    }

    this.sun.color.copy(this._lightColor);
    this.sun.intensity = intensity;
    this.ambient.color.copy(this._lightColor).lerp(this._ambientTint, 0.58);
    this.ambient.intensity = 0.4 + intensity * 0.15;

    this.scene.background.copy(this._bgColor);
    const fog = this.scene.fog;
    fog.color.copy(fogWeight > 0 ? this._fogColor.multiplyScalar(1 / fogWeight) : this._bgColor);
    fog.near = fogWeight > 0 ? fogNear / fogWeight : 85;
    fog.far = fogWeight > 0 ? fogFar / fogWeight : 180;
  }

  get glowVisible() {
    return this.segments.some((segment) => segment.group.visible &&
      (segment.environmentType === 'portal' || segment.id === 'Joseon_RoyalRoom_OnggiVillage'));
  }

  /** 디버그용 */
  debugInfo(u = this._lastU) {
    const active = this.segments
      .filter((s) => s.weight > 0.01)
      .map((s) => `${s.id}:${s.weight.toFixed(2)}`)
      .join(', ');
    return { u: u.toFixed(4), active };
  }
}
