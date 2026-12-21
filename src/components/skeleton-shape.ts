// A simplified skeleton drawn in code: no downloaded model, nothing to license.
import * as THREE from "three";

type Vec = [number, number, number];
const vec = (p: Vec) => new THREE.Vector3(...p);
const UP = new THREE.Vector3(0, 1, 0);

export function buildSkeleton() {
  const group = new THREE.Group();
  const bone = new THREE.MeshStandardMaterial({ color: 0xcdbfa3, roughness: 0.6 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x3f3a33 });

  const add = (geometry: THREE.BufferGeometry, at: Vec, material = bone) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...at);
    group.add(mesh);
    return mesh;
  };
  const knob = (at: Vec, radius: number) => add(new THREE.SphereGeometry(radius, 14, 10), at);
  // A straight bone with a rounded joint at each end.
  const long = (from: Vec, to: Vec, radius: number) => {
    const line = vec(to).sub(vec(from));
    const middle = vec(from).add(vec(to)).multiplyScalar(0.5);
    const shaft = add(new THREE.CylinderGeometry(radius, radius, line.length(), 10), [middle.x, middle.y, middle.z]);
    shaft.quaternion.setFromUnitVectors(UP, line.normalize());
    knob(from, radius * 1.6);
    knob(to, radius * 1.6);
  };
  const curve = (points: Vec[], radius: number) =>
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(vec)), 24, radius, 8), [0, 0, 0]);

  function skull() {
    knob([0, 2.2, 0], 0.29).scale.set(0.95, 1.05, 1);
    add(new THREE.CapsuleGeometry(0.09, 0.14, 4, 12), [0, 1.93, 0.08]).rotation.z = Math.PI / 2;
    for (const x of [-0.1, 0.1]) add(new THREE.SphereGeometry(0.075, 12, 10), [x, 2.17, 0.23], dark);
    add(new THREE.ConeGeometry(0.035, 0.08, 8), [0, 2.06, 0.28], dark);
  }

  function spineAndRibs() {
    for (let i = 0; i < 22; i++) add(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 10), [0, 1.84 - i * 0.073, -0.2]);
    const widths = [0.28, 0.36, 0.43, 0.48, 0.5, 0.5, 0.47, 0.42, 0.36];
    widths.forEach((width, i) => {
      const y = 1.68 - i * 0.095;
      for (const side of [-1, 1]) {
        const front: Vec = [side * (i < 7 ? 0.05 : 0.22), y - 0.17, 0.28];
        curve([[0, y, -0.2], [side * width * 0.7, y - 0.02, -0.18], [side * width, y - 0.08, 0.04], front], 0.022);
      }
    });
    long([0, 1.5, 0.29], [0, 0.95, 0.29], 0.035);
  }

  function limbs(side: number) {
    const x = (value: number) => side * value;
    long([x(0.04), 1.66, 0.22], [x(0.6), 1.72, 0], 0.033);
    long([x(0.64), 1.66, 0], [x(0.8), 0.92, -0.04], 0.052);
    long([x(0.79), 0.88, -0.02], [x(0.88), 0.22, 0.06], 0.028);
    long([x(0.86), 0.9, -0.08], [x(0.97), 0.22, 0.02], 0.024);
    for (let i = 0; i < 4; i++) long([x(0.9 + i * 0.03), 0.14, 0.05], [x(0.89 + i * 0.05), -0.12, 0.07], 0.012);
    curve([[0, 0.42, -0.2], [x(0.4), 0.5, -0.06], [x(0.3), 0.2, 0.12], [x(0.04), 0.04, 0.18]], 0.06);
    long([x(0.29), 0.12, 0], [x(0.22), -0.78, 0.02], 0.065);
    long([x(0.21), -0.87, 0.02], [x(0.23), -1.72, 0], 0.048);
    long([x(0.31), -0.9, -0.02], [x(0.31), -1.7, -0.02], 0.022);
    long([x(0.25), -1.82, 0], [x(0.32), -1.86, 0.3], 0.04);
  }

  skull();
  spineAndRibs();
  limbs(-1);
  limbs(1);
  return group;
}
