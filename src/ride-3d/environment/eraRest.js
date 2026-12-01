import * as THREE from 'three';
import { Segment } from './Segment.js';
import { createOnggiKiln } from '../graphics/Kiln.js';
import { surfaceMaterial } from '../graphics/MaterialManager.js';
import { ParticleSystem } from '../graphics/ParticleSystem.js';
import {
  createApartment,
  createBushField,
  createChimneyStack,
  createDisplayCase,
  createFieldPatches,
  createHanok,
  createMountainRidges,
  createMuseumBlock,
  createOnggiJar,
  createParkBalustrade,
  createPeachTree,
  createSchoolBuilding,
  createTentClassroom,
  createTerrainStrip,
  createRailPassage,
  createWorkshopShed,
  createZelkova,
} from './primitives.js';
import { clamp01, hash2, orientFacadeOnRail, orientOnRail, smoothstep } from './utils.js';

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

class InteriorTransition extends Segment {
  constructor(config) {
    super({
      fade: 0.012,
      environmentType: 'transition',
      transitionType: 'interior',
      ...config,
    });
    this._style = config.corridorStyle || 'hut';
  }

  _build(ctx) {
    const { curve } = ctx;
    const mid = (this.start + this.end) * 0.5;
    const hut = this._style === 'hut';
    const tunnel = createRailPassage(curve, mid, {
      width: hut ? 5.2 : 4.8,
      height: hut ? 4.2 : 3.8,
      style: this._style,
      palette: hut ? undefined : this._palette,
    });
    this.group.add(tunnel);
    this._lamp = new THREE.PointLight(0xffb070, 0.9, 12, 2);
    orientOnRail(this._lamp, curve, mid, 0, 1.8);
    tunnel.add(this._lamp);
  }

  _update(state) {
    if (!this._lamp) return;
    const span = this.end - this.start || 1;
    const local = smoothstep((state.u - this.start) / span);
    const interior = Math.sin(local * Math.PI);
    this._lamp.intensity = 0.4 + interior * 1.0;
  }

  sampleAtmosphere(u) {
    const base = super.sampleAtmosphere(u);
    if (!base) return null;
    const span = this.end - this.start || 1;
    const local = clamp01((u - this.start) / span);
    const interior = Math.sin(local * Math.PI);
    base.light = {
      ...base.light,
      intensity: THREE.MathUtils.lerp(0.85, 0.35, interior),
    };
    // 배경만 어둡게 — 거리 안개로 흐리게 만들지 않는다
    base.fog = {
      ...base.fog,
      near: 250,
      far: 500,
      bg: interior > 0.35 ? '#1a1410' : base.fog.bg,
    };
    return base;
  }
}

export class ThreeKingdomsWorkshop extends Segment {
  constructor() {
    const r = stopRange(2, 0.4, 0.92);
    super({
      id: 'ThreeKingdoms_Workshop',
      ...r,
      fade: 0.025,
      environmentType: 'workshop',
      leftLayout: 'learning-hall',
      rightLayout: 'pottery-yard',
      ...clearSky('#b9d4ff', '#a9bfdc', 1.15),
    });
  }

  _build(ctx) {
    const { curve } = ctx;
    for (let i = 0; i < 4; i++) {
      const hall = createHanok(0.85, { wall: 0xe8e0d0, roof: 0x4a5560, wood: 0x6a5040 });
      const u = THREE.MathUtils.lerp(this.start, this.end, (i + 0.2) / 4);
      orientOnRail(hall, curve, u, -9 - (i % 2), 0);
      this.group.add(hall);
    }
    for (let i = 0; i < 3; i++) {
      this.group.add(createWorkshopShed(
        curve,
        THREE.MathUtils.lerp(this.start, this.end, (i + 0.3) / 3),
        1,
        9 + i
      ));
    }
    this.group.add(createTerrainStrip(curve, {
      u0: this.start, u1: this.end, sideSign: -1, lateral0: 3, lateral1: 16,
      heightScale: 1.4, color: 0x6a7a58, seed: 80,
    }));
    this.group.add(createTerrainStrip(curve, {
      u0: this.start, u1: this.end, sideSign: 1, lateral0: 3, lateral1: 15,
      heightScale: 1.2, color: 0x5e7350, seed: 81,
    }));
    this.group.add(createBushField(curve, {
      u0: this.start, u1: this.end, sideSign: 1, lateral0: 5, lateral1: 12, count: 18, seed: 82,
    }));
  }
}

export class ThreeKingdomsToJoseonGate extends InteriorTransition {
  constructor() {
    super({
      id: 'ThreeKingdoms_Transition_StoneHall',
      start: stopRange(2, 0.88, 1).start,
      end: stopRange(3, 0, 0.1).end,
      lightingProfile: { color: '#8aa0c0', intensity: 0.45 },
      fogProfile: { color: '#1a2030', near: 250, far: 500, bg: '#141820' },
      corridorStyle: 'corridor',
      _palette: { wall: 0x6a7080, dark: 0x1a1e28, roof: 0x3a4050 },
    });
    this._palette = { wall: 0x6a7080, dark: 0x1a1e28, roof: 0x3a4050 };
  }
}

export class JoseonSarangbang extends Segment {
  constructor() {
    const r = stopRange(3, 0.05, 0.4);
    super({
      id: 'Joseon_Sarangbang',
      ...r,
      fade: 0.022,
      environmentType: 'joseon',
      leftLayout: 'sarangbang',
      rightLayout: 'garden-stones',
      ...clearSky('#ffc078', '#f0d0a0', 1.05),
    });
  }

  _build(ctx) {
    const { curve } = ctx;
    for (let i = 0; i < 3; i++) {
      const house = createHanok(1.0, { wall: 0xf5ead8, roof: 0x3a3834 });
      orientOnRail(house, curve, THREE.MathUtils.lerp(this.start, this.end, (i + 0.25) / 3), -10, 0);
      this.group.add(house);
    }
    for (let i = 0; i < 6; i++) {
      const stone = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.45 + hash2(i, 1) * 0.4, 0),
        surfaceMaterial('stone', 0x8c7564)
      );
      orientOnRail(
        stone,
        curve,
        THREE.MathUtils.lerp(this.start, this.end, hash2(i, 2)),
        (i % 2 ? 1 : -1) * (6 + hash2(i, 3) * 3),
        0.3
      );
      this.group.add(stone);
    }
    this.group.add(createTerrainStrip(curve, {
      u0: this.start, u1: this.end, sideSign: -1, lateral0: 3, lateral1: 15,
      heightScale: 0.8, color: 0x7a8a55, seed: 90,
    }));
    this.group.add(createTerrainStrip(curve, {
      u0: this.start, u1: this.end, sideSign: 1, lateral0: 3, lateral1: 14,
      heightScale: 0.7, color: 0x6f8448, seed: 91,
    }));
  }
}

export class JoseonRoyalAndOnggi extends Segment {
  constructor() {
    const r = stopRange(3, 0.32, 0.9);
    super({
      id: 'Joseon_RoyalRoom_OnggiVillage',
      ...r,
      fade: 0.025,
      environmentType: 'joseon',
      leftLayout: 'royal-hall',
      rightLayout: 'onggi-village',
      ...clearSky('#ffb36b', '#e8c090', 1.0),
    });
  }

  _build(ctx) {
    const { curve } = ctx;
    const palace = createHanok(1.35, { wall: 0xf8f0e0, roof: 0x2a2824, wood: 0x8b1a1a });
    orientOnRail(palace, curve, THREE.MathUtils.lerp(this.start, this.end, 0.25), -12, 0);
    this.group.add(palace);

    const school = createHanok(1.1, { wall: 0xf0e6d4, roof: 0x403830 });
    orientOnRail(school, curve, THREE.MathUtils.lerp(this.start, this.end, 0.45), -11, 0);
    this.group.add(school);

    for (let i = 0; i < 5; i++) {
      const hut = createHanok(0.7, { wall: 0xe8d8c0, roof: 0x5a4030 });
      orientOnRail(hut, curve, THREE.MathUtils.lerp(this.start, this.end, 0.5 + i * 0.08), 9 + (i % 2), 0);
      this.group.add(hut);
    }
    for (let i = 0; i < 12; i++) {
      const jar = createOnggiJar(0.7 + hash2(i, 1) * 0.5);
      jar.userData.groundMode = 'rest';
      orientOnRail(
        jar,
        curve,
        THREE.MathUtils.lerp(this.start, this.end, 0.55 + hash2(i, 2) * 0.35),
        7 + hash2(i, 3) * 4,
        0
      );
      this.group.add(jar);
    }
    this._kiln = createOnggiKiln({ particleScale: ctx.particleScale, size: 0.92 });
    orientOnRail(this._kiln, curve, THREE.MathUtils.lerp(this.start, this.end, 0.78), 11, 0);
    this._kiln.rotateY(-Math.PI / 2);
    this.group.add(this._kiln);

    this.group.add(createTerrainStrip(curve, {
      u0: this.start, u1: this.end, sideSign: -1, lateral0: 3.5, lateral1: 16,
      heightScale: 0.9, color: 0x6a7a48, seed: 92,
    }));
    this.group.add(createTerrainStrip(curve, {
      u0: this.start, u1: this.end, sideSign: 1, lateral0: 3.5, lateral1: 16,
      heightScale: 1.0, color: 0x748850, seed: 93,
    }));
  }
  _update(state) {
    this._kiln.userData.updateFire(state.time, this.weight);
  }
}

export class JoseonToSchoolGate extends InteriorTransition {
  constructor() {
    super({
      id: 'Joseon_Transition_BuildingInterior',
      start: stopRange(3, 0.88, 1).start,
      end: stopRange(4, 0, 0.1).end,
      lightingProfile: { color: '#6a4a30', intensity: 0.4 },
      fogProfile: { color: '#1a120c', near: 250, far: 500, bg: '#120c08' },
      corridorStyle: 'corridor',
    });
    this._palette = { wall: 0x6b4423, dark: 0x1a120c, roof: 0x3d2c20 };
  }
}

export class ModernSchoolExterior extends Segment {
  constructor() {
    const r = stopRange(4, 0.05, 0.55);
    super({
      id: 'ModernSchool_Exterior',
      ...r,
      fade: 0.022,
      environmentType: 'school',
      leftLayout: 'classroom-wing',
      rightLayout: 'playground',
      ...clearSky('#ffe3b0', '#d4c8a8', 1.15),
    });
  }

  _build(ctx) {
    const { curve } = ctx;
    const school = createSchoolBuilding(1.0);
    orientFacadeOnRail(school, curve, THREE.MathUtils.lerp(this.start, this.end, 0.35), -13);
    this.group.add(school);
    const school2 = createSchoolBuilding(0.75);
    orientFacadeOnRail(school2, curve, THREE.MathUtils.lerp(this.start, this.end, 0.65), 14);
    this.group.add(school2);

    this.group.add(createFieldPatches(curve, {
      u0: this.start, u1: this.end, sideSign: 1, lateral: 8, count: 4, color: 0x6a9a4a, seed: 100,
    }));
    this.group.add(createTerrainStrip(curve, {
      u0: this.start, u1: this.end, sideSign: -1, lateral0: 3, lateral1: 16,
      heightScale: 0.5, color: 0x7a8a58, seed: 101,
    }));
    this.group.add(createTerrainStrip(curve, {
      u0: this.start, u1: this.end, sideSign: 1, lateral0: 3, lateral1: 15,
      heightScale: 0.4, color: 0x6f9050, seed: 102,
    }));
    this.group.add(createBushField(curve, {
      u0: this.start, u1: this.end, sideSign: -1, lateral0: 5, lateral1: 11, count: 16, seed: 103,
    }));
  }
}

export class ColonialClassroom extends Segment {
  constructor() {
    const r = stopRange(4, 0.45, 0.92);
    super({
      id: 'Colonial_Classroom',
      ...r,
      fade: 0.025,
      environmentType: 'colonial',
      leftLayout: 'desks',
      rightLayout: 'yard-gate',
      ...clearSky('#d8c8a0', '#b0a488', 0.85),
    });
  }

  _build(ctx) {
    const { curve } = ctx;
    const school = createSchoolBuilding(0.9);
    orientFacadeOnRail(school, curve, THREE.MathUtils.lerp(this.start, this.end, 0.4), -12);
    this.group.add(school);
    const annex = createSchoolBuilding(0.68);
    orientFacadeOnRail(annex, curve, THREE.MathUtils.lerp(this.start, this.end, 0.79), -11.4);
    this.group.add(annex);

    for (let i = 0; i < 8; i++) {
      const desk = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 0.55, 0.7),
        surfaceMaterial('wood', 0xa48259)
      );
      desk.userData.groundMode = 'rest';
      orientOnRail(
        desk,
        curve,
        THREE.MathUtils.lerp(this.start, this.end, 0.2 + i * 0.08),
        (i % 2 ? -1 : 1) * (6.5 + (i % 3) * 0.4),
        0.3
      );
      this.group.add(desk);
    }
    // Low-angle light passes through the opening between the window mullions.
    const classroom = new THREE.Group();
    classroom.name = 'windowed-classroom';
    classroom.userData.groundMode = 'foundation';
    orientFacadeOnRail(classroom, curve, THREE.MathUtils.lerp(this.start, this.end, 0.59), 7.3);
    const oak = surfaceMaterial('wood', 0x8b623f);
    const plaster = surfaceMaterial('concrete', 0xd2bf95);
    const platform = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.16, 5.2), oak);
    platform.userData.ground = true;
    platform.position.set(0, 0.04, 1.0);
    classroom.add(platform);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.75, 0.28), plaster);
    sill.position.set(0, 0.43, -1.7);
    classroom.add(sill);
    for (const x of [-4.4, -2.2, 0, 2.2, 4.4]) {
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.15, 2.45, 0.22), oak);
      mullion.position.set(x, 1.88, -1.7);
      classroom.add(mullion);
    }
    const header = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.20, 0.30), oak);
    header.position.set(0, 3.13, -1.7);
    classroom.add(header);

    const desks = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), oak, 24);
    desks.name = 'classroom-desks';
    const deskPart = new THREE.Object3D();
    let deskIndex = 0;
    for (const z of [-0.16, 1.62]) {
      for (const x of [-3.09, -1.10, 1.10, 3.09]) {
        deskPart.position.set(x, 0.72, z);
        deskPart.scale.set(1.29, 0.13, 0.64);
        deskPart.updateMatrix();
        desks.setMatrixAt(deskIndex++, deskPart.matrix);
        for (const sign of [-1, 1]) {
          deskPart.position.set(x + sign * 0.49, 0.36, z);
          deskPart.scale.set(0.12, 0.67, 0.51);
          deskPart.updateMatrix();
          desks.setMatrixAt(deskIndex++, deskPart.matrix);
        }
      }
    }
    desks.instanceMatrix.needsUpdate = true;
    classroom.add(desks);

    const windowLight = new THREE.SpotLight(0xffdc99, 72, 15, Math.PI / 5, 0.5, 2);
    windowLight.position.set(-2.5, 3.85, -2.7);
    windowLight.target.position.set(0.6, 0.25, 2.4);
    classroom.add(windowLight, windowLight.target);
    this._dust = new ParticleSystem({
      count: Math.ceil(86 * ctx.particleScale), size: 0.035, seed: 64,
      spread: [6.1, 1.3, 3.3], velocity: [0.07, 0.017, 0.08], lifetime: 6.3,
      color: 0xffdeb0, opacity: 0.66, wind: 0.085,
    });
    this._dust.position.set(-0.3, 1.8, 0.35);
    classroom.add(this._dust);
    this.group.add(classroom);
    this.group.add(createTerrainStrip(curve, {
      u0: this.start, u1: this.end, sideSign: -1, lateral0: 3, lateral1: 14,
      heightScale: 0.4, color: 0x6a7050, seed: 110,
    }));
    this.group.add(createTerrainStrip(curve, {
      u0: this.start, u1: this.end, sideSign: 1, lateral0: 3, lateral1: 14,
      heightScale: 0.35, color: 0x627048, seed: 111,
    }));
  }
  _update() {
    this._dust.setWeight(this.weight);
  }
}

export class SchoolToLiberationGate extends InteriorTransition {
  constructor() {
    super({
      id: 'Colonial_Transition_Hallway',
      start: stopRange(4, 0.88, 1).start,
      end: stopRange(5, 0, 0.1).end,
      lightingProfile: { color: '#5a5040', intensity: 0.4 },
      fogProfile: { color: '#1a1810', near: 250, far: 500, bg: '#12100c' },
      corridorStyle: 'corridor',
    });
    this._palette = { wall: 0x8a7060, dark: 0x1a1410, roof: 0x4a4038 };
  }
}

export class LiberationTentSchool extends Segment {
  constructor() {
    const r = stopRange(5, 0.05, 0.92);
    super({
      id: 'Liberation_TentSchool',
      ...r,
      fade: 0.022,
      environmentType: 'liberation',
      leftLayout: 'tent-class',
      rightLayout: 'open-air-class',
      ...clearSky('#fff4d6', '#d9d2bd', 1.25),
    });
  }

  _build(ctx) {
    const { curve } = ctx;
    for (let i = 0; i < 5; i++) {
      const tent = createTentClassroom(0.9 + hash2(i, 1) * 0.3);
      orientFacadeOnRail(tent, curve, THREE.MathUtils.lerp(this.start, this.end, (i + 0.2) / 5), -8 - (i % 2));
      this.group.add(tent);
    }
    for (let i = 0; i < 4; i++) {
      const tent = createTentClassroom(0.8);
      orientFacadeOnRail(tent, curve, THREE.MathUtils.lerp(this.start, this.end, (i + 0.3) / 4), 9 + i * 0.4);
      this.group.add(tent);
    }
    const sign = new THREE.Group();
    sign.name = 'school-sign';
    sign.userData.groundMode = 'foundation';
    const board = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.79, 0.15), surfaceMaterial('wood', 0xb29168));
    board.position.y = 1.65;
    sign.add(board);
    const upright = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.75, 0.14), surfaceMaterial('wood', 0x675342));
    upright.position.set(-1.36, 0.85, -0.09);
    const secondUpright = upright.clone();
    secondUpright.position.x *= -1;
    sign.add(upright, secondUpright);
    orientFacadeOnRail(sign, curve, THREE.MathUtils.lerp(this.start, this.end, 0.15), -6);
    this.group.add(sign);

    this.group.add(createTerrainStrip(curve, {
      u0: this.start, u1: this.end, sideSign: -1, lateral0: 3, lateral1: 15,
      heightScale: 0.55, color: 0x8a8a60, seed: 120,
    }));
    this.group.add(createTerrainStrip(curve, {
      u0: this.start, u1: this.end, sideSign: 1, lateral0: 3, lateral1: 15,
      heightScale: 0.5, color: 0x808858, seed: 121,
    }));
    this.group.add(createBushField(curve, {
      u0: this.start, u1: this.end, sideSign: 1, lateral0: 5, lateral1: 12, count: 14, seed: 122,
    }));
  }
}

export class LiberationToModernGate extends InteriorTransition {
  constructor() {
    super({
      id: 'Liberation_Transition_TentInterior',
      start: stopRange(5, 0.88, 1).start,
      end: stopRange(6, 0, 0.1).end,
      lightingProfile: { color: '#6a5a40', intensity: 0.4 },
      fogProfile: { color: '#1a1610', near: 250, far: 500, bg: '#12100c' },
      corridorStyle: 'hut',
    });
  }
}

export class ModernCityGrowth extends Segment {
  constructor() {
    const r = stopRange(6, 0.05, 0.55);
    super({
      id: 'Modern_CityGrowth',
      ...r,
      fade: 0.022,
      environmentType: 'modern',
      leftLayout: 'peach-orchard',
      rightLayout: 'factories',
      ...clearSky('#ffd9a0', '#e0c29a', 1.2),
    });
  }

  _build(ctx) {
    const { curve } = ctx;
    for (let i = 0; i < 10; i++) {
      const tree = createPeachTree(0.8 + hash2(i, 1) * 0.4);
      orientOnRail(
        tree,
        curve,
        THREE.MathUtils.lerp(this.start, this.end, hash2(i, 2)),
        - (6 + hash2(i, 3) * 6),
        0
      );
      this.group.add(tree);
      if (i % 3 === 0) {
        const petals = new ParticleSystem({
          count: Math.ceil(27 * ctx.particleScale), mode: 'petal', size: 0.105, seed: 142 + i,
          spread: [2.5, 0.5, 2.6], velocity: [0.15, -0.12, 0.24], lifetime: 4.6,
          color: 0xffadc5, opacity: 0.88, wind: 0.29, gravity: 0.16,
        });
        petals.position.set(0, 3.5, 0);
        tree.add(petals);
      }
    }
    for (let i = 0; i < 4; i++) {
      const stack = createChimneyStack(0.9 + i * 0.1);
      orientOnRail(stack, curve, THREE.MathUtils.lerp(this.start, this.end, 0.2 + i * 0.18), 12 + i, 0);
      const smoke = new ParticleSystem({
        count: Math.ceil(34 * ctx.particleScale), mode: 'smoke', size: 1.28, seed: 157 + i,
        spread: [0.53, 0.34, 0.53], velocity: [0.15, 1.03, 0.10], lifetime: 6.8,
        color: 0x746e68, opacity: 0.25, wind: 0.51,
      });
      smoke.position.y = 10.45 * (0.9 + i * 0.1);
      stack.add(smoke);
      this.group.add(stack);
    }
    for (let i = 0; i < 3; i++) {
      const apt = createApartment(0.7 + i * 0.15);
      orientFacadeOnRail(apt, curve, THREE.MathUtils.lerp(this.start, this.end, 0.35 + i * 0.2), 16 + i * 2);
      this.group.add(apt);
    }
    this.group.add(createTerrainStrip(curve, {
      u0: this.start, u1: this.end, sideSign: -1, lateral0: 3, lateral1: 16,
      heightScale: 0.6, color: 0x6a8a48, seed: 130,
    }));
    this.group.add(createTerrainStrip(curve, {
      u0: this.start, u1: this.end, sideSign: 1, lateral0: 3, lateral1: 18,
      heightScale: 0.5, color: 0x7a7a68, seed: 131,
    }));
  }
}

export class ModernParkTree extends Segment {
  constructor() {
    const r = stopRange(6, 0.45, 0.92);
    super({
      id: 'Modern_ParkTree',
      ...r,
      fade: 0.025,
      environmentType: 'park',
      leftLayout: 'prehistoric-park',
      rightLayout: 'zelkova',
      ...clearSky('#ffe0a8', '#e8cfa8', 1.15),
    });
  }

  _build(ctx) {
    const { curve } = ctx;
    for (let i = 0; i < 3; i++) {
      const apt = createApartment(0.85);
      orientFacadeOnRail(apt, curve, 0.795 + i * 0.009, -14 - (i % 2) * 1.25);
      this.group.add(apt);
    }
    const zelkova = createZelkova(1.4);
    orientFacadeOnRail(zelkova, curve, 0.814, 11.4);
    this.group.add(zelkova);
    const zelkova2 = createZelkova(1.1);
    orientFacadeOnRail(zelkova2, curve, 0.876, -10.5);
    this.group.add(zelkova2);
    this.group.add(createParkBalustrade(curve, 0.813, 0.861));

    // 선사유적공원 느낌의 움집 복원
    for (let i = 0; i < 3; i++) {
      const hut = createHanok(0.55, { wall: 0x8a6a45, roof: 0x5c4634, wood: 0x4a3828 });
      orientFacadeOnRail(hut, curve, 0.798 + i * 0.007, -10.4 + (i % 2) * 1.1);
      this.group.add(hut);
    }

    this.group.add(createTerrainStrip(curve, {
      u0: this.start, u1: this.end, sideSign: -1, lateral0: 3, lateral1: 15,
      heightScale: 0.7, color: 0x5f8a4e, seed: 140,
    }));
    this.group.add(createTerrainStrip(curve, {
      u0: this.start, u1: this.end, sideSign: 1, lateral0: 3, lateral1: 15,
      heightScale: 0.65, color: 0x6a9058, seed: 141,
    }));
    this.group.add(createBushField(curve, {
      u0: this.start, u1: this.end, sideSign: 1, lateral0: 5, lateral1: 12, count: 20, seed: 142,
    }));
    this.group.add(createMountainRidges(curve, {
      u0: this.start, u1: 0.822, sideSign: -1, lateral: 22, count: 4,
      color: 0x7a8a78, heightMin: 8, heightMax: 14, seed: 143,
    }));
  }
}

export class ModernToEpilogueGate extends InteriorTransition {
  constructor() {
    super({
      id: 'Modern_Transition_MuseumEntry',
      start: stopRange(6, 0.88, 1).start,
      end: stopRange(7, 0, 0.1).end,
      lightingProfile: { color: '#d0d8e8', intensity: 0.55 },
      fogProfile: { color: '#c8d0e0', near: 250, far: 500, bg: '#b8c4d8' },
      corridorStyle: 'corridor',
    });
    this._palette = { wall: 0xd5dde8, dark: 0xc0c8d4, roof: 0xe8eef5 };
  }
}

export class EpilogueMuseumHall extends Segment {
  constructor() {
    const r = stopRange(7, 0.05, 1.0);
    super({
      id: 'Epilogue_MuseumHall',
      ...r,
      fade: 0.02,
      environmentType: 'epilogue',
      leftLayout: 'galleries',
      rightLayout: 'donor-hall',
      ...clearSky('#fff1d0', '#e6dcc4', 1.05),
    });
  }

  _build(ctx) {
    const { curve } = ctx;
    const main = createMuseumBlock(20, 9, 12, 0xd8e0ec);
    orientFacadeOnRail(main, curve, THREE.MathUtils.lerp(this.start, this.end, 0.35), -15);
    this.group.add(main);
    const wing = createMuseumBlock(12, 7, 8, 0xc8d2e0);
    orientFacadeOnRail(wing, curve, THREE.MathUtils.lerp(this.start, this.end, 0.55), 14);
    this.group.add(wing);

    // Keep the destination in view during the final narration, beyond the last camera position.
    const end = curve.getPointAt(1);
    const forward = curve.getTangentAt(0.9999);
    forward.y = 0;
    forward.normalize();
    const endFacade = createMuseumBlock(23, 8.6, 10, 0xe0dfd1);
    endFacade.position.copy(end).addScaledVector(forward, 19.5);
    endFacade.position.y -= 0.39;
    endFacade.rotation.y = Math.atan2(-forward.x, -forward.z);
    this.group.add(endFacade);
    const planterStone = surfaceMaterial('paver', 0x9b9e8d);
    const lawn = surfaceMaterial('grass', 0x677d53);
    const planterGeometry = new THREE.BoxGeometry(4.35, 0.39, 2.62);
    const lawnGeometry = new THREE.BoxGeometry(3.97, 0.12, 2.27);
    for (const sign of [-1, 1]) {
      const galleryWing = createMuseumBlock(8, 5.65, 7.6, sign < 0 ? 0xc6cec7 : 0xd6d4bd);
      galleryWing.position.set(sign * 13.5, 0, -0.65);
      endFacade.add(galleryWing);
      const planter = new THREE.Mesh(planterGeometry, planterStone);
      planter.position.set(sign * 9.2, -0.10, 9.3);
      const planting = new THREE.Mesh(lawnGeometry, lawn);
      planting.position.set(sign * 9.2, 0.12, 9.3);
      const tree = createZelkova(0.55);
      tree.position.set(sign * 9.2, 0.19, 9.3);
      endFacade.add(planter, planting, tree);
    }

    const plazaGeometry = new THREE.PlaneGeometry(39, 37);
    plazaGeometry.rotateX(-Math.PI / 2);
    const uv = plazaGeometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 11, uv.getY(i) * 10);
    const plaza = new THREE.Mesh(plazaGeometry, surfaceMaterial('paver', 0xb6ad97));
    plaza.name = 'museum-arrival-plaza';
    plaza.position.copy(end).addScaledVector(forward, 16.8);
    plaza.position.y -= 0.39;
    plaza.rotation.y = Math.atan2(forward.x, forward.z);
    plaza.userData.ground = true;
    plaza.userData.terrainSpan = [0.98, 1];
    this.group.add(plaza);

    for (let i = 0; i < 6; i++) {
      const cse = createDisplayCase(1.0, ['ceramic', 'stone', 'paper'][i % 3]);
      orientFacadeOnRail(
        cse,
        curve,
        THREE.MathUtils.lerp(this.start, this.end, 0.29 + i * 0.125),
        (i % 2 ? 1 : -1) * (5.2 + (i % 3) * 0.43),
        0
      );
      this.group.add(cse);
      if (i % 2 === 0) {
        const displayLight = new THREE.SpotLight(0xffedd3, 42, 7, Math.PI / 6, 0.52, 2);
        displayLight.position.set(0, 3.4, 0);
        displayLight.target.position.set(0, 0.9, 0);
        const glints = new ParticleSystem({
          count: Math.ceil(20 * ctx.particleScale), size: 0.065, seed: 218 + i,
          spread: [1.8, 1.05, 1.15], velocity: [0.036, 0.14, 0.03], lifetime: 5.7,
          color: 0xffdf9f, opacity: 0.68, wind: 0.05,
        });
        glints.position.set(0, 1.4, 0);
        cse.add(displayLight, displayLight.target, glints);
      }
    }

    this.group.add(createTerrainStrip(curve, {
      u0: this.start, u1: this.end, sideSign: -1, lateral0: 3, lateral1: 14,
      heightScale: 0.3, color: 0x8fa070, seed: 150,
    }));
    this.group.add(createTerrainStrip(curve, {
      u0: this.start, u1: this.end, sideSign: 1, lateral0: 3, lateral1: 14,
      heightScale: 0.3, color: 0x8aa068, seed: 151,
    }));
    this.group.add(createBushField(curve, {
      u0: this.start, u1: this.end, sideSign: -1, lateral0: 5, lateral1: 11, count: 12, seed: 152,
    }));
  }
}

export function createRestEraSegments() {
  return [
    new ThreeKingdomsWorkshop(),
    new ThreeKingdomsToJoseonGate(),
    new JoseonSarangbang(),
    new JoseonRoyalAndOnggi(),
    new JoseonToSchoolGate(),
    new ModernSchoolExterior(),
    new ColonialClassroom(),
    new SchoolToLiberationGate(),
    new LiberationTentSchool(),
    new LiberationToModernGate(),
    new ModernCityGrowth(),
    new ModernParkTree(),
    new ModernToEpilogueGate(),
    new EpilogueMuseumHall(),
  ];
}
