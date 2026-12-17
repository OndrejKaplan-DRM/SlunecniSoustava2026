// Soustava 200 – pohled zevnitř Slunce (3.1, F-SLU-04). Kamera visí v plynu v hloubce r (1 = povrch, 0 = střed) a shader
// pochoduje po paprsku polem, které se s hloubkou mění: nahoře sloupy vařícího plynu (horký stoupá, chladnější klesá), pod
// 0,713 R klid s jemným přechodem, u středu jen světlo ze všech stran. Z klidné zóny je nad hlavou vidět bouřlivý „strop“.
// Kreslí se do malého cíle (asi třetina rozlišení, plyn je stejně měkký) a zvětší se hladkým filtrem – zvládne to i HD 520.
// Tvary a rychlosti jsou ilustrace, hranice vrstev a přístroje jsou z Modelu S.
import * as THREE from 'three';
import { R_KONV } from './nitro_rez.js';

const QVS = /* glsl */ `varying vec2 vUv; void main(){ vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const KROKU = 46;
/* Obraz: kolem kamery stojí sloupy plynu (horké stoupají, chladnější klesají), dole je zářící hladina (dno vařící vrstvy),
   z klidné zóny pod ní je vidět jako bouřlivý strop. Plochy se hledají krokováním podle odhadu vzdálenosti, mezi nimi září
   mlha: zdola světlo, nahoře tma. */
const OBJEM_FS = /* glsl */ `
precision highp sampler3D;
uniform sampler3D tN; uniform mat3 uM; uniform vec2 uTan; uniform float uR; uniform float uZ; uniform float uT; uniform float uTk; uniform float uK;
varying vec2 vUv;
float hsh(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 hs2(vec2 p){ return vec2(hsh(p), hsh(p + 17.31)); }
/* vrací (vzdálenost k povrchu, výška hrbolů 0–1, druh: 1 horký sloup, −1 chladný, 0 hladina) */
vec3 mapa(vec3 p){
  float zd = (${R_KONV} - uR) * uK;                      // výška dna vařící vrstvy vůči kameře
  vec3 o = vec3(1e3, 0.5, 0.0);
  if (p.z > zd - 3.0 && uR + p.z / uK < 1.02) {
    vec2 g = p.xy / 5.2, gi = floor(g); float bd = 1e3, bi = 0.0; vec2 bc = vec2(0.0); float br = 1.0;
    for (int j = 0; j < 2; j++) for (int i = 0; i < 2; i++) { vec2 c = gi + vec2(float(i), float(j)) + floor(fract(g) - 0.5) + 0.0; vec2 h = hs2(c);
      vec2 q = (c + 0.22 + 0.56 * h) * 5.2; float lq = length(q); if (lq < 3.1) q *= 3.1 / max(lq, 0.2);       // kolem kamery volno
      q += 0.55 * vec2(sin(p.z * 0.31 + h.x * 6.28 + uTk * 0.12), cos(p.z * 0.27 + h.y * 6.28 - uTk * 0.10));
      float r = 0.62 + 0.75 * h.y, d = length(p.xy - q) - r; if (d < bd) { bd = d; bi = h.x; bc = q; br = r; } }
    float sm = bi > 0.36 ? 1.0 : -1.0; vec3 w = vec3(p.xy, p.z + uZ - sm * uTk * (sm > 0.0 ? 0.95 : 1.15));
    if (bd < 2.6) { float n = texture(tN, w * vec3(0.115, 0.115, 0.088)).g * 0.62 + texture(tN, w * vec3(0.30, 0.30, 0.23) + 0.31).g * 0.38; o = vec3(bd - (n - 0.18) * 1.75 * (sm > 0.0 ? 1.0 : 0.8), n, sm); }
    else o = vec3(bd - 1.15, 0.5, sm);
    /* dno: z vršku (kamera nad ním) zářící hladina, zespodu strop */
    float n2 = texture(tN, vec3(p.xy * 0.060, uTk * 0.012)).g * 0.65 + texture(tN, vec3(p.xy * 0.17 + 0.4, uTk * 0.030)).g * 0.35;
    float dd = (p.z - zd) + (uR > ${R_KONV} ? -(n2 - 0.5) * 1.1 : (n2 - 0.30) * 2.3); dd = uR > ${R_KONV} ? dd : -dd;
    if (dd < o.x) o = vec3(dd, n2, 0.0);
  } else if (p.z < zd) { float n2 = texture(tN, vec3(p.xy * 0.060, uTk * 0.012)).g * 0.65 + texture(tN, vec3(p.xy * 0.17 + 0.4, uTk * 0.030)).g * 0.35;
    if (uR <= ${R_KONV}) o = vec3((zd - p.z) - (n2 - 0.30) * 2.3, n2, 0.0); }
  return o;
}
void main(){
  vec3 d = normalize(uM * vec3((vUv * 2.0 - 1.0) * uTan, -1.0));
  float hl = clamp((1.0 - uR) / (1.0 - ${R_KONV}), 0.0, 1.0), nad = smoothstep(${R_KONV} - 0.002, ${R_KONV} + 0.002, uR), u = clamp(uR / ${R_KONV}, 0.0, 1.0), jad = 1.0 - smoothstep(0.02, 0.36, uR);
  /* barva mlhy podle směru: zdola světlo */
  vec3 nahoru = mix(vec3(0.030, 0.0035, 0.0005), vec3(0.17, 0.030, 0.003), hl), dolu = mix(vec3(0.46, 0.105, 0.010), vec3(1.55, 0.66, 0.135), hl);
  vec3 klidN = mix(vec3(0.80, 0.34, 0.075), vec3(0.20, 0.040, 0.0038), pow(u, 0.9)), klidD = mix(vec3(1.9, 0.98, 0.29), vec3(0.50, 0.135, 0.015), pow(u, 0.9));
  float k = 0.5 - 0.5 * d.z; vec3 ml = mix(mix(klidN, klidD, k * k), mix(nahoru, dolu, pow(k, 1.6)), nad); ml = mix(ml, vec3(8.0, 7.0, 5.2), jad * jad);
  float hu = mix(0.055, 0.115, nad) + 0.5 * jad;
  float t = 0.25 + hsh(gl_FragCoord.xy + fract(uT) * 61.0) * 0.18, tr = 1.0; vec3 col = vec3(0.0), h = vec3(1e3); bool zas = false;
  if (uR > 0.52) for (int i = 0; i < ${KROKU}; i++) { h = mapa(d * t); if (h.x < 0.012 * t) { zas = true; break; } t += max(0.035, h.x * 0.62); if (t > 34.0) break; }
  if (zas) {
    vec3 p = d * t; vec2 e = vec2(0.05 + 0.012 * t, 0.0);
    vec3 n = normalize(vec3(mapa(p + e.xyy).x, mapa(p + e.yxy).x, mapa(p + e.yyx).x) - h.x);
    float js = texture(tN, vec3(p.xy, p.z + uZ - h.z * uTk * 1.0) * 0.82).g, v = clamp(h.y * 0.80 + js * 0.28, 0.0, 1.0), sv = 1.0 - smoothstep(0.30, 0.66, v), zd2 = max(0.0, -n.z), hr = max(0.0, dot(n, -d));
    vec3 c;
    if (h.z > 0.5) c = mix(vec3(0.22, 0.030, 0.0025), mix(vec3(1.5, 0.46, 0.055), vec3(3.4, 1.9, 0.55), hl), sv * sv) + dolu * zd2 * 0.50 + vec3(0.9, 0.28, 0.03) * pow(1.0 - hr, 3.0) * 0.35;   // horký: rozžhavené rýhy
    else if (h.z < -0.5) c = mix(vec3(0.018, 0.0016, 0.0003), vec3(0.30, 0.045, 0.004), sv * sv) + dolu * zd2 * 0.34;                                              // chladný: tmavý, jen podsvícený
    else if (uR > ${R_KONV}) c = mix(vec3(0.95, 0.30, 0.035), vec3(3.0, 1.65, 0.46), sv) * (0.75 + 0.5 * hr);                                                        // hladina shora
    else c = mix(vec3(0.060, 0.0075, 0.0008), vec3(1.15, 0.34, 0.038), smoothstep(0.62, 0.30, h.y)) * (0.55 + 0.9 * zd2) + vec3(1.9, 0.72, 0.11) * sv * sv * 0.55;  // strop zespodu
    float f = exp(-hu * t); col = mix(ml, c, f);
  } else col = ml;
  /* klid: sotva znatelné chvění světla */
  if (nad < 1.0) { float n = texture(tN, d * 0.21 + vec3(0.0, 0.0, uTk * 0.004 + uZ * 0.012)).r; col *= 1.0 + (n - 0.5) * 0.36 * (1.0 - nad) * (1.0 - 0.8 * jad); }
  gl_FragColor = vec4(col, 1.0);
}`;
const SLOZ_FS = /* glsl */ `
uniform sampler2D tA; uniform vec2 uPx; uniform float uExp; uniform float uBl; uniform float uT; uniform float uTma; uniform vec3 uTmaC;
varying vec2 vUv;
float hsh(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec4 bik(vec2 uv){ /* hladké zvětšení: kubický B-spline čtyřmi dotazy */
  vec2 st = uv / uPx - 0.5, f = fract(st), i = floor(st), f2 = f * f, f3 = f2 * f;
  vec2 w0 = (1.0 - f) * (1.0 - f) * (1.0 - f) / 6.0, w1 = (4.0 - 6.0 * f2 + 3.0 * f3) / 6.0, w2 = (1.0 + 3.0 * f + 3.0 * f2 - 3.0 * f3) / 6.0, w3 = f3 / 6.0;
  vec2 g0 = w0 + w1, g1 = w2 + w3, h0 = (i - 0.5 + w1 / g0) * uPx, h1 = (i + 1.5 + w3 / g1) * uPx;
  return (texture2D(tA, h0) * g0.x + texture2D(tA, vec2(h1.x, h0.y)) * g1.x) * g0.y + (texture2D(tA, vec2(h0.x, h1.y)) * g0.x + texture2D(tA, h1) * g1.x) * g1.y; }
void main(){
  vec3 c = bik(vUv).rgb; vec2 q = vUv - 0.5; float v = 1.0 - dot(q, q) * 0.55;
  c = 1.0 - exp(-c * uExp * v); c = mix(c, uTmaC, uTma); c = mix(c, vec3(1.0, 0.965, 0.88), uBl);
  c = pow(max(c, 0.0), vec3(1.0 / 2.2)) + (hsh(gl_FragCoord.xy + fract(uT) * 91.0) - 0.5) / 160.0;
  gl_FragColor = vec4(c, 1.0);
}`;

/* dlaždicový 3D šum 64³: R = hladký šum ve třech oktávách, G = oblé „kupy“ (obrácený Worleyho šum); po plátcích, ať neškube */
function* sumGen(n = 64) {
  const D = new Uint8Array(n * n * n * 2);
  let sd = 1234567;
  const rnd = () => ((sd = (Math.imul(sd, 1103515245) + 12345) & 0x7fffffff), sd / 0x7fffffff);
  const mriz = (p) => {
    const a = new Float32Array(p * p * p);
    for (let i = 0; i < a.length; i++) a[i] = rnd();
    return a;
  };
  const O = [
    [4, 0.56, mriz(4)],
    [9, 0.28, mriz(9)],
    [18, 0.16, mriz(18)],
  ];
  const W = [
    [5, 0.65],
    [11, 0.35],
  ].map(([p, w]) => {
    const b = new Float32Array(p * p * p * 3);
    for (let i = 0; i < b.length; i++) b[i] = rnd();
    return [p, w, b];
  });
  const sm = (t) => t * t * (3 - 2 * t);
  for (let z = 0; z < n; z++) {
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        let v = 0;
        for (const [p, w, g] of O) {
          const fx = (x / n) * p,
            fy = (y / n) * p,
            fz = (z / n) * p,
            ix = fx | 0,
            iy = fy | 0,
            iz = fz | 0,
            ux = sm(fx - ix),
            uy = sm(fy - iy),
            uz = sm(fz - iz),
            jx = (ix + 1) % p,
            jy = (iy + 1) % p,
            jz = (iz + 1) % p,
            G = (a, b, c) => g[a + p * (b + p * c)];
          const l = (a, b, u) => a + (b - a) * u;
          v +=
            w *
            l(
              l(l(G(ix, iy, iz), G(jx, iy, iz), ux), l(G(ix, jy, iz), G(jx, jy, iz), ux), uy),
              l(l(G(ix, iy, jz), G(jx, iy, jz), ux), l(G(ix, jy, jz), G(jx, jy, jz), ux), uy),
              uz
            );
        }
        let k = 0;
        for (const [p, w, b] of W) {
          const fx = (x / n) * p,
            fy = (y / n) * p,
            fz = (z / n) * p,
            ix = fx | 0,
            iy = fy | 0,
            iz = fz | 0;
          let d = 9;
          for (let c = -1; c <= 1; c++)
            for (let bb = -1; bb <= 1; bb++)
              for (let a = -1; a <= 1; a++) {
                const qx = (ix + a + p) % p,
                  qy = (iy + bb + p) % p,
                  qz = (iz + c + p) % p,
                  o = 3 * (qx + p * (qy + p * qz)),
                  dx = ix + a + b[o] - fx,
                  dy = iy + bb + b[o + 1] - fy,
                  dz = iz + c + b[o + 2] - fz,
                  e = dx * dx + dy * dy + dz * dz;
                if (e < d) d = e;
              }
          k += w * Math.max(0, 1 - Math.sqrt(d) * 0.95);
        }
        const o = 2 * (x + n * (y + n * z));
        D[o] = Math.round(255 * Math.min(1, Math.max(0, v)));
        D[o + 1] = Math.round(255 * Math.min(1, Math.max(0, k * 0.72 + v * 0.28)));
      }
    if (z % 2) yield null;
  }
  return D;
}

export function createObjem(renderer) {
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
    tri = new THREE.BufferGeometry();
  tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const U = {
      tN: { value: null },
      uM: { value: new THREE.Matrix3() },
      uTan: { value: new THREE.Vector2(1, 1) },
      uR: { value: 1 },
      uZ: { value: 0 },
      uT: { value: 0 },
      uTk: { value: 0 },
      uK: { value: 40 },
    },
    V = {
      tA: { value: null },
      uPx: { value: new THREE.Vector2(1, 1) },
      uExp: { value: 1 },
      uBl: { value: 0 },
      uT: { value: 0 },
      uTma: { value: 0 },
      uTmaC: { value: new THREE.Vector3(0.004, 0.005, 0.014) },
    };
  const scena = (fs, u) => {
    const s = new THREE.Scene(),
      m = new THREE.Mesh(tri, new THREE.ShaderMaterial({ uniforms: u, vertexShader: QVS, fragmentShader: fs, depthTest: false, depthWrite: false }));
    m.frustumCulled = false;
    s.add(m);
    return s;
  };
  const s1 = scena(OBJEM_FS, U),
    s2 = scena(SLOZ_FS, V);
  let rt = null,
    gen = null,
    hotovo = null;
  const O = { U, V, pripraveno: false };
  /* příprava šumu po kouscích (asi 0,3 s čisté práce); volá se při startu příběhu nebo otevření nástroje */
  O.krokPripravy = (ms = 5) => {
    if (O.pripraveno) return true;
    gen = gen || sumGen();
    const t0 = performance.now();
    do {
      const x = gen.next();
      if (x.done) {
        const t = new THREE.Data3DTexture(x.value, 64, 64, 64);
        t.format = THREE.RGFormat;
        t.type = THREE.UnsignedByteType;
        t.minFilter = t.magFilter = THREE.LinearFilter;
        t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping;
        t.unpackAlignment = 1;
        t.needsUpdate = true;
        U.tN.value = t;
        O.pripraveno = true;
        gen = null;
        if (hotovo) hotovo();
        return true;
      }
    } while (performance.now() - t0 < ms);
    return false;
  };
  O.kresli = (W, H, kval) => {
    while (!O.pripraveno) O.krokPripravy(50);
    const pr = renderer.getPixelRatio(),
      k = (kval >= 2 ? 0.42 : kval === 1 ? 0.34 : 0.26) * Math.min(1, pr),
      w = Math.max(64, Math.round(W * k)),
      h = Math.max(48, Math.round(H * k));
    if (!rt || rt.width !== w || rt.height !== h) {
      if (rt) rt.dispose();
      rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
      V.tA.value = rt.texture;
      V.uPx.value.set(1 / w, 1 / h);
    }
    const ac = renderer.autoClear;
    renderer.setRenderTarget(rt);
    renderer.render(s1, cam);
    renderer.setRenderTarget(null);
    renderer.autoClear = ac;
    renderer.render(s2, cam);
  };
  O.zahod = () => {
    if (rt) rt.dispose();
    rt = null;
  };
  return O;
}
