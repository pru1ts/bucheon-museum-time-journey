import * as THREE from 'three';
import { rideTime } from './wind.js';

const waves = `
  vec2 d0 = normalize(vec2(0.84, 0.36));
  vec2 d1 = normalize(vec2(-0.37, 0.93));
  vec2 d2 = normalize(vec2(0.61, -0.81));
  vec3 phase = vec3(dot(p, d0), dot(p, d1), dot(p, d2))
    * vec3(2.2, 4.1, 7.4) - time * vec3(1.24, -1.86, 2.72);
`;

export function waterMaterial(color) {
  return new THREE.ShaderMaterial({
    uniforms: { time: rideTime, waterColor: { value: new THREE.Color(color) } },
    vertexShader: `
      uniform float time;
      varying vec2 vRiverUv;
      varying vec3 vWorld;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vec2 p = world.xz;
        ${waves}
        float taper = smoothstep(0.0, 0.18, min(uv.x, 1.0 - uv.x));
        world.y += dot(sin(phase), vec3(0.040, 0.019, 0.009)) * taper;
        vWorld = world.xyz;
        vRiverUv = uv;
        gl_Position = projectionMatrix * viewMatrix * world;
      }
    `,
    fragmentShader: `
      uniform float time;
      uniform vec3 waterColor;
      varying vec2 vRiverUv;
      varying vec3 vWorld;
      void main() {
        vec2 p = vWorld.xz;
        ${waves}
        vec3 slope = cos(phase) * vec3(0.088, 0.078, 0.066);
        vec2 gradient = d0 * slope.x + d1 * slope.y + d2 * slope.z;
        vec3 normal = normalize(vec3(-gradient.x, 1.0, -gradient.y));
        vec3 viewDir = normalize(cameraPosition - vWorld);
        vec3 sunDir = normalize(vec3(0.48, 0.68, 0.36));
        float fresnel = 0.06 + 0.94 * pow(1.0 - max(0.0, dot(normal, viewDir)), 4.0);
        float specular = pow(max(0.0, dot(normal, normalize(sunDir + viewDir))), 88.0);
        float shore = min(vRiverUv.x, 1.0 - vRiverUv.x);
        float depth = smoothstep(0.015, 0.31, shore + 0.014 * sin(phase.y));
        float ripple = (sin(phase.x + sin(phase.z) * 0.47) + cos(phase.y)) * 0.06;
        vec3 shallow = mix(waterColor, vec3(0.24, 0.26, 0.12), 0.59);
        vec3 deep = waterColor * vec3(0.44, 0.78, 0.72);
        float skyFleck = smoothstep(0.88, 1.0, sin(phase.z + 0.48 * cos(phase.y)));
        vec3 reflectedSky = mix(vec3(0.13, 0.26, 0.29), vec3(0.34, 0.49, 0.56), normal.z * 1.45 + 0.51);
        vec3 water = mix(mix(shallow, deep, depth) * (0.94 + ripple), reflectedSky, fresnel * 0.72);
        float bankFleck = (1.0 - smoothstep(0.016, 0.047, abs(shore - 0.022))) * skyFleck;
        water += vec3(0.92, 0.83, 0.62) * specular * 0.65;
        water += vec3(0.22, 0.31, 0.28) * (bankFleck * 0.31 + fresnel * skyFleck * 0.13);
        gl_FragColor = vec4(water, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
}
