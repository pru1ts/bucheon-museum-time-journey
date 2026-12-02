import * as THREE from 'three';
import { surfaceMaterial } from './MaterialManager.js';
import { ParticleSystem } from './ParticleSystem.js';
import { fireMaterial } from './shaders/fire.js';

function barrelGeometry(width, height, depth, back = false) {
  const profile = new THREE.Shape();
  profile.moveTo(-width, 0);
  const steps = 24;
  for (let i = 1; i <= steps; i++) {
    const angle = Math.PI - i * Math.PI / steps;
    profile.lineTo(Math.cos(angle) * width, Math.sin(angle) * height);
  }
  if (!back) {
    for (let i = 0; i <= steps; i++) {
      const angle = i * Math.PI / steps;
      profile.lineTo(Math.cos(angle) * (width - 0.25), Math.sin(angle) * (height - 0.24));
    }
  }
  profile.closePath();
  return new THREE.ExtrudeGeometry(profile, { depth, bevelEnabled: false });
}

export function createOnggiKiln({ particleScale, size = 1 }) {
  const group = new THREE.Group();
  group.name = '옹기 가마';
  group.userData.groundMode = 'foundation';
  group.scale.setScalar(size);
  const brick = surfaceMaterial('brick', 0xa36242);
  const hearth = surfaceMaterial('stone', 0x5b4232);
  const vault = new THREE.Mesh(barrelGeometry(1.57, 1.79, 4.3), brick);
  vault.position.set(0, 0.07, -3.1);
  const mouth = new THREE.Mesh(barrelGeometry(0.88, 1.14, 0.88), brick);
  mouth.position.set(0, 0.055, 1.10);
  const backing = new THREE.Mesh(barrelGeometry(1.56, 1.78, 0.16, true), hearth);
  backing.position.set(0, 0.07, -3.20);
  // The reduced opening leaves a view into the firebox.
  const front = new THREE.Mesh(new THREE.ShapeGeometry((() => {
    const shape = new THREE.Shape();
    shape.moveTo(-1.57, 0);
    shape.absellipse(0, 0, 1.57, 1.79, Math.PI, 2 * Math.PI, true);
    shape.lineTo(0.68, 0);
    shape.absellipse(0, 0, 0.68, 0.94, 0, Math.PI, false);
    shape.lineTo(-1.57, 0);
    return shape;
  })()), brick);
  front.position.set(0, 0.07, 1.21);
  const floor = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.13, 5.45), hearth);
  floor.position.set(0, 0.005, -0.57);
  const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.41, 1.34, 12), brick);
  chimney.position.set(0, 1.72, -2.34);
  group.add(vault, mouth, front, backing, floor, chimney);

  const glow = new THREE.PointLight(0xffa047, 26, 9, 2);
  glow.position.set(0, 0.56, 0.58);
  const bounce = new THREE.PointLight(0xff7840, 8.5, 5.5, 2);
  bounce.position.set(0, 0.47, 2.05);
  group.add(glow, bounce);

  const flames = [0, 1, 2].map((i) => {
    const flame = new THREE.Mesh(new THREE.PlaneGeometry(1.18 - i * 0.15, 1.10 - i * 0.12), fireMaterial(i * 1.29));
    flame.position.set((i - 1) * 0.24, 0.52, 0.53 - i * 0.26);
    flame.rotation.y = (i - 1) * 0.53;
    group.add(flame);
    return flame;
  });

  const embers = new ParticleSystem({
    count: Math.ceil(37 * particleScale), mode: 'ember', size: 0.075, seed: 43,
    spread: [1.13, 0.21, 0.34], velocity: [0.09, 0.76, 0.22], lifetime: 1.7,
    color: 0xff983a, opacity: 0.89, wind: 0.23, gravity: 0.30,
  });
  embers.position.set(0, 0.33, 1.64);
  const smoke = new ParticleSystem({
    count: Math.ceil(30 * particleScale), mode: 'smoke', size: 0.88, seed: 97,
    spread: [0.34, 0.16, 0.3], velocity: [0.05, 0.83, 0.07], lifetime: 4.4,
    color: 0x7d726b, opacity: 0.24, wind: 0.32,
  });
  smoke.position.set(0, 2.48, -2.34);
  group.add(embers, smoke);

  group.userData.updateFire = (time, weight = 1) => {
    const flicker = 0.87 + 0.11 * Math.sin(time * 7.1) + 0.10 * Math.sin(time * 12.8 + 0.65) +
      0.07 * Math.cos(time * 21.1 + 0.23);
    glow.intensity = 26 * flicker * weight;
    bounce.intensity = 8.5 * flicker * weight;
    for (const flame of flames) flame.material.uniforms.flicker.value = flicker;
    embers.setWeight(weight);
    smoke.setWeight(weight);
  };
  return group;
}
