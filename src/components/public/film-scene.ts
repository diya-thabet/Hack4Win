// The opening film, played live on the real anatomy: a heart, the body that
// grows around it, then its twin made of light. Nothing here is a video.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { beatAt, HEART, material, SIZE, type Uniforms } from "../twin/body3d-scene";

/** Seconds at which each sentence starts; the last one is the end of the film. */
export const SHOTS = [0, 4.6, 9.4, 14, 19.4, 23.6, 28.6] as const;
const END = SHOTS[SHOTS.length - 1];
const AWAY = 1.22; // the twin stands this far from the body
const NIGHT = 0x031a24;

type Track = [time: number, value: number][];

/** Passes through every value without stopping: a camera on rails. */
function follow(track: Track, time: number) {
  const i = track.findIndex(([at]) => at > time);
  if (i === 0) return track[0][1];
  if (i === -1) return track[track.length - 1][1];
  const speed = (k: number) => (k <= 0 || k >= track.length - 1 ? 0 : (track[k + 1][1] - track[k - 1][1]) / (track[k + 1][0] - track[k - 1][0]));
  const [[t0, a], [t1, b]] = [track[i - 1], track[i]];
  const span = t1 - t0;
  const s = (time - t0) / span;
  return a * (2 * s ** 3 - 3 * s ** 2 + 1) + b * (3 * s ** 2 - 2 * s ** 3) + span * (speed(i - 1) * (s ** 3 - 2 * s ** 2 + s) + speed(i) * (s ** 3 - s ** 2));
}

const ramp = (from: number, to: number, time: number) => THREE.MathUtils.smoothstep(time, from, to);

// Time 0 is the opening: the heart alone, waiting for the visitor.
const CAMERA: Record<"x" | "y" | "far" | "yaw" | "pitch" | "side", Track> = {
  x: [[0, 0.05], [6, 0.04], [10, 0], [15, 0.1], [19, 0.62], [23.4, 1.1], [26, 1.22], [30, 0.62]],
  y: [[0, 0.75], [6, 0.75], [10, 0.74], [15, 0.7], [19, 0.68], [23.4, 0.76], [26, 0.76], [30, 0.72]],
  far: [[0, 0.82], [3, 0.98], [7, 1.75], [11, 3], [15, 3.9], [19, 4.4], [23.4, 2.7], [26, 1.9], [30, 4.7]],
  yaw: [[0, -0.5], [4, 0.35], [9, 0.75], [14, -0.25], [19, -0.12], [23.4, 0.3], [26, 0.05], [30, 0]],
  pitch: [[0, 0.1], [4, 0.2], [9, -0.12], [14, 0.02], [19, 0.06], [23.4, -0.05], [26, 0], [30, 0.02]],
  /** How far from the middle of the screen, to leave room for the words. */
  side: [[0, 0.2], [4, 0.16], [10, 0.17], [15, 0.2], [19, 0.18], [24, 0.22], [30, 0.17]],
};

/** Adds a wave of light that uncovers the anatomy, starting from the heart. */
function uncovered(made: THREE.Material, reveal: THREE.IUniform) {
  const before = made.onBeforeCompile.bind(made);
  const key = made.customProgramCacheKey();
  made.onBeforeCompile = (shader, renderer) => {
    before(shader, renderer);
    shader.uniforms.uReveal = reveal;
    shader.uniforms.uOrigin = { value: HEART };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vBody;")
      .replace("#include <project_vertex>", `vBody = transformed * ${SIZE}.0;\n#include <project_vertex>`);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vBody; uniform float uReveal; uniform vec3 uOrigin;")
      .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>
        float grain = sin(vBody.x * 41.0) * sin(vBody.y * 37.0) * sin(vBody.z * 43.0);
        float behind = uReveal - distance(vBody, uOrigin) - 0.05 * grain;
        if (behind < 0.0) discard;`)
      // Bright at the front of the wave; the legs melt into the dark.
      .replace("#include <opaque_fragment>", `outgoingLight += vec3(0.35, 0.85, 1.0) * 0.55 * smoothstep(0.05, 0.0, behind);
        outgoingLight *= smoothstep(-0.75, 0.0, vBody.y);
        #include <opaque_fragment>
        // One impossible pixel, spread by the glow, would empty the whole picture.
        gl_FragColor = vec4(clamp(gl_FragColor.rgb, 0.0, 20.0), clamp(gl_FragColor.a, 0.0, 1.0));`);
  };
  made.customProgramCacheKey = () => `${key}-uncovered`;
  return made;
}

const PARTS = { bones: 0, teeth: 0, ribs: 0, cartilage: 0, heart: 1, heartArteries: 1, heartVeins: 1, arteries: 1, veins: 1, airways: 2, lungVessels: 2, lungLeft: 2, lungRight: 2 } as const;
const KEEP = [0.7, 0.4, 0.45]; // share of points kept: organs are dense enough

/** The same body as thousands of points of light. */
function pointsOf(parts: Map<string, THREE.BufferGeometry>) {
  const places: number[] = [];
  const kinds: number[] = [];
  const seeds: number[] = [];
  let seed = 1;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const [name, geometry] of parts) {
    const kind = PARTS[name as keyof typeof PARTS];
    const position = geometry.getAttribute("position");
    for (let i = 0; i < position.count; i++) {
      if (random() > KEEP[kind]) continue;
      places.push(position.getX(i) * SIZE, position.getY(i) * SIZE, position.getZ(i) * SIZE);
      kinds.push(kind);
      seeds.push(random());
    }
  }
  const points = new THREE.BufferGeometry();
  points.setAttribute("position", new THREE.Float32BufferAttribute(places, 3));
  points.setAttribute("kind", new THREE.Float32BufferAttribute(kinds, 1));
  points.setAttribute("seed", new THREE.Float32BufferAttribute(seeds, 1));
  return points;
}

const TWIN_VERTEX = `
  attribute float kind, seed;
  uniform float uBorn, uBeat, uBreath, uAlarm, uWave, uTime, uScale, uAway;
  uniform vec3 uHeart;
  varying vec3 vLight;
  void main() {
    vec3 p = position;
    float isHeart = step(0.5, kind) * step(kind, 1.5);
    float isLung = step(1.5, kind);
    p = mix(p, uHeart, 0.10 * uBeat * isHeart);
    float low = smoothstep(1.05, 0.45, p.y) * (1.0 - isHeart);
    p.x *= 1.0 + 0.035 * uBreath * low;
    p.z += 0.022 * uBreath * low;
    // Points leave the body from the feet up, drift, then find their place.
    float turn = clamp(uBorn * 1.9 - (p.y + 0.96) / 2.8 - seed * 0.12, 0.0, 1.0);
    float born = turn * turn * (3.0 - 2.0 * turn);
    float flight = born * (1.0 - born) * 4.0;
    float angle = seed * 60.0 + uTime * 0.6;
    p.x -= uAway * (1.0 - born);
    p += flight * vec3(cos(angle), sin(angle * 1.3) + 0.4, sin(angle)) * (0.06 + 0.16 * seed);
    p += 0.0025 * sin(uTime * 1.7 + seed * 90.0);
    vec4 seen = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * seen;
    float ring = smoothstep(0.10, 0.0, abs(distance(p, uHeart) - uWave)) * step(0.01, uWave) * smoothstep(2.6, 0.6, uWave);
    float organ = max(isHeart, isLung * 0.75);
    vec3 calm = mix(vec3(0.20, 0.62, 0.78), vec3(0.62, 0.95, 1.0), organ);
    vec3 alarm = mix(vec3(0.42, 0.20, 0.32), vec3(1.0, 0.10, 0.27), organ);
    float strength = mix(0.17, 0.075 + 0.09 * uBeat * isHeart, organ);
    vLight = mix(calm, alarm, uAlarm) * strength * (1.0 + 0.5 * uAlarm * organ);
    vLight += vec3(1.0, 0.16, 0.32) * ring * mix(0.45, 0.12, organ) + vec3(0.5, 0.9, 1.0) * flight * 0.05;
    vLight *= smoothstep(0.02, 0.2, turn) * smoothstep(-0.8, 0.05, position.y);
    gl_PointSize = uScale * (0.0055 + 0.0045 * seed + 0.001 * organ) / -seen.z;
  }`;
const TWIN_FRAGMENT = `
  varying vec3 vLight;
  void main() {
    float away = length(gl_PointCoord - 0.5);
    gl_FragColor = vec4(vLight * smoothstep(0.5, 0.05, away), 1.0);
  }`;

function dust() {
  const places = Array.from({ length: 900 }, (_, i) => (((Math.sin(i * 127.1) * 43758.5453) % 1) + (i % 3 === 1 ? 0.35 : 0)) * 2.4);
  const geometry = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(places, 3));
  return new THREE.Points(geometry, new THREE.PointsMaterial({ color: 0x7fc4d6, size: 0.008, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }));
}

type Events = { onShot: (shot: number) => void; onBeat: () => void };
export type Film = Awaited<ReturnType<typeof createFilm>>;

export async function createFilm(element: HTMLElement, parts: Map<string, THREE.BufferGeometry>, mirror: boolean, { onShot, onBeat }: Events) {
  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(NIGHT);
  const fog = new THREE.Fog(NIGHT, 3.5, 8);
  scene.fog = fog;
  const studio = new THREE.PMREMGenerator(renderer);
  const room = studio.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = room.texture;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 20);
  const key = new THREE.DirectionalLight(0xffe9d2, 1);
  key.position.set(-1.8, 2.4, 2.2);
  const back = new THREE.DirectionalLight(0x58c4e6, 4);
  back.position.set(2, 1.4, -2.2);
  scene.add(key, back, dust());

  const shared: Uniforms = { uBeat: { value: 0 }, uAtria: { value: 0 }, uBreath: { value: 0 }, uDown: { value: 0 }, uHeart: { value: new THREE.Vector3() }, uWindow: { value: 0.24 } };
  const chest = { ...shared, uDown: { value: -0.02 } };
  const reveal = { vessels: { value: 0 }, lungs: { value: 0 }, bones: { value: 0 }, heart: { value: 9 } };
  const looks = {
    heart: uncovered(material({ color: 0x8a3a32, roughness: 0.42, wet: 0.7, moves: "heart", uniforms: shared }), reveal.heart),
    heartArteries: uncovered(material({ color: 0xc06a4e, roughness: 0.3, wet: 0.8, moves: "heart", uniforms: shared }), reveal.heart),
    heartVeins: uncovered(material({ color: 0x466a9c, roughness: 0.3, wet: 0.8, moves: "heart", uniforms: shared }), reveal.heart),
    arteries: uncovered(material({ color: 0xa84c3e, roughness: 0.3, uniforms: shared }), reveal.vessels),
    veins: uncovered(material({ color: 0x426394, roughness: 0.3, uniforms: shared }), reveal.vessels),
    airways: uncovered(material({ color: 0xd9cdb4, roughness: 0.5, moves: "chest", uniforms: chest }), reveal.lungs),
    lungVessels: uncovered(material({ color: 0x9a6288, roughness: 0.4, moves: "chest", uniforms: chest }), reveal.lungs),
    lungs: uncovered(material({ color: 0xe59a96, roughness: 0.3, glass: "lungs", moves: "chest", uniforms: chest }), reveal.lungs),
    ribs: uncovered(material({ color: 0xe6d9bd, roughness: 0.6, glass: "ribs", moves: "chest", uniforms: shared }), reveal.bones),
    bones: uncovered(material({ color: 0xe6d9bd, roughness: 0.6, uniforms: shared }), reveal.bones),
  };
  const lookOf = (name: string): keyof typeof looks =>
    name === "lungLeft" || name === "lungRight" ? "lungs" : name === "cartilage" ? "ribs" : name === "teeth" ? "bones" : (name as keyof typeof looks);
  const body = new THREE.Group();
  for (const [name, geometry] of parts) {
    const look = lookOf(name);
    const mesh = new THREE.Mesh(geometry, looks[look]);
    mesh.scale.setScalar(SIZE);
    mesh.frustumCulled = false;
    mesh.renderOrder = look === "lungs" ? 1 : look === "ribs" ? 2 : 0;
    body.add(mesh);
  }
  scene.add(body);

  const twinUniforms = {
    uBorn: { value: 0 }, uBeat: shared.uBeat, uBreath: shared.uBreath, uAlarm: { value: 0 }, uWave: { value: 0 },
    uTime: { value: 0 }, uScale: { value: 1 }, uAway: { value: AWAY }, uHeart: { value: HEART },
  };
  const light = new THREE.ShaderMaterial({ uniforms: twinUniforms, vertexShader: TWIN_VERTEX, fragmentShader: TWIN_FRAGMENT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const twin = new THREE.Points(pointsOf(parts), light);
  twin.position.x = AWAY;
  twin.frustumCulled = false;
  twin.renderOrder = 3;
  scene.add(twin);

  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
  const glow = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.32, 0.6, 1);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(glow);
  composer.addPass(new OutputPass());

  let sharpness = Math.min(window.devicePixelRatio, 1.5);
  function resize() {
    const { clientWidth: width, clientHeight: height } = element;
    if (!width || !height) return;
    renderer.setPixelRatio(sharpness);
    composer.setPixelRatio(sharpness);
    renderer.setSize(width, height);
    composer.setSize(width, height);
    camera.aspect = width / height;
    twinUniforms.uScale.value = (height * sharpness) / (2 * Math.tan(THREE.MathUtils.degToRad(15)));
  }

  let time = 0;
  let playing = false;
  let shot = -1;
  let pulse = 62;
  let beats = 0;
  let breaths = 0;
  let idle = 0;

  function look() {
    const at = (name: keyof typeof CAMERA) => follow(CAMERA[name], time);
    const tall = camera.aspect < 1;
    // A phone held upright steps back until the bodies fit, and keeps the words below.
    const far = at("far") * (tall ? Math.min(2.3, Math.max(1, (0.95 + 0.25 * ramp(14, 18, time)) / camera.aspect)) : Math.max(1, 1.5 / camera.aspect));
    const yaw = at("yaw") + Math.sin(idle * 0.23) * 0.1;
    const pitch = at("pitch") + Math.sin(idle * 0.17) * 0.02;
    fog.near = far + 0.3;
    fog.far = far + 4;
    const target = new THREE.Vector3(at("x"), at("y"), time < 8 ? 0.06 : 0);
    camera.position.set(target.x + Math.sin(yaw) * Math.cos(pitch) * far, target.y + Math.sin(pitch) * far, target.z + Math.cos(yaw) * Math.cos(pitch) * far);
    camera.lookAt(target);
    const side = tall ? 0 : at("side") * (mirror ? 1 : -1);
    const { clientWidth: width, clientHeight: height } = element;
    camera.setViewOffset(width, height, side * width, tall ? 0.2 * height : 0, width, height);
  }

  function update(step: number) {
    idle += step;
    if (playing) time = Math.min(END + 1.4, time + step);
    const now = playing || time > 0 ? SHOTS.findLastIndex((at) => time >= at) : -1;
    if (now !== shot) onShot((shot = now));

    const whole = Math.floor(beats);
    beats += (step * pulse) / 60;
    if (Math.floor(beats) > whole) onBeat();
    breaths += (step * 14) / 60;
    const { atria, ventricles } = beatAt(beats % 1);
    shared.uAtria.value = atria;
    shared.uBeat.value = ventricles;
    shared.uBreath.value = Math.sin(breaths * 2 * Math.PI) * ramp(4, 7, time);

    reveal.vessels.value = 0.12 + 1.6 * ramp(1.5, 7, time) - (time < 1 ? 0.2 : 0);
    reveal.lungs.value = 0.9 * ramp(4.4, 8, time);
    reveal.bones.value = 2.1 * ramp(7.4, 14, time) ** 1.4;
    twinUniforms.uBorn.value = ramp(13.6, 19, time);
    twinUniforms.uAlarm.value = ramp(23.4, 24.6, time);
    twinUniforms.uWave.value = time < 23.4 ? 0 : ((time - 23.4 + idle * 0.0001) % 3.4) * 0.9;
    twinUniforms.uTime.value = idle;
    twin.visible = time > 13.5;

    // From one light in the dark to a lit room, then the room fades behind the alarm.
    const lit = ramp(3, 12, time) - 0.35 * ramp(23, 25, time) + 0.2 * ramp(27, 29, time);
    scene.environmentIntensity = 0.1 + 0.3 * lit;
    key.intensity = 1.1 + 1.5 * lit;
    back.intensity = 4.2 - 1.2 * lit;
    looks.ribs.opacity = 1;
    looks.lungs.opacity = 0.8;

    look();
    body.updateMatrixWorld();
    camera.updateMatrixWorld();
    camera.updateProjectionMatrix();
    shared.uHeart.value.copy(HEART).applyMatrix4(camera.matrixWorldInverse).negate();
  }

  // Slow graphics card: fewer pixels first, then no glow. The story stays.
  let slow = 0;
  let frames = 0;
  function lighten(ms: number) {
    frames++;
    if (frames < 20 || document.hidden) return;
    slow = slow * 0.95 + ms * 0.05;
    if (slow < 30 || frames < 60) return;
    if (sharpness > 1) sharpness = 1;
    else if (glow.enabled) glow.enabled = false;
    else if (sharpness > 0.7) sharpness = 0.7;
    else return;
    frames = 0;
    slow = 0;
    resize();
  }

  element.appendChild(renderer.domElement);
  resize();
  update(0);
  // Prepared for the picture the glow is made from, so the first frame does not freeze.
  twin.visible = true;
  renderer.setRenderTarget(composer.readBuffer);
  const ready = renderer.compileAsync(scene, camera);
  renderer.setRenderTarget(null);
  await ready;

  let last = 0;
  const frame = (at: number) => {
    const ms = last ? at - last : 16;
    last = at;
    lighten(ms); // before drawing: a new size empties the picture
    update(Math.min(0.1, ms / 1000));
    composer.render();
  };
  const seen = new IntersectionObserver(([entry]) => {
    last = 0;
    renderer.setAnimationLoop(entry.isIntersecting ? frame : null);
  });
  seen.observe(element);
  const resizing = new ResizeObserver(() => {
    resize();
    update(0);
    composer.render();
  });
  resizing.observe(element);

  return {
    play() {
      time = 0;
      playing = true;
    },
    toEnd() {
      time = END + 1.4;
      playing = true;
    },
    toStart() {
      time = 0;
      playing = false;
    },
    setPulse(value: number) {
      pulse = value;
    },
    /** The visitor felt a beat: the heart answers at once. */
    kick() {
      beats = Math.floor(beats) + 0.14;
    },
    /** For tests and screenshots. */
    seek(at: number) {
      time = at;
    },
    dispose() {
      seen.disconnect();
      resizing.disconnect();
      renderer.setAnimationLoop(null);
      Object.values(looks).forEach((made) => made.dispose());
      twin.geometry.dispose();
      light.dispose();
      room.dispose();
      studio.dispose();
      composer.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
