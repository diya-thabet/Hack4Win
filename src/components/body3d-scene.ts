// The 3D twin, lit like a radiograph: a skeleton with a heart and lungs that
// move at the measured rates. Edges glow because more tissue absorbs more rays.
import * as THREE from "three";
import { FAR, type Point } from "@/lib/twin";
import { buildSkeleton } from "./skeleton-shape";

const BONE = new THREE.Color(0x9fdcea);
const CALM = new THREE.Color(0x4fc3d9);
const ALERT = new THREE.Color(0xff3f6c);

export function createRenderer(element: HTMLElement) {
  try {
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(element.clientWidth, element.clientHeight);
    element.appendChild(renderer.domElement);
    return renderer;
  } catch {
    return null;
  }
}

function filmMaterial(color: THREE.Color, density: number, edge: number) {
  return new THREE.ShaderMaterial({
    uniforms: { color: { value: color.clone() }, density: { value: density }, edge: { value: edge } },
    vertexShader: `
      varying vec3 vNormal; varying vec3 vView;
      void main() {
        vec4 p = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalMatrix * normal; vView = -p.xyz;
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: `
      uniform vec3 color; uniform float density; uniform float edge;
      varying vec3 vNormal; varying vec3 vView;
      void main() {
        float rim = 1.0 - abs(dot(normalize(vNormal), normalize(vView)));
        gl_FragColor = vec4(color * (density + edge * pow(rim, 1.8)), 1.0);
        #include <colorspace_fragment>
      }`,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  });
}

function lungShape() {
  const outline = [[0, 0], [0.15, 0.02], [0.19, 0.14], [0.18, 0.34], [0.13, 0.52], [0.06, 0.62], [0, 0.64]];
  const shape = new THREE.LatheGeometry(outline.map(([x, y]) => new THREE.Vector2(x, y)), 28);
  return shape.translate(0, -0.32, 0);
}

export function buildModel(aspect: number) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x06222e);
  const camera = new THREE.PerspectiveCamera(35, aspect, 0.1, 50);
  camera.position.set(0, 0.95, 5.3); // from the skull to the hips

  const bones = filmMaterial(BONE, 0.09, 0.75);
  const heartFilm = filmMaterial(CALM, 0.5, 0.6);
  const lungFilm = filmMaterial(CALM, 0.1, 0.42);
  const body = buildSkeleton(bones);
  scene.add(body);

  const heart = new THREE.Mesh(new THREE.SphereGeometry(0.15, 28, 20), heartFilm);
  heart.position.set(0.07, 1.16, 0.12);
  heart.rotation.z = 0.5;
  const lungs = [-0.25, 0.25].map((x) => {
    const lung = new THREE.Mesh(lungShape(), lungFilm);
    lung.position.set(x, 1.3, 0);
    return lung;
  });
  body.add(heart, ...lungs);

  const isFar = (z: number) => Math.abs(z) >= FAR;
  const tint = (film: THREE.ShaderMaterial, to: THREE.Color) => film.uniforms.color.value.lerp(to, 0.06);
  let last = 0;
  let beats = 0;
  let breaths = 0;

  /** `turn` is how far the person dragged the body, in radians. */
  function update({ vitals, z }: Point, time: number, turn: number) {
    // Adding up beats keeps the rhythm smooth when the pulse changes.
    const step = Math.min(0.1, time - last);
    last = time;
    beats += (step * vitals.hr) / 60;
    breaths += (step * vitals.rr) / 60;
    const beat = Math.exp(-(beats % 1) * 7);
    const breath = Math.sin(breaths * 2 * Math.PI);
    heart.scale.set(1, 1.25, 1).multiplyScalar(1 + beat * 0.28);
    heartFilm.uniforms.density.value = 0.4 + beat * 0.5;
    for (const lung of lungs) lung.scale.set(1 + breath * 0.08, 1 + breath * 0.07, 0.85 + breath * 0.08);

    tint(heartFilm, isFar(z.hr) || isFar(z.sbp) ? ALERT : CALM);
    tint(lungFilm, isFar(z.rr) || isFar(z.spo2) ? ALERT : CALM);
    tint(bones, isFar(z.temp) ? ALERT : BONE); // fever warms the whole body
    body.rotation.y = turn + Math.sin(time * 0.4) * 0.35;
  }

  function dispose() {
    scene.traverse((item) => item instanceof THREE.Mesh && item.geometry.dispose());
    [bones, heartFilm, lungFilm].forEach((film) => film.dispose());
  }

  return { scene, camera, update, dispose };
}

export type Model = ReturnType<typeof buildModel>;
