import * as THREE from "three";

export type Shared = { uNight: { value: number }; uSun: { value: THREE.Color }; uTime: { value: number } };

const vertex = /* glsl */ `
attribute vec4 color;
varying vec2 vUv; varying vec4 vPaint; varying vec3 vN; varying vec3 vView; varying vec3 vTint;
void main() {
  vUv = uv; vPaint = color; vTint = vec3(1.0);
  vec4 p = vec4(position, 1.0); vec3 n = normal;
  #ifdef USE_INSTANCING
    p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
  #endif
  #ifdef USE_INSTANCING_COLOR
    vTint = instanceColor;
  #endif
  vec4 mv = modelViewMatrix * p;
  vN = normalize(normalMatrix * n); vView = -mv.xyz;
  gl_Position = projectionMatrix * mv;
}`;

const fragment = /* glsl */ `
uniform sampler2D uDay; uniform sampler2D uDark; uniform float uNight; uniform float uGain; uniform vec3 uSun; uniform vec3 uTintBase; uniform float uGlow;
varying vec2 vUv; varying vec4 vPaint; varying vec3 vN; varying vec3 vView; varying vec3 vTint;
vec3 lin(vec3 c) { return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
void main() {
  vec3 base = lin(vPaint.rgb);
  #ifdef PAINT
    base = vTint;
  #endif
  vec3 d = texture2D(uDay, vUv).rgb; d = d * d * 2.0 * uSun;
  vec3 n = texture2D(uDark, vUv).rgb; n = n * n * 2.0 * uGain;
  vec3 light = mix(d, n, uNight);
  float rim = pow(1.0 - max(dot(normalize(vN), normalize(vView)), 0.0), 3.0);
  light += rim * mix(vec3(0.10, 0.12, 0.15), vec3(0.035, 0.03, 0.10), uNight);
  vec3 c = base * light;
  c = mix(c, base * 1.08, vPaint.a * mix(0.4, 1.0, uNight));
  c += base * uGlow;
  c = c / (1.0 + max(max(c.r, max(c.g, c.b)) - 0.92, 0.0));
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`;

export function bakedMaterial(shared: Shared, day: THREE.Texture, night: THREE.Texture, gain: number, paint = false) {
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    defines: paint ? { PAINT: "" } : {},
    uniforms: { ...shared, uDay: { value: day }, uDark: { value: night }, uGain: { value: gain }, uTintBase: { value: new THREE.Color(1, 1, 1) }, uGlow: { value: 0 } },
  });
}

/** Printed or lit surfaces: posters dim at night, screens do not. */
export function printMaterial(shared: Shared, map: THREE.Texture, lit: boolean) {
  return new THREE.ShaderMaterial({
    uniforms: { ...shared, uMap: { value: map }, uLit: { value: lit ? 1 : 0 } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap; uniform float uNight; uniform float uLit; varying vec2 vUv;
      void main() {
        vec3 c = texture2D(uMap, vUv).rgb;
        vec3 dim = mix(vec3(0.9), vec3(0.62, 0.55, 0.52), uNight);
        gl_FragColor = vec4(c * mix(dim, vec3(1.0), uLit), 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

/** Window panes: sky by day; at night some flats have the light on (instance colour red channel). */
export function glassMaterial(shared: Shared) {
  return new THREE.ShaderMaterial({
    uniforms: shared as unknown as Record<string, THREE.IUniform>,
    vertexShader: /* glsl */ `
      varying vec3 vP; varying float vLit; varying float vWarm;
      void main() {
        vec4 p = vec4(position, 1.0);
        #ifdef USE_INSTANCING
          p = instanceMatrix * p;
        #endif
        vLit = 0.0; vWarm = 0.0;
        #ifdef USE_INSTANCING_COLOR
          vLit = instanceColor.r; vWarm = instanceColor.g;
        #endif
        vP = p.xyz; gl_Position = projectionMatrix * modelViewMatrix * p;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uNight; varying vec3 vP; varying float vLit; varying float vWarm;
      void main() {
        float band = smoothstep(0.35, 0.36, fract((vP.x * 0.55 + vP.y) * 0.42)) * (1.0 - smoothstep(0.6, 0.61, fract((vP.x * 0.55 + vP.y) * 0.42)));
        vec3 day = mix(vec3(0.23, 0.47, 0.72), vec3(0.45, 0.72, 0.93), fract(vP.y / 3.0)) + band * 0.10;
        vec3 off = vec3(0.022, 0.028, 0.10) + band * 0.02;
        vec3 on = mix(vec3(1.0, 0.62, 0.24), vec3(0.62, 0.52, 1.0), vWarm) * (0.72 + 0.28 * fract(vP.y / 3.0));
        gl_FragColor = vec4(mix(day, mix(off, on, vLit), uNight), 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

const screenVertex = /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

/** The cinema screen: a drawn surf with the SKYT eye as the sun. */
export function surfMaterial(shared: Shared) {
  return new THREE.ShaderMaterial({
    uniforms: shared as unknown as Record<string, THREE.IUniform>,
    vertexShader: screenVertex,
    fragmentShader: /* glsl */ `
      uniform float uTime; varying vec2 vUv;
      float line(float y, float a, float f, float s, float p) { return y - (a * sin(vUv.x * f + uTime * s + p) + a * 0.45 * sin(vUv.x * f * 2.3 - uTime * s * 0.7 + p)); }
      void main() {
        vec2 p = vec2((vUv.x - 0.5) * 2.94, 0.5 - vUv.y);
        float y = 1.0 - vUv.y;
        vec3 c = mix(vec3(0.99, 0.46, 0.30), vec3(0.20, 0.11, 0.55), smoothstep(0.3, 1.0, y));
        vec2 q = p - vec2(0.62, 0.08); float r = length(q);
        float a = atan(q.y, q.x);
        c = mix(c, vec3(1.0, 0.80, 0.42), smoothstep(0.302, 0.296, r));
        float lid = smoothstep(0.0, 0.012, 0.235 + 0.035 * sin(a * 2.0 + uTime * 0.5) - r) * smoothstep(0.0, 0.012, r - 0.155);
        c = mix(c, vec3(1.0), lid * 0.95);
        c = mix(c, vec3(0.115, 0.055, 0.86), smoothstep(0.122, 0.116, r));
        c = mix(c, vec3(1.0), smoothstep(0.036, 0.031, length(q - vec2(-0.04, 0.045))));
        vec3 w[4]; w[0] = vec3(0.16, 0.10, 0.62); w[1] = vec3(0.10, 0.17, 0.80); w[2] = vec3(0.07, 0.42, 0.86); w[3] = vec3(0.42, 0.82, 0.92);
        for (int i = 0; i < 4; i++) {
          float f = float(i);
          float e = line(y, 0.026 + 0.008 * f, 7.0 - f, 0.8 + 0.25 * f, f * 1.7) - (0.44 - 0.105 * f);
          c = mix(c, w[i], smoothstep(0.004, -0.004, e));
          c = mix(c, vec3(1.0), smoothstep(0.012, 0.004, abs(e + 0.012)) * 0.85 * step(0.0, 0.5 - f * 0.0));
        }
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

/** Light from the projector: an additive cone that fades with distance. */
export function beamMaterial(shared: Shared) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: shared as unknown as Record<string, THREE.IUniform>,
    vertexShader: screenVertex,
    fragmentShader: /* glsl */ `
      uniform float uNight; uniform float uTime; varying vec2 vUv;
      void main() {
        float s = 0.5 + 0.5 * sin(vUv.x * 90.0 + uTime * 0.6) * sin(vUv.x * 37.0 - uTime * 0.4);
        float a = (0.16 + 0.14 * uNight) * (0.55 + 0.45 * s) * smoothstep(0.0, 0.9, vUv.y);
        gl_FragColor = vec4(vec3(0.75, 0.68, 1.0) * a, a);
      }`,
  });
}
