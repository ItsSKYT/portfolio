/** Colour that glass and chrome pick up: a moving oil film plus studio lights. Everything is computed, there are no textures. */
const COMMON = /* glsl */ `
precision highp float;
uniform float uTime, uDay, uDim, uSide, uAspect;
uniform vec3 uC0, uC1, uC2, uPaper;
vec3 oil(vec3 d) {
  float t = uTime * .14;
  vec3 q = d * .8;
  q += .6 * sin(q.yzx * 1.9 + vec3(t, 1.7 - t, t * .6));
  q += .4 * sin(q.zxy * 3.1 + vec3(-t * 1.3, t, 2.1));
  float a = .5 + .5 * sin(q.x * 2.3 + q.y * 1.7 + t);
  float b = .5 + .5 * sin(q.y * 2.6 - q.z * 2.1 + 2. + t);
  vec3 c = mix(uC0, uC1, smoothstep(.2, .8, a));
  return mix(c, uC2, smoothstep(.55, .95, b));
}
float box(vec3 d, vec3 at, vec2 size, float soft) {
  vec3 w = normalize(at), u = normalize(cross(vec3(0., 1., .01), w)), v = cross(w, u);
  float z = dot(d, w);
  if (z <= 0.) return 0.;
  vec2 p = abs(vec2(dot(d, u), dot(d, v)) / z) - size;
  return 1. - smoothstep(0., soft, max(p.x, p.y));
}
vec3 studio(vec3 d) {
  float wave = .22 * sin(d.x * 4. + uTime * .2) + .12 * sin(d.x * 9. - uTime * .3 + d.z * 3.);
  float lights = box(d, vec3(-.5, .9, .45), vec2(.62, .26), .08)
    + .9 * box(d, vec3(.95, .15, .35), vec2(.07, .9), .05)
    + .5 * box(d, vec3(-1., -.1, .1), vec2(.12, .7), .1);
  vec3 film = oil(d);
  float ground = 1. - smoothstep(-.35, .1, d.y + wave * .6);
  float bands = pow(.5 + .5 * sin((d.y + wave * .8) * 5.6 + 1.1 + d.x * .8), 3.);
  vec3 night = mix(vec3(.02, .021, .028), mix(vec3(.74, .78, .88), film, .52), bands * .8) + film * .1 + vec3(1., .98, .95) * lights * 1.1;
  vec3 day = mix(vec3(.93, .94, .97), film, .16 + .55 * ground * bands) - vec3(.55) * smoothstep(.55, .95, .5 + .5 * sin(d.y * 5. + wave * 7. + 1.)) * (1. - .5 * ground) + lights * .3;
  return mix(night, day, uDay);
}
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 paper(vec2 uv) {
  float tall = clamp(1.3 - uAspect, 0., .8);
  vec2 p = (uv - vec2(.5 + uSide * .23, .5 + .27 * tall)) * vec2(uAspect, 1.);
  float glow = exp(-dot(p, p) * (2.6 + 6. * tall));
  vec3 tone = mix(uC0, uC1, clamp(.5 + p.x, 0., 1.));
  vec3 n = uPaper + tone * glow * .105;
  vec3 y = uPaper - (1. - tone) * glow * .075;
  return mix(n, y, uDay);
}
`;

export const quadVertex = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 1., 1.); }`;

export const paperFragment = /* glsl */ `${COMMON}
varying vec2 vUv;
void main() { gl_FragColor = vec4(paper(vUv) + (hash(gl_FragCoord.xy) - .5) / 160., 1.); }`;

export const glowFragment = /* glsl */ `${COMMON}
uniform sampler2D uBack;
varying vec2 vUv;
void main() {
  vec3 c = textureLod(uBack, vUv, 4.).rgb * .45 + textureLod(uBack, vUv, 5.5).rgb * .55;
  float grey = min(c.r, min(c.g, c.b));
  c = (c - grey) * .62 * (1. - uDay) * (1. - uDim * .8);
  gl_FragColor = vec4(c + (hash(gl_FragCoord.xy) - .5) / 200., 1.);
}`;

export const wordVertex = /* glsl */ `
uniform vec4 uRect;
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(mix(uRect.xy, uRect.zw, uv), .9999, 1.); }`;

export const wordFragment = /* glsl */ `
precision highp float;
uniform sampler2D uMap;
uniform vec3 uInk;
uniform float uShow;
varying vec2 vUv;
void main() { float a = texture2D(uMap, vUv).a * uShow; gl_FragColor = vec4(uInk, a); }`;

/** One sphere-shaped mesh becomes every solid: the direction from its centre is pushed out to the surface of shape A or B. */
const SHAPES = /* glsl */ `
vec3 superBox(vec3 d, out vec3 n) {
  vec3 a = pow(abs(d), vec3(9.));
  float r = pow(a.x + a.y + a.z, -1. / 9.);
  vec3 p = d * r;
  n = normalize(sign(p) * pow(abs(p), vec3(8.)) + p * .002);
  return p;
}
vec3 superRod(vec3 d, out vec3 n) {
  float q = length(d.yz), e = 10.;
  float r = pow(pow(q, e) + pow(abs(d.x), e), -1. / e);
  vec3 p = d * r; q = max(length(p.yz), 1e-4);
  n = normalize(vec3(sign(p.x) * pow(abs(p.x), e - 1.), p.yz / q * pow(q, e - 1.)) + p * .002);
  return p;
}
vec3 solid(float id, vec3 d, out vec3 n) {
  if (id < .5) { n = d; return d; }
  if (id < 1.5) return superBox(d, n);
  return superRod(d, n);
}`;

const MATTER = /* glsl */ `
uniform sampler2D uBack;
uniform float uInside, uSpread;
uniform vec2 uScreen;
vec3 matter(vec3 N, vec3 V, vec4 tint, float size, float film, vec3 P) {
  vec2 uv = gl_FragCoord.xy / uScreen;
  float facing = clamp(dot(N, V), 0., 1.), rim = pow(1. - facing, 4.);
  vec3 mirror = studio(reflect(-V, N));
  vec3 rainbow = .5 + .5 * cos(6.2832 * (vec3(0., .33, .67) + film + 1.25 * (1. - facing) + .25 * sin(P.y * 2.2 + uTime * .25)));
  vec3 chrome = mirror * mix(vec3(1.), tint.rgb * 1.25, .35) + rainbow * rim * .35 * (1. - uDay);
  if (uInside > .5) {
    vec3 wall = mix(mix(tint.rgb * .22, .35 + .75 * tint.rgb, uDay), studio(reflect(-V, N)) * mix(.75, 1., uDay), .55 - .2 * uDay);
    return mix(wall, chrome, tint.a);
  }
  vec3 vn = normalize((viewMatrix * vec4(N, 0.)).xyz);
  vec2 push = -vn.xy * size * (.35 + .95 * (1. - facing)) / vec2(uAspect, 1.);
  vec3 through;
  #if TAPS > 3
    through = vec3(0.);
    vec3 total = vec3(0.);
    for (int i = 0; i < TAPS; i++) {
      float k = float(i) / float(TAPS - 1);
      vec3 w = clamp(1.5 - abs(4. * k - vec3(1., 2., 3.)), 0., 1.);
      through += w * texture2D(uBack, uv + push * (1. + uSpread * (k - .5))).rgb; total += w;
    }
    through /= total;
  #else
    through = vec3(texture2D(uBack, uv + push * (1. - uSpread * .4)).r, texture2D(uBack, uv + push).g, texture2D(uBack, uv + push * (1. + uSpread * .4)).b);
  #endif
  vec3 stain = mix(vec3(1.), tint.rgb, .3 + .5 * (1. - facing));
  float edge = mix(.045, 1., rim);
  vec3 glass = through * mix(stain, vec3(1.), .25) + tint.rgb * .05 * (1. - uDay);
  vec3 bent = refract(-V, N, .72);
  vec3 lit = studio(vec3(bent.x, -bent.y, bent.z) + .15 * N) * tint.rgb;
  float glowing = .12 + .88 * smoothstep(.05, .9, 1. - facing);
  glass = mix(glass + lit * glowing * .85 * (1. - uDay), glass * mix(vec3(1.06), lit * 1.6 + .25, .22 * glowing), uDay);
  glass = mix(glass, mirror, edge) + mirror * .14 * (1. - uDay);
  glass += (rainbow - .25 * uDay) * mix(.5, .28, uDay) * smoothstep(.0, 1., 1. - facing) * (1. - facing) * mix(vec3(1.), tint.rgb, .35);
  glass = mix(glass, glass * (.72 + .34 * tint.rgb), uDay * .8 * pow(1. - facing, 2.));
  return mix(glass, chrome, tint.a);
}
vec3 settle(vec3 c) {
  vec2 uv = gl_FragCoord.xy / uScreen;
  float zone = abs(uSide) < .01 ? uDim : max(uDim, (1. - smoothstep(.36, .5, uSide > 0. ? uv.x : 1. - uv.x)) * abs(uSide) * .9);
  return mix(c, paper(uv), clamp(zone, 0., 1.));
}`;

export const pieceVertex = /* glsl */ `
precision highp float;
attribute vec3 iPos, iScale;
attribute vec4 iTurn, iShape, iTint;
attribute float iFilm;
varying vec3 vDir, vWorld, vScale;
varying vec4 vTurn, vShape, vTint;
varying float vFilm, vAngle, vSize;
${SHAPES}
vec3 spin(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void main() {
  vec3 d = normalize(position), n;
  vec3 p = solid(iShape.x, d, n);
  if (iShape.z > .001) p = mix(p, solid(iShape.y, d, n), iShape.z);
  p *= iScale;
  vAngle = p.x * iShape.w;
  if (abs(iShape.w) > .001) { float R = 1. / iShape.w, h = R + p.y; p = vec3(h * sin(vAngle), h * cos(vAngle) - R, p.z); }
  vec4 w = modelMatrix * vec4(spin(iTurn, p) + iPos, 1.);
  vDir = d; vWorld = w.xyz; vScale = max(iScale, vec3(1e-4)); vTurn = iTurn; vShape = iShape; vTint = iTint; vFilm = iFilm;
  vec4 c = projectionMatrix * viewMatrix * w;
  vSize = projectionMatrix[1][1] * min(iScale.x, min(max(iScale.y, .12), max(iScale.z, .12)) * 2.2) / c.w * .5;
  gl_Position = c;
}`;

export const pieceFragment = /* glsl */ `${COMMON}
varying vec3 vDir, vWorld, vScale;
varying vec4 vTurn, vShape, vTint;
varying float vFilm, vAngle, vSize;
${SHAPES}
${MATTER}
vec3 spin(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void main() {
  vec3 d = normalize(vDir), n, m;
  solid(vShape.x, d, n);
  if (vShape.z > .001) { solid(vShape.y, d, m); n = normalize(mix(n, m, vShape.z)); }
  n = normalize(n / vScale);
  if (abs(vShape.w) > .001) { float c = cos(vAngle), s = sin(vAngle); n = vec3(n.x * c + n.y * s, n.y * c - n.x * s, n.z); }
  vec3 N = normalize(spin(normalize(vTurn), n)), V = normalize(cameraPosition - vWorld);
  if (dot(N, V) < 0.) N = -N;
  vec3 c = matter(N, V, vTint, vSize, vFilm, vWorld);
  gl_FragColor = vec4(uInside > .5 ? c : settle(c), uInside > .5 ? mix(.5, 1., vTint.a) : 1.);
}`;

/** The big drop: a radius per direction from a smooth union with the small drops around it, so they melt in and out. */
export const dropVertex = /* glsl */ `
precision highp float;
uniform float uTime, uRadius, uLiquid;
uniform vec3 uCentre, uPull;
uniform vec4 uDrops[DROPS];
varying vec3 vNormal, vWorld;
float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * h * k / 6.; }
float field(vec3 p) {
  vec3 q = p / max(uRadius, 1e-3); float t = uTime * .55;
  float ripple = sin(q.x * 2.1 + t) * sin(q.y * 2.4 - t * .8) + .5 * sin(q.z * 3.2 + q.x * 1.6 + t * 1.2) + .3 * sin(q.y * 4.4 + q.z * 2. - t);
  float f = length(p) - uRadius * (1. + ripple * .11 * uLiquid + .16 * pow(max(dot(normalize(p), uPull), 0.), 3.));
  for (int i = 0; i < DROPS; i++) {
    float near = 1. - smoothstep(uRadius * 1.2, uRadius * 1.62 + 1e-4, length(uDrops[i].xyz));
    if (near > 0.) f = smin(f, length(p - uDrops[i].xyz) - uDrops[i].w * near + (1. - near) * uRadius * .4, uRadius * .55 + .001);
  }
  return f;
}
vec3 reach(vec3 d) {
  float r = uRadius * 2.6;
  for (int i = 0; i < 9; i++) r -= field(d * r) * .92;
  return d * max(r, uRadius * .2);
}
void main() {
  vec3 d = normalize(position), a = normalize(abs(d.y) > .9 ? cross(d, vec3(1., 0., 0.)) : cross(d, vec3(0., 1., 0.))), b = cross(d, a);
  vec3 p = reach(d), u = reach(normalize(d + a * .025)) - p, v = reach(normalize(d + b * .025)) - p;
  vNormal = normalize(cross(u, v));
  if (dot(vNormal, d) < 0.) vNormal = -vNormal;
  vWorld = p + uCentre;
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.);
}`;

export const dropFragment = /* glsl */ `${COMMON}
uniform vec4 uTint;
uniform vec3 uCentre;
uniform float uSize, uRadius;
varying vec3 vNormal, vWorld;
${MATTER}
void main() {
  vec3 N = normalize(vNormal), V = normalize(cameraPosition - vWorld);
  if (dot(N, V) < 0.) N = -N;
  vec3 q = (vWorld - uCentre) / max(uRadius, 1e-3);
  float t = uTime * .1;
  float vein = sin(q.x * 1.7 + 1.4 * sin(q.y * 1.6 + t) + t) + .8 * sin(q.y * 2.1 - q.z * 1.5 + 1.2 * sin(q.x * 2.3 - t));
  vec4 tint = vec4(uTint.rgb, smoothstep(.42, .56, vein));
  vec3 c = matter(N, V, tint, uSize, .1, vWorld);
  gl_FragColor = vec4(uInside > .5 ? c : settle(c), uInside > .5 ? .26 : 1.);
}`;

/** Stained glass or polished metal: look.a is how much metal, deep is how much colour the glass holds. */
const COAT = /* glsl */ `
vec3 coat(vec3 N, vec3 V, vec4 look, float deep, float edge, vec3 P) {
  vec3 tint = look.rgb;
  float facing = clamp(dot(N, V), 0., 1.), rim = pow(1. - facing, 4.);
  vec3 mirror = studio(reflect(-V, N));
  float key = clamp(dot(N, normalize(vec3(-.45, .75, .6))), 0., 1.);
  float gleam = pow(clamp(dot(N, normalize(normalize(vec3(-.45, .75, .6)) + V)), 0., 1.), 60.);
  vec3 body = tint * (.44 + .66 * key);
  float light = dot(mirror, vec3(.3, .5, .2));
  vec3 metal = body * .72 + tint * light * .55 + mirror * rim * .5 + vec3(gleam) * .5;
  if (uInside > .5) return mix(tint * .5, metal, look.a);
  vec3 glass = matter(N, V, vec4(tint, 0.), .16, .1, P);
  vec3 thick = body * .98 + mirror * mix(.07, .8, rim) + vec3(gleam) * .35 + (vec3(.2, .205, .23) + mirror * .25) * edge * (1. - max(tint.r, tint.b)) * min(1., (1. - deep) * 5.);
  return mix(mix(glass, thick, deep), metal, look.a);
}`;

/** A fragment of a logo. uAt.w is its scale, negative while it touches its neighbours, when the cut faces are not drawn. */
export const logoVertex = /* glsl */ `
precision highp float;
attribute vec4 aFace;
attribute vec2 aFlat, aPart;
uniform vec4 uAt[CELLS], uTurn[CELLS], uLook[LOOKS];
uniform float uDeep[LOOKS];
varying vec4 vFace, vTurn, vLook;
varying vec2 vFlat;
varying vec3 vWorld;
varying float vDeep;
vec3 spin(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void main() {
  int k = int(aPart.x + .5), l = int(aPart.y + .5);
  vec4 at = uAt[k];
  float s = abs(at.w);
  vFace = aFace; vFlat = aFlat; vTurn = uTurn[k]; vLook = uLook[l]; vDeep = uDeep[l];
  vWorld = spin(vTurn, position * s) + at.xyz;
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.);
  if (s < .001 || (at.w < 0. && abs(aFace.w) < .5)) gl_Position = vec4(2., 2., 2., 1.);
}`;

export const logoFragment = /* glsl */ `${COMMON}
varying vec4 vFace, vTurn, vLook;
varying vec2 vFlat;
varying vec3 vWorld;
varying float vDeep;
${MATTER}
${COAT}
vec3 spin(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void main() {
  vec3 n;
  float side = vFace.w;
  if (abs(side) < .5) n = vec3(vFace.xy, 0.);
  else {
    vec2 swell = vFlat * .16 + .035 * sin(vFlat.yx * 5. + uTime * .3);
    n = normalize(vec3(swell - vFace.xy / sqrt(max(vFace.z, 1e-4)), sign(side)));
  }
  vec3 N = normalize(spin(normalize(vTurn), n)), V = normalize(cameraPosition - vWorld);
  if (dot(N, V) < 0.) N = -N;
  float edge = abs(side) < .5 ? 0. : 1. - smoothstep(0., .5, vFace.z);
  vec3 c = coat(N, V, vLook, vDeep, edge, vWorld);
  gl_FragColor = vec4(uInside > .5 ? c : settle(c), uInside > .5 ? mix(.6, 1., vLook.a) : 1.);
}`;

/** The dog is never broken up: it is one skin that rises out of a drop, with a head that turns on its neck. uSet goes from the drop at 0 to the dog at 1. */
export const dogVertex = /* glsl */ `
precision highp float;
attribute vec2 aCoat;
uniform vec4 uAt[CELLS], uTurn[CELLS], uLook[LOOKS];
uniform float uDeep[LOOKS], uTime, uSet;
uniform vec3 uHead;
varying vec3 vNormal, vWorld, vRest, vTint;
varying float vDeep;
vec3 spin(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
vec3 nod(vec3 v, float w) {
  float a = uHead.z * w, c = cos(a), s = sin(a);
  v = vec3(c * v.x - s * v.y, s * v.x + c * v.y, v.z);
  a = uHead.y * w; c = cos(a); s = sin(a);
  v = vec3(v.x, c * v.y - s * v.z, s * v.y + c * v.z);
  a = uHead.x * w; c = cos(a); s = sin(a);
  return vec3(c * v.x + s * v.z, v.y, c * v.z - s * v.x);
}
void main() {
  float w = smoothstep(-.42, .06, position.y + .3 * position.z);
  vec3 neck = vec3(0., .08, -.1), away = normalize(position + vec3(0., .12, .1));
  vec3 drop = away * (.6 + .05 * sin(away.x * 4. + uTime * 1.7) * sin(away.y * 5. - uTime * 1.3));
  vec3 p = mix(drop, nod(position - neck, w) + neck, uSet), n = normalize(mix(away, nod(normal, w), uSet));
  vRest = position;
  vTint = mix(mix(uLook[0].rgb, uLook[2].rgb, aCoat.y), uLook[1].rgb, aCoat.x);
  vDeep = mix(mix(uDeep[0], uDeep[2], aCoat.y), uDeep[1], aCoat.x) * uSet;
  vNormal = spin(uTurn[0], n);
  vWorld = spin(uTurn[0], p * uAt[0].w) + uAt[0].xyz;
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.);
}`;

export const dogFragment = /* glsl */ `${COMMON}
uniform vec4 uLook[LOOKS];
uniform float uSet;
varying vec3 vNormal, vWorld, vRest, vTint;
varying float vDeep;
${MATTER}
${COAT}
void main() {
  vec3 N = normalize(vNormal), V = normalize(cameraPosition - vWorld), at = vec3(abs(vRest.x), vRest.yz);
  if (dot(N, V) < 0.) N = -N;
  float there = smoothstep(.55, .95, uSet), nose = there * (1. - smoothstep(.98, 1.1, length((at - vec3(0., .145, .82)) / vec3(.092, .062, .066))));
  vec3 e = at - vec3(.156, .318, .318);
  float eye = there * (1. - smoothstep(1., 1.08, length(e / vec3(.057, .048, .054)))), look = length(e.xy - vec2(.003, -.002));
  vec3 iris = mix(vec3(.02, .014, .014), vec3(.34, .15, .05), smoothstep(.02, .03, look) * (1. - smoothstep(.034, .046, look)) * (1. - smoothstep(.004, .03, e.y)));
  float line = there * (1. - smoothstep(1., 1.55, length((e - vec3(.004, .008, 0.)) / vec3(.066, .05, .07)))) * (1. - eye);
  vec4 l = vec4(mix(mix(vTint, uLook[1].rgb, line), uLook[3].rgb, nose), uLook[3].a * nose);
  vec3 c = coat(N, V, vec4(mix(l.rgb, iris, eye), l.a * (1. - eye)), mix(vDeep, 1., max(nose, eye)), 0., vWorld);
  c += eye * (1. - uInside) * 1.2 * pow(clamp(dot(N, normalize(normalize(vec3(-.35, .7, .7)) + V)), 0., 1.), 160.);
  gl_FragColor = vec4(uInside > .5 ? c : settle(c), uInside > .5 ? mix(.6, 1., l.a) : 1.);
}`;
