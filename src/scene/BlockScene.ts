import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { bakedMaterial, beamMaterial, glassMaterial, printMaterial, surfMaterial, type Shared } from "./materials";
import { FLOORS, SET_OF, VIEWS, type StopKey, type View } from "./stops";
import { LIT_PRINTS, buildTextures, canvasTexture, drawEditor, useFonts as readFonts, type SceneCopy } from "./textures";

export type Focus = { kind: "service" | "tool" | "button" | "drawer"; index: number } | null;
type SceneSet = { group: THREE.Group; parts: Map<string, THREE.Object3D>; mats: THREE.ShaderMaterial[] };
type Pick = { kind: string; index: number; objects: THREE.Object3D[]; stop: StopKey[]; cursor: boolean };

type Options = {
  copy: SceneCopy;
  order: StopKey[];
  small: boolean;
  night: number;
  links: string[];
  onReady: () => void;
  onProgress?: (n: number) => void;
};

const STOREY = 3;
const COUNT = 9;
const PASTEL = ["#f7b49a", "#fbdf86", "#b5dc9c", "#a4cff2", "#c3b6f6"];
const NIGHT_GAIN: Record<string, number> = { about: 1.5, services: 1.5, anime: 1.9, drives: 1.9, music: 2.0, garage: 1.9, workshop: 1.7, stairs: 1.6, lobby: 1.6, roof: 2.0, ground: 2.1, shell: 1.9, lift: 1.4, panel0: 2.0, panel1: 2.0, panel2: 2.0, clouds: 1.5 };

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const bounce = (t: number) => {
  if (t < 1 / 2.75) return 7.5625 * t * t;
  if (t < 2 / 2.75) return 7.5625 * (t -= 1.5 / 2.75) * t + 0.75;
  if (t < 2.5 / 2.75) return 7.5625 * (t -= 2.25 / 2.75) * t + 0.9375;
  return 7.5625 * (t -= 2.625 / 2.75) * t + 0.984375;
};
const seeded = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export class BlockScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(26, 1, 1, 260);
  private loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  private shared: Shared = { uNight: { value: 0 }, uSun: { value: new THREE.Color(1, 1, 1) }, uTime: { value: 0 } };
  private sets = new Map<string, SceneSet>();
  private loading = new Map<string, Promise<void>>();
  private textures: Record<string, THREE.Texture>;
  private blank = new THREE.DataTexture(new Uint8Array([120, 120, 120, 255]), 1, 1);
  private panels: { mesh: THREE.InstancedMesh; base: THREE.Matrix4; cells: number[] }[] = [];
  private cables?: THREE.InstancedMesh;
  private open = new Array<number>(COUNT).fill(0);
  private picks: Pick[] = [];
  private ray = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private look = new THREE.Vector2();
  private cam = { target: new THREE.Vector3(), yaw: 0, pitch: 0, px: 60, ox: 0, oy: 0, ready: false };
  private pos = 0;
  private pan = 0;
  private lift = 8 * STOREY;
  private nightTarget: number;
  private raf = 0;
  private last = 0;
  private intro = -1;
  private hover: Pick | null = null;
  private focus: Focus = null;
  private pop = new Map<string, number>();
  private drawers = new Array<number>(9).fill(0);
  private pressed = new Array<number>(4).fill(0);
  private startled = -10;
  private spin = 0;
  private listening = false;
  private running = false;
  private slow = 0;
  private editor?: { ctx: CanvasRenderingContext2D; tex: THREE.Texture; at: number; typed: number };
  private stars!: THREE.Points;
  private town!: THREE.InstancedMesh;
  private disposed = false;
  private w = 1;
  private h = 1;
  readonly single: boolean;

  constructor(private canvas: HTMLCanvasElement, private opt: Options) {
    this.single = opt.order.length === 1;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    this.renderer.setClearColor(0, 0);
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, opt.small ? 1.75 : 2));
    this.blank.needsUpdate = true;
    this.nightTarget = opt.night;
    this.shared.uNight.value = opt.night;
    readFonts();
    this.textures = buildTextures(opt.copy);
    const first = opt.order[0];
    if (this.single && FLOORS[first] !== undefined) this.lift = FLOORS[first]! * STOREY;
    if (first === "stuck") this.lift = 4 * STOREY - 1.25;
    this.backdrop();
    this.resize();
    void this.boot();
  }

  private async boot() {
    const base = ["shell", "panel0", "panel1", "panel2", "lift"];
    const first = SET_OF[this.opt.order[Math.round(this.pos)]];
    const need = first ? [...base, first] : base;
    let done = 0;
    await Promise.all(need.map((n) => this.load(n).then(() => this.opt.onProgress?.(++done / need.length))));
    if (this.disposed) return;
    this.facade();
    this.intro = 0;
    this.start();
    this.opt.onReady();
    void this.load("clouds");
    void this.rest();
  }

  private async rest() {
    for (;;) {
      if (this.disposed) return;
      const wanted = this.opt.order
        .map((k, i) => ({ name: SET_OF[k], d: Math.abs(i - this.pos) }))
        .filter((x): x is { name: string; d: number } => !!x.name && !this.loading.has(x.name))
        .sort((a, b) => a.d - b.d);
      if (!wanted.length) return;
      await Promise.all(wanted.slice(0, 2).map((x) => this.load(x.name)));
    }
  }

  private map(url: string) {
    return new Promise<THREE.Texture>((resolve) => {
      const done = (t: THREE.Texture) => {
        t.flipY = false;
        t.generateMipmaps = false;
        t.minFilter = THREE.LinearFilter;
        t.colorSpace = THREE.NoColorSpace;
        if (!this.disposed) this.renderer.initTexture(t);
        resolve(t);
      };
      new THREE.TextureLoader().load(url, done, undefined, () => resolve(this.blank));
    });
  }

  private load(name: string): Promise<void> {
    const known = this.loading.get(name);
    if (known) return known;
    const job = this.fetchSet(name).catch((e) => console.warn(`block: ${name}`, e));
    this.loading.set(name, job);
    return job;
  }

  private async fetchSet(name: string) {
    const dir = "/block/";
    const size = this.opt.small ? "-s" : "";
    const dark = this.nightTarget > 0.5;
    const [gltf, now] = await Promise.all([this.loader.loadAsync(`${dir}${name}.glb`), this.map(`${dir}${name}-${dark ? "night" : "day"}${size}.webp`)]);
    if (this.disposed) return;
    const gain = NIGHT_GAIN[name] ?? 1.6;
    const day = dark ? this.blank : now;
    const night = dark ? now : this.blank;
    const mat = bakedMaterial(this.shared, day, night, gain);
    const mats = [mat];
    const group = new THREE.Group();
    const parts = new Map<string, THREE.Object3D>();
    gltf.scene.updateMatrixWorld(true);
    const meshes: THREE.Mesh[] = [];
    gltf.scene.traverse((o) => { if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh); });
    for (const mesh of meshes) {
      const owner = mesh.userData.pivot ? mesh : mesh.parent!;
      const pivot = (owner.userData.pivot ?? [0, 0, 0]) as [number, number, number];
      const part = owner.name || mesh.name;
      const holder = new THREE.Group();
      holder.position.fromArray(pivot);
      holder.updateMatrixWorld(true);
      holder.attach(mesh);
      mesh.matrixAutoUpdate = false;
      mesh.updateMatrix();
      mesh.material = this.surface(part, mat);
      if (mesh.material !== mat && (mesh.material as THREE.ShaderMaterial).uniforms.uDay) mats.push(mesh.material as THREE.ShaderMaterial);
      parts.set(part, holder);
      group.add(holder);
    }
    const set = { group, parts, mats };
    this.sets.set(name, set);
    this.place(name, set);
    void this.map(`${dir}${name}-${dark ? "day" : "night"}${size}.webp`).then((other) => {
      for (const m of mats) m.uniforms[dark ? "uDay" : "uDark"].value = other;
    });
  }

  private surface(part: string, mat: THREE.ShaderMaterial): THREE.ShaderMaterial {
    if (part === "tex_screen") return surfMaterial(this.shared);
    if (part === "tex_monitor") {
      const tex = canvasTexture(852, 480, (g, w, h) => drawEditor(g, w, h, 60));
      this.editor = { ctx: (tex.image as HTMLCanvasElement).getContext("2d")!, tex, at: 0, typed: 60 };
      return printMaterial(this.shared, tex, true);
    }
    if (this.textures[part]) return printMaterial(this.shared, this.textures[part], LIT_PRINTS.has(part));
    if (/^(blinker|letter_|st_)/.test(part)) {
      const own = mat.clone();
      own.uniforms = { ...mat.uniforms, uGlow: { value: 0 } };
      return own;
    }
    return mat;
  }

  private place(name: string, set: SceneSet) {
    const { group, parts } = set;
    const stop = (Object.keys(SET_OF) as StopKey[]).find((k) => SET_OF[k] === name && FLOORS[k] !== undefined);
    if (stop) { group.position.y = FLOORS[stop]! * STOREY + 0.012; group.scale.y = 0.993; }
    if (name === "roof") group.position.y = COUNT * STOREY;
    if (name === "lift") group.position.set(5.2, this.lift, 0.4);
    const tie = (child: string, parent: string) => {
      const c = parts.get(child), p = parts.get(parent);
      if (c && p) { group.updateMatrixWorld(true); p.attach(c); }
    };
    const all = (re: RegExp) => [...parts.keys()].filter((k) => re.test(k));
    const pick = (kind: string, index: number, names: string[], stops: StopKey[], cursor = true) =>
      this.picks.push({ kind, index, objects: names.map((n) => parts.get(n)).filter((o): o is THREE.Object3D => !!o), stop: stops, cursor });

    if (name === "roof") {
      for (let i = 0; i < 5; i++) { tie(`wing_${i}_l`, `pigeon_${i}`); tie(`wing_${i}_r`, `pigeon_${i}`); pick("pigeon", i, [`pigeon_${i}`], ["roof"]); }
      for (let i = 0; i < 4; i++) pick("letter", i, [`letter_${i}`], ["roof"]);
    }
    if (name === "services") { tie("tex_retro", "st_2"); for (let i = 0; i < 5; i++) pick("service", i, [`st_${i}`], ["services"], false); }
    if (name === "drives") for (let i = 0; i < 9; i++) { tie(`label_${i}`, `drawer_${i}`); pick("drawer", i, [`drawer_${i}`], ["drives"]); }
    if (name === "music") pick("record", 0, ["record"], ["music"]);
    if (name === "garage") pick("barrier", 0, ["barrier"], ["garage"], false);
    if (name === "workshop") for (let i = 0; i < 5; i++) pick("tool", i, all(new RegExp(`^tool_${i}_`)), ["workshop"], false);
    if (name === "lobby") for (let i = 0; i < 3; i++) { tie(`tex_note${i}`, `note_${i}`); pick("note", i, [`note_${i}`], ["lobby"], false); }
    if (name === "ground") {
      for (const p of ["dog_ear_l", "dog_ear_r"]) tie(p, "dog_head");
      for (let i = 0; i < 4; i++) { tie(`tex_btn${i}`, `btn_${i}`); pick("button", i, [`btn_${i}`], ["door"]); }
      pick("dog", 0, ["dog_head", "dog_tail", "dog_ball"], ["yard"]);
    }
    if (name === "anime") {
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 1, 1, 4, 1, true), beamMaterial(this.shared));
      const g = beam.geometry.attributes.position as THREE.BufferAttribute;
      const from = new THREE.Vector3(0.12, 2.36, 1.02), corners = [[-2.6, 0.75], [-2.6, 2.45], [2.6, 2.45], [2.6, 0.75], [-2.6, 0.75]];
      for (let i = 0; i < g.count; i++) {
        const c = corners[i % 5], far = i >= 5;
        if (far) g.setXYZ(i, c[0], c[1], -2.2); else g.setXYZ(i, from.x + c[0] * 0.02, from.y + (c[1] - 1.6) * 0.03, from.z);
      }
      beam.frustumCulled = false;
      beam.renderOrder = 5;
      group.add(beam);
    }
    if (name === "clouds") {
      const src = [0, 1, 2].map((i) => parts.get(`cloud_${i}`)!);
      group.clear();
      const spots: [number, number, number, number, number][] = [[0, -15, 33.5, -16, 1.5], [1, 9, 35.6, -22, 1.6], [2, -9, 25.4, -12, 1.2], [0, 16, 27, -20, 1.4], [1, -17, 18.5, -14, 1.4], [2, 12.5, 15, -12, 1.4], [1, -12, 9.5, -16, 1.3], [0, 17, 8, -24, 1.4]];
      spots.forEach(([i, x, y, z, s], n) => {
        const c = src[i].clone();
        c.position.set(x, y, z);
        c.scale.setScalar(s);
        c.userData.x = x;
        c.userData.v = 0.1 + 0.05 * (n % 3);
        group.add(c);
      });
    }
    if (!/^panel/.test(name)) this.scene.add(group);
  }

  private facade() {
    const dummy = new THREE.Matrix4();
    for (let v = 0; v < 3; v++) {
      const set = this.sets.get(`panel${v}`);
      if (!set) continue;
      const cells: number[] = [];
      for (let c = 0; c < COUNT * 4; c++) if ([0, 2, 1, 0, 1, 0, 2, 1, 0][((c >> 2) * 5 + (c % 4) * 7) % 9] === v) cells.push(c);
      const baked = set.mats[0];
      for (const [part, holder] of set.parts) {
        const src = holder.children[0] as THREE.Mesh;
        const paint = part === "paint";
        const mat = part === "glass" ? glassMaterial(this.shared) : paint ? this.paintFrom(baked, set) : baked;
        const mesh = new THREE.InstancedMesh(src.geometry, mat, cells.length);
        mesh.frustumCulled = false;
        const tint = new THREE.Color();
        cells.forEach((c, i) => {
          mesh.setMatrixAt(i, dummy);
          if (paint) mesh.setColorAt(i, tint.set(PASTEL[(c >> 2) % 5]));
          else if (part === "glass") mesh.setColorAt(i, tint.setRGB(seeded(c + 3) > 0.46 ? 1 : 0, seeded(c * 3 + 1) > 0.8 ? 1 : 0, 0));
        });
        holder.updateMatrixWorld(true);
        src.updateMatrixWorld(true);
        this.panels.push({ mesh, base: src.matrixWorld.clone(), cells });
        this.scene.add(mesh);
      }
    }
    const rope = new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 1, 0.035).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: "#2a2b40" }), COUNT * 4);
    rope.frustumCulled = false;
    this.cables = rope;
    this.scene.add(rope);
    this.arrange();
  }

  private paintFrom(baked: THREE.ShaderMaterial, set: SceneSet) {
    const m = baked.clone();
    m.uniforms = { ...baked.uniforms };
    m.uniforms.uDay = baked.uniforms.uDay;
    m.defines = { PAINT: "" };
    set.mats.push(m);
    return m;
  }

  private cell = new THREE.Matrix4();
  private cellTmp = new THREE.Matrix4();
  private quat = new THREE.Quaternion();
  private euler = new THREE.Euler();
  private one = new THREE.Vector3(1, 1, 1);
  private vec = new THREE.Vector3();

  /** Where panel `c` is: on the wall, or on its way up on the crane's cable. */
  private panelAt(c: number, out: THREE.Matrix4) {
    const f = c >> 2, col = c % 4;
    const t = clamp(this.open[f] * 1.75 - (this.lead(f) ? col : 3 - col) * 0.25);
    const away = smooth(0, 0.35, t);
    const up = t * t * t;
    this.vec.set(-3.105 + col * 2.07, f * STOREY + up * 13, 2.62 + away * 1.35);
    this.euler.set(-0.05 * away * (1 - t), 0.16 * Math.sin(t * 5) * away, 0.07 * Math.sin(t * 9 + col) * away * (1 - t * 0.6));
    out.compose(this.vec, this.quat.setFromEuler(this.euler), t >= 0.999 ? this.vec.clone().set(0, 0, 0) : this.one);
    return t;
  }

  private lead(f: number) { return f % 2 === 0; }

  private arrange() {
    for (const p of this.panels) {
      p.cells.forEach((c, i) => {
        this.panelAt(c, this.cell);
        p.mesh.setMatrixAt(i, this.cellTmp.multiplyMatrices(this.cell, p.base));
      });
      p.mesh.instanceMatrix.needsUpdate = true;
    }
    if (!this.cables) return;
    const s = new THREE.Vector3();
    for (let c = 0; c < COUNT * 4; c++) {
      const t = this.panelAt(c, this.cell);
      s.set(1, t > 0.01 && t < 0.999 ? 30 : 0, 1);
      this.vec.y += 2.98;
      this.cables.setMatrixAt(c, this.cell.compose(this.vec, this.quat.identity(), s));
    }
    this.cables.instanceMatrix.needsUpdate = true;
  }

  private backdrop() {
    const n = 420, a = new Float32Array(n * 3), k = new Float32Array(n);
    for (let i = 0; i < n; i++) { a[i * 3] = (seeded(i) - 0.5) * 150; a[i * 3 + 1] = seeded(i + 500) * 75 - 5; a[i * 3 + 2] = -70; k[i] = seeded(i + 900); }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(a, 3));
    g.setAttribute("aKey", new THREE.BufferAttribute(k, 1));
    this.stars = new THREE.Points(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: this.shared as unknown as Record<string, THREE.IUniform>,
      vertexShader: `attribute float aKey; varying float vA; uniform float uTime; void main(){ vA = 0.35 + 0.65 * abs(sin(uTime * (0.3 + aKey) + aKey * 40.0)); gl_PointSize = 1.5 + 3.0 * aKey * aKey; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform float uNight; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(1.0, 0.97, 0.9, vA * smoothstep(0.5, 0.2, d) * smoothstep(0.6, 1.0, uNight)); }`,
    }));
    this.stars.frustumCulled = false;
    this.scene.add(this.stars);

    const blocks = 19;
    this.town = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), new THREE.ShaderMaterial({
      transparent: true, uniforms: this.shared as unknown as Record<string, THREE.IUniform>,
      vertexShader: `varying vec3 vP; varying vec3 vN; void main(){ vec4 p = instanceMatrix * vec4(position, 1.0); vP = p.xyz; vN = normal; gl_Position = projectionMatrix * modelViewMatrix * p; }`,
      fragmentShader: `uniform float uNight; varying vec3 vP; varying vec3 vN;
        float h(vec2 p){ return fract(sin(dot(p, vec2(12.98, 78.23))) * 43758.5); }
        void main(){ vec3 day = mix(vec3(0.44, 0.68, 0.88), vec3(0.52, 0.74, 0.92), abs(vN.z)); vec3 dark = mix(vec3(0.017, 0.017, 0.085), vec3(0.026, 0.024, 0.11), abs(vN.z));
        vec2 g = vec2(vP.x * 0.95, vP.y * 0.72); vec2 c = floor(g); vec2 f = fract(g); float win = step(0.26, f.x) * step(f.x, 0.74) * step(0.3, f.y) * step(f.y, 0.72) * abs(vN.z);
        day = mix(day, vec3(0.40, 0.63, 0.85), win * 0.35); dark = mix(dark, mix(vec3(0.02, 0.02, 0.09), vec3(0.17, 0.10, 0.075), step(0.76, h(c))), win);
        gl_FragColor = vec4(mix(day, dark, uNight), smoothstep(-14.0, 1.0, vP.y));
        #include <colorspace_fragment>
        }`,
    }), blocks);
    const m = new THREE.Matrix4();
    for (let i = 0; i < blocks; i++) {
      const x = -66 + i * 7.6 + seeded(i + 40) * 3, tall = 3.5 + seeded(i + 70) * 9;
      m.compose(new THREE.Vector3(x, -14, -34 - seeded(i + 20) * 20), new THREE.Quaternion(), new THREE.Vector3(5.5 + seeded(i) * 5, tall + 14, 6));
      this.town.setMatrixAt(i, m);
    }
    this.town.frustumCulled = false;
    this.scene.add(this.town);
  }

  /** p is a position in the list of stops: 2.5 is halfway between the third and the fourth. pan runs 0..1 inside a stop. */
  setPosition(p: number, pan: number) { this.pos = p; this.pan = pan; }
  setNight(n: number, now = false) { this.nightTarget = n; if (now) this.shared.uNight.value = n; }
  setListening(on: boolean) { this.listening = on; }
  setFocus(f: Focus) { this.focus = f; }
  replayIntro() { this.intro = 0; }

  setPointer(x: number, y: number, inside: boolean) {
    this.pointer.set((x / this.w) * 2 - 1, -(y / this.h) * 2 + 1);
    this.hover = inside ? this.cast() : null;
    this.canvas.style.cursor = this.hover?.cursor ? "pointer" : "";
    if (this.hover?.kind === "pigeon" && this.shared.uTime.value - this.startled > 6) this.startled = this.shared.uTime.value;
  }

  click(x: number, y: number) {
    this.setPointer(x, y, true);
    const h = this.hover;
    if (!h) return;
    if (h.kind === "drawer") this.drawers[h.index] = this.drawers[h.index] > 0 ? -1 : 1;
    if (h.kind === "pigeon") this.startled = this.shared.uTime.value;
    if (h.kind === "record") this.spin += 26;
    if (h.kind === "button") {
      this.pressed[h.index] = 1;
      const url = this.opt.links[h.index];
      if (url.startsWith("mailto:")) window.location.href = url;
      else window.open(url, "_blank", "noopener,noreferrer");
    }
    this.pop.set(`${h.kind}${h.index}`, 1.6);
  }

  private cast(): Pick | null {
    const here = this.opt.order[Math.round(this.pos)];
    this.ray.setFromCamera(this.pointer, this.camera);
    let best: Pick | null = null, d = Infinity;
    for (const p of this.picks) {
      if (!p.stop.includes(here)) continue;
      const hit = this.ray.intersectObjects(p.objects, true)[0];
      if (hit && hit.distance < d) { d = hit.distance; best = p; }
    }
    return best;
  }

  resize() {
    this.w = this.canvas.clientWidth || innerWidth;
    this.h = this.canvas.clientHeight || innerHeight;
    this.renderer.setSize(this.w, this.h, false);
    this.cam.ready = false;
  }

  private frameFor(v: View, pan: number) {
    const tall = this.opt.small;
    const wide = this.w >= 960 && !this.single;
    if (tall) {
      const window_ = this.single ? this.h : this.h * 0.52;
      const px = Math.min(window_ / v.tall, this.w / Math.min(v.size[0], 4.2));
      const broad = v.tall > 20 ? window_ / v.tall : v.target[1] > 26 ? Math.min(window_ / v.tall, this.w / 10.6) : px;
      return { x: mix(v.pan[0], v.pan[1], pan), px: broad, ox: 0, oy: this.single ? 0 : this.h * 0.5 - window_ * 0.56 };
    }
    const rw = wide ? this.w * 0.6 : this.w * 0.98, rh = this.h * (this.single ? 0.94 : 0.9);
    return { x: v.target[0], px: Math.min(rw / v.size[0], rh / v.size[1]), ox: wide ? this.w * 0.19 : 0, oy: 0 };
  }

  private aim(dt: number) {
    const order = this.opt.order, a = clamp(Math.floor(this.pos), 0, order.length - 1), b = Math.min(a + 1, order.length - 1);
    const raw = this.pos - a, t = raw * raw * raw * (raw * (raw * 6 - 15) + 10);
    const A = VIEWS[order[a]], B = VIEWS[order[b]];
    const fa = this.frameFor(A, raw > 0 ? 1 : this.pan), fb = this.frameFor(B, 0);
    const c = this.cam, k = c.ready ? 1 - Math.exp(-dt * 9) : 1;
    c.target.x += (mix(fa.x, fb.x, t) - c.target.x) * k;
    c.target.y += (mix(A.target[1], B.target[1], t) - c.target.y) * k;
    c.target.z += (mix(A.target[2], B.target[2], t) - c.target.z) * k;
    c.yaw += (mix(A.yaw, B.yaw, t) - c.yaw) * k;
    c.pitch += (mix(A.pitch, B.pitch, t) - c.pitch) * k;
    c.px += (Math.exp(mix(Math.log(fa.px), Math.log(fb.px), t)) - c.px) * k;
    c.ox += (mix(fa.ox, fb.ox, t) - c.ox) * k;
    c.oy += (mix(fa.oy, fb.oy, t) - c.oy) * k;
    c.ready = true;
    this.look.x += (this.pointer.x - this.look.x) * (1 - Math.exp(-dt * 4));
    this.look.y += (this.pointer.y - this.look.y) * (1 - Math.exp(-dt * 4));
    const yaw = c.yaw + this.look.x * 0.07, pitch = c.pitch - this.look.y * 0.035;
    const dist = this.h / c.px / 2 / Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    this.camera.position.set(c.target.x + Math.sin(yaw) * Math.cos(pitch) * dist, c.target.y + Math.sin(pitch) * dist, c.target.z + Math.cos(yaw) * Math.cos(pitch) * dist);
    this.camera.lookAt(c.target);
    this.camera.near = Math.max(0.5, dist - 40);
    this.camera.far = dist + 130;
    this.camera.aspect = this.w / this.h;
    this.camera.setViewOffset(this.w, this.h, -c.ox, c.oy, this.w, this.h);
    this.stars.position.set(c.target.x, c.target.y - 32, 0);
    return this.h / c.px;
  }

  private doors(dt: number, reach: number) {
    const order = this.opt.order;
    let dirty = false;
    const fly = this.intro >= 0 && this.intro < 2.6 && !this.single ? this.intro : 99;
    for (let f = 0; f < COUNT; f++) {
      const i = order.findIndex((k) => FLOORS[k] === f);
      let want = i < 0 ? 0 : this.single ? smooth(0.15, 1.5, this.intro) : smooth(0.22, 0.98, this.pos - (i - 1));
      if (fly < 90) want = Math.max(want, 1 - smooth(0.1 + (8 - f) * 0.1, 1.5 + (8 - f) * 0.1, fly));
      const next = fly < 90 || this.single ? want : this.open[f] + (want - this.open[f]) * (1 - Math.exp(-dt * 8));
      if (this.open[f] !== want) { this.open[f] = Math.abs(next - want) < 0.002 ? want : next; dirty = true; }
      const key = (Object.keys(FLOORS) as StopKey[]).find((k) => FLOORS[k] === f)!;
      const set = this.sets.get(SET_OF[key]!);
      if (set) set.group.visible = this.open[f] > 0.02 && Math.abs(this.cam.target.y - (f * STOREY + 1.5)) < reach / 2 + 2.4;
    }
    if (dirty) this.arrange();
    const roof = this.sets.get("roof"), ground = this.sets.get("ground");
    if (roof) roof.group.visible = this.cam.target.y + reach / 2 > 26;
    if (ground) ground.group.visible = this.cam.target.y - reach / 2 < 5.5;
  }

  private cabin(dt: number) {
    const set = this.sets.get("lift");
    if (!set) return;
    const order = this.opt.order, a = clamp(Math.floor(this.pos), 0, order.length - 1), b = Math.min(a + 1, order.length - 1), t = this.pos - a;
    const level = (k: StopKey) => (k === "roof" ? 8 : k === "block" ? 2.9 : k === "stuck" ? 4 - 1.25 / 3 : (FLOORS[k] ?? 0)) * STOREY;
    const want = mix(level(order[a]), level(order[b]), smooth(0.05, 0.95, t));
    this.lift += (want - this.lift) * (1 - Math.exp(-dt * 5));
    const stuck = order[a] === "stuck";
    set.group.position.y = this.lift + (stuck ? Math.max(0, Math.sin(this.shared.uTime.value * 1.1)) ** 12 * 0.09 : 0);
    const slide = (stuck ? 0.35 : smooth(0.12, 0.02, Math.abs(this.lift - Math.round(this.lift / STOREY) * STOREY))) * 0.52;
    const l = set.parts.get("door_l"), r = set.parts.get("door_r");
    if (l && r) { l.position.x = -0.33 - slide * 0.62; r.position.x = 0.33 + slide * 0.62; l.scale.x = r.scale.x = 1 - slide * 1.2; }
  }

  private amount(kind: string, i: number, dt: number, speed = 9) {
    const key = `${kind}${i}`;
    const on = (this.focus?.kind === kind && this.focus.index === i) || (this.hover?.kind === kind && this.hover.index === i);
    const cur = this.pop.get(key) ?? 0;
    const next = cur + ((on ? 1 : 0) - cur) * (1 - Math.exp(-dt * speed));
    this.pop.set(key, next);
    return next;
  }

  private live(dt: number) {
    const T = this.shared.uTime.value;
    const each = (name: string, fn: (p: (n: string) => THREE.Object3D | undefined, s: SceneSet) => void) => {
      const s = this.sets.get(name);
      if (s?.group.visible) fn((n) => s.parts.get(n), s);
    };

    each("roof", (p) => {
      const iris = p("iris");
      if (iris) {
        const open = this.intro >= 0 ? smooth(1.3, 1.9, this.intro) : 1;
        const blink = Math.pow(Math.max(0, Math.sin(T * 0.7)), 60);
        iris.position.x = 5.2 + this.look.x * 0.2;
        iris.position.y = 3.42 + this.look.y * 0.16;
        iris.scale.set(open, open * (1 - 0.92 * blink), 1);
      }
      for (let i = 0; i < 4; i++) {
        const l = p(`letter_${i}`);
        if (!l) continue;
        const drop = this.intro >= 0 ? bounce(clamp((this.intro - 0.25 - i * 0.16) / 0.95)) : 1;
        const up = this.amount("letter", i, dt, 7);
        l.position.y = 0.75 + (1 - drop) * 7 + up * 0.28;
        l.rotation.z = Math.sin(T * 9 + i) * 0.03 * up;
        const m = (l.children[0] as THREE.Mesh).material as THREE.ShaderMaterial;
        m.uniforms.uGlow.value = up * 0.25 - (this.shared.uNight.value > 0.5 && i === 2 && Math.sin(T * 1.3) > 0.985 ? 0.5 : 0);
      }
      const e = T - this.startled;
      for (let i = 0; i < 5; i++) {
        const b = p(`pigeon_${i}`), wl = p(`wing_${i}_l`), wr = p(`wing_${i}_r`);
        if (!b || !wl || !wr) continue;
        b.userData.home ??= b.position.clone();
        const home = b.userData.home as THREE.Vector3;
        const away = e < 0 || e > 5.2 ? 0 : smooth(0.05 * i, 1.7 + 0.1 * i, e) * (1 - smooth(3.2 + 0.12 * i, 5 + 0.04 * i, e));
        const side = i % 2 ? 1 : -1;
        b.position.set(home.x + side * away * (4 + i), home.y + Math.sin(away * Math.PI * 0.5) * (4.5 + i * 0.5), home.z + away * 2.4);
        b.rotation.y = away * side * 1.1;
        const flap = away > 0.01 && away < 0.999 ? Math.sin(T * 34 + i) * 1.1 + 0.6 : 0;
        wl.rotation.z = -flap;
        wr.rotation.z = flap;
        b.rotation.x = away < 0.01 ? Math.max(0, Math.sin(T * 1.7 + i * 2.1)) ** 8 * 0.35 : 0;
      }
      const d0 = p("dish_0"), d1 = p("dish_1");
      if (d0) d0.rotation.y = Math.sin(T * 0.25) * 0.35;
      if (d1) d1.rotation.y = Math.sin(T * 0.2 + 2) * 0.35;
    });

    each("about", (p) => {
      const chair = p("chair");
      if (chair) chair.rotation.y = Math.sin(T * 0.45) * 0.28;
      const ed = this.editor;
      if (ed && T - ed.at > 0.09) {
        ed.at = T;
        ed.typed = ed.typed > 330 ? 0 : ed.typed + 1;
        drawEditor(ed.ctx, 852, 480, Math.min(ed.typed, 250));
        ed.tex.needsUpdate = true;
      }
    });

    each("services", (p) => {
      for (let i = 0; i < 5; i++) {
        const s = p(`st_${i}`);
        if (!s) continue;
        const v = this.amount("service", i, dt);
        s.position.y = 0.53 + v * 0.2 + Math.sin(T * 1.2 + i * 1.3) * 0.012;
        s.rotation.y = Math.sin(T * 0.6 + i) * 0.05 + v * 0.18 * Math.sin(T * 2.4);
        s.scale.setScalar(1 + v * 0.1);
      }
    });

    each("drives", (p) => {
      const auto = Math.floor(T / 2.6) % 9;
      for (let i = 0; i < 9; i++) {
        const d = p(`drawer_${i}`);
        if (!d) continue;
        d.userData.z ??= d.position.z;
        const hot = this.amount("drawer", i, dt);
        const idle = this.hover || this.focus ? 0 : (i === (auto * 4) % 9 ? Math.sin((T / 2.6 % 1) * Math.PI) : 0);
        const want = this.drawers[i] > 0 ? 0.95 : Math.max(hot * 0.42, idle * 0.5);
        d.position.z += ((d.userData.z as number) + want - d.position.z) * (1 - Math.exp(-dt * 7));
      }
    });

    each("music", (p) => {
      const hot = this.amount("record", 0, dt);
      this.spin += dt * (this.listening ? 3.5 : 1.6) * (1 + hot * 2);
      const r = p("record"), arm = p("tonearm");
      const axis = this.vec.set(0, Math.cos(0.5934), Math.sin(0.5934));
      if (r) r.quaternion.setFromAxisAngle(axis, -this.spin);
      if (arm) arm.quaternion.setFromAxisAngle(axis, -0.06 + Math.sin(T * 3) * 0.004 - (T * 0.004 % 0.16));
      const beat = Math.pow(Math.max(0, Math.sin(T * (this.listening ? 7.4 : 5.2))), 6);
      for (const s of ["l", "r"]) {
        const a = p(`cone_${s}`), b = p(`cone2_${s}`);
        a?.scale.set(1 + beat * 0.05, 1 + beat * 0.05, 1 + beat * 0.7);
        b?.scale.setScalar(1 + Math.abs(Math.sin(T * 11)) * 0.05);
      }
    });

    each("garage", (p) => {
      const b = p("barrier"), l = p("blinker");
      if (b) b.rotation.z = this.amount("barrier", 0, dt, 5) * 0.09 + Math.max(0, Math.sin(T * 0.8)) ** 24 * 0.03;
      if (l) ((l.children[0] as THREE.Mesh).material as THREE.ShaderMaterial).uniforms.uGlow.value = Math.sin(T * 5) > 0 ? 0.9 : -0.35;
    });

    each("workshop", (_, s) => {
      const sway = [0, 1, 2, 3, 4].map((g) => this.amount("tool", g, dt, 3));
      for (const [name, o] of s.parts) {
        const m = /^tool_(\d)_(\d)/.exec(name);
        if (!m) continue;
        const g = +m[1], j = +m[2];
        if (g === 3 && j < 4) { o.userData.y ??= o.position.y; o.position.y = o.userData.y + sway[g] * 0.16 * Math.abs(Math.sin(T * 5 + j * 0.9)); }
        else o.rotation.z = Math.sin(T * 5.2 + j * 0.8) * 0.3 * sway[g] + Math.sin(T * 0.9 + j + g) * 0.012;
      }
    });

    each("stairs", (p) => {
      const b = p("ball");
      if (!b) return;
      const xs: [number, number][] = [[-2.45, 0]];
      for (let i = 0; i < 6; i++) xs.push([-1.95 + i * 0.3, 0.137 * (i + 1)]);
      xs.push([0.2, 0.82], [0.85, 0.82]);
      for (let i = 0; i < 6; i++) xs.push([1.35 + i * 0.3, 0.82 + 0.137 * (i + 1)]);
      xs.push([3.3, 1.64]);
      const n = xs.length - 1, up = n * 0.42, cycle = up + 1.2 + n * 0.16 + 0.8, c = T % cycle;
      let q = c < up ? c / 0.42 : c < up + 1.2 ? n : c < cycle - 0.8 ? n - (c - up - 1.2) / 0.16 : 0;
      q = clamp(q, 0, n);
      const i = Math.min(Math.floor(q), n - 1), f = q - i, A = xs[i], B = xs[i + 1];
      const hop = q > 0 && q < n ? 4 * f * (1 - f) * (c < up ? 0.34 : 0.14) : Math.abs(Math.sin(T * 4)) * 0.06;
      b.position.set(mix(A[0], B[0], f), mix(A[1], B[1], f) + 0.17 + hop, -1.2);
      const sq = hop < 0.05 ? 0.88 : 1.04;
      b.scale.set(2 - sq, sq, 2 - sq);
    });

    each("lobby", (p) => {
      for (let i = 0; i < 3; i++) {
        const n = p(`note_${i}`);
        if (n) { const v = this.amount("note", i, dt, 5); n.rotation.z = Math.sin(T * 1.1 + i * 2) * 0.012 + Math.sin(T * 6) * 0.05 * v; n.rotation.x = -v * 0.16; }
      }
    });

    each("ground", (p) => {
      const pet = this.amount("dog", 0, dt, 5);
      const tail = p("dog_tail"), head = p("dog_head"), el = p("dog_ear_l"), er = p("dog_ear_r"), ball = p("dog_ball"), eye = p("eye2"), carpet = p("carpet");
      if (tail) tail.rotation.y = Math.sin(T * (5 + pet * 9)) * (0.18 + pet * 0.24);
      if (head) { head.rotation.set(-this.look.y * 0.14, this.look.x * 0.36, Math.sin(T * 0.5) * 0.04 + pet * 0.24); }
      if (el && er) { const tw = Math.max(0, Math.sin(T * 1.3)) ** 30 * 0.35; el.rotation.z = tw + pet * 0.18; er.rotation.z = -tw * 0.6 - pet * 0.18; }
      if (ball) { ball.position.y = 0.05 + Math.abs(Math.sin(T * 5)) * 0.8 * clamp(pet); }
      if (carpet) carpet.rotation.x = Math.sin(T * 0.9) * 0.05;
      for (let i = 0; i < 4; i++) {
        const c = p(`crown_${i}`);
        if (c) { c.rotation.z = Math.sin(T * 0.7 + i) * 0.02; c.rotation.x = Math.cos(T * 0.55 + i) * 0.015; }
        const b = p(`btn_${i}`);
        this.pressed[i] = Math.max(0, this.pressed[i] - dt * 3);
        if (b) { b.userData.z ??= b.position.z; b.position.z = b.userData.z - Math.max(this.amount("button", i, dt, 14) * 0.03, this.pressed[i] * 0.06); }
      }
      if (eye) { eye.userData.o ??= eye.position.clone(); eye.position.x = eye.userData.o.x + this.look.x * 0.045; eye.position.y = eye.userData.o.y + this.look.y * 0.04; eye.scale.y = 1 - 0.9 * Math.max(0, Math.sin(T * 0.8)) ** 60; }
    });

    const clouds = this.sets.get("clouds");
    if (clouds) for (const c of clouds.group.children) c.position.x = c.userData.x + Math.sin(T * (c.userData.v as number) * 0.4) * 3.2;
  }

  private tick = (now: number) => {
    if (!this.running) return;
    this.raf = requestAnimationFrame(this.tick);
    const real = (now - this.last) / 1000;
    this.last = now;
    this.step(Math.min(real, 0.05));
    if (real > 0.034 && real < 0.5) this.slow++;
    else this.slow = Math.max(0, this.slow - 0.5);
    if (this.slow > 45 && this.renderer.getPixelRatio() > 0.8) {
      this.slow = 0;
      this.renderer.setPixelRatio(Math.max(0.8, this.renderer.getPixelRatio() * 0.78));
      this.renderer.setSize(this.w, this.h, false);
    }
  };

  step(dt: number) {
    this.shared.uTime.value += dt;
    if (this.intro >= 0) { this.intro += dt; if (this.intro > 3 && !this.single) this.intro = -1; }
    const n = this.shared.uNight;
    n.value += clamp(this.nightTarget - n.value, -dt / 1.1, dt / 1.1);
    const dusk = 1 - Math.abs(n.value * 2 - 1);
    this.shared.uSun.value.setRGB(1 + dusk * 0.15, 1 - dusk * 0.22, 1 - dusk * 0.42);
    const reach = this.aim(dt);
    this.doors(dt, reach);
    this.cabin(dt);
    this.live(dt);
    this.renderer.render(this.scene, this.camera);
  }

  start() { if (this.running || this.disposed) return; this.running = true; this.last = performance.now(); this.raf = requestAnimationFrame(this.tick); }
  stop() { this.running = false; cancelAnimationFrame(this.raf); }

  /** For screenshots: loads everything and jumps to a stop with no animation left to play. */
  async settle(p: number, night: number) {
    await Promise.all(this.opt.order.map((k) => SET_OF[k]).filter((n): n is string => !!n).concat("clouds").map((n) => this.load(n)));
    await new Promise((r) => setTimeout(r, 1200));
    this.stop();
    this.setNight(night, true);
    this.setPosition(p, 0.5);
    this.intro = this.single ? 9 : -1;
    this.cam.ready = false;
    for (let i = 0; i < 70; i++) this.step(0.05);
  }

  dispose() {
    this.disposed = true;
    this.stop();
    this.scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose?.(); });
    Object.values(this.textures).forEach((t) => t.dispose());
    for (const s of this.sets.values()) for (const m of s.mats) { m.uniforms.uDay.value?.dispose?.(); m.uniforms.uDark.value?.dispose?.(); m.dispose(); }
    this.renderer.dispose();
  }
}
