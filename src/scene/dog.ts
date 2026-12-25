import * as THREE from "three";
import type { Logo } from "./logos";

/** A German Shepherd from the chest up: a distance field of smooth solids, skinned once in the browser. It looks along z. */
type V = [number, number, number];
/** Math.hypot is many times slower, and this is called a few million times. */
const long = (a: number, b: number, c = 0) => Math.sqrt(a * a + b * b + c * c);
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ramp = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const melt = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - (h * h * k) / 4; };
const carve = (a: number, b: number, k: number) => -melt(-a, b, k);

const egg = (x: number, y: number, z: number, [cx, cy, cz]: V, [rx, ry, rz]: V) => {
  const a = (x - cx) / rx, b = (y - cy) / ry, c = (z - cz) / rz, k = long(a, b, c), n = long(a / rx, b / ry, c / rz);
  return n < 1e-6 ? -Math.min(rx, ry, rz) : (k * (k - 1)) / n;
};
/** A stick from a to b that gets from thickness r to s. `flat` squeezes it from the front. */
const stick = (x: number, y: number, z: number, a: V, b: V, r: number, s: number) => {
  const ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2];
  const t = clamp((px * ex + py * ey + pz * ez) / (ex * ex + ey * ey + ez * ez));
  return long(px - ex * t, py - ey * t, pz - ez * t) - (r + (s - r) * t);
};

/** Tall, pointed and upright, open towards the front. */
function ear(x: number, y: number, z: number) {
  const px = x - 0.2, py = y - 0.48, t = (px * 0.235 + py * 0.972) / 0.56, side = px * 0.972 - py * 0.235;
  const u = clamp(t, 0, 1), wide = 0.172 * (1 - u ** 1.7) + 0.02 * (1 - u), back = z + 0.05 + 0.06 * t + 1.9 * side * side;
  const over = Math.max(t - 0.97, -0.25 - t, 0) * 0.56;
  const body = long(Math.max(Math.abs(side) - wide * 0.8, 0), back, over) - 0.03 - 0.022 * (1 - u);
  const hollow = long(side / (wide * 0.66 + 0.004), (back - 0.062) / 0.062, (t - 0.4) / 0.44) - 1;
  return carve(body, hollow * 0.05, 0.03);
}

/** Locks of fur: grooves that run down and wave a little. */
const locks = (x: number, y: number, z: number, n: number) => Math.sqrt(Math.sin(Math.atan2(x, z + 0.25) * n + 0.7 * Math.sin(y * 7 + 2 * x)) ** 2 + 0.05);

const EYE: V = [0.156, 0.318, 0.318];
function head(x: number, y: number, z: number) {
  let d = egg(x, y, z, [0, 0.31, 0], [0.335, 0.29, 0.36]);
  d = melt(d, egg(x, y, z, [0.17, 0.14, 0.06], [0.2, 0.22, 0.25]), 0.14);
  d = melt(d, stick(x, y, z, [0, 0.175, 0.24], [0, 0.105, 0.72], 0.182, 0.1), 0.12);
  d = melt(d, egg(x, y, z, [0.052, 0.06, 0.69], [0.074, 0.08, 0.13]), 0.06);
  d = melt(d, egg(x, y, z, [0.12, 0.405, 0.245], [0.1, 0.05, 0.095]), 0.09);
  d = carve(d, egg(x, y, z, [0.18, 0.315, 0.37], [0.08, 0.05, 0.07]), 0.06);
  d = melt(d, stick(x, y, z, [0, -0.03, 0.16], [0, -0.045, 0.58], 0.13, 0.06), 0.03);
  return y < 0.2 ? d : melt(d, ear(x, y, z), 0.06);
}
function chest(x: number, y: number, z: number) {
  const fur = ramp(0.12, -0.25, y), lock = locks(x, y, z, 6);
  let body = stick(x, y, z, [0, 0.16, -0.14], [0, -0.5, -0.24], 0.28, 0.42);
  body = melt(body, egg(x, y, z, [0.22, 0, -0.02], [0.17, 0.24, 0.2]), 0.12);
  body = melt(body, egg(x, y, z, [0, -0.52, 0.08], [0.4, 0.42, 0.36]), 0.2);
  body = melt(body, egg(x, y, z, [0.36, -0.7, -0.16], [0.26, 0.34, 0.32]), 0.18);
  body = Math.max(body, -0.98 - y + 0.3 * (x * x + z * z) + 0.07 * lock);
  return body - fur * 0.035 * lock;
}
function field(sx: number, y: number, z: number) {
  const x = Math.abs(sx);
  let d = y < -0.42 ? 1 : head(x, y, z);
  if (y < 0.5) d = melt(d, chest(x, y, z), 0.1);
  if (y < 0 || z < 0) return d;
  d = melt(d, egg(x, y, z, EYE, [0.055, 0.046, 0.05]), 0.012);
  return melt(d, melt(egg(x, y, z, [0, 0.15, 0.815], [0.078, 0.055, 0.055]), egg(x, y, z, [0.035, 0.13, 0.83], [0.04, 0.036, 0.04]), 0.03), 0.012);
}

/** Tan, black, cream, and the wet black of the nose. The eyes are drawn by the shader. */
const LOOKS = [
  { night: "#c98443", day: "#c07a3a", metal: 0, deep: 0.66 },
  { night: "#1c1b20", day: "#211f24", metal: 0, deep: 0.8 },
  { night: "#f6dcb2", day: "#f1d8b0", metal: 0, deep: 0.78 },
  { night: "#08080a", day: "#0c0b0e", metal: 0.35, deep: 1 },
];
/** How black and how pale the coat is at a point. */
function coat(sx: number, y: number, z: number): [number, number] {
  const x = Math.abs(sx), lock = locks(x, y, z, 6);
  const mask = ramp(0.34, 0.58, z + 0.25 * (0.14 - y)) * ramp(-0.14, -0.04, y);
  const crown = ramp(0.38, 0.52, y - 0.15 * x) * (1 - 0.75 * ramp(0.24, 0.3, z)) * (1 - ramp(0.55, 0.66, y) * ramp(-0.06, -0.01, z));
  const saddle = ramp(-0.1, -0.34, z + 0.12 * lock - 0.35 * ramp(0, -0.6, y) * (x - 0.1));
  const brow = 1 - ramp(0.02, 0.06, long(x - 0.115, y - 0.41, (z - 0.3) * 0.6));
  const dark = Math.max(mask, crown, saddle) * (1 - brow);
  const pale = (0.65 * ramp(0.28, 0.05, long(x - 0.2, y - 0.06, z - 0.2)) + ramp(-0.12, -0.4, y + 0.14 * lock) * ramp(0.02, 0.2, z) * ramp(0.42, 0.2, x)) * (1 - dark);
  return [clamp(dark), clamp(pale)];
}

const BOX: [V, V] = [[-0.72, -1.12, -0.8], [0.72, 1.12, 0.96]];
const EDGES = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]];
let known: { id: string; made: Logo } | undefined;

/** Skins the field with one vertex per cell of a grid the surface passes through. The cells are where the drops go that it is made of. */
export function dog(count: number): Logo {
  const step = count < 50 ? 0.04 : 0.028, id = `${count}`;
  if (known?.id === id) return known.made;
  const [lo, hi] = BOX, nx = Math.ceil((hi[0] - lo[0]) / step / 8) * 8, ny = Math.ceil((hi[1] - lo[1]) / step) + 1, nz = Math.ceil((hi[2] - lo[2]) / step) + 1;
  const grid = new Float32Array(nx * ny * nz).fill(1), at = (i: number, j: number, k: number) => i + nx * (j + ny * k), B = 4;
  const p = (i: number, j: number, k: number) => field((i - (nx - 1) / 2) * step, lo[1] + j * step, lo[2] + k * step);
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx / 2; i += B) {
    const rough = p(i + B / 2, j + B / 2, k + B / 2);
    if (Math.abs(rough) > B * step * 1.6) { if (rough < 0) for (let c = k; c < Math.min(k + B, nz); c++) for (let b = j; b < Math.min(j + B, ny); b++) grid.fill(-1, at(i, b, c), at(Math.min(i + B, nx), b, c)); continue; }
    for (let c = k; c < Math.min(k + B, nz); c++) for (let b = j; b < Math.min(j + B, ny); b++) for (let a = i; a < Math.min(i + B, nx); a++) grid[at(a, b, c)] = p(a, b, c);
  }
  for (let o = 0; o < grid.length; o += nx) for (let i = 0; i < nx / 2; i++) grid[o + nx - 1 - i] = grid[o + i];

  const points: V[] = [], index = new Int32Array(grid.length).fill(-1), corner = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let inside = 0;
    for (let c = 0; c < 8; c++) { corner[c] = grid[at(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2))]; if (corner[c] < 0) inside++; }
    if (!inside || inside === 8) continue;
    const s: V = [0, 0, 0];
    let n = 0;
    for (const [a, b] of EDGES) {
      if (corner[a] < 0 === corner[b] < 0) continue;
      const t = corner[a] / (corner[a] - corner[b]);
      s[0] += (a & 1) + ((b & 1) - (a & 1)) * t; s[1] += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; s[2] += (a >> 2) + ((b >> 2) - (a >> 2)) * t;
      n++;
    }
    index[at(i, j, k)] = points.length;
    points.push([(i + s[0] / n - (nx - 1) / 2) * step, lo[1] + (j + s[1] / n) * step, lo[2] + (k + s[2] / n) * step]);
  }
  const faces: number[] = [], strides = [1, nx, nx * ny];
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const o = at(i, j, k);
    for (let axis = 0; axis < 3; axis++) {
      const a = grid[o] < 0, b = grid[o + strides[axis]] < 0;
      if (a === b) continue;
      const u = strides[(axis + 1) % 3], v = strides[(axis + 2) % 3], q = [index[o - u - v], index[o - v], index[o], index[o - u]];
      if (!a) q.reverse();
      faces.push(q[0], q[1], q[2], q[0], q[2], q[3]);
    }
  }

  const sites: V[] = [], far = points.map(() => 1e9);
  let pick = 0;
  for (let c = 0; c < count; c++) {
    const s = points[pick];
    sites.push(s);
    let top = -1;
    points.forEach((v, i) => {
      far[i] = Math.min(far[i], long(v[0] - s[0], v[1] - s[1], v[2] - s[2]));
      if (far[i] > top) { top = far[i]; pick = i; }
    });
  }
  const normal: number[] = [], tint: number[] = [];
  for (const [x, y, z] of points) {
    const e = 0.006, gx = field(x + e, y, z) - field(x - e, y, z), gy = field(x, y + e, z) - field(x, y - e, z), gz = field(x, y, z + e) - field(x, y, z - e), l = long(gx, gy, gz) || 1;
    normal.push(gx / l, gy / l, gz / l);
    tint.push(...coat(x, y, z));
  }
  const geometry = new THREE.BufferGeometry(), put = (name: string, from: number[], size: number) => geometry.setAttribute(name, new THREE.Float32BufferAttribute(from, size));
  put("position", points.flat(), 3); put("normal", normal, 3); put("aCoat", tint, 2);
  geometry.setIndex(faces);
  const made: Logo = { cells: sites.map(([x, y, z], i) => ({ x, y, z, size: 0.11, look: i % 3 })), geometry, looks: LOOKS };
  known = { id, made };
  return made;
}
