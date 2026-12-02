import * as THREE from 'three';
import { rideTime } from './wind.js';
import { noise2d } from './noise.js';

export function fireMaterial(phase) {
  return new THREE.ShaderMaterial({
    uniforms: { time: rideTime, phase: { value: phase }, flicker: { value: 1 } },
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float time, phase, flicker;
      varying vec2 vUv;
      ${noise2d}
      void main() {
        float y = vUv.y;
        float t = time + phase;
        float n = noise(vec2(vUv.x * 5.0, y * 3.8 - t * 3.3));
        n = n * 0.70 + 0.30 * noise(vec2(vUv.x * 10.1 + phase, y * 9.5 - t * 5.1));
        float x = abs((vUv.x - 0.5) * 2.0 + (n - 0.5) * y * 0.72);
        float width = (1.0 - pow(y, 0.68)) * 0.97;
        float shape = width - x + (n - 0.51) * (0.21 + y * 0.54);
        float alpha = smoothstep(-0.04, 0.14, shape) * smoothstep(0.0, 0.10, y);
        alpha *= 1.0 - smoothstep(0.72, 1.0, y);
        float heat = smoothstep(0.04, 0.47, shape) * (0.93 - y * 0.57);
        vec3 color = mix(vec3(0.82, 0.045, 0.003), vec3(2.55, 0.48, 0.014), smoothstep(0.1, 0.52, heat));
        color = mix(color, vec3(4.0, 2.01, 0.29), smoothstep(0.43, 0.89, heat));
        gl_FragColor = vec4(color * flicker, alpha * 0.92);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
}
