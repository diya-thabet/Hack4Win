// Makes public/body.glb from BodyParts3D (see docs/phases/02-interfaces/5-jumeau-3d.md).
// Run once: node scripts/build-body.mjs <folder with the .obj files and the two .txt lists>
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { MeshoptSimplifier } from "three/examples/jsm/libs/meshopt_simplifier.module.js";

const FOLDER = process.argv[2];
const OUT = "public/body.glb";
// Millimetres with Z up become screen units with Y up; the pelvis is near 0.
const place = ([x, y, z]) => [x / 500, (z - 850) / 500, -(y + 90) / 500];

const lists = ["partof_element_parts.txt", "isa.txt"].map((name) => {
  const groups = new Map();
  for (const line of readFileSync(`${FOLDER}/${name}`, "utf8").split(/\r?\n/).slice(1)) {
    const [, concept, id] = line.split("\t");
    if (id) groups.set(concept, (groups.get(concept) ?? new Set()).add(id));
  }
  return groups;
});
const inGroup = (concept, id) => lists.some((groups) => groups.get(concept)?.has(id));

function readObj(id) {
  const text = readFileSync(`${FOLDER}/${id}.obj`, "utf8");
  const points = [];
  const faces = [];
  const seen = new Map();
  const index = [];
  for (const line of text.split("\n")) {
    if (line.startsWith("v ")) {
      const p = line.slice(2).trim().split(/\s+/).map(Number);
      const key = p.map((v) => v.toFixed(3)).join();
      if (!seen.has(key)) {
        seen.set(key, points.length);
        points.push(p);
      }
      index.push(seen.get(key));
    } else if (line.startsWith("f ")) {
      const f = line.slice(2).trim().split(/\s+/).map((part) => index[parseInt(part) - 1]);
      for (let i = 2; i < f.length; i++) if (f[0] !== f[i - 1] && f[i - 1] !== f[i] && f[0] !== f[i]) faces.push(f[0], f[i - 1], f[i]);
    }
  }
  return { name: /English name : (.*)/.exec(text)?.[1].trim() ?? "", points, faces };
}

// Kidney arteries that share their name with lung arteries.
const KIDNEY = ["FJ2041", "FJ2044"];
/** Which part of the drawing a piece belongs to; null leaves it out. */
function layerOf(id, name) {
  if (KIDNEY.includes(id)) return null;
  if (/sesamoid|toe|tarsal|calcaneus|talus|cuboid|cuneiform|navicular|tibia$|fibula$|patella/i.test(name) && !/hand/.test(name)) return null;
  if (inGroup("tooth", id)) return "teeth";
  if (/costal cartilage|intervertebral disk/i.test(name)) return "cartilage";
  if (/\brib$|sternum|manubrium|xiphoid/i.test(name)) return "ribs";
  if (inGroup("bone organ", id)) return "bones";
  if (/^wall of (ventricle|left atrium|right atrium)/i.test(name)) return "heart";
  if (inGroup("heart", id) || inGroup("cardiac vein", id)) {
    if (/vein|coronary sinus/i.test(name)) return "heartVeins";
    if (/coronary artery|conus artery/i.test(name)) return "heartArteries";
    return null; // inside of the heart: never visible
  }
  if (/^(ascending aorta|arch of aorta|descending thoracic aorta|abdominal aorta)$|brachiocephalic (artery|trunk)|common carotid artery|subclavian artery|common iliac artery/i.test(name)) return "arteries";
  if (/vena cava$|brachiocephalic vein/i.test(name)) return "veins";
  if (/^trachea$/i.test(name) || inGroup("thoracic part of tracheobronchial tree", id)) return "airways";
  if (inGroup("pulmonary vascular system", id)) return "lungVessels";
  return null;
}
// The share of triangles kept in each layer.
const KEEP = { heart: 0.45, bones: 0.3, ribs: 0.22, cartilage: 0.35, teeth: 0.18, lungVessels: 0.4, airways: 0.4 };

function simplify({ points, faces }, keep) {
  const indices = new Uint32Array(faces);
  const target = Math.max(60, Math.floor((faces.length / 3) * keep)) * 3;
  if (target >= faces.length) return { points, faces };
  const [slim] = MeshoptSimplifier.simplify(indices, new Float32Array(points.flat()), 3, target, 0.02);
  return { points, faces: [...slim] };
}

// ---- Lung surface: the source has airways and vessels, but no outer surface.
// Each lung is the space close to its own tree, closed, kept inside the ribs and
// outside the heart, then smoothed.
const CELL = 4;
const OUTSIDE = 1e9;
function distance(inside, [nx, ny, nz]) {
  const d = Float64Array.from(inside, (v) => (v ? 0 : OUTSIDE));
  const pass = (length, stride, starts) => {
    const f = new Float64Array(length), v = new Int32Array(length), z = new Float64Array(length + 1);
    for (const start of starts) {
      for (let q = 0; q < length; q++) f[q] = d[start + q * stride];
      let k = 0; v[0] = 0; z[0] = -Infinity; z[1] = Infinity;
      for (let q = 1; q < length; q++) {
        let s;
        do { const r = v[k]; s = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1);
        k++; v[k] = q; z[k] = s; z[k + 1] = Infinity;
      }
      k = 0;
      for (let q = 0; q < length; q++) { while (z[k + 1] < q) k++; d[start + q * stride] = (q - v[k]) ** 2 + f[v[k]]; }
    }
  };
  const starts = (a, sa, b, sb) => Array.from({ length: a * b }, (_, i) => (i % a) * sa + Math.floor(i / a) * sb);
  pass(nx, 1, starts(ny, nx, nz, nx * ny));
  pass(ny, nx, starts(nx, 1, nz, nx * ny));
  pass(nz, nx * ny, starts(nx, 1, ny, nx));
  return d.map((value) => Math.sqrt(value) * CELL);
}

function hull(points) {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list) => {
    const out = [];
    for (const p of list) { while (out.length > 1 && cross(out.at(-2), out.at(-1), p) <= 0) out.pop(); out.push(p); }
    return out.slice(0, -1);
  };
  return [...half(sorted), ...half(sorted.reverse())];
}
/** How deep a point is inside a counter-clockwise polygon, in mm. */
const depth = (polygon, x, y) =>
  polygon.length < 3 ? -1 : Math.min(...polygon.map(([ax, ay], i) => {
    const [bx, by] = polygon[(i + 1) % polygon.length];
    return ((bx - ax) * (y - ay) - (by - ay) * (x - ax)) / Math.hypot(bx - ax, by - ay);
  }));

function lungSurface(tree, others, heart, cage) {
  const min = [-150, -215, 1040], size = [76, 58, 88];
  const [nx, ny] = size;
  const at = (i, j, k) => i + nx * (j + ny * k);
  const fill = (points) => {
    const grid = new Uint8Array(size[0] * size[1] * size[2]);
    for (const p of points) {
      const c = p.map((v, a) => Math.round((v - min[a]) / CELL));
      if (c.every((v, a) => v >= 0 && v < size[a])) grid[at(...c)] = 1;
    }
    return grid;
  };
  const near = distance(fill(tree), size).map((d) => (d < 34 ? 1 : 0));
  const back = distance(near.map((v) => 1 - v), size); // closing: grow, then shrink
  const toOther = distance(fill(others), size), toTree = distance(fill(tree), size), toHeart = distance(fill(heart), size);
  const middle = heart.reduce((sum, p) => sum.map((v, a) => v + p[a] / heart.length), [0, 0, 0]);
  let solid = new Float64Array(near.length);
  for (let k = 0; k < size[2]; k++) {
    const z = min[2] + k * CELL;
    const polygon = hull(cage.filter((p) => Math.abs(p[2] - z) < 14).map(([x, y]) => [x, y]));
    for (let j = 0; j < size[1]; j++) for (let i = 0; i < nx; i++) {
      const x = min[0] + i * CELL, y = min[1] + j * CELL, n = at(i, j, k);
      const inHeart = Math.hypot((x - middle[0]) / 44, (y - middle[1]) / 40, (z - middle[2]) / 42) < 1;
      if (back[n] > 16 && toTree[n] <= toOther[n] && toHeart[n] > 5 && !inHeart && depth(polygon, x, y) > 9) solid[n] = 1;
    }
  }
  for (let round = 0; round < 3; round++)
    for (const stride of [1, nx, nx * ny]) solid = solid.map((v, n) => (v * 2 + (solid[n - stride] ?? 0) + (solid[n + stride] ?? 0)) / 4);
  return largest(surface(solid, size, min));
}

/** Keeps only the biggest connected piece: crumbs are leftovers of the calculation. */
function largest({ points, faces }) {
  const parent = points.map((_, i) => i);
  const root = (i) => {
    while (parent[i] !== i) i = parent[i] = parent[parent[i]];
    return i;
  };
  for (let i = 0; i < faces.length; i += 3) for (const v of [faces[i + 1], faces[i + 2]]) parent[root(v)] = root(faces[i]);
  const sizes = new Map();
  for (const v of faces) sizes.set(root(v), (sizes.get(root(v)) ?? 0) + 1);
  const [main] = [...sizes].reduce((a, b) => (b[1] > a[1] ? b : a));
  console.log("lung surface:", sizes.size, "pieces, kept", ((100 * sizes.get(main)) / faces.length).toFixed(1), "%");
  return { points, faces: faces.filter((_, i) => root(faces[i - (i % 3)]) === main) };
}

/** Surface nets: one point per cell crossed by the surface, joined by quads. */
function surface(values, size, min) {
  const [nx, ny, nz] = size, strides = [1, nx, nx * ny], level = 0.5;
  const points = [], faces = [], cell = new Map();
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const n = i + nx * (j + ny * k), sum = [0, 0, 0];
    let count = 0;
    for (let a = 0; a < 3; a++) for (let c = 0; c < 4; c++) {
      const b = (a + 1) % 3, e = (a + 2) % 3, offset = [0, 0, 0];
      offset[b] = c & 1; offset[e] = c >> 1;
      const from = n + offset[0] * strides[0] + offset[1] * strides[1] + offset[2] * strides[2];
      const u = values[from], v = values[from + strides[a]];
      if (u > level === v > level) continue;
      offset[a] = (level - u) / (v - u);
      offset.forEach((o, axis) => (sum[axis] += o));
      count++;
    }
    if (!count) continue;
    cell.set(n, points.length);
    points.push([i, j, k].map((c, axis) => min[axis] + (c + sum[axis] / count) * CELL));
  }
  for (const n of cell.keys()) for (let a = 0; a < 3; a++) {
    const [b, e] = [strides[(a + 1) % 3], strides[(a + 2) % 3]];
    const inside = values[n] > level;
    if (inside === values[n + strides[a]] > level) continue;
    const quad = [n, n - b, n - b - e, n - e].map((m) => cell.get(m));
    if (quad.some((v) => v === undefined)) continue;
    const [p, q, r, s] = inside ? quad : quad.reverse();
    faces.push(p, q, r, p, r, s);
  }
  return { points, faces };
}

// ---- Output: one mesh per layer, positions on 16 bits, normals on 8 bits.
function pack(pieces) {
  const positions = [], normals = [], indices = [];
  for (const { points, faces } of pieces) {
    const placed = points.map(place);
    const sums = placed.map(() => [0, 0, 0]);
    for (let i = 0; i < faces.length; i += 3) {
      const [a, b, c] = [faces[i], faces[i + 1], faces[i + 2]];
      const [p, q, r] = [placed[a], placed[b], placed[c]];
      const u = q.map((v, x) => v - p[x]), w = r.map((v, x) => v - p[x]);
      const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      for (const v of [a, b, c]) n.forEach((value, x) => (sums[v][x] += value));
    }
    const used = new Map();
    for (const v of faces) {
      if (!used.has(v)) {
        used.set(v, positions.length);
        const length = Math.hypot(...sums[v]) || 1;
        positions.push(placed[v]);
        normals.push(sums[v].map((x) => x / length));
      }
      indices.push(used.get(v));
    }
  }
  return { positions, normals, indices };
}

function writeGlb(layers) {
  const chunks = [], json = { asset: { version: "2.0", copyright: "BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International. Adapted." }, extensionsUsed: ["KHR_mesh_quantization"], extensionsRequired: ["KHR_mesh_quantization"], scene: 0, scenes: [{ nodes: [] }], nodes: [], meshes: [], accessors: [], bufferViews: [], buffers: [] };
  let offset = 0;
  const view = (typed, target, byteStride) => {
    const bytes = Buffer.from(typed.buffer);
    json.bufferViews.push({ buffer: 0, byteOffset: offset, byteLength: bytes.length, target, ...(byteStride && { byteStride }) });
    const padded = Buffer.concat([bytes, Buffer.alloc((4 - (bytes.length % 4)) % 4)]);
    chunks.push(padded);
    offset += padded.length;
    return json.bufferViews.length - 1;
  };
  const RANGE = 4; // every coordinate is between -4 and 4
  for (const [name, { positions, normals, indices }] of Object.entries(layers)) {
    const count = positions.length, p = new Int16Array(count * 4), n = new Int8Array(count * 4);
    positions.forEach((v, i) => v.forEach((x, a) => (p[i * 4 + a] = Math.round((x / RANGE) * 32767))));
    normals.forEach((v, i) => v.forEach((x, a) => (n[i * 4 + a] = Math.round(x * 127))));
    const bound = (pick) => [0, 1, 2].map((a) => positions.reduce((m, _, i) => pick(m, p[i * 4 + a] / 32767), pick === Math.min ? 1 : -1));
    const wide = count > 65535;
    json.accessors.push(
      { bufferView: view(p, 34962, 8), componentType: 5122, normalized: true, count, type: "VEC3", min: bound(Math.min), max: bound(Math.max) },
      { bufferView: view(n, 34962, 4), componentType: 5120, normalized: true, count, type: "VEC3" },
      { bufferView: view(wide ? new Uint32Array(indices) : new Uint16Array(indices), 34963), componentType: wide ? 5125 : 5123, count: indices.length, type: "SCALAR" },
    );
    const a = json.accessors.length;
    json.meshes.push({ name, primitives: [{ attributes: { POSITION: a - 3, NORMAL: a - 2 }, indices: a - 1 }] });
    json.scenes[0].nodes.push(json.nodes.length);
    json.nodes.push({ name, mesh: json.meshes.length - 1, scale: [RANGE, RANGE, RANGE] });
  }
  json.buffers.push({ byteLength: offset });
  const head = Buffer.from(JSON.stringify(json)), text = Buffer.concat([head, Buffer.alloc((4 - (head.length % 4)) % 4, 32)]);
  const u32 = (...values) => Buffer.from(new Uint32Array(values).buffer);
  const body = Buffer.concat([u32(text.length, 0x4e4f534a), text, u32(offset, 0x004e4942), ...chunks]);
  writeFileSync(OUT, Buffer.concat([u32(0x46546c67, 2, body.length + 12), body]));
  return body.length;
}

await MeshoptSimplifier.ready;
const pieces = {};
const tree = { left: [], right: [] }, full = { heart: [], cage: [] };
for (const file of readdirSync(FOLDER).filter((name) => name.endsWith(".obj")).sort()) {
  const id = file.slice(0, -4);
  const { name, ...mesh } = readObj(id);
  const layer = layerOf(id, name);
  if (!layer) continue;
  (pieces[layer] ??= []).push(simplify(mesh, KEEP[layer] ?? 0.7));
  if (layer === "heart") full.heart.push(...mesh.points);
  if (layer === "ribs" || layer === "cartilage") full.cage.push(...mesh.points);
  if (layer === "airways" || layer === "lungVessels") for (const p of mesh.points) if (Math.abs(p[0]) > 24) tree[p[0] > 0 ? "left" : "right"].push(p);
}
pieces.lungLeft = [simplify(lungSurface(tree.left, tree.right, full.heart, full.cage), 0.35)];
pieces.lungRight = [simplify(lungSurface(tree.right, tree.left, full.heart, full.cage), 0.35)];
const layers = Object.fromEntries(Object.entries(pieces).map(([name, list]) => [name, pack(list)]));
for (const [name, { positions, indices }] of Object.entries(layers)) console.log(name.padEnd(14), String(pieces[name].length).padStart(4), "parts", String(indices.length / 3).padStart(7), "triangles", positions.length, "points");
console.log((writeGlb(layers) / 1e6).toFixed(2), "MB");
