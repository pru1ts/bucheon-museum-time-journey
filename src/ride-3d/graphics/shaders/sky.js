import * as THREE from 'three';
import { noise2d } from './noise.js';

export function createRideSky(tint, sunDirection) {
  const material = new THREE.ShaderMaterial({
    uniforms: { tint: { value: tint }, sunDirection: { value: sunDirection.clone().normalize() } },
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 vDirection;
      void main() {
        vDirection = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 tint, sunDirection;
      varying vec3 vDirection;
      ${noise2d}
      void main() {
        vec3 ray = normalize(vDirection);
        float height = smoothstep(-0.01, 0.55, ray.y);
        vec3 horizon = mix(tint, vec3(0.69, 0.72, 0.71), 0.22);
        vec3 zenith = mix(tint * 0.56, vec3(0.12, 0.30, 0.54), 0.72);
        vec3 sky = mix(horizon, zenith, height);
        float alignment = max(0.0, dot(ray, sunDirection));
        sky += vec3(0.56, 0.32, 0.13) * pow(alignment, 38.0) * 0.31;
        sky += vec3(0.78, 0.53, 0.29) * smoothstep(0.99965, 0.99987, alignment);
        vec2 flow = (ray.xz / max(0.11, ray.y + 0.23)) * vec2(1.82, 2.72);
        float cloud = noise(flow) * 0.60 + noise(flow * 2.11 + vec2(11.4, 3.2)) * 0.27 +
          noise(flow * 4.35 + vec2(1.9, 21.5)) * 0.13;
        float haze = smoothstep(0.41, 0.66, cloud) *
          smoothstep(0.016, 0.105, ray.y) * (1.0 - smoothstep(0.40, 0.77, ray.y));
        vec3 cloudLight = mix(vec3(0.63, 0.69, 0.74), vec3(0.95, 0.86, 0.71), alignment * 0.75);
        sky = mix(sky, cloudLight, haze * 0.47);
        gl_FragColor = vec4(sky, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(245, 20, 12), material);
  sky.name = 'ride-sky';
  sky.renderOrder = 100;
  return sky;
}
