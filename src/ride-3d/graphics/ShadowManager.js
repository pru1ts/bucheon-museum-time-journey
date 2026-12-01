import * as THREE from 'three';

export function applyMeshShadows(root) {
  root.traverse((object) => {
    const material = object.material;
    if (!object.isMesh || !material || Array.isArray(material)) return;
    if (!material.isMeshStandardMaterial && !material.isMeshLambertMaterial) return;
    if (material.transparent || object.userData.noShadows) return;
    object.receiveShadow = true;
    object.castShadow = !object.userData.ground;
  });
}

export class ShadowManager {
  constructor(renderer, scene, sun, resolution) {
    this.sun = sun;
    this.enabled = resolution > 0;
    if (!this.enabled) return;

    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    sun.castShadow = true;
    scene.add(sun.target);
    const radius = 37;
    this.texel = 2 * radius / resolution;
    this.direction = sun.position.clone().normalize();
    this.right = new THREE.Vector3(0, 1, 0).cross(this.direction).normalize();
    this.up = new THREE.Vector3().crossVectors(this.direction, this.right).normalize();
    this.focus = new THREE.Vector3();
    this.lastLight = new THREE.Vector3().setScalar(Infinity);
    renderer.shadowMap.autoUpdate = false;

    const shadow = sun.shadow;
    shadow.mapSize.set(resolution, resolution);
    Object.assign(shadow.camera, {
      left: -radius, right: radius, top: radius, bottom: -radius, near: 8, far: 150,
    });
    shadow.camera.updateProjectionMatrix();
    shadow.normalBias = 0.047;
    shadow.bias = -0.00015;
  }

  update(position, ahead, renderer, time, force) {
    if (!this.enabled) return;
    const focus = this.focus.copy(ahead).lerp(position, 0.30);
    const horizontal = focus.dot(this.right);
    const vertical = focus.dot(this.up);
    focus.addScaledVector(this.right, Math.round(horizontal / this.texel) * this.texel - horizontal);
    focus.addScaledVector(this.up, Math.round(vertical / this.texel) * this.texel - vertical);
    const moved = this.lastLight.distanceToSquared(focus) > this.texel ** 2;
    const refresh = moved || time !== this.lastTime;
    if (!force && (!refresh || Math.abs(time - this.lastTime) < 1 / 36)) return;
    this.lastTime = time;
    this.lastLight.copy(focus);
    this.sun.target.position.copy(focus);
    this.sun.position.copy(focus).addScaledVector(this.direction, 73);
    renderer.shadowMap.needsUpdate = true;
  }
}
