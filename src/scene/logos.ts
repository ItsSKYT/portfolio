import * as THREE from "three";
import { dog } from "./dog";

/**
 * The logos of the projects as solids, with the outlines and colours of the original files, the months of the timeline and one heart.
 */
export type LogoKey = "surf" | "xdrives" | "oxytone" | "riffle" | "march" | "august" | "december" | "heart" | "dog";
export const LOGOS: LogoKey[] = ["surf", "xdrives", "oxytone", "riffle", "march", "august", "december", "heart", "dog"];
export const isLogo = (form: string): form is LogoKey => (LOGOS as string[]).includes(form);
export const isMonth = (form: string) => form === "march" || form === "august" || form === "december";

/** `metal` is polished metal, `deep` is how much colour the glass holds. */
type Look = { night: string; day?: string; metal: number; deep: number };
type Part = { d: string; look: number; z: number; thick: number; round: number; share: number; fine?: number };
type Mark = { middle: [number, number]; radius: number; looks: Look[]; parts: Part[] };

const jitter = (i: number) => { const x = Math.sin(i * 91.7 + 4.1) * 43758.5453; return x - Math.floor(x); };
const f = (n: number) => +n.toFixed(4);
const at = (cx: number, cy: number, r: number, a: number) => `${f(cx + Math.cos(a) * r)},${f(cy + Math.sin(a) * r)}`;
const poly = (points: string[]) => `M${points.join("L")}Z`;
const turn = (from: number, to: number, steps: number, point: (a: number) => string) => Array.from({ length: steps + 1 }, (_, i) => point(from + ((to - from) * i) / steps));
const disc = (cx: number, cy: number, r: number) => poly(turn(0, Math.PI * 2 * (71 / 72), 71, (a) => at(cx, cy, r, a)));
const plate = (a: number, b: number, r: number) =>
  poly([[b - r, b - r, 0], [a + r, b - r, 1], [a + r, a + r, 2], [b - r, a + r, 3]].flatMap(([x, y, q]) => turn((q * Math.PI) / 2, ((q + 1) * Math.PI) / 2, 10, (t) => at(x, y, r, t))));
const pill = (x0: number, y0: number, x1: number, y1: number, r: number) => {
  const a = Math.atan2(y1 - y0, x1 - x0);
  return poly([...turn(a - Math.PI / 2, a + Math.PI / 2, 18, (t) => at(x1, y1, r, t)), ...turn(a + Math.PI / 2, a + Math.PI * 1.5, 18, (t) => at(x0, y0, r, t))]);
};
/** A pill with one end cut straight at (x0, y0). */
const stub = (x0: number, y0: number, x1: number, y1: number, r: number) => {
  const a = Math.atan2(y1 - y0, x1 - x0);
  return poly([at(x0, y0, r, a - Math.PI / 2), ...turn(a - Math.PI / 2, a + Math.PI / 2, 18, (t) => at(x1, y1, r, t)), at(x0, y0, r, a + Math.PI / 2)]);
};
/** Bars that stand at x, from y0 to y1. */
const bars = (r: number, list: [number, number, number][]) => list.map(([x, y0, y1]) => pill(x, y0 + r, x, y1 - r, r));

/** One octave of piano keys bent into a ring: angles in degrees, clockwise from the top. */
const BLACK = [1, 2, 4, 5, 6], KEY = 360 / 7;
const arc = (from: number, to: number, r: number) => turn(((from - 90) * Math.PI) / 180, ((to - 90) * Math.PI) / 180, 8, (a) => at(128, 128, r, a));
const whiteKey = (i: number) => {
  const a = i * KEY + 1.6, b = (i + 1) * KEY - 1.6, from = BLACK.includes(i) ? i * KEY + 10 : a, to = BLACK.includes((i + 1) % 7) ? (i + 1) * KEY - 10 : b;
  return poly([...arc(a, b, 34), ...(to < b ? arc(b, to, 58) : []), ...arc(to, from, 94), ...(from > a ? arc(from, a, 58) : [])]);
};
const blackKey = (i: number) => poly([...arc(i * KEY - 6.5, i * KEY + 6.5, 62), ...arc(i * KEY + 6.5, i * KEY - 6.5, 94)]);

/** Small hearts of one piece each, which circle the big one. */
const SMALL_HEARTS = 20;
const heart = (r: number) =>
  poly(turn(0, Math.PI * 2 * (119 / 120), 119, (t) => `${f((r * 16 * Math.sin(t) ** 3) / 17)},${f((-r * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 2)) / 17)}`));

/** The two digits of a month (Geologica Black, SIL OFL): one of glass, one of metal. */
const month = (middle: number, digits: string[]): Mark => ({
  middle: [middle, -700],
  radius: 1240,
  looks: [
    { night: "#6d72ff", day: "#4f46e5", metal: 0, deep: 0.42 },
    { night: "#eef0ff", day: "#1e1b4b", metal: 0.9, deep: 0.5 },
  ],
  parts: digits.map((d, look) => ({ d, look, z: 0, thick: 0.24, round: 0.2, share: 1, fine: 0.024 })),
});

const MARKS: Record<Exclude<LogoKey, "dog">, Mark> = {
  surf: {
    middle: [254, 262],
    radius: 226,
    looks: [
      { night: "#f4f6ff", day: "#1e1b4b", metal: 0.9, deep: 0.5 },
      { night: "#6366f1", day: "#4f46e5", metal: 0, deep: 0.8 },
      { night: "#1e1b4b", metal: 0, deep: 1 },
      { night: "#ffffff", metal: 1, deep: 1 },
    ],
    parts: [
      { d: "M478.4,238c0.6,2.6 1.1,5.3 1.6,8c-36,-46 -90,-68 -158,-68c-86,0 -154,52 -154,130c0,52 48,85 136,96c48,6 108,4 164,-10c-56,32 -124,46 -206,46c-136,0 -222,-44 -222,-138c0,-118 106,-218 248,-218c70.4,0 125.2,30.3 158.9,79.6c-49.6,-35 -104,-43.6 -156.9,-37.6c-108,8 -188,90 -188,194c0,22 5,40 15,54c-5,-17 -6,-35 -4,-54c8,-96 79,-168 179,-176c70,-5 132,26 186,94z", look: 0, z: 0, thick: 0.15, round: 0.17, share: 44, fine: 0.015 },
      { d: disc(326, 294, 88), look: 1, z: 0.04, thick: 0.2, round: 0.37, share: 14 },
      { d: disc(332, 298, 42), look: 2, z: 0.17, thick: 0.11, round: 0.17, share: 4 },
      { d: disc(298, 262, 25), look: 3, z: 0.25, thick: 0.08, round: 0.1, share: 2 },
    ],
  },
  xdrives: {
    middle: [50, 50],
    radius: 48,
    looks: [
      { night: "#1b1c21", day: "#1d1e22", metal: 0, deep: 0.8 },
      { night: "#9a9ca4", metal: 1, deep: 1 },
      { night: "#f6f7fb", metal: 1, deep: 1 },
      { night: "#17181c", metal: 0, deep: 1 },
    ],
    parts: [
      { d: plate(4, 96, 22), look: 0, z: 0, thick: 0.13, round: 0.09, share: 34 },
      { d: stub(41.5, 41.5, 30, 30, 7.5), look: 1, z: 0.14, thick: 0.12, round: 0.156, share: 5, fine: 0.018 },
      { d: stub(58.5, 58.5, 70, 70, 7.5), look: 1, z: 0.14, thick: 0.12, round: 0.156, share: 5, fine: 0.018 },
      { d: pill(30, 70, 70, 30, 7.5), look: 2, z: 0.18, thick: 0.15, round: 0.156, share: 14, fine: 0.018 },
      { d: disc(70, 30, 3.5), look: 3, z: 0.31, thick: 0.045, round: 0.05, share: 1 },
      { d: disc(70, 70, 3.5), look: 3, z: 0.24, thick: 0.045, round: 0.05, share: 1 },
    ],
  },
  oxytone: {
    middle: [12, 12],
    radius: 12,
    looks: [
      { night: "#4f46e5", metal: 0, deep: 0.8 },
      { night: "#ffffff", metal: 0.55, deep: 1 },
    ],
    parts: [
      { d: plate(0.5, 23.5, 5.6), look: 0, z: 0, thick: 0.13, round: 0.09, share: 40 },
      ...bars(1.12, [[5, 9.2, 14.8], [8.5, 5.84, 18.16], [12, 4.3, 8.64], [12, 15.36, 19.7], [15.5, 5.84, 18.16], [19, 9.2, 14.8]]).map((d) => ({ d, look: 1, z: 0.13, thick: 0.095, round: 0.0933, share: 4, fine: 0.015 })),
    ],
  },
  riffle: {
    middle: [128, 128],
    radius: 133,
    looks: [
      { night: "#121215", day: "#141416", metal: 0, deep: 0.8 },
      { night: "#ffffff", metal: 0.55, deep: 1 },
      { night: "#6a6a70", metal: 0.55, deep: 1 },
    ],
    parts: [
      { d: plate(0, 256, 58), look: 0, z: 0, thick: 0.13, round: 0.09, share: 26 },
      ...Array.from({ length: 7 }, (_, i) => ({ d: whiteKey(i), look: 1, z: 0.12, thick: 0.1, round: 0.1, share: 4, fine: 0.016 })),
      ...BLACK.map((i) => ({ d: blackKey(i), look: 2, z: 0.13, thick: 0.085, round: 0.06, share: 2, fine: 0.014 })),
    ],
  },
  march: month(1256, ["M688 30Q541 30 428 -27Q314 -84 237 -185Q160 -286 120 -418Q80 -550 80 -700Q80 -851 120 -983Q160 -1115 237 -1216Q314 -1316 428 -1373Q541 -1430 688 -1430Q835 -1430 948 -1373Q1062 -1316 1139 -1216Q1216 -1115 1256 -983Q1296 -851 1296 -700Q1296 -550 1256 -418Q1216 -286 1139 -185Q1062 -84 948 -27Q835 30 688 30ZM688 -312Q741 -312 783 -336Q825 -361 856 -410Q886 -458 902 -530Q918 -603 918 -700Q918 -829 890 -916Q861 -1002 810 -1045Q758 -1088 688 -1088Q636 -1088 594 -1064Q551 -1039 520 -990Q490 -942 474 -870Q458 -797 458 -700Q458 -571 486 -485Q515 -399 566 -356Q618 -312 688 -312Z", "M1888 30Q1791 30 1698 8Q1605 -14 1530 -52Q1456 -89 1416 -136L1532 -450Q1583 -383 1674 -344Q1765 -304 1862 -304Q1921 -304 1966 -322Q2011 -341 2036 -374Q2062 -407 2062 -450Q2062 -522 2010 -561Q1957 -600 1876 -600Q1839 -600 1798 -594Q1756 -588 1714 -576L1610 -824L1928 -1078H1436V-1400H2372V-1104L2088 -828Q2172 -816 2251 -766Q2330 -716 2381 -629Q2432 -542 2432 -418Q2432 -289 2362 -188Q2293 -87 2170 -28Q2048 30 1888 30Z"]),
  august: month(1300, ["M688 30Q541 30 428 -27Q314 -84 237 -185Q160 -286 120 -418Q80 -550 80 -700Q80 -851 120 -983Q160 -1115 237 -1216Q314 -1316 428 -1373Q541 -1430 688 -1430Q835 -1430 948 -1373Q1062 -1316 1139 -1216Q1216 -1115 1256 -983Q1296 -851 1296 -700Q1296 -550 1256 -418Q1216 -286 1139 -185Q1062 -84 948 -27Q835 30 688 30ZM688 -312Q741 -312 783 -336Q825 -361 856 -410Q886 -458 902 -530Q918 -603 918 -700Q918 -829 890 -916Q861 -1002 810 -1045Q758 -1088 688 -1088Q636 -1088 594 -1064Q551 -1039 520 -990Q490 -942 474 -870Q458 -797 458 -700Q458 -571 486 -485Q515 -399 566 -356Q618 -312 688 -312Z", "M1961 30Q1790 30 1670 -25Q1549 -80 1486 -175Q1423 -270 1423 -390Q1423 -473 1452 -540Q1481 -608 1536 -658Q1590 -709 1665 -740Q1596 -773 1536 -848Q1475 -922 1475 -1040Q1475 -1153 1539 -1241Q1603 -1329 1715 -1380Q1827 -1430 1971 -1430Q2117 -1430 2230 -1379Q2343 -1328 2407 -1240Q2471 -1152 2471 -1040Q2471 -960 2442 -901Q2414 -842 2370 -802Q2326 -762 2281 -740Q2385 -694 2452 -603Q2519 -512 2519 -390Q2519 -270 2447 -175Q2375 -80 2249 -25Q2123 30 1961 30ZM1971 -276Q2016 -276 2057 -295Q2098 -314 2124 -350Q2151 -386 2151 -438Q2151 -491 2126 -526Q2101 -562 2060 -580Q2019 -598 1971 -598Q1898 -598 1844 -556Q1791 -515 1791 -438Q1791 -386 1816 -350Q1842 -314 1883 -295Q1924 -276 1971 -276ZM1973 -892Q2018 -892 2054 -910Q2089 -928 2109 -960Q2129 -991 2129 -1031Q2129 -1090 2085 -1129Q2041 -1168 1973 -1168Q1928 -1168 1892 -1150Q1857 -1132 1837 -1101Q1817 -1070 1817 -1031Q1817 -971 1862 -932Q1906 -892 1973 -892Z"]),
  december: month(1026, ["M394 0V-958L108 -860L2 -1176L736 -1430H762V0Z", "M1019 0V-256L1313 -516Q1447 -635 1518 -708Q1590 -782 1616 -834Q1643 -885 1643 -938Q1643 -1016 1593 -1056Q1543 -1096 1447 -1096Q1356 -1096 1273 -1058Q1190 -1019 1119 -944L985 -1236Q1087 -1328 1220 -1379Q1352 -1430 1485 -1430Q1648 -1430 1766 -1374Q1885 -1319 1949 -1220Q2013 -1121 2013 -992Q2013 -907 1980 -828Q1946 -748 1862 -650Q1779 -551 1629 -408L1543 -326H2051V0Z"]),
  heart: {
    middle: [0, 0],
    radius: 1,
    looks: [
      { night: "#f52460", day: "#e01f55", metal: 0.4, deep: 0.85 },
      { night: "#ffd3de", day: "#ff9db6", metal: 1, deep: 1 },
      { night: "#ff5c86", day: "#f0245c", metal: 0, deep: 0.7 },
    ],
    parts: [
      { d: heart(1), look: 0, z: 0, thick: 0.44, round: 0.62, share: 64 - SMALL_HEARTS, fine: 0.024 },
      ...Array.from({ length: SMALL_HEARTS }, (_, i) => ({ d: heart(0.07 + 0.075 * jitter(i + 3)), look: 1 + (i % 2), z: 0, thick: 0.07, round: 0.07, share: 1, fine: 0.01 })),
    ],
  },
};

/** Closed outlines of a path as x, y pairs. Knows M L H V Q C Z, absolute and relative. */
function outlines(d: string, [mx, my]: [number, number], radius: number) {
  const parts = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g) ?? [], out: number[][] = [];
  let i = 0, code = "", x = 0, y = 0, line: number[] = [];
  const num = () => Number(parts[i++]);
  const push = () => line.push((x - mx) / radius, (my - y) / radius);
  while (i < parts.length) {
    if (/[a-zA-Z]/.test(parts[i])) code = parts[i++];
    const c = code.toUpperCase(), ox = c === code ? 0 : x, oy = c === code ? 0 : y;
    if (c === "Z") { out.push(line); line = []; continue; }
    if (c === "M" || c === "L") { x = num() + ox; y = num() + oy; push(); if (c === "M") code = code === "m" ? "l" : "L"; }
    else if (c === "H") { x = num() + ox; push(); }
    else if (c === "V") { y = num() + oy; push(); }
    else {
      const n = c === "Q" ? 2 : 3, p = [[x, y]];
      for (let k = 0; k < n; k++) { const px = num() + ox; p.push([px, num() + oy]); }
      for (let s = 1; s <= 14; s++) {
        const t = s / 14;
        let q = p;
        while (q.length > 1) q = q.slice(1).map((b, k) => [q[k][0] + (b[0] - q[k][0]) * t, q[k][1] + (b[1] - q[k][1]) * t]);
        [[x, y]] = q;
        push();
      }
    }
  }
  return out;
}

/** Distance to the outline, positive inside. */
function distance(lines: number[][], x: number, y: number) {
  let best = 1e9, inside = false;
  for (const l of lines) {
    for (let i = 0, n = l.length, j = n - 2; i < n; j = i, i += 2) {
      const ax = l[j], ay = l[j + 1], ex = l[i] - ax, ey = l[i + 1] - ay;
      if (ay > y !== l[i + 1] > y && x < (ex * (y - ay)) / ey + ax) inside = !inside;
      const t = Math.min(1, Math.max(0, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1)));
      const dx = x - ax - ex * t, dy = y - ay - ey * t, d = dx * dx + dy * dy;
      if (d < best) best = d;
    }
  }
  return inside ? Math.sqrt(best) : -Math.sqrt(best);
}

/** Vertex: x, y, distance to the outline, how full the solid is there (0 at the outline, 1 far inside) and which way that grows. */
type Vertex = number[];

/** Blows the flat shape up like a cushion: fullness solves lap(u) = (u - 1) / soft^2 with zero on the outline, so it has no creases anywhere. */
function inflate(nodes: Vertex[], nx: number, step: number, soft: number) {
  const n = nodes.length, u = new Float32Array(n), arms = new Float32Array(n * 4).fill(1), next = [1, -1, nx, -nx], inside: number[] = [];
  nodes.forEach((v, i) => {
    if (v[2] <= 0) return;
    inside.push(i);
    next.forEach((o, k) => {
      const d = nodes[i + o]?.[2] ?? -1;
      if (d <= 0) arms[i * 4 + k] = Math.max(0.05, v[2] / (v[2] - d));
    });
  });
  const pull = (step / soft) ** 2, rounds = Math.min(400, Math.ceil((soft / step) * 26));
  for (let r = 0; r < rounds; r++) for (const i of inside) {
    let sum = pull, weight = pull;
    for (let axis = 0; axis < 4; axis += 2) {
      const a = arms[i * 4 + axis], b = arms[i * 4 + axis + 1], ka = 2 / (a * (a + b)), kb = 2 / (b * (a + b));
      weight += ka + kb;
      if (a === 1) sum += ka * u[i + next[axis]];
      if (b === 1) sum += kb * u[i + next[axis + 1]];
    }
    u[i] += (sum / weight - u[i]) * 1.6;
  }
  for (const i of inside) {
    const v = nodes[i];
    v[3] = u[i];
    for (let axis = 0; axis < 4; axis += 2) {
      const a = arms[i * 4 + axis], b = arms[i * 4 + axis + 1], ua = a === 1 ? u[i + next[axis]] : 0, ub = b === 1 ? u[i + next[axis + 1]] : 0;
      v[4 + axis / 2] = ((ua - u[i]) * b / a + (u[i] - ub) * a / b) / ((a + b) * step);
    }
  }
}
const cross = (a: Vertex, b: Vertex, t: number) => a.map((v, i) => v + (b[i] - v) * t);

/** The part of a triangle inside the outline. New corners lie on it, so they are empty and lean like the corner they come from. */
const trim = (shape: Vertex[]) => {
  const out: Vertex[] = [];
  shape.forEach((a, i) => {
    const b = shape[(i + 1) % shape.length];
    if (a[2] > 0) out.push(a);
    if (a[2] > 0 === b[2] > 0) return;
    const t = a[2] / (a[2] - b[2]), [, , , , gx, gy] = a[2] > 0 ? a : b;
    out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 0, 0, gx, gy]);
  });
  return out;
};

/** The half of a polygon where `side` is positive. `cut` gets the edge the knife left. */
function half(shape: Vertex[], side: (v: Vertex) => number, cut?: Vertex[]) {
  const out: Vertex[] = [];
  for (let i = 0; i < shape.length; i++) {
    const a = shape[i], b = shape[(i + 1) % shape.length], p = side(a), q = side(b);
    if (p >= 0) out.push(a);
    if (p >= 0 !== q >= 0) {
      const c = cross(a, b, p / (p - q));
      out.push(c);
      cut?.push(c);
    }
  }
  return out.length > 2 ? out : [];
}

export type Cell = { x: number; y: number; z: number; size: number; look: number };
export type Logo = { cells: Cell[]; geometry: THREE.BufferGeometry; looks: Look[] };
const built = new Map<string, Logo>();

/** Cuts a mark into `count` pieces that fit together without a gap. Each vertex knows how full the solid is there, so the rounding is worked out per pixel. */
export function logo(key: LogoKey, count: number): Logo {
  if (key === "dog") return dog(count);
  const id = `${key}:${count}`, known = built.get(id);
  if (known) return known;
  const { parts, middle, radius, looks } = MARKS[key];
  const total = parts.reduce((s, p) => s + p.share, 0), cells: Cell[] = [];
  const counts = parts.map((p) => Math.max(1, Math.round((p.share / total) * count)));
  counts[0] += count - counts.reduce((a, b) => a + b);
  const spot: number[] = [], face: number[] = [], flat: number[] = [], part: number[] = [];

  parts.forEach((p, pi) => {
    const lines = outlines(p.d, middle, radius), step = p.fine ?? Math.min(0.045, Math.max(0.014, p.round * 0.3));
    let x0 = 9, y0 = 9, x1 = -9, y1 = -9;
    for (const l of lines) for (let i = 0; i < l.length; i += 2) { x0 = Math.min(x0, l[i]); x1 = Math.max(x1, l[i]); y0 = Math.min(y0, l[i + 1]); y1 = Math.max(y1, l[i + 1]); }
    x0 -= step * 0.37; y0 -= step * 0.41;
    const nx = Math.ceil((x1 - x0) / step) + 1, ny = Math.ceil((y1 - y0) / step) + 1;
    const nodes: Vertex[] = [];
    let most = 0;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = x0 + i * step, y = y0 + j * step, d = distance(lines, x, y);
      nodes.push([x, y, d, 0, 0, 0]);
      most = Math.max(most, d);
    }
    inflate(nodes, nx, step, p.round * 0.62);

    const inner = nodes.filter((v) => v[2] > Math.min(most * 0.35, 0.08)), first = cells.length, sites: Vertex[] = [];
    const far = inner.map(() => 1e9);
    let pick = Math.floor(jitter(pi + 1) * inner.length);
    if (counts[pi] === 1) {
      const mean = [0, 1].map((k) => inner.reduce((sum, v) => sum + v[k], 0) / inner.length), off = inner.map((v) => Math.hypot(v[0] - mean[0], v[1] - mean[1]));
      pick = off.indexOf(Math.min(...off));
    }
    for (let k = 0; k < counts[pi]; k++) {
      const s = inner[pick];
      sites.push(s);
      let next = 0, top = -1;
      inner.forEach((v, i) => {
        far[i] = Math.min(far[i], Math.hypot(v[0] - s[0], v[1] - s[1]));
        const score = far[i] * (0.72 + 0.28 * jitter(i + k * 13));
        if (score > top) { top = score; next = i; }
      });
      pick = next;
    }
    const reach = Math.sqrt((inner.length * step * step) / counts[pi]) * 0.5;
    for (const s of sites) cells.push({ x: s[0], y: s[1], z: p.z, size: Math.min(reach, 0.12), look: p.look });

    const put = (v: Vertex, k: number, side: number, gx = v[4] * p.thick * 0.5, gy = v[5] * p.thick * 0.5, z = side) => {
      const s = sites[k];
      spot.push(v[0] - s[0], v[1] - s[1], z * p.thick * Math.sqrt(Math.max(0, v[3])));
      face.push(gx, gy, v[3], side);
      flat.push(v[0], v[1]);
      part.push(first + k, p.look);
    };
    const nearest = (v: Vertex) => {
      let best = 0, d = 1e9;
      sites.forEach((s, k) => { const q = (v[0] - s[0]) ** 2 + (v[1] - s[1]) ** 2; if (q < d) { d = q; best = k; } });
      return best;
    };
    const fill = (shape: Vertex[], k: number) => {
      for (let i = 2; i < shape.length; i++) {
        put(shape[0], k, 1); put(shape[i - 1], k, 1); put(shape[i], k, 1);
        put(shape[0], k, -1); put(shape[i], k, -1); put(shape[i - 1], k, -1);
      }
    };
    const share = (shape: Vertex[]) => {
      const near = [...new Set(shape.map(nearest))];
      if (near.length === 1) return fill(shape, near[0]);
      for (const k of near) {
        const s = sites[k];
        let mine = shape;
        for (const o of near) {
          if (o === k || !mine.length) continue;
          const b = sites[o], dx = b[0] - s[0], dy = b[1] - s[1], mx = (b[0] + s[0]) / 2, my = (b[1] + s[1]) / 2, edge: Vertex[] = [];
          mine = half(mine, (v) => (mx - v[0]) * dx + (my - v[1]) * dy, edge);
          if (edge.length !== 2 || !mine.length) continue;
          const n = Math.hypot(dx, dy), [e, g] = edge, ahead = (g[0] - e[0]) * -dy + (g[1] - e[1]) * dx > 0, a = ahead ? e : g, c = ahead ? g : e;
          for (const [v, z] of [[a, -1], [c, -1], [c, 1], [a, -1], [c, 1], [a, 1]] as const) put(v, k, 0, dx / n, dy / n, z);
        }
        if (mine.length) fill(mine, k);
      }
    };
    const levels = [0.06, 0.24, 0.6].map((l) => l * p.round);
    const slice = (shape: Vertex[], level: number) => {
      if (!shape.length) return;
      if (level === levels.length) return share(shape);
      const l = levels[level];
      slice(half(shape, (v) => l - v[2]), level + 1);
      slice(half(shape, (v) => v[2] - l), level + 1);
    };
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const a = nodes[j * nx + i], b = nodes[j * nx + i + 1], c = nodes[(j + 1) * nx + i + 1], d = nodes[(j + 1) * nx + i];
      if (a[2] <= 0 && b[2] <= 0 && c[2] <= 0 && d[2] <= 0) continue;
      for (const t of (i + j) % 2 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]) slice(trim(t), 0);
    }
  });

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(spot, 3));
  geometry.setAttribute("aFace", new THREE.Float32BufferAttribute(face, 4));
  geometry.setAttribute("aFlat", new THREE.Float32BufferAttribute(flat, 2));
  geometry.setAttribute("aPart", new THREE.Float32BufferAttribute(part, 2));
  const made = { cells, geometry, looks };
  built.set(id, made);
  return made;
}
