import * as THREE from 'three';
import { noise2d } from './noise.js';
import { rideTime } from './wind.js';

export function portalMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { time: rideTime, energy: { value: 0 } },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float time, energy;
      varying vec2 vUv;
      ${noise2d}
      void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        float radius = length(p);
        float angle = atan(p.y, p.x + 0.00001);
        float n = noise(p * 4.0 + vec2(time * 0.33, -time * 0.51));
        float swirl = 0.5 + 0.5 * sin(5.0 * angle + radius * 19.0 + time * 2.9 + n * 3.0);
        float bands = pow(swirl, 4.0);
        float ring = exp(-abs(radius - 0.74 - sin(time * 1.6) * 0.035) * 17.0);
        float core = exp(-radius * radius * 13.0);
        float edge = 1.0 - smoothstep(0.78, 1.0, max(abs(p.x), abs(p.y)));
        vec3 color = mix(vec3(0.025, 0.17, 0.47), vec3(0.15, 0.80, 1.44), bands);
        color += vec3(0.36, 0.91, 1.74) * (ring * 1.25 + core * (1.1 + energy * 0.45));
        gl_FragColor = vec4(color, edge * (0.44 + bands * 0.36 + core * 0.12));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
}
