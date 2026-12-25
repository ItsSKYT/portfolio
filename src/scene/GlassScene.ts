import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { DROPS, FORMS, piece, POSE, rand, type FormKey, type Piece } from "./forms";
import { isLogo, isMonth, logo, LOGOS, type LogoKey } from "./logos";
import * as glsl from "./shaders";
import { PALETTE, type Marker, type Place } from "./stops";
import { WORDS, type WordKey } from "./words";

export type WordBox = { key: WordKey; x: number; y: number; w: number; h: number; show: number };

export type GlassOptions = {
  markers: Marker[];
  /** Phones: fewer and simpler pieces, and the form stands above the text instead of beside it. */
  small: boolean;
  /** Fills its own box on a sub-page instead of following the scroll. */
  single?: boolean;
  /** Nothing moves by itself: frames are drawn only when something changes. */
  calm?: boolean;
  day: number;
  onReady?: () => void;
};

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const SIZE: Partial<Record<FormKey, number>> = { fan: 0.86, trio: 1.05, field: 0.92, xdrives: 0.92, oxytone: 0.92, riffle: 0.92, dog: 1.16 };
const SMALL_SIZE: Partial<Record<FormKey, number>> = { trio: 0.62, fan: 0.8 };
const DISTANCE = 13;
const FOV = 26;
const PAPER = [[7, 8, 12], [244, 241, 234]], INK = [[238, 240, 246], [17, 19, 26]];
const Y = new THREE.Vector3(0, 1, 0);
/** How far the pieces give way to the pointer: logos a little, the dog not at all. */
const FIRM = (key: LogoKey | null) => (key === "dog" ? 0 : key && key !== "heart" ? 0.4 : 1);

/** Two quick pushes and a rest, like a heart. */
const heartbeat = (t: number) => {
  const p = (t * 0.9) % 1;
  return 1 + 0.055 * Math.exp(-(((p - 0.12) / 0.06) ** 2)) + 0.035 * Math.exp(-(((p - 0.34) / 0.07) ** 2));
};

const icosphere = (detail: number) => {
  const g = new THREE.IcosahedronGeometry(1, detail);
  g.deleteAttribute("normal");
  g.deleteAttribute("uv");
  return mergeVertices(g, 1e-5);
};

const rgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return new THREE.Color().setRGB((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, THREE.LinearSRGBColorSpace);
};

/** A logo in fragments, and how far each of them has grown. */
type Emblem = {
  meshes: THREE.Mesh[];
  grown: Float32Array;
  at: THREE.Vector4[];
  turn: THREE.Vector4[];
  look: THREE.Vector4[];
  colours: [THREE.Color, THREE.Color][];
};

type Spot = { x: number; y: number; size: number; dim: number; side: number };

export class GlassScene {
  private renderer: THREE.WebGLRenderer;
  private camera = new THREE.PerspectiveCamera(FOV, 1, 0.5, 60);
  private back = new THREE.Scene();
  private inside = new THREE.Scene();
  private front = new THREE.Scene();
  private over = new THREE.Scene();
  private target: THREE.WebGLRenderTarget;
  private shared = {
    uTime: { value: 0 }, uDay: { value: 0 }, uDim: { value: 0 }, uSide: { value: 0 }, uAspect: { value: 1 },
    uC0: { value: new THREE.Color() }, uC1: { value: new THREE.Color() }, uC2: { value: new THREE.Color() },
    uPaper: { value: new THREE.Color() },
    uSpread: { value: 0.3 }, uScreen: { value: new THREE.Vector2(1, 1) }, uInk: { value: new THREE.Color() },
    uRadius: { value: 0 }, uLiquid: { value: 1 }, uCentre: { value: new THREE.Vector3() }, uPull: { value: new THREE.Vector3(0, 0, 0) },
    uDrops: { value: Array.from({ length: DROPS }, () => new THREE.Vector4()) },
    uTint: { value: new THREE.Vector4(1, 1, 1, 0) }, uSize: { value: 0.3 },
  };
  private count: number;
  private attrs!: Record<"iPos" | "iScale" | "iTurn" | "iShape" | "iTint" | "iFilm", THREE.InstancedBufferAttribute>;
  private drops: THREE.Mesh[] = [];
  private emblems = new Map<LogoKey, Emblem>();
  private set = { value: 1 };
  private head = { value: new THREE.Vector3() };
  private idle = 0;
  private words: { mesh: THREE.Mesh; mat: THREE.ShaderMaterial }[] = [];
  private maps = new Map<WordKey, THREE.CanvasTexture>();
  private boxes: WordBox[] = [];
  private a = piece();
  private b = piece();
  private held: { at: THREE.Vector3; turn: THREE.Quaternion; scale: THREE.Vector3; tint: THREE.Vector4; push: THREE.Vector3 }[];
  private fresh = true;
  private w = 1;
  private h = 1;
  private at = 0;
  private want = 0;
  private time = 7;
  private day: number;
  private wantDay: number;
  private pointer = new THREE.Vector2(0, 0);
  private look = new THREE.Vector2(0, 0);
  private touch = 0;
  private wantTouch = 0;
  private shock = 9;
  private shockAt = new THREE.Vector3();
  private focus = -1;
  private beat = 0;
  private listening = false;
  private intro = 0;
  private raf = 0;
  private last = 0;
  private gaps: number[] = [];
  private before = 0;
  private steady = false;
  private quality = 1;
  private disposed = false;
  private colours = new Map<FormKey, THREE.Color[]>();

  constructor(private canvas: HTMLCanvasElement, private opt: GlassOptions) {
    this.count = opt.small ? 36 : 64;
    this.day = this.wantDay = opt.day;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance", stencil: false });
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.renderer.autoClear = false;
    this.target = new THREE.WebGLRenderTarget(4, 4, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, samples: 0 });
    this.held = Array.from({ length: this.count }, () => ({ at: new THREE.Vector3(), turn: new THREE.Quaternion(), scale: new THREE.Vector3(), tint: new THREE.Vector4(), push: new THREE.Vector3() }));
    this.build();
    this.resize();
    this.renderer.compile(this.front, this.camera);
    this.renderer.compile(this.inside, this.camera);
    if (opt.calm || opt.single) this.intro = 9;
    this.frame(0);
    opt.onReady?.();
    this.prepare();
  }

  /** Cuts the logos one by one between frames, so that scrolling to one never waits for it. */
  private prepare() {
    const next = LOGOS.find((k) => !this.emblems.has(k) && this.opt.markers.some((m) => m.form === k));
    if (!next || this.disposed) return;
    this.idle = window.setTimeout(() => {
      if (this.disposed) return;
      this.emblem(next);
      this.prepare();
    }, 160);
  }

  private emblem(key: LogoKey) {
    const known = this.emblems.get(key);
    if (known) return known;
    const { geometry, looks } = logo(key, this.count), n = this.count;
    const at = Array.from({ length: n }, () => new THREE.Vector4()), turn = Array.from({ length: n }, () => new THREE.Vector4());
    const look = looks.map((l) => new THREE.Vector4(0, 0, 0, l.metal));
    const uniforms = { uAt: { value: at }, uTurn: { value: turn }, uLook: { value: look }, uDeep: { value: looks.map((l) => l.deep) }, uHead: this.head, uSet: this.set };
    const meshes = [true, false].map((inside) => {
      const mat = key === "dog" ? this.material(glsl.dogVertex, glsl.dogFragment, inside) : this.material(glsl.logoVertex, glsl.logoFragment, inside);
      Object.assign(mat.uniforms, uniforms);
      Object.assign(mat.defines, { CELLS: n, LOOKS: looks.length });
      const mesh = new THREE.Mesh(geometry, mat);
      mesh.frustumCulled = false;
      mesh.visible = false;
      (inside ? this.inside : this.front).add(mesh);
      return mesh;
    });
    this.renderer.compile(meshes[1], this.camera, this.front);
    this.renderer.compile(meshes[0], this.camera, this.inside);
    const made: Emblem = { meshes, grown: new Float32Array(n), at, turn, look, colours: looks.map((l) => [rgb(l.night), rgb(l.day ?? l.night)]) };
    this.emblems.set(key, made);
    return made;
  }

  private material(vertexShader: string, fragmentShader: string, inside: boolean, extra: Partial<THREE.ShaderMaterialParameters> = {}) {
    return new THREE.ShaderMaterial({
      vertexShader, fragmentShader,
      uniforms: { ...this.shared, uBack: { value: inside ? null : this.target.texture }, uInside: { value: inside ? 1 : 0 } },
      defines: { TAPS: this.opt.small ? 3 : 7, DROPS },
      side: inside ? THREE.BackSide : THREE.FrontSide,
      transparent: inside,
      ...extra,
    });
  }

  private build() {
    const quad = new THREE.PlaneGeometry(2, 2);
    const flat = { depthTest: false, depthWrite: false };
    const paper = new THREE.Mesh(quad, this.material(glsl.quadVertex, glsl.paperFragment, true, { ...flat, side: THREE.FrontSide }));
    paper.frustumCulled = false;
    this.back.add(paper);
    const glow = new THREE.Mesh(quad, this.material(glsl.quadVertex, glsl.glowFragment, false, { ...flat, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor }));
    glow.frustumCulled = false;
    this.over.add(glow);

    for (let i = 0; i < 2; i++) {
      const mat = new THREE.ShaderMaterial({ vertexShader: glsl.wordVertex, fragmentShader: glsl.wordFragment, uniforms: { uRect: { value: new THREE.Vector4() }, uMap: { value: null }, uInk: this.shared.uInk, uShow: { value: 0 } }, transparent: true, ...flat });
      const mesh = new THREE.Mesh(quad, mat);
      mesh.frustumCulled = false;
      mesh.visible = false;
      mesh.renderOrder = 1;
      this.back.add(mesh);
      this.words.push({ mesh, mat });
    }

    const base = icosphere(this.opt.small ? 9 : 14);
    const geo = new THREE.InstancedBufferGeometry();
    geo.index = base.index;
    geo.setAttribute("position", base.getAttribute("position"));
    geo.instanceCount = this.count;
    const attr = (size: number) => new THREE.InstancedBufferAttribute(new Float32Array(this.count * size), size).setUsage(THREE.DynamicDrawUsage);
    this.attrs = { iPos: attr(3), iScale: attr(3), iTurn: attr(4), iShape: attr(4), iTint: attr(4), iFilm: attr(1) };
    for (const [k, v] of Object.entries(this.attrs)) geo.setAttribute(k, v);
    const drop = icosphere(this.opt.small ? 26 : 44);
    for (const inside of [true, false]) {
      const pieces = new THREE.Mesh(geo, this.material(glsl.pieceVertex, glsl.pieceFragment, inside));
      const body = new THREE.Mesh(drop, this.material(glsl.dropVertex, glsl.dropFragment, inside));
      pieces.frustumCulled = body.frustumCulled = false;
      body.renderOrder = -1;
      (inside ? this.inside : this.front).add(pieces, body);
      this.drops.push(body);
    }
    for (const [k, c] of Object.entries(PALETTE)) this.colours.set(k as FormKey, c.map(rgb));
  }

  resize() {
    const w = this.canvas.clientWidth || 1, h = this.canvas.clientHeight || 1;
    this.w = w;
    this.h = h;
    const most = this.opt.small ? 1.75 : 2;
    const cap = Math.sqrt((this.opt.small ? 1.5e6 : 3.4e6) / (w * h));
    const ratio = Math.min(window.devicePixelRatio || 1, most, Math.max(cap, 0.75)) * this.quality;
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(w, h, false);
    this.renderer.getDrawingBufferSize(this.shared.uScreen.value);
    const k = this.opt.small ? 0.5 : 0.6;
    this.target.setSize(Math.max(4, Math.round(w * ratio * k)), Math.max(4, Math.round(h * ratio * k)));
    this.shared.uAspect.value = this.camera.aspect = w / h;
    this.camera.position.set(0, 0, DISTANCE);
    this.camera.updateProjectionMatrix();
    if (!this.raf) this.draw();
  }

  setPosition(at: number) {
    this.want = at;
    if (this.opt.calm) this.still();
  }
  setWords(boxes: WordBox[]) {
    this.boxes = boxes;
    if (this.opt.calm) this.still();
  }
  setDay(day: number) {
    this.wantDay = day;
    if (this.opt.calm || !this.raf) { this.day = day; this.still(); }
  }
  setPointer(x: number, y: number) {
    this.pointer.set((x / this.w) * 2 - 1, 1 - (y / this.h) * 2);
    this.wantTouch = 1;
  }
  leave() {
    this.wantTouch = 0;
  }
  setFocus(i: number) {
    this.focus = i;
  }
  setListening(on: boolean) {
    this.listening = on;
  }
  pulse(x: number, y: number) {
    if (this.opt.calm) return;
    this.shock = 0;
    this.shockAt.copy(this.point((x / this.w) * 2 - 1, 1 - (y / this.h) * 2));
  }
  replayIntro() {
    if (!this.opt.calm) this.intro = 0;
  }

  /** Test and still pictures: jumps straight to a position. */
  settle(at: number, day: number, seconds = 0) {
    this.at = this.want = at;
    this.day = this.wantDay = day;
    this.intro = 9;
    this.time += seconds;
    this.fresh = true;
    this.frame(0);
  }

  private still() {
    this.at = this.want;
    this.fresh = true;
    if (!this.raf) this.raf = requestAnimationFrame(() => { this.raf = 0; if (!this.disposed) this.frame(0); });
  }

  start() {
    if (this.raf || this.disposed || this.opt.calm) return;
    this.last = performance.now();
    const loop = (now: number) => {
      this.raf = requestAnimationFrame(loop);
      const gap = (now - this.last) / 1000;
      this.last = now;
      this.frame(Math.min(gap, 0.05));
      if (!this.steady) this.watch(gap);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  /**
   * Lowers the resolution when frames take long. Where that does not help, the browser itself holds the rate
   * (Safari does at 30 in the low power mode of a Mac), so the picture gets its sharpness back and stays.
   */
  private watch(gap: number) {
    if (gap > 1) return;
    this.gaps.push(gap);
    if (this.gaps.length < 45 && this.gaps.reduce((a, b) => a + b, 0) < 2.5) return;
    const usual = this.gaps.sort((a, b) => a - b)[this.gaps.length >> 1];
    this.gaps = [];
    if (this.before && usual > this.before * 0.93 && usual < 0.045) {
      this.quality = Math.min(1, this.quality / 0.8);
      this.steady = true;
      return this.resize();
    }
    this.before = 0;
    if (usual < 0.022 || this.quality < 0.4) return;
    this.before = usual;
    this.quality *= usual > 0.05 ? 0.64 : 0.8;
    this.resize();
  }

  private point(x: number, y: number) {
    const half = Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * DISTANCE;
    return new THREE.Vector3(x * half * this.camera.aspect, y * half, 0);
  }

  /** The dog looks where the pointer is, and around when there is none. A click makes it tilt its head. */
  private watching(spot: Spot, unit: number, finger: THREE.Vector3, dt: number) {
    const { calm } = this.opt, h = this.head.value, t = this.time, eyes = spot.y * unit + 0.3 * spot.size * unit, ahead = spot.size * unit * 2.6;
    const body = POSE.dog.y + this.look.x * 0.32, on = calm ? 0 : this.touch;
    const idle = calm ? 0 : 0.34 * Math.sin(t * 0.37) + 0.16 * Math.sin(t * 0.83 + 1), yaw = Math.atan2(finger.x - spot.x * unit, ahead) - body, pitch = -Math.atan2(finger.y - eyes, ahead);
    const tilt = calm ? 0 : 0.3 * Math.exp(-(((this.shock - 0.75) / 0.5) ** 2)) * (this.shockAt.x > spot.x * unit ? -1 : 1);
    this.tmp.set(clamp(mix(idle, yaw, on), -1, 1), clamp(mix(calm ? 0.12 : 0.12 + 0.05 * Math.sin(t * 0.5), pitch - 0.06, on), -0.4, 0.3), tilt + 0.05 * Math.sin(t * 0.29) * (calm ? 0 : 1));
    h.lerp(this.tmp, this.fresh ? 1 : 1 - Math.exp(-dt * 5));
  }

  private spot(place: Place, form: FormKey): Spot {
    const { w, h } = this;
    const k = SIZE[form] ?? 1, t = this.time, roams = Boolean(POSE[form].body);
    if (form === "heart" || form === "bud") return { x: 0, y: h * (w < h ? 0.1 : 0.13), size: Math.min(w * (w < h ? 0.42 : 0.36), h * 0.27) * (form === "bud" ? 0.9 : 1), dim: 0, side: 0 };
    if (this.opt.single && isLogo(form)) return { x: 0, y: h * 0.17, size: Math.min(w * 0.42, h * 0.27) * k, dim: 0, side: 0 };
    if (this.opt.single) return { x: 0, y: form === "broken" ? h * 0.02 : h * 0.1, size: Math.min(w * 0.42, h * (form === "broken" ? 0.36 : 0.34)) * k, dim: 0, side: 0 };
    if (this.opt.small) {
      const size = Math.min(w * 0.4, h * 0.24) * (SMALL_SIZE[form] ?? k);
      if (place === "centre" && roams) return { x: w * 0.2 * Math.sin(t * 0.23 + 0.4), y: h * (0.17 + 0.02 * Math.cos(t * 0.31)), size: size * 0.62, dim: 0, side: 0 };
      if (place === "centre") return { x: 0, y: h * (form === "trio" ? 0.24 : 0.19), size, dim: 0, side: 0 };
      return { x: 0, y: h * 0.24, size: size * 0.9, dim: place === "behind" ? 0.35 : 0, side: 0 };
    }
    if (place === "centre" && roams) return { x: w * (0.13 + 0.17 * Math.sin(t * 0.21 - 0.9)), y: h * (0.06 + 0.035 * Math.cos(t * 0.27)), size: Math.min(h * 0.26, w * 0.17), dim: 0, side: 0 };
    if (place === "centre" && isLogo(form)) return { x: 0, y: h * 0.158, size: Math.min(h * 0.27, w * 0.19) * k, dim: 0, side: 0 };
    if (place === "centre") return { x: 0, y: h * (form === "trio" ? 0.01 : 0.12), size: Math.min(h * 0.33, w * 0.21) * k, dim: 0, side: 0 };
    if (place === "behind") return { x: w * 0.1, y: 0, size: Math.min(h * 0.46, w * 0.3) * k, dim: 0.72, side: 0 };
    const s = place === "right" ? 1 : -1;
    if (isMonth(form)) return { x: s * w * 0.25, y: h * 0.09, size: Math.min(h * 0.32, w * 0.185), dim: 0, side: s };
    return { x: s * w * 0.235, y: 0, size: Math.min(h * 0.36, w * 0.2) * k, dim: 0, side: s };
  }

  private pose(form: FormKey, out: THREE.Quaternion) {
    const p = POSE[form];
    const sway = this.opt.calm ? 0 : 1;
    return out.setFromEuler(new THREE.Euler(p.x - this.look.y * 0.22 * sway, p.y + this.time * p.turn + (p.sway ?? 0) * Math.sin(this.time * 0.45) + this.look.x * 0.32 * sway, p.z));
  }

  private qa = new THREE.Quaternion();
  private qb = new THREE.Quaternion();
  private tmp = new THREE.Vector3();
  private tmp2 = new THREE.Vector3();
  private turn = new THREE.Quaternion();

  private read(form: FormKey, out: Piece, k: number, pose: THREE.Quaternion, spot: Spot, unit: number, focus: number) {
    FORMS[form](out, k, this.count, this.time, focus);
    const s = spot.size * unit;
    out.at.multiplyScalar(s).applyQuaternion(pose);
    out.at.x += spot.x * unit;
    out.at.y += spot.y * unit;
    out.turn.premultiply(pose);
    out.scale.multiplyScalar(s);
    out.bend /= s;
  }

  private frame(dt: number) {
    const { markers, calm } = this.opt;
    this.time += dt;
    this.intro += dt;
    this.shock += dt;
    this.day += (this.wantDay - this.day) * (1 - Math.exp(-dt * 5));
    this.at += (this.want - this.at) * (1 - Math.exp(-dt * 7));
    this.touch += (this.wantTouch - this.touch) * (1 - Math.exp(-dt * 5));
    this.look.lerp(this.pointer, 1 - Math.exp(-dt * 4));
    this.beat = this.listening ? 0.5 + 0.5 * Math.sin(this.time * 6.2) : this.beat * 0.95;

    const i = clamp(Math.floor(this.at), 0, markers.length - 1), j = Math.min(i + 1, markers.length - 1), t = calm ? Math.round(this.at - i) : this.at - i;
    const A = markers[i], B = markers[j], same = A.form === B.form;
    const sa = this.spot(A.place, A.form), sb = this.spot(B.place, B.form), e = smooth(0, 1, t);
    const unit = (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * DISTANCE) / this.h;
    this.pose(A.form, this.qa);
    this.pose(B.form, this.qb);

    const u = this.shared, ca = this.colours.get(A.form)!, cb = this.colours.get(B.form)!;
    u.uC0.value.copy(ca[0]).lerp(cb[0], e);
    u.uC1.value.copy(ca[1]).lerp(cb[1], e);
    u.uC2.value.copy(ca[2]).lerp(cb[2], e);
    u.uTime.value = this.time;
    u.uDay.value = this.day;
    u.uDim.value = mix(sa.dim, sb.dim, e);
    u.uSide.value = mix(sa.side, sb.side, e);
    const tone = (c: THREE.Color, [night, day]: number[][]) => c.setRGB(mix(night[0], day[0], this.day) / 255, mix(night[1], day[1], this.day) / 255, mix(night[2], day[2], this.day) / 255, THREE.LinearSRGBColorSpace);
    tone(u.uPaper.value, PAPER);
    tone(u.uInk.value, INK);

    const arrive = 1 - Math.pow(1 - clamp(this.intro / 1.9), 3);
    const cx = mix(sa.x, sb.x, e) * unit, cy = mix(sa.y, sb.y, e) * unit, size = mix(sa.size, sb.size, e) * unit;
    const bodyA = POSE[A.form].body ?? 0, bodyB = POSE[B.form].body ?? 0;
    const body = (same ? bodyA : bodyA * (1 - smooth(0.05, 0.62, t)) + bodyB * smooth(0.4, 0.98, t)) * smooth(0.25, 1, arrive) * (1 + 0.04 * this.beat);
    const finger = this.point(this.look.x, this.look.y), middle = new THREE.Vector3(cx, cy, 0);

    const logoA = isLogo(A.form) ? A.form : null, logoB = isLogo(B.form) ? B.form : null, firm = mix(FIRM(logoA), FIRM(logoB), e);
    const swell = calm ? 1 : 1 + (heartbeat(this.time) - 1) * ((logoA === "heart" ? 1 - e : 0) + (logoB === "heart" ? e : 0));
    if (logoA === "dog" || logoB === "dog") this.watching(logoA === "dog" ? sa : sb, unit, finger, dt);
    if (logoA) this.emblem(logoA);
    if (logoB && t > 0) this.emblem(logoB);
    for (const m of this.emblems.values()) for (const [l, [night, day]] of m.colours.entries()) m.look[l].set(mix(night.r, day.r, this.day), mix(night.g, day.g, this.day), mix(night.b, day.b, this.day), m.look[l].w);

    const damp = this.fresh ? 1 : 1 - Math.exp(-dt * 13);
    for (let k = 0; k < this.count; k++) {
      const a = this.a, b = this.b, held = this.held[k];
      this.read(A.form, a, k, this.qa, sa, unit, A.form === "fan" ? this.focus : -1);
      let ts = 0;
      if (t > 0) {
        this.read(B.form, b, k, this.qb, sb, unit, B.form === "fan" ? this.focus : -1);
        const lag = same ? 0 : 0.34 * rand(k, 8);
        ts = smooth(lag, lag + (same ? 1 : 0.66), t);
        a.at.lerp(b.at, ts);
        a.scale.lerp(b.scale, ts);
        a.turn.slerp(b.turn, ts);
        if (!same) {
          const arch = Math.sin(ts * Math.PI), wild = arch * size;
          this.tmp.set(rand(k, 11) - 0.5, rand(k, 12) - 0.5, rand(k, 13) - 0.2);
          this.tmp2.copy(a.at).sub(middle).applyAxisAngle(Y, arch * 1.4);
          a.at.copy(middle).add(this.tmp2).addScaledVector(this.tmp, wild * 1.25);
          this.turn.setFromAxisAngle(this.tmp.normalize(), arch * 2.4);
          a.turn.premultiply(this.turn);
          const visible = Math.max(a.scale.x, a.scale.y, a.scale.z);
          if (visible < 0.05 * size) a.scale.addScalar(0.045 * size * arch * (0.4 + rand(k, 14)));
        }
      }
      if (arrive < 1) {
        const out = (1 - arrive) * size * (1.6 + 2.4 * rand(k, 15));
        this.tmp.set(rand(k, 16) - 0.5, rand(k, 17) - 0.5, rand(k, 18) - 0.5).normalize();
        a.at.addScaledVector(this.tmp, out);
        if (k >= DROPS && POSE[A.form].body) a.scale.setScalar(size * 0.09 * rand(k, 19) * Math.sin(Math.PI * clamp(arrive * 1.02)));
      }

      this.tmp.copy(a.at).sub(finger);
      const near = Math.hypot(this.tmp.x, this.tmp.y), reach = size * 0.75;
      const shove = this.touch * (1 - smooth(0, reach, near)) * size * 0.26 * firm * firm;
      this.tmp.normalize().multiplyScalar(shove);
      if (this.shock < 1.6) {
        this.tmp2.copy(a.at).sub(this.shockAt);
        const d = this.tmp2.length() / size, ring = Math.exp(-((d - this.shock * 3.2) ** 2) * 6) * (1 - this.shock / 1.6);
        this.tmp.addScaledVector(this.tmp2.normalize(), ring * size * 0.4 * firm);
      }
      held.push.lerp(this.tmp, this.fresh ? 0 : 1 - Math.exp(-dt * 7));

      const c = ca[a.hue], c2 = t > 0 ? cb[b.hue] : c, metal = t > 0 ? mix(a.metal, b.metal, ts) : a.metal;
      held.at.lerp(a.at, damp);
      held.scale.lerp(a.scale, damp);
      held.turn.slerp(a.turn, damp);
      held.tint.lerp(new THREE.Vector4(mix(c.r, c2.r, ts), mix(c.g, c2.g, ts), mix(c.b, c2.b, ts), metal), damp);
      let solid = 0;
      for (const [key, m] of this.emblems) {
        const by = key === "dog" ? t : ts, whole = (key === logoA ? (same ? 1 : 1 - smooth(0.14, 0.5, by)) : 0) + (key === logoB && !same ? smooth(0.5, 0.88, by) : 0);
        const grown = m.grown[k] = mix(m.grown[k], whole * smooth(0.55, 1, arrive), damp);
        solid += grown;
        if (key === "dog") continue;
        const loose = held.push.length() > size * 0.004 || grown < 0.995 || arrive < 1 || (!same && ts > 0.002);
        m.at[k].set(cx + (held.at.x + held.push.x - cx) * swell, cy + (held.at.y + held.push.y - cy) * swell, (held.at.z + held.push.z) * swell, size * swell * grown * (loose ? 1 : -1));
        m.turn[k].set(held.turn.x, held.turn.y, held.turn.z, held.turn.w);
      }
      const drop = 1 - smooth(0.25, 0.8, solid);
      const g = this.attrs;
      g.iPos.setXYZ(k, held.at.x + held.push.x, held.at.y + held.push.y, held.at.z + held.push.z);
      g.iScale.setXYZ(k, held.scale.x * drop, held.scale.y * drop, held.scale.z * drop);
      g.iTurn.setXYZW(k, held.turn.x, held.turn.y, held.turn.z, held.turn.w);
      const shapeB = t > 0 ? b.shape : a.shape;
      g.iShape.setXYZW(k, a.shape, shapeB, a.shape === shapeB ? 0 : ts, t > 0 ? mix(a.bend, b.bend, ts) : a.bend);
      g.iTint.setXYZW(k, held.tint.x, held.tint.y, held.tint.z, held.tint.w);
      g.iFilm.setX(k, rand(k, 9) * 0.3);
      if (k < DROPS) u.uDrops.value[k].set(g.iPos.getX(k) - cx, g.iPos.getY(k) - cy, g.iPos.getZ(k), held.scale.x * 1.05);
    }
    for (const x of Object.values(this.attrs)) x.needsUpdate = true;
    const pet = this.emblems.get("dog");
    if (pet) {
      const grown = pet.grown[0], q = logoB === "dog" ? this.qb : this.qa;
      this.set.value = smooth(0.3, 1, grown);
      pet.at[0].set(cx, cy, 0, size * smooth(0, 0.5, grown));
      pet.turn[0].set(q.x, q.y, q.z, q.w);
    }
    for (const m of this.emblems.values()) for (const mesh of m.meshes) mesh.visible = m.grown.some((x) => x > 0.002);

    const radius = body * size;
    for (const d of this.drops) d.visible = radius > 0.01;
    u.uRadius.value = radius;
    u.uCentre.value.set(cx, cy, 0);
    u.uPull.value.copy(finger).sub(u.uCentre.value).setZ(size).normalize().multiplyScalar(this.touch);
    const c = bodyA > 0 && t < 0.6 ? ca : cb;
    u.uTint.value.set(mix(c[1].r, 1, 0.4), mix(c[1].g, 1, 0.4), mix(c[1].b, 1, 0.4), 0);
    u.uSize.value = radius / (unit * this.h);
    this.fresh = false;
    this.draw();
  }

  private map(key: WordKey) {
    const known = this.maps.get(key);
    if (known) return known;
    const [x, y, w, h] = WORDS[key].box;
    const c = document.createElement("canvas"), k = Math.min((this.opt.small ? 1024 : 2048) / w, 1);
    c.width = Math.ceil(w * k);
    c.height = Math.ceil(h * k);
    const g = c.getContext("2d")!;
    g.scale(k, k);
    g.translate(-x, -y);
    g.fillStyle = "#fff";
    g.fill(new Path2D(WORDS[key].d));
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.NoColorSpace;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.anisotropy = 4;
    this.maps.set(key, t);
    return t;
  }

  private draw() {
    const { renderer: r, camera, boxes } = this;
    this.words.forEach(({ mesh, mat }, i) => {
      const b = boxes[i];
      mesh.visible = Boolean(b);
      if (!b) return;
      mat.uniforms.uMap.value = this.map(b.key);
      mat.uniforms.uShow.value = b.show;
      mat.uniforms.uRect.value.set((b.x / this.w) * 2 - 1, 1 - ((b.y + b.h) / this.h) * 2, ((b.x + b.w) / this.w) * 2 - 1, 1 - (b.y / this.h) * 2);
    });
    const screen = this.shared.uScreen.value;
    const sx = screen.x, sy = screen.y;
    screen.set(this.target.width, this.target.height);
    r.setRenderTarget(this.target);
    r.clear();
    r.render(this.back, camera);
    r.render(this.inside, camera);
    screen.set(sx, sy);
    r.setRenderTarget(null);
    r.clear();
    r.render(this.back, camera);
    r.render(this.front, camera);
    r.render(this.over, camera);
  }

  dispose() {
    this.disposed = true;
    this.stop();
    window.clearTimeout(this.idle);
    for (const scene of [this.back, this.inside, this.front, this.over])
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        mesh.geometry.dispose();
        (mesh.material as THREE.Material).dispose();
      });
    this.maps.forEach((t) => t.dispose());
    this.target.dispose();
    this.renderer.dispose();
  }
}
