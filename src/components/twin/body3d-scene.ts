// The 3D twin: real anatomy (BodyParts3D), lit like an object in a room. The
// heart beats at the measured pulse, the lungs and ribs move at the breathing rate.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { FAR, type Point } from "@/lib/twin";

export const VIEWS = ["body", "heart", "lungs"] as const;
export type View = (typeof VIEWS)[number];

/** Where the camera looks, how far it stands, and how much the ribs and lungs open. */
const CAMERA: Record<View, { at: [number, number, number]; far: number; ribs: number; lungs: number; bones: number }> = {
  body: { at: [0, 0.72, 0], far: 3.5, ribs: 1, lungs: 0.75, bones: 1 },
  heart: { at: [0.045, 0.76, 0.07], far: 0.92, ribs: 0, lungs: 0, bones: 0.25 },
  lungs: { at: [0, 0.82, 0], far: 1.75, ribs: 0.12, lungs: 1, bones: 0.6 },
};
export const HEART = new THREE.Vector3(0.05, 0.75, 0.075);
export const RED = new THREE.Color(0xff1f4f);

export function createRenderer(element: HTMLElement) {
  try {
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(element.clientWidth, element.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true;
    element.appendChild(renderer.domElement);
    return renderer;
  } catch {
    return null;
  }
}

// Downloaded once, then shared: opening another file shows the body at once.
let anatomy: Promise<Map<string, THREE.BufferGeometry>> | null = null;
export function loadAnatomy() {
  anatomy ??= new GLTFLoader().loadAsync("/body.glb").then(({ scene }) => {
    const parts = new Map<string, THREE.BufferGeometry>();
    scene.traverse((item) => item instanceof THREE.Mesh && parts.set(item.name, item.geometry));
    return parts;
  });
  anatomy.catch(() => (anatomy = null)); // the next visit tries again
  return anatomy;
}

export const SIZE = 4; // the file stores positions between -1 and 1

const motion = {
  /** Ventricles squeeze towards the axis from the base to the tip; the atria squeeze just before. */
  heart: `
    vec3 p = transformed * ${SIZE}.0;
    vec3 base = vec3(0.02, 0.81, 0.03);
    vec3 axis = vec3(0.10, -0.15, 0.10);
    float along = dot(p - base, axis) / dot(axis, axis);
    vec3 middle = base + axis * clamp(along, -0.2, 1.0);
    float ventricle = smoothstep(0.0, 0.35, along);
    p = mix(p, middle, 0.15 * uBeat * ventricle + 0.10 * uAtria * (1.0 - ventricle));
    p -= axis * 0.10 * uBeat * ventricle * clamp(along, 0.0, 1.0);
    transformed = p / ${SIZE}.0;`,
  /** The chest opens to the sides and to the front; the lungs also go down. */
  chest: `
    vec3 p = transformed * ${SIZE}.0;
    float low = smoothstep(1.05, 0.45, p.y);
    p.x *= 1.0 + 0.035 * uBreath * low;
    p.z += 0.022 * uBreath * low * smoothstep(-0.12, 0.2, p.z);
    p.y += uDown * uBreath * low;
    transformed = p / ${SIZE}.0;`,
};

export type Uniforms = Record<string, THREE.IUniform>;
type Look = { color: number; roughness: number; wet?: number; glass?: "ribs" | "lungs"; moves?: keyof typeof motion; uniforms: Uniforms };

// Each different kind costs seconds of preparation on a small graphics card, so
// only the heart gets the costly wet layer.
export function material({ color, roughness, wet, glass, moves, uniforms }: Look) {
  const coat = wet ? { clearcoat: wet, clearcoatRoughness: 0.3 } : {};
  const made = new (wet ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial)({ ...coat, color, roughness, emissive: RED, emissiveIntensity: 0, transparent: true, depthWrite: glass !== "lungs" });
  made.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    if (moves) {
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nuniform float uBeat, uAtria, uBreath, uDown;")
        .replace("#include <begin_vertex>", `#include <begin_vertex>\n{${motion[moves]}}`);
    }
    if (glass) {
      // Ribs open like a window in front of the heart; lungs are clearer in the middle than at the edge.
      const fade =
        glass === "ribs"
          ? `float away = distance(vViewPosition.xy, uHeart.xy) / uWindow;
             float front = step(vViewPosition.z, uHeart.z);
             diffuseColor.a *= mix(1.0, mix(0.10 + 0.35 * rim, 1.0, smoothstep(0.55, 1.15, away)), front);`
          : "diffuseColor.a *= 0.10 + 0.75 * rim;";
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform vec3 uHeart; uniform float uWindow;")
        .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\n{ float rim = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 1.6); ${fade} }`);
    }
  };
  made.customProgramCacheKey = () => `${glass}-${moves}`;
  return made;
}

/** How far one beat has gone: first the atria, then the ventricles. */
export function beatAt(phase: number) {
  const pulse = (start: number, length: number) => (phase > start && phase < start + length ? Math.sin(((phase - start) / length) * Math.PI) ** 2 : 0);
  return { atria: pulse(0, 0.22), ventricles: pulse(0.16, 0.42) };
}

export function buildModel(renderer: THREE.WebGLRenderer, parts: Map<string, THREE.BufferGeometry>, aspect: number) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x06222e);
  const studio = new THREE.PMREMGenerator(renderer);
  const room = studio.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = room.texture;
  scene.environmentIntensity = 0.45;

  const camera = new THREE.PerspectiveCamera(30, aspect, 0.05, 20);
  const key = new THREE.DirectionalLight(0xfff1e0, 2.6);
  key.position.set(-1.6, 2.6, 2.6);
  key.target.position.set(0, 0.7, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -0.9, right: 0.9, top: 1.1, bottom: -1.1, near: 0.5, far: 7 });
  key.shadow.normalBias = 0.006;
  const back = new THREE.DirectionalLight(0x5fc4e0, 3.2); // a cold edge that separates the body from the background
  back.position.set(1.8, 1.6, -2.4);
  scene.add(key, key.target, back);

  const shared: Uniforms = {
    uBeat: { value: 0 }, uAtria: { value: 0 }, uBreath: { value: 0 }, uDown: { value: 0 },
    uHeart: { value: new THREE.Vector3() }, uWindow: { value: 0.21 },
  };
  const lungUniforms = { ...shared, uDown: { value: -0.02 } };
  const heartMove = { moves: "heart", uniforms: shared } as const;
  const bone = material({ color: 0xe6d9bd, roughness: 0.62, uniforms: shared });
  const looks = {
    bones: bone,
    teeth: material({ color: 0xf6f1e4, roughness: 0.25, uniforms: shared }),
    ribs: material({ color: 0xe6d9bd, roughness: 0.62, glass: "ribs", moves: "chest", uniforms: shared }),
    cartilage: material({ color: 0xb9c9c6, roughness: 0.45, glass: "ribs", moves: "chest", uniforms: shared }),
    heart: material({ color: 0x7d3a33, roughness: 0.48, wet: 0.55, ...heartMove }),
    heartArteries: material({ color: 0xb8674f, roughness: 0.35, wet: 0.7, ...heartMove }),
    heartVeins: material({ color: 0x43628f, roughness: 0.35, wet: 0.7, ...heartMove }),
    arteries: material({ color: 0x9c4a3e, roughness: 0.32, uniforms: shared }),
    veins: material({ color: 0x3f5c86, roughness: 0.32, uniforms: shared }),
    airways: material({ color: 0xd9cdb4, roughness: 0.5, moves: "chest", uniforms: lungUniforms }),
    lungVessels: material({ color: 0x8a5a78, roughness: 0.4, moves: "chest", uniforms: lungUniforms }),
    lungs: material({ color: 0xe59a96, roughness: 0.3, glass: "lungs", moves: "chest", uniforms: lungUniforms }),
  };
  const body = new THREE.Group();
  for (const [name, geometry] of parts) {
    const look = name.startsWith("lung") && name !== "lungVessels" ? "lungs" : (name as keyof typeof looks);
    const mesh = new THREE.Mesh(geometry, looks[look]);
    mesh.scale.setScalar(SIZE);
    mesh.frustumCulled = false;
    mesh.castShadow = !["lungs", "ribs", "cartilage"].includes(look);
    mesh.receiveShadow = look !== "lungs";
    mesh.renderOrder = look === "lungs" ? 1 : look === "ribs" || look === "cartilage" ? 2 : 0;
    body.add(mesh);
  }
  scene.add(body);

  const isFar = (z: number) => Math.abs(z) >= FAR;
  const near = { ...CAMERA.body, at: new THREE.Vector3(...CAMERA.body.at) };
  const glow = { heart: 0, lungs: 0, bones: 0 };
  let last = 0;
  let beats = 0;
  let breaths = 0;

  /** `turn` is how far the person dragged the body, in radians. */
  function update({ vitals, z }: Point, time: number, turn: number, view: View) {
    const step = Math.min(0.1, time - last);
    const instant = time === 0; // reduced motion: jump, never slide
    last = time;
    const ease = instant ? 1 : 1 - Math.exp(-step * 4);

    const goal = CAMERA[view];
    near.at.lerp(new THREE.Vector3(...goal.at), ease);
    // A narrow screen steps back until the width fits.
    const fit = Math.max(1, (view === "body" ? 0.62 : 0.95) / camera.aspect);
    for (const name of ["far", "ribs", "lungs", "bones"] as const) near[name] += (goal[name] * (name === "far" ? fit : 1) - near[name]) * ease;
    camera.position.set(near.at.x, near.at.y + near.far * 0.05, near.at.z + near.far);
    camera.lookAt(near.at);

    // Adding up beats keeps the rhythm smooth when the pulse changes.
    beats += (step * vitals.hr) / 60;
    breaths += (step * vitals.rr) / 60;
    const { atria, ventricles } = beatAt(beats % 1);
    shared.uAtria.value = instant ? 0 : atria;
    shared.uBeat.value = instant ? 0 : ventricles;
    shared.uBreath.value = Math.sin(breaths * 2 * Math.PI);

    const toward = (part: keyof typeof glow, on: boolean) => (glow[part] += ((on ? 1 : 0) - glow[part]) * (instant ? 1 : ease * 0.6));
    toward("heart", isFar(z.hr) || isFar(z.sbp));
    toward("lungs", isFar(z.rr) || isFar(z.spo2));
    toward("bones", isFar(z.temp)); // fever warms the whole body
    for (const look of [looks.heart, looks.heartArteries, looks.heartVeins]) look.emissiveIntensity = glow.heart * (0.28 + 0.4 * shared.uBeat.value);
    looks.lungs.emissiveIntensity = glow.lungs * 0.9;
    looks.airways.emissiveIntensity = looks.lungVessels.emissiveIntensity = glow.lungs * 0.35;
    for (const look of [looks.bones, looks.ribs, looks.cartilage]) look.emissiveIntensity = glow.bones * 0.32;

    looks.ribs.opacity = looks.cartilage.opacity = near.ribs;
    looks.lungs.opacity = near.lungs;
    looks.airways.opacity = looks.lungVessels.opacity = Math.min(1, near.lungs * 1.4);
    looks.bones.opacity = looks.teeth.opacity = near.bones;
    for (const mesh of body.children as THREE.Mesh[]) mesh.visible = (mesh.material as THREE.Material).opacity > 0.02;

    body.rotation.y = turn + Math.sin(time * 0.4) * (view === "heart" ? 0.55 : 0.35);
    body.updateMatrixWorld();
    camera.updateMatrixWorld();
    // three.js gives fragments the opposite of the camera-space position.
    shared.uHeart.value.copy(HEART).applyMatrix4(body.matrixWorld).applyMatrix4(camera.matrixWorldInverse).negate();
  }

  function dispose() {
    Object.values(looks).forEach((look) => look.dispose());
    key.dispose();
    room.dispose();
    studio.dispose();
  }

  return { scene, camera, update, dispose };
}

export type Model = ReturnType<typeof buildModel>;
