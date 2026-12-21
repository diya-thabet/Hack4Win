// The 3D twin: a skeleton with a heart and lungs that move with the data.
import * as THREE from "three";
import type { Point } from "@/lib/twin";
import { buildSkeleton } from "./skeleton-shape";

const OK = 0x65a30d;
const FAR = 0xf59e0b;

export function createRenderer(element: HTMLElement) {
  try {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(element.clientWidth, element.clientHeight);
    element.appendChild(renderer.domElement);
    return renderer;
  } catch {
    return null;
  }
}

export function buildModel(aspect: number) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, aspect, 0.1, 50);
  camera.position.set(0, 0.25, 7.6);
  scene.add(new THREE.AmbientLight(0xffffff, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 1.4);
  sun.position.set(2, 3, 4);
  scene.add(sun);

  const body = buildSkeleton();
  scene.add(body);

  const organ = (radius: number, x: number, y: number, z = 0.1) => {
    const material = new THREE.MeshStandardMaterial({ color: OK, emissive: OK, emissiveIntensity: 0.35 });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 24, 16), material);
    mesh.position.set(x, y, z);
    body.add(mesh);
    return { mesh, material };
  };
  const heart = organ(0.13, 0.08, 1.12, 0.31);
  const lungs = [organ(0.15, -0.22, 1.3, 0), organ(0.15, 0.22, 1.3, 0)];
  const brow = organ(0.06, 0, 2.36, 0.27);

  const paint = (material: THREE.MeshStandardMaterial, far: boolean) => {
    material.color.setHex(far ? FAR : OK);
    material.emissive.setHex(far ? FAR : OK);
  };
  const isFar = (z: number) => Math.abs(z) >= 2;

  function update({ vitals, z }: Point, time: number) {
    // A short swell at each heartbeat, a slow one at each breath.
    const beat = Math.pow(Math.max(0, Math.sin(time * Math.PI * (vitals.hr / 60))), 6);
    const breath = Math.sin(time * 2 * Math.PI * (vitals.rr / 60));
    heart.mesh.scale.setScalar(1 + beat * 0.35);
    for (const lung of lungs) lung.mesh.scale.set(1 + breath * 0.1, 1.7 + breath * 0.2, 0.7);
    paint(heart.material, isFar(z.hr) || isFar(z.sbp));
    lungs.forEach((lung) => paint(lung.material, isFar(z.rr) || isFar(z.spo2)));
    paint(brow.material, isFar(z.temp));
    body.rotation.y = Math.sin(time * 0.4) * 0.45;
  }

  function dispose() {
    scene.traverse((item) => {
      if (!(item instanceof THREE.Mesh)) return;
      item.geometry.dispose();
      (item.material as THREE.Material).dispose();
    });
  }

  return { scene, camera, update, dispose };
}

export type Model = ReturnType<typeof buildModel>;
