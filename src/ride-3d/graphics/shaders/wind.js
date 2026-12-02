import * as THREE from 'three';

export const rideTime = { value: 0 };

const wind = `
  vec3 phasePosition = position;
  #ifdef USE_INSTANCING
    phasePosition = (instanceMatrix * vec4(position, 1.0)).xyz;
  #endif
  vec3 anchor = (modelMatrix * vec4(phasePosition, 1.0)).xyz;
  float phase = rideTime * 1.64 + dot(anchor.xz, vec2(0.24, 0.19));
  float windWeight = smoothstep(windLow, windHigh, position.y);
  transformed.x += windAmount * windWeight * (sin(phase) + 0.32 * sin(phase * 2.1));
  transformed.z += windAmount * windWeight * cos(phase * 0.83) * 0.46;
`;

function applyWind(material, low, high, amount) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.rideTime = rideTime;
    shader.uniforms.windLow = { value: low };
    shader.uniforms.windHigh = { value: high };
    shader.uniforms.windAmount = { value: amount };
    shader.vertexShader = 'uniform float rideTime, windLow, windHigh, windAmount;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + wind);
  };
  material.customProgramCacheKey = () => 'ride-wind';
  return material;
}

const materials = new WeakMap();

export function windMesh(mesh, low, high, amount) {
  const base = mesh.material;
  let variants = materials.get(base);
  if (!variants) {
    variants = new Map();
    materials.set(base, variants);
  }
  const key = `${low}:${high}:${amount}`;
  if (!variants.has(key)) {
    variants.set(key, {
      surface: applyWind(base.clone(), low, high, amount),
      depth: applyWind(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), low, high, amount),
    });
  }
  const { surface, depth } = variants.get(key);
  mesh.material = surface;
  mesh.customDepthMaterial = depth;
  return mesh;
}
