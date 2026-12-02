import * as THREE from 'three';

function lathe(profile, segments = 48) {
  return new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), segments);
}

export function halfMoonKnifeGeometry() {
  const outline = new THREE.Shape();
  outline.moveTo(-1.14, 0.20);
  outline.quadraticCurveTo(-0.66, 0.61, 0.32, 0.42);
  outline.quadraticCurveTo(0.91, 0.35, 1.12, 0.09);
  outline.quadraticCurveTo(0.78, -0.24, 0.35, -0.35);
  outline.quadraticCurveTo(-0.54, -0.52, -1.02, -0.08);
  outline.quadraticCurveTo(-1.15, 0.04, -1.14, 0.20);
  outline.closePath();
  for (const x of [-0.29, 0.26]) {
    const hole = new THREE.Path();
    hole.absarc(x, 0.13, 0.115, 0, Math.PI * 2, true);
    outline.holes.push(hole);
  }
  const blade = new THREE.ExtrudeGeometry(outline, {
    curveSegments: 20, depth: 0.11, bevelEnabled: true, bevelSegments: 2, bevelSize: 0.027, bevelThickness: 0.022,
  });
  blade.center();
  blade.rotateX(-0.13);
  return blade;
}

export function spindleWhorlGeometry() {
  const whorl = lathe([
    [0.115, -0.11], [0.20, -0.155], [0.45, -0.155], [0.57, -0.115], [0.625, -0.042],
    [0.617, 0.035], [0.49, 0.092], [0.29, 0.185], [0.18, 0.195], [0.115, 0.149], [0.115, -0.11],
  ], 40);
  whorl.rotateX(Math.PI * 0.34);
  return whorl;
}

export function wheelAxeGeometry() {
  const axe = lathe([
    [0.22, -0.125], [0.38, -0.168], [0.62, -0.123], [0.92, -0.040], [1.03, 0.006],
    [0.93, 0.048], [0.68, 0.107], [0.38, 0.177], [0.26, 0.162], [0.22, 0.119], [0.22, -0.125],
  ]);
  axe.rotateX(Math.PI * 0.46);
  return axe;
}

export function stampedPotteryGeometry() {
  return lathe([
    [0.00, 0.03], [0.24, 0.03], [0.34, 0.045], [0.36, 0.11],
    [0.35, 0.18], [0.40, 0.22], [0.51, 0.29], [0.64, 0.40],
    [0.71, 0.53], [0.74, 0.69], [0.73, 0.83], [0.68, 0.98],
    [0.57, 1.11], [0.46, 1.19], [0.34, 1.25], [0.29, 1.31],
    [0.275, 1.45], [0.29, 1.56], [0.34, 1.60], [0.34, 1.65],
    [0.265, 1.65], [0.233, 1.60], [0.238, 1.48], [0.23, 1.32],
    [0.28, 1.22], [0.41, 1.14], [0.55, 1.03], [0.63, 0.87],
    [0.65, 0.65], [0.60, 0.46], [0.44, 0.29], [0.25, 0.14], [0.00, 0.12],
  ], 64);
}

export function potteryStampGeometry() {
  return lathe([
    [0, 0], [0.48, 0], [0.53, 0.08], [0.53, 0.15], [0.47, 0.23],
    [0.29, 0.24], [0.18, 0.39], [0.17, 0.74], [0.25, 0.83],
    [0.285, 0.93], [0.23, 1.00], [0.11, 1.05], [0, 1.055],
  ], 28);
}

export function specimenStoneGeometry(radius, seed = 1) {
  const geometry = new THREE.DodecahedronGeometry(radius, 1);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i) / radius;
    const y = position.getY(i) / radius;
    const z = position.getZ(i) / radius;
    const edge = 0.91 + 0.15 * Math.sin(4.8 * x + 2.6 * y + seed) * Math.cos(5.1 * z - 2.8 * y + seed * 0.4);
    position.setXYZ(i,
      radius * (x * 1.22 * edge + 0.14 * y),
      radius * Math.max(-0.53, y * edge * 0.83 + 0.09 * Math.cos(4.3 * z - x + seed)),
      radius * z * edge * 0.78);
  }
  geometry.computeVertexNormals();
  return geometry;
}

export function porcelainGeometry() {
  return lathe([
    [0.0, 0.025], [0.23, 0.025], [0.255, 0.075], [0.21, 0.12],
    [0.26, 0.19], [0.40, 0.32], [0.48, 0.48], [0.49, 0.66], [0.44, 0.79],
    [0.36, 0.89], [0.24, 0.99], [0.175, 1.10], [0.16, 1.22],
    [0.235, 1.28], [0.24, 1.32], [0.186, 1.32], [0.14, 1.26],
    [0.12, 1.12], [0.19, 0.99], [0.31, 0.87], [0.38, 0.71],
    [0.39, 0.54], [0.32, 0.32], [0.13, 0.16], [0, 0.14],
  ]);
}
