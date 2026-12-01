import * as THREE from 'three';
import { Segment } from './Segment.js';
import { ParticleSystem } from '../graphics/ParticleSystem.js';
import {
  createBushField,
  createBurialHill,
  createDolmen,
  createFieldPatches,
  createGrassBorder,
  createLobbyHall,
  createMountainRidges,
  createMuseumBlock,
  createPitHouse,
  createRiverStrip,
  createTerrainStrip,
  createTimePortal,
  createRailPassage,
  createWorkshopShed,
} from './primitives.js';
import { createRestEraSegments } from './eraRest.js';
import { clamp01, hash2, orientFacadeOnRail, orientOnRail, sampleRail, smoothstep } from './utils.js';

const STOP = 1 / 8;

function stopRange(index, a = 0, b = 1) {
  return {
    start: (index + a) * STOP,
    end: (index + b) * STOP,
  };
}

function clearSky(hex, bg, intensity = 1.15) {
  return {
    lightingProfile: { color: hex, intensity },
    fogProfile: { color: hex, near: 250, far: 500, bg },
  };
}

class IntroMuseumExterior extends Segment {
  constructor() {
    const r = stopRange(0, 0, 0.38);
    super({
      id: 'Intro_Museum_Exterior',
      ...r,
      fade: 0.02,
      environmentType: 'museum',
      leftLayout: 'plaza-garden',
      rightLayout: 'facade-wing',
      ...clearSky('#ffffff', '#cfe0ef', 1.4),
    });
  }

  _build(ctx) {
    const { curve } = ctx;

    const main = createMuseumBlock(18, 8, 10, 0xd5dde8);
    orientFacadeOnRail(main, curve, this.start + 0.012, -16);
    this.group.add(main);

    const wing = createMuseumBlock(10, 5.5, 7, 0xc8d2e0);
    orientFacadeOnRail(wing, curve, this.start + 0.021, 14);
    this.group.add(wing);

    // 좌: 정원 / 우: 진입 동선
    this.group.add(createBushField(curve, {
      u0: this.start,
      u1: this.end,
      sideSign: -1,
      lateral0: 6,
      lateral1: 14,
      count: 28,
      colors: [0x5f8a4e, 0x7aa05c],
      seed: 21,
    }));
    this.group.add(createBushField(curve, {
      u0: this.start,
      u1: this.end,
      sideSign: 1,
      lateral0: 8,
      lateral1: 16,
      count: 18,
      colors: [0x6a9058],
      seed: 22,
    }));

    const plaza = createTerrainStrip(curve, {
      u0: this.start,
      u1: this.end,
      sideSign: -1,
      lateral0: 3,
      lateral1: 12,
      samplesU: 10,
      samplesL: 4,
      heightScale: 0.4,
      color: 0x8fa070,
      seed: 2,
    });
    this.group.add(plaza);

    const pathSide = createTerrainStrip(curve, {
      u0: this.start,
      u1: this.end,
      sideSign: 1,
      lateral0: 3,
      lateral1: 11,
      samplesU: 10,
      samplesL: 4,
      heightScale: 0.25,
      color: 0xa8b090,
      seed: 3,
    });
    this.group.add(pathSide);
  }
}

class IntroMuseumLobby extends Segment {
  constructor() {
    const r = stopRange(0, 0.28, 0.68);
    super({
      id: 'Intro_Museum_Lobby',
      ...r,
      fade: 0.02,
      environmentType: 'museum-interior',
      leftLayout: 'gallery-wall',
      rightLayout: 'gallery-wall',
      ...clearSky('#f2f6ff', '#c2d4e6', 1.2),
    });
  }

  _build(ctx) {
    this.group.add(createLobbyHall(ctx.curve, this.start, this.end));
  }
}

function createPortalTunnel(curve, start, end) {
  const rows = 36;
  const sides = 24;
  const positions = [];
  const uv = [];
  const indices = [];
  for (let i = 0; i <= rows; i++) {
    const progress = i / rows;
    const { point, side } = sampleRail(curve, THREE.MathUtils.lerp(start, end, progress));
    for (let j = 0; j <= sides; j++) {
      const angle = j / sides * Math.PI * 2;
      const offset = 4.7 * Math.cos(angle);
      positions.push(point.x + side.x * offset, point.y + 1.8 + 4.65 * Math.sin(angle),
        point.z + side.z * offset);
      uv.push(progress * 9, j / sides);
      if (i === rows || j === sides) continue;
      const a = i * (sides + 1) + j;
      const b = a + sides + 1;
      indices.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  const tube = new THREE.BufferGeometry();
  tube.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  tube.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  tube.setIndex(indices);
  const material = new THREE.ShaderMaterial({
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      void main() {
        float seam = smoothstep(0.86, 0.97, cos(vUv.x * 6.2831853));
        float streak = pow(abs(sin(vUv.y * 37.69911)), 25.0);
        float edgeLight = (seam * 0.35 + streak * 0.49) * (0.38 + 0.62 * cos(vUv.x * 0.53) * cos(vUv.x * 0.53));
        vec3 panel = vec3(0.009, 0.025, 0.062);
        panel += vec3(0.045, 0.14, 0.31) * edgeLight;
        gl_FragColor = vec4(panel, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const tunnel = new THREE.Mesh(tube, material);
  tunnel.name = 'portal-tunnel';
  return tunnel;
}

class IntroTimePortal extends Segment {
  constructor() {
    // 도입 후반 ~ 선사 초입: "출발합니다" 시점의 시간이동 터널
    super({
      id: 'Intro_TimePortal',
      start: stopRange(0, 0.45, 1).start,
      end: stopRange(1, 0, 0.12).end,
      fade: 0.015,
      environmentType: 'portal',
      transitionType: 'interior',
      ...clearSky('#c8e0ff', '#8eb8f0', 1.6),
    });
  }

  _build(ctx) {
    const { curve } = ctx;
    const portalU = stopRange(0, 0.62, 0.62).start;
    this._portal = createTimePortal(curve, portalU);
    this.group.add(this._portal, createPortalTunnel(curve, portalU + 0.0025, this.end));
    this._particles = new ParticleSystem({
      count: Math.ceil(108 * ctx.particleScale), mode: 'vortex', size: 0.17, seed: 72,
      spread: [4, 4, 7], velocity: [0.0, 0.07, 1.90], lifetime: 4.8,
      color: 0x84caff, opacity: 0.87, wind: 0.18,
    });
    orientOnRail(this._particles, curve, portalU, 0, 2.7);
    this.group.add(this._particles);

    // 시간의 문 안쪽 — 선명한 빛 터널(레일을 따라 통과)
    this._rings = [];
    for (let i = 0; i < 14; i++) {
      const t = i / 13;
      const u = THREE.MathUtils.lerp(portalU, this.end, t);
      const mat = new THREE.MeshLambertMaterial({
        color: new THREE.Color().setHSL(0.58 - t * 0.15, 0.85, 0.55),
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        fog: false,
        emissive: new THREE.Color().setHSL(0.58 - t * 0.15, 0.9, 0.35),
        emissiveIntensity: 0.8,
      });
      mat.userData.baseOpacity = 0.55;
      mat.userData.ringIndex = i;
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(3.6 - t * 1.2, 0.14, 8, 28),
        mat
      );
      orientOnRail(ring, curve, u, 0, 2.2);
      this.group.add(ring);
      this._rings.push(ring);
    }

    // 터널 벽 — 외부를 가리고 시간이동 느낌을 만든다
    const wallMat = new THREE.MeshLambertMaterial({
      color: 0x1a3058,
      fog: false,
      emissive: new THREE.Color(0x102848),
      emissiveIntensity: 0.35,
    });
    for (let i = 0; i < 10; i++) {
      const u = THREE.MathUtils.lerp(portalU, this.end, (i + 0.5) / 10);
      for (const sign of [-1, 1]) {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(0.35, 5.5, 2.4), wallMat);
        orientOnRail(panel, curve, u, sign * 4.2, 0);
        panel.position.y += 2.6;
        panel.userData.noShadows = true;
        this.group.add(panel);
      }
    }

    this._coreLight = new THREE.PointLight(0x66aaff, 2.2, 18, 2);
    orientOnRail(this._coreLight, curve, THREE.MathUtils.lerp(portalU, this.end, 0.5), 0, 2.5);
    this.group.add(this._coreLight);
  }

  _update(state) {
    const span = this.end - this.start || 1;
    const local = clamp01((state.u - this.start) / span);
    // 후반("출발합니다")으로 갈수록 연출 강화
    const boost = smoothstep((local - 0.25) / 0.55);

    this._portal.userData.portalEnergy.value = boost;
    this._particles.setWeight(this.weight * (0.72 + boost * 0.28));

    if (this._rings) {
      for (const ring of this._rings) {
        const mat = ring.material;
        const base = mat.userData.baseOpacity ?? 0.55;
        mat.opacity = base * (0.7 + 0.3 * Math.sin(state.time * (2.5 + boost * 2) + mat.userData.ringIndex));
        mat.emissiveIntensity = 0.9 + boost * 1.6;
        ring.rotation.z = state.time * (0.4 + boost * 1.2) * (mat.userData.ringIndex % 2 ? 1 : -1);
      }
    }

    if (this._coreLight) {
      this._coreLight.intensity = 1.2 + boost * 2.8 + Math.sin(state.time * 4) * 0.3;
    }
  }

  sampleAtmosphere(u) {
    const base = super.sampleAtmosphere(u);
    if (!base) return null;
    const span = this.end - this.start || 1;
    const local = clamp01((u - this.start) / span);
    const boost = smoothstep((local - 0.2) / 0.6);
    base.light = {
      color: '#a8d0ff',
      intensity: 1.3 + boost * 0.8,
    };
    base.fog = {
      color: '#8eb8f0',
      near: 250,
      far: 500,
      bg: boost > 0.5 ? '#6a9ae0' : '#9ec4f0',
    };
    return base;
  }
}

class PrehistoricRiverMountains extends Segment {
  constructor() {
    const r = stopRange(1, 0, 0.48);
    super({
      id: 'Prehistoric_RiverMountains',
      ...r,
      fade: 0.025,
      environmentType: 'nature',
      leftLayout: 'river-close',
      rightLayout: 'mountains-close',
      ...clearSky('#ffd37a', '#e8c98a', 1.25),
    });
  }

  _build(ctx) {
    const { curve } = ctx;
    const u0 = this.start;
    const u1 = stopRange(1, 0, 0.55).end;

    // 하안의 안쪽과 바깥쪽 지형을 분리해 물길 위에 지형이 겹치지 않게 한다.
    for (const [sideSign, lateral, width, farBank, color, seed] of [
      [-1, 7.5, 5.5, 33, 0x4a8fb8, 10],
      [1, 11, 3.8, 35, 0x3f7fa8, 11],
    ]) {
      const near = lateral - width / 2;
      const far = lateral + width / 2;
      this.group.add(createRiverStrip(curve, { u0, u1, sideSign, lateral, width, color }));
      this.group.add(createGrassBorder(curve, u0, u1, sideSign, Math.ceil(180 * ctx.particleScale)));
      for (const [lateral0, lateral1] of [[3.0, near + 0.08], [far - 0.08, farBank]]) {
        this.group.add(createTerrainStrip(curve, {
          u0, u1, sideSign, lateral0, lateral1, samplesU: 48,
          heightScale: 0.60, baseY: -0.20, color: 0x7c8b58, seed,
        }));
      }
    }
    this.group.add(createMountainRidges(curve, {
      u0, u1, sideSign: -1, lateral: 38, count: 6,
      color: 0x7a8a78, heightMin: 8, heightMax: 16, seed: 4,
    }));
    this.group.add(createBushField(curve, {
      u0, u1, sideSign: -1, lateral0: 12.4, lateral1: 15.8, count: 22, seed: 30,
    }));

    // 우측 산은 마을 뒤편에 두어 건축물 밑면을 가리지 않게 한다.
    this.group.add(createMountainRidges(curve, {
      u0, u1, sideSign: 1, lateral: 35, count: 8,
      color: 0x6e7d6c, heightMin: 12, heightMax: 24, seed: 5,
    }));
    this.group.add(createBushField(curve, {
      u0, u1, sideSign: 1, lateral0: 7.2, lateral1: 8.3, count: 22, seed: 31,
    }));
  }

}

class PrehistoricVillageStart extends Segment {
  constructor() {
    const r = stopRange(1, 0.32, 0.72);
    super({
      id: 'Prehistoric_PitHouseVillage_Start',
      ...r,
      fade: 0.03,
      environmentType: 'village-edge',
      leftLayout: 'dwellings',
      rightLayout: 'fields-rocks',
      ...clearSky('#ffc86a', '#e2c080', 1.2),
    });
  }

  _build(ctx) {
    const { curve } = ctx;
    const houses = [
      { t: 0.15, side: -1, lat: 14.4, s: 1.0 },
      { t: 0.4, side: -1, lat: 17.0, s: 0.85 },
      { t: 0.65, side: -1, lat: 13.8, s: 1.1 },
      { t: 0.3, side: 1, lat: 16.0, s: 0.9 },
    ];
    for (let i = 0; i < houses.length; i++) {
      const h = houses[i];
      const hut = createPitHouse(h.s, {
        wall: i % 2 ? 0x8a6a45 : 0x6e8b62,
        roof: 0x5c4634,
      });
      const u = THREE.MathUtils.lerp(this.start, this.end, h.t);
      orientOnRail(hut, curve, u, h.side * h.lat, 0);
      hut.rotation.y += hash2(i, 7) * 0.6;
      this.group.add(hut);
    }

    this.group.add(createFieldPatches(curve, {
      u0: this.start,
      u1: this.end,
      sideSign: 1,
      lateral: 17.8,
      count: 5,
      color: 0xc2a85a,
      seed: 40,
    }));
    this.group.add(createBushField(curve, {
      u0: this.start,
      u1: this.end,
      sideSign: -1,
      lateral0: 12.2,
      lateral1: 17.6,
      count: 20,
      seed: 41,
    }));

    // 바위
    for (let i = 0; i < 8; i++) {
      const rock = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.5 + hash2(i, 1) * 0.6, 0),
        new THREE.MeshLambertMaterial({ color: 0x8a8580 })
      );
      rock.userData.groundMode = 'rest';
      rock.material.userData.envFade = true;
      rock.material.userData.baseOpacity = 1;
      const u = THREE.MathUtils.lerp(this.start, this.end, hash2(i, 2));
      const side = i % 2 === 0 ? -1 : 1;
      const lateral = side < 0 ? 11.8 + hash2(i, 3) * 3.4 : 6.6 + hash2(i, 3) * 0.9;
      orientOnRail(rock, curve, u, side * lateral, 0.2);
      this.group.add(rock);
    }
  }
}

class PrehistoricVillageCore extends Segment {
  constructor() {
    const r = stopRange(1, 0.55, 0.92);
    super({
      id: 'Prehistoric_PitHouseVillage_Core',
      ...r,
      fade: 0.028,
      environmentType: 'village-core',
      leftLayout: 'residential',
      rightLayout: 'ritual-fields',
      ...clearSky('#ffb85a', '#dcb870', 1.15),
    });
  }

  _build(ctx) {
    const { curve } = ctx;

    // 좌: 주거 밀집
    for (let i = 0; i < 7; i++) {
      const hut = createPitHouse(0.85 + hash2(i, 1) * 0.35, {
        wall: 0x8a6a45,
        roof: 0x4f3a2a,
      });
      const u = THREE.MathUtils.lerp(this.start, this.end, (i + 0.2) / 7);
      const lat = 7.5 + (i % 3) * 1.4;
      orientOnRail(hut, curve, u, -lat, 0);
      hut.rotation.y += (i % 2 ? 0.4 : -0.3);
      this.group.add(hut);
    }

    // 우: 제사·밭·고인돌
    for (let i = 0; i < 4; i++) {
      const hut = createPitHouse(0.9, { wall: 0x6e8b62, roof: 0x455538 });
      const u = THREE.MathUtils.lerp(this.start, this.end, (i + 0.3) / 4);
      orientOnRail(hut, curve, u, 9 + i * 0.6, 0);
      this.group.add(hut);
    }

    const dolmen = createDolmen(1.35);
    orientOnRail(dolmen, curve, THREE.MathUtils.lerp(this.start, this.end, 0.55), 12.5, 0);
    this.group.add(dolmen);

    // 제단
    const altar = new THREE.Mesh(
      new THREE.CylinderGeometry(1.6, 1.8, 0.35, 8),
      new THREE.MeshLambertMaterial({ color: 0x7a7268 })
    );
    altar.userData.groundMode = 'rest';
    altar.material.userData.envFade = true;
    altar.material.userData.baseOpacity = 1;
    orientOnRail(altar, curve, THREE.MathUtils.lerp(this.start, this.end, 0.7), 11, 0.2);
    this.group.add(altar);

    this.group.add(createFieldPatches(curve, {
      u0: this.start,
      u1: this.end,
      sideSign: 1,
      lateral: 14,
      count: 6,
      color: 0xb89a4e,
      seed: 55,
    }));

    this.group.add(createTerrainStrip(curve, {
      u0: this.start,
      u1: this.end,
      sideSign: -1,
      lateral0: 4,
      lateral1: 16,
      heightScale: 0.9,
      color: 0x6a8448,
      seed: 56,
    }));
    this.group.add(createTerrainStrip(curve, {
      u0: this.start,
      u1: this.end,
      sideSign: 1,
      lateral0: 4,
      lateral1: 17,
      heightScale: 1.1,
      color: 0x748c52,
      seed: 57,
    }));
  }
}

class PrehistoricHutTransition extends Segment {
  constructor() {
    // 선사 끝 → 삼국 초에 걸쳐 레일이 움집 내부를 통과
    super({
      id: 'Prehistoric_Transition_HutInterior',
      start: stopRange(1, 0.86, 1).start,
      end: stopRange(2, 0, 0.12).end,
      fade: 0.012,
      environmentType: 'transition',
      transitionType: 'interior',
      leftLayout: 'occluded',
      rightLayout: 'occluded',
      lightingProfile: { color: '#5a3a22', intensity: 0.45 },
      fogProfile: { color: '#1a120c', near: 250, far: 500, bg: '#120c08' },
    });
  }

  _build(ctx) {
    const { curve } = ctx;
    const mid = (this.start + this.end) * 0.5;
    const hut = createRailPassage(curve, mid, {
      length: 16, width: 5.4, height: 4.4, style: 'hut',
    });
    this.group.add(hut);

    // 입구 옆에 안내용 움집을 배치해 카메라 통로를 비운다.
    const deco = createPitHouse(1.6, { wall: 0x6a4e38, roof: 0x3d2c20 });
    orientOnRail(deco, curve, this.start + 0.004, -6.8, 0);
    deco.scale.z *= 0.2;
    this.group.add(deco);

    this._ember = new THREE.PointLight(0xff9340, 0.8, 10, 2);
    orientOnRail(this._ember, curve, mid, 0, 1.6);
    hut.add(this._ember);
  }

  _update(state) {
    if (!this._ember) return;
    // 진행도 기반: 중반에 가장 어둡고, 출구에서 풀린다
    const span = this.end - this.start || 1;
    const local = smoothstep((state.u - this.start) / span);
    const interior = Math.sin(local * Math.PI); // 0→1→0
    this._ember.intensity = 0.35 + interior * 0.9 + Math.sin(state.time * 3.5) * 0.05;
  }

  sampleAtmosphere(u) {
    const base = super.sampleAtmosphere(u);
    if (!base) return null;
    const span = this.end - this.start || 1;
    const local = clamp01((u - this.start) / span);
    const interior = Math.sin(local * Math.PI);
    base.transitionBoost = interior;
    base.fog = {
      ...base.fog,
      near: 250,
      far: 500,
      bg: interior > 0.35 ? '#120c08' : base.fog.bg,
    };
    base.light = {
      ...base.light,
      intensity: THREE.MathUtils.lerp(0.85, 0.4, interior),
    };
    return base;
  }
}

class ThreeKingdomsBurialHill extends Segment {
  constructor() {
    const r = stopRange(2, 0.05, 0.55);
    super({
      id: 'ThreeKingdoms_BurialHill',
      ...r,
      fade: 0.025,
      environmentType: 'burial',
      leftLayout: 'stone-tombs',
      rightLayout: 'workshop-hill',
      ...clearSky('#b9d4ff', '#a9bfdc', 1.15),
    });
  }

  _build(ctx) {
    const { curve } = ctx;
    this.group.add(createBurialHill(curve, THREE.MathUtils.lerp(this.start, this.end, 0.25), -1, 11));
    this.group.add(createBurialHill(curve, THREE.MathUtils.lerp(this.start, this.end, 0.55), -1, 13));
    this.group.add(createWorkshopShed(curve, THREE.MathUtils.lerp(this.start, this.end, 0.4), 1, 10));
    this.group.add(createWorkshopShed(curve, THREE.MathUtils.lerp(this.start, this.end, 0.7), 1, 12));

    this.group.add(createTerrainStrip(curve, {
      u0: this.start,
      u1: this.end,
      sideSign: -1,
      lateral0: 3.5,
      lateral1: 18,
      heightScale: 2.2,
      color: 0x6a7a58,
      seed: 70,
    }));
    this.group.add(createTerrainStrip(curve, {
      u0: this.start,
      u1: this.end,
      sideSign: 1,
      lateral0: 3.5,
      lateral1: 17,
      heightScale: 1.6,
      color: 0x5e7350,
      seed: 71,
    }));
    this.group.add(createBushField(curve, {
      u0: this.start,
      u1: this.end,
      sideSign: -1,
      lateral0: 5,
      lateral1: 12,
      count: 22,
      colors: [0x4a6a40, 0x5c7a4a],
      seed: 72,
    }));
    this.group.add(createMountainRidges(curve, {
      u0: this.start,
      u1: this.end,
      sideSign: 1,
      lateral: 26,
      count: 5,
      color: 0x6a7880,
      heightMin: 9,
      heightMax: 16,
      seed: 73,
    }));
  }
}

export function createPhaseOneSegments() {
  return [
    new IntroMuseumExterior(),
    new IntroMuseumLobby(),
    new IntroTimePortal(),
    new PrehistoricRiverMountains(),
    new PrehistoricVillageStart(),
    new PrehistoricVillageCore(),
    new PrehistoricHutTransition(),
    new ThreeKingdomsBurialHill(),
    ...createRestEraSegments(),
  ];
}
