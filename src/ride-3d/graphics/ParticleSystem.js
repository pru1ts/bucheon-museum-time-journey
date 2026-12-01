import * as THREE from 'three';
import { rideTime } from './shaders/wind.js';

const pointScale = { value: 500 };

export function setParticleViewport(height, pixelRatio) {
  pointScale.value = height * pixelRatio * 0.83;
}

export class ParticleSystem extends THREE.Points {
  constructor({ count, spread, velocity, lifetime, size, color, opacity, mode = 'glow',
    wind = 0, gravity = 0, seed = 1 }) {
    const geometry = new THREE.BufferGeometry();
    const position = new Float32Array(count * 3);
    const motion = new Float32Array(count * 3);
    const traits = new Float32Array(count * 4);
    let state = seed >>> 0;
    const random = () => {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0;
      return state / 4294967296;
    };
    for (let i = 0; i < count; i++) {
      for (let axis = 0; axis < 3; axis++) {
        position[i * 3 + axis] = (random() - 0.5) * spread[axis];
        motion[i * 3 + axis] = velocity[axis] * (0.63 + random() * 0.74);
      }
      traits[i * 4] = random();
      traits[i * 4 + 1] = lifetime * (0.7 + random() * 0.6);
      traits[i * 4 + 2] = size * (0.68 + random() * 0.64);
      traits[i * 4 + 3] = random();
    }
    geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
    geometry.setAttribute('particleVelocity', new THREE.BufferAttribute(motion, 3));
    geometry.setAttribute('particleTraits', new THREE.BufferAttribute(traits, 4));

    const material = new THREE.ShaderMaterial({
      uniforms: {
        time: rideTime, pointScale, color: { value: new THREE.Color(color) },
        wind: { value: wind }, gravity: { value: gravity }, opacity: { value: opacity },
        weight: { value: 1 },
      },
      defines: { ['PARTICLE_' + mode.toUpperCase()]: 1 },
      depthWrite: false,
      transparent: true,
      vertexShader: `
        uniform float time, pointScale, wind, gravity;
        attribute vec3 particleVelocity;
        attribute vec4 particleTraits;
        varying float vFade, vAge, vAngle, vTint;
        void main() {
          float phase = particleTraits.x * 6.2831853;
          float age = mod(time + particleTraits.y * particleTraits.x, particleTraits.y);
          vAge = age / particleTraits.y;
          vAngle = phase + age * (1.2 + particleTraits.w);
          vTint = particleTraits.w;
          vec3 p = position + particleVelocity * age;
          p.x += wind * age + sin(age * 1.64 + phase) * wind * 0.52;
          p.z += cos(age * 1.26 + phase) * wind * 0.67;
          p.y -= 0.5 * gravity * age * age;
          #ifdef PARTICLE_VORTEX
            float angle = phase + time * 1.24;
            float radius = 1.0 + particleTraits.w * 1.9;
            p.xy = vec2(cos(angle), sin(angle)) * radius + position.xy * 0.17;
          #endif
          vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          float size = particleTraits.z;
          #ifdef PARTICLE_SMOKE
            size *= 0.53 + vAge * 1.47;
          #endif
          gl_PointSize = clamp(size * pointScale / max(0.5, -mvPosition.z), 1.0, 110.0);
          vFade = smoothstep(0.0, 0.16, vAge) * (1.0 - smoothstep(0.51, 1.0, vAge));
        }
      `,
      fragmentShader: `
        uniform vec3 color;
        uniform float opacity, weight;
        varying float vFade, vAge, vAngle, vTint;
        void main() {
          vec2 p = gl_PointCoord * 2.0 - 1.0;
          float c = cos(vAngle), s = sin(vAngle);
          p = mat2(c, s, -s, c) * p;
          vec3 tint = color * (0.78 + vTint * 0.40);
          float mask = 1.0 - smoothstep(0.12, 1.0, length(p));
          #ifdef PARTICLE_SMOKE
            float billow = 0.12 * sin(p.x * 13.0 + vAngle) * cos(p.y * 9.0 - vAngle);
            mask = pow(1.0 - smoothstep(0.15, 0.94, length(p) + billow), 1.6);
            tint *= 1.0 - vAge * 0.28;
          #endif
          #ifdef PARTICLE_PETAL
            p.x /= 0.4 + abs(s) * 0.55;
            mask = 1.0 - smoothstep(0.63, 0.98, length(p * vec2(1.3, 1.0)));
          #endif
          #ifdef PARTICLE_EMBER
            tint *= mix(3.2, 0.74, vAge);
            tint.g *= 1.0 - vAge * 0.65;
          #endif
          #ifdef PARTICLE_VORTEX
            tint *= 1.3;
          #endif
          gl_FragColor = vec4(tint, mask * vFade * opacity * weight);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    });
    super(geometry, material);
    // The GPU moves points beyond the static spawn bounds.
    this.frustumCulled = false;
    this.name = `particles-${mode}`;
    this.userData.particles = true;
  }

  setWeight(weight) {
    this.material.uniforms.weight.value = weight;
  }
}
