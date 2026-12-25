import * as THREE from "three";
import { LOGOS, logo, type LogoKey } from "./logos";

export type FormKey = LogoKey | "drop" | "drift" | "fan" | "field" | "knot" | "helix" | "trio" | "bloom" | "orbit" | "broken" | "bud";

export const SHAPE = { ball: 0, box: 1, rod: 2 } as const;

/** Where one piece sits in a form whose radius is about 1. */
export type Piece = {
  at: THREE.Vector3;
  turn: THREE.Quaternion;
  scale: THREE.Vector3;
  shape: number;
  bend: number;
  metal: number;
  /** 0, 1 or 2: which colour of the palette stains it. */
  hue: number;
};

export const piece = (): Piece => ({ at: new THREE.Vector3(), turn: new THREE.Quaternion(), scale: new THREE.Vector3(), shape: 0, bend: 0, metal: 0, hue: 0 });

const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
const v = new THREE.Vector3(), w = new THREE.Vector3(), q = new THREE.Quaternion(), m = new THREE.Matrix4();
const GOLD = Math.PI * (3 - Math.sqrt(5));
export const rand = (i: number, s = 0) => {
  const x = Math.sin(i * 127.1 + s * 311.7 + 1.3) * 43758.5453;
  return x - Math.floor(x);
};
const sphere = (out: THREE.Vector3, i: number, n: number) => {
  const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y);
  return out.set(Math.cos(i * GOLD) * r, y, Math.sin(i * GOLD) * r);
};
const hide = (p: Piece) => {
  p.at.set(0, 0, 0); p.turn.identity(); p.scale.setScalar(0.0001); p.shape = SHAPE.ball; p.bend = 0;
};

export const DROPS = 6;

function satellite(p: Piece, k: number, t: number, reach: number) {
  const a = t * (0.22 + 0.07 * rand(k, 1)) * (k % 2 ? 1 : -1) + rand(k, 2) * 6.28, tilt = (rand(k, 3) - 0.5) * 1.9;
  const r = reach * (0.78 + 0.3 * rand(k, 4) + 0.2 * Math.sin(t * 0.5 + k * 1.7));
  p.at.set(Math.cos(a) * r, Math.sin(a) * Math.sin(tilt) * r + 0.2 * Math.sin(t * 0.4 + k), Math.sin(a) * Math.cos(tilt) * r);
  p.turn.identity();
  p.scale.setScalar(0.08 + 0.13 * rand(k, 5));
  p.shape = SHAPE.ball; p.bend = 0; p.metal = 1; p.hue = k % 3;
}

/** A piece of a ring of radius R that lies in the plane x-y after `tilt`. */
function arc(p: Piece, i: number, count: number, R: number, thick: number, angle: number, tilt: THREE.Quaternion, wide = 1) {
  const a = (i / count) * Math.PI * 2 + angle;
  p.at.set(Math.cos(a) * R, Math.sin(a) * R, 0).applyQuaternion(tilt);
  p.turn.copy(tilt).multiply(q.setFromAxisAngle(Z, a - Math.PI / 2));
  p.scale.set((Math.PI * R) / count, thick, thick * wide);
  p.shape = SHAPE.rod; p.bend = 1 / R;
}

const tilt = new THREE.Quaternion();

/** Fills `p` with piece k of n at time t. `focus` is the row picked in the text, or -1. */
type Form = (p: Piece, k: number, n: number, t: number, focus: number) => void;

/** The piece as a drop, on the spot where its fragment of the logo belongs. */
const mark = (key: LogoKey): Form => (p, k, n) => {
  const c = logo(key, n).cells[k];
  p.at.set(c.x, c.y, c.z); p.turn.identity(); p.scale.setScalar(c.size);
  p.shape = SHAPE.ball; p.bend = 0; p.metal = k % 3 ? 1 : 0; p.hue = Math.min(c.look, 2);
};

const liquid: Form = (p, k, _n, t) => {
  if (k < DROPS) return satellite(p, k, t, 0.98);
  hide(p);
  p.metal = k % 3 ? 0 : 1; p.hue = k % 3;
};

export const FORMS: Record<FormKey, Form> = {
  ...(Object.fromEntries(LOGOS.map((k) => [k, mark(k)])) as Record<LogoKey, Form>),

  /** The big heart, with the small ones on a slow ring around it. */
  heart(p, k, n, t, focus) {
    mark("heart")(p, k, n, t, focus);
    const { look } = logo("heart", n).cells[k];
    if (!look) return;
    const a = k * GOLD + t * (0.16 + 0.1 * rand(k, 1)), r = 1.18 + 0.42 * rand(k, 2);
    p.at.set(Math.cos(a) * r, Math.sin(a) * 0.36 * r + 0.75 * (rand(k, 3) - 0.5) + 0.07 * Math.sin(t * 0.8 + k), Math.sin(a) * r);
    p.turn.setFromAxisAngle(Y, 0.9 * Math.sin(t * 0.5 + k * 2.1)).multiply(q.setFromAxisAngle(Z, 0.5 * (rand(k, 4) - 0.5)));
  },

  drop: liquid,
  bud: liquid,

  drift(p, k, n, t) {
    sphere(v, k, n);
    const r = 0.45 + 0.85 * Math.cbrt(rand(k, 1));
    p.at.set(v.x * r * 1.15, v.y * r + 0.05 * Math.sin(t * 0.5 + k), v.z * r);
    p.turn.identity();
    p.scale.setScalar(k < DROPS ? 0.2 + 0.09 * rand(k, 2) : 0.035 + 0.12 * Math.pow(rand(k, 2), 2.2));
    p.shape = SHAPE.ball; p.bend = 0; p.metal = k % 4 === 1 ? 1 : 0; p.hue = k % 3;
  },

  fan(p, k, n, t, focus) {
    const u = k / (n - 1), group = Math.min(4, Math.floor(u * 5)), on = focus < 0 ? 0 : group === focus ? 1 : -0.35;
    const a = u * Math.PI * 1.7 + 0.35 * Math.sin(t * 0.35 + u * 3) + 0.4;
    p.at.set((u - 0.5) * 2.5, 0.16 * Math.sin(u * 6.3 + t * 0.6), 0.12 * Math.cos(u * 6.3));
    p.turn.setFromAxisAngle(X, a).multiply(q.setFromAxisAngle(Z, 0.12 * Math.sin(u * 5 + t * 0.4)));
    const s = 1 + 0.3 * on;
    p.scale.set((1.15 / n) * 0.42, (0.5 + 0.3 * Math.sin(u * Math.PI)) * s, 0.3 * s);
    p.shape = SHAPE.box; p.bend = 0; p.metal = group === focus ? 1 : 0; p.hue = group % 3;
  },

  field(p, k, n, t) {
    const side = Math.round(Math.sqrt(n)), x = k % side, z = Math.floor(k / side), s = 2 / side;
    const h = 0.5 + 0.5 * Math.sin(x * 0.8 + t * 0.7) * Math.cos(z * 0.7 - t * 0.5);
    p.at.set((x - (side - 1) / 2) * s, 0, (z - (side - 1) / 2) * s);
    p.at.y = -0.25 + h * 0.3;
    p.at.applyAxisAngle(X, 0.55);
    p.turn.setFromAxisAngle(X, 0.55);
    p.scale.set(s * 0.43, 0.06 + h * 0.3, s * 0.43);
    p.shape = SHAPE.box; p.bend = 0; p.metal = h > 0.82 ? 1 : 0; p.hue = Math.floor(h * 2.99);
  },

  knot(p, k, n, t) {
    const point = (o: THREE.Vector3, a: number) => {
      const r = 0.68 + 0.27 * Math.cos(3 * a);
      return o.set(Math.cos(2 * a) * r, Math.sin(2 * a) * r, 0.34 * Math.sin(3 * a));
    };
    const a = (k / n) * Math.PI * 2 + t * 0.05, e = Math.PI / n;
    point(p.at, a); point(v, a + e); point(w, a - e);
    const len = v.distanceTo(w) / 2;
    v.sub(w).normalize();
    p.turn.setFromUnitVectors(X, v);
    p.scale.set(len * 1.12, 0.125, 0.125);
    p.shape = SHAPE.rod; p.bend = 0; p.metal = k % 2; p.hue = Math.floor((k / n) * 3) % 3;
  },

  helix(p, k, n, t) {
    const strand = k % 2, u = Math.floor(k / 2) / (n / 2 - 1), a = u * Math.PI * 3.2 + strand * Math.PI + t * 0.25;
    p.at.set(Math.cos(a) * 0.52, (u - 0.5) * 2.2, Math.sin(a) * 0.52);
    p.turn.setFromAxisAngle(Y, -a);
    const s = 0.06 + 0.12 * u;
    p.scale.set(s * 1.25, s * 0.8, s * 1.25);
    p.shape = SHAPE.ball; p.bend = 0; p.metal = strand; p.hue = Math.floor(u * 2.99);
  },

  trio(p, k, n, t) {
    const c = k % 3, i = Math.floor(k / 3), x = (c - 1) * 1.36, y = 0.2 * Math.sin(t * 0.5 + c * 2.1);
    if (i === 0) { p.at.set(x, y, 0); p.scale.setScalar(0.27); p.turn.identity(); p.shape = SHAPE.ball; p.bend = 0; }
    else {
      tilt.setFromAxisAngle(X, 1.1 + 0.25 * Math.sin(t * 0.3 + c)).multiply(q.setFromAxisAngle(Y, (c - 1) * 0.5));
      arc(p, i, Math.ceil(n / 3) - 1, 0.42, 0.034, t * 0.3 * (c === 1 ? -1 : 1), tilt, 1.8);
      p.at.x += x; p.at.y += y;
    }
    p.metal = i === 0 ? 0 : 1; p.hue = c;
  },

  bloom(p, k, n, t) {
    const u = (k + 0.5) / n, r = Math.sqrt(u) * 0.98, a = k * GOLD + t * 0.05, open = 0.35 + 1.0 * u + 0.08 * Math.sin(t * 0.5 - u * 4);
    v.set(Math.cos(a), Math.sin(a), 0);
    p.at.copy(v).multiplyScalar(r).addScaledVector(Z, 0.34 * (1 - u));
    w.copy(v).multiplyScalar(Math.sin(open)).addScaledVector(Z, Math.cos(open)).normalize();
    m.makeBasis(v.clone().multiplyScalar(Math.cos(open)).addScaledVector(Z, -Math.sin(open)).normalize(), w.clone().cross(v.clone().multiplyScalar(Math.cos(open)).addScaledVector(Z, -Math.sin(open))).normalize(), w);
    p.turn.setFromRotationMatrix(m);
    const s = 0.1 + 0.2 * u;
    p.scale.set(s * 1.25, s * 0.8, s * 0.24);
    p.shape = SHAPE.ball; p.bend = 0; p.metal = k % 6 === 0 ? 1 : 0; p.hue = Math.floor(u * 2.99);
  },

  orbit(p, k, n, t) {
    if (k < DROPS) return satellite(p, k, t + 40, 0.78);
    tilt.setFromAxisAngle(X, 1.22 + 0.08 * Math.sin(t * 0.4)).multiply(q.setFromAxisAngle(Y, 0.28));
    arc(p, k - DROPS, n - DROPS, 1.12, 0.04, t * 0.16, tilt, 2.4);
    p.metal = 0; p.hue = 2;
  },

  broken(p, k, n, t) {
    tilt.setFromAxisAngle(X, 0.35).multiply(q.setFromAxisAngle(Y, -0.4));
    arc(p, k, n * 1.22, 0.92, 0.15, 0.5 + 0.1 * Math.sin(t * 0.3), tilt, 1.2);
    const far = Math.max(0, (k / n - 0.62) / 0.38) ** 2;
    p.at.multiplyScalar(1 + far * 0.55); p.at.y -= far * 0.5 * rand(k, 1); p.at.z += far * (rand(k, 2) - 0.5);
    p.turn.multiply(q.setFromAxisAngle(w.set(rand(k, 3) - 0.5, rand(k, 4) - 0.5, rand(k, 5)).normalize(), far * 2.4 + far * 0.2 * Math.sin(t + k)));
    p.metal = k % 3 === 0 ? 1 : 0; p.hue = k % 3;
  },
};

/** How the whole form turns: a resting pose, and a slow rotation or a gentle sway around y. */
export const POSE: Record<FormKey, { x: number; y: number; z: number; turn: number; sway?: number; body?: number }> = {
  surf: { x: 0.1, y: 0, z: 0, turn: 0, sway: 0.34 },
  xdrives: { x: 0.12, y: 0, z: 0, turn: 0, sway: 0.4 },
  oxytone: { x: 0.12, y: 0, z: 0, turn: 0, sway: 0.38 },
  riffle: { x: 0.12, y: 0, z: 0, turn: 0, sway: 0.38 },
  heart: { x: 0.08, y: 0, z: 0, turn: 0, sway: 0.42 },
  bud: { x: 0, y: 0, z: 0, turn: 0.05, body: 0.62 },
  drop: { x: 0, y: 0, z: 0, turn: 0.05, body: 0.62 },
  drift: { x: 0.1, y: 0, z: 0, turn: 0.05 },
  fan: { x: 0.3, y: -0.85, z: 0.3, turn: 0 },
  field: { x: 0.12, y: 0.5, z: 0, turn: 0.04 },
  knot: { x: 0.3, y: 0.3, z: 0, turn: 0.18 },
  helix: { x: 0.12, y: 0, z: -0.42, turn: 0 },
  trio: { x: 0.1, y: 0.1, z: -0.06, turn: 0 },
  bloom: { x: -0.35, y: -0.42, z: 0, turn: 0 },
  orbit: { x: 0.05, y: 0, z: 0.16, turn: 0, body: 0.5 },
  broken: { x: 0, y: 0, z: 0.1, turn: 0 },
};
