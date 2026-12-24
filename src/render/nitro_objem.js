// Soustava 200 – pohled zevnitř Slunce (3.1, F-SLU-04; 3.2 vroucí vrstva ve 3D). Kamera visí v plynu v hloubce r (1 = povrch,
// 0 = střed). Ve vařící vrstvě prochází paprsek spočítaným 3D prouděním (nitro_proud.js createVaric, tools/data/konvekce/): horký
// plyn svítí a stoupá, chladnější stíní a klesá, mezi nimi je vidět dál. Dole je zářící dno, nahoře temný povrch zespodu;
// pod 0,713 R klid, jen jiskření, a nad hlavou bouřlivý „strop“; u středu světlo ze všech stran. Obraz se kreslí v menším
// rozlišení a zvětší hladkým filtrem. Tvary a rychlosti jsou ilustrace, hranice vrstev a přístroje jsou z Modelu S.
// Slepé uličky: objem ze šumu (měkká mlha beze tvarů), plochy sloupů ze šumu (skály), válcové závěsy s 2D prouděním (žížaly).
import * as THREE from 'three';
import { R_KONV } from './nitro_rez.js';

const QVS = /* glsl */ `varying vec2 vUv; void main(){ vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const OBJEM_FS = /* glsl */ `
precision highp sampler3D;
uniform sampler3D tN; uniform mat3 uM; uniform vec2 uTan; uniform float uR; uniform float uZ; uniform float uT; uniform float uTk; uniform sampler3D tV; uniform vec2 uPos; uniform int uKr; uniform float uDt;
varying vec2 vUv;
float hsh(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
const float RK = ${R_KONV};
float V(vec3 p){ return textureLod(tV, vec3(p.xy * 0.25, clamp(p.z, 0.0, 1.0) * 0.984 + 0.008), 0.0).r - 0.502; }
/* pohyb bez dalších dat: vzorek se posouvá po proudu ve dvou fázích, které se střídají – horký plyn stoupá, chladný klesá */
float VT(vec3 p){ float a = fract(uTk * 0.10), b = fract(uTk * 0.10 + 0.5), r = textureLod(tV, vec3(p.xy * 0.25, clamp(p.z, 0.0, 1.0) * 0.984 + 0.008), 3.0).r - 0.502; vec3 v = vec3(0.0, 0.0, clamp(r * 3.2, -1.0, 1.0) * 0.34); return mix(V(p - v * (a - 0.5)), V(p - v * (b - 0.5)), abs(a * 2.0 - 1.0)); }
void main(){
  vec3 d = normalize(uM * vec3((vUv * 2.0 - 1.0) * uTan, -1.0));
  float vc = (uR - RK) / (1.0 - RK), nad = smoothstep(-0.006, 0.006, vc), u0 = clamp(uR / RK, 0.0, 1.0), jad = 1.0 - smoothstep(0.02, 0.36, uR), hl = clamp(1.0 - vc, 0.0, 1.0);
  float k = 0.5 - 0.5 * d.z, lr = max(length(d.xy), 1e-3);
  /* záře plynu podle směru: zdola světlo */
  vec3 nahoru = mix(vec3(0.012, 0.0012, 0.0002), vec3(0.055, 0.0075, 0.0007), hl), dolu = mix(vec3(0.26, 0.034, 0.0026), vec3(0.50, 0.095, 0.0085), hl);
  vec3 klidN = mix(vec3(0.95, 0.29, 0.042), vec3(0.115, 0.0135, 0.0010), pow(u0, 0.85)), klidD = mix(vec3(2.4, 1.02, 0.22), vec3(0.42, 0.066, 0.0050), pow(u0, 0.85));
  vec3 vari = mix(nahoru, dolu, pow(k, 1.7)), klid = mix(klidN, klidD, k * k), col;
  if (vc > -0.02) { col = vari;
    /* dno a povrch zespodu */
    if (d.z < 0.0) { float t = max(vc, 0.02) / -d.z; vec2 p = d.xy * t; float n = texture(tN, vec3(p * 0.42, uTk * 0.020)).g, m = texture(tN, vec3(p * 1.15 + 0.3, uTk * 0.045)).g;
      float b = 1.0 - smoothstep(0.30, 0.74, n * 0.62 + m * 0.38); col = mix(col, mix(vec3(0.24, 0.022, 0.0012), vec3(3.0, 1.02, 0.12), b * b * b), exp(-0.38 * t)); }
    else { float t = max(1.0 - vc, 0.01) / max(d.z, 1e-3); vec2 p = d.xy * t; float n = texture(tN, vec3(p * 1.5, uTk * 0.03)).g, m = texture(tN, vec3(p * 4.1, uTk * 0.05)).g;
      col = mix(col, mix(vec3(0.010, 0.0009, 0.0001), vec3(0.36, 0.062, 0.0055), smoothstep(0.40, 0.66, n * 0.6 + m * 0.4)), exp(-0.50 * t)); }
    /* vroucí plyn: paprsek jde spočítaným prouděním (3D), horké proudy svítí, chladné stíní, mezi nimi je opar */
    float tB = d.z < 0.0 ? max(vc, 0.02) / max(-d.z, 1e-3) : max(1.0 - vc, 0.01) / max(d.z, 1e-3), t = 0.03 + 0.035 * hsh(gl_FragCoord.xy + fract(uT) * 17.0), pr = 1.0; vec3 C = vec3(0.0);
    vec3 opar = mix(vec3(0.030, 0.0028, 0.0002), vec3(0.34, 0.044, 0.0024), pow(k, 1.7));
    for (int i = 0; i < 64; i++) { if (i >= uKr || t > tB || pr < 0.02) break; float dt = max(0.022, uDt * t); vec3 p = vec3(uPos + d.xy * t, vc + d.z * t);
      float q = VT(p), aq = abs(q); if (aq > 0.03 && t < 2.4) q += (texture(tN, p * 1.9).r - 0.5) * 0.30 * smoothstep(0.03, 0.2, aq) * smoothstep(2.4, 0.8, t);
      float ho = smoothstep(0.15, 0.40, q), ch = smoothstep(0.13, 0.38, -q), s = 0.20 + 6.5 * ho + 6.0 * ch, f = exp(-0.42 * t);
      /* horký proud: červený okraj, oranžové tělo, žluté jádro; strana odvrácená od jádra je tmavší */
      vec3 hc = mix(mix(vec3(0.42, 0.030, 0.0015), vec3(1.35, 0.24, 0.012), smoothstep(0.14, 0.30, q)), vec3(4.6, 1.95, 0.30), smoothstep(0.28, 0.48, q));
      if (ho > 0.02) hc *= (0.55 + 0.9 * smoothstep(-0.10, 0.16, V(p + d * 0.05) - q)) * (1.30 - 0.55 * p.z);
      vec3 cc = mix(vec3(0.050, 0.0060, 0.0005), vec3(0.008, 0.0007, 0.0001), smoothstep(0.08, 0.34, -q));
      if (ch > 0.02) cc += vec3(0.55, 0.10, 0.008) * smoothstep(0.0, 0.22, V(p - vec3(0.0, 0.0, 0.05)) - q) * pow(1.0 - clamp(p.z, 0.0, 1.0), 1.3);   // zespodu na chladný proud dopadá světlo dna
      vec3 E = mix(opar, (hc * 6.5 * ho + cc * 6.0 * ch + opar * 0.20) / s, f); float al = 1.0 - exp(-s * dt); C += pr * al * E; pr *= 1.0 - al; t += dt; }
    col = C + pr * col;
  } else col = klid;
  if (vc < 0.0) { /* klidná zóna: strop z bouře nad hlavou mizí v záři, čím hlouběji jsme */
    col = klid; if (d.z > 0.0) { float t = -vc / max(d.z, 1e-3); vec2 p = d.xy * t; float n = texture(tN, vec3(p * 0.50, uTk * 0.016)).g, m = texture(tN, vec3(p * 1.5 + 0.4, uTk * 0.040)).g, b = n * 0.64 + m * 0.36;
      vec3 s = mix(vec3(0.030, 0.0030, 0.0003), vec3(0.62, 0.105, 0.0080), smoothstep(0.60, 0.42, b)); s = mix(s, vec3(2.4, 0.90, 0.14), smoothstep(0.40, 0.24, b)); col = mix(col, s, exp(-1.15 * t)); }
    float n = texture(tN, d * 0.23 + vec3(0.0, 0.0, uTk * 0.005 + uZ * 0.012)).r; col *= 1.0 + (n - 0.5) * 0.40 * (1.0 - 0.8 * jad); }
  col = mix(col, vec3(9.5, 8.0, 5.0) * (0.75 + 0.5 * k), jad * jad);
  gl_FragColor = vec4(col, 1.0);
}`;
/* jiskry kolem kamery: v klidu body, při ponoru čárky – bez nich není v rovnoměrné záři poznat pohyb */
const JIS_VS = /* glsl */ `
attribute vec4 aP; uniform float uZ; uniform float uVz; uniform float uT; varying vec2 vQ; varying float vA;
void main(){ const float B = 22.0; vec3 p = (fract(aP.xyz + vec3(0.0, 0.0, -uZ / B)) - 0.5) * B; float l = length(p);
  vec3 c = (viewMatrix * vec4(p, 1.0)).xyz, ax = normalize((viewMatrix * vec4(0.0, 0.0, 1.0, 0.0)).xyz); float w = 0.010 + 0.010 * aP.w * aP.w, L = w + min(1.6, abs(uVz) * 0.035);
  vec3 si = normalize(cross(ax, normalize(c))); c += si * position.x * w * 2.2 + ax * position.y * L * 2.2 * (L > w * 1.5 ? 1.0 : 1.0); if (L < w * 1.5) c = (viewMatrix * vec4(p, 1.0)).xyz + vec3(position.xy * w * 2.2, 0.0);
  vQ = position.xy; float tw = pow(max(0.0, sin(uT * (0.7 + 1.9 * aP.w) + aP.x * 60.0)), 6.0); vA = smoothstep(B * 0.5, B * 0.22, l) * smoothstep(0.5, 1.6, l) * mix(tw, 0.75, smoothstep(0.02, 0.2, abs(uVz) * 0.05));
  gl_Position = projectionMatrix * vec4(c, 1.0); }`;
const JIS_FS = /* glsl */ `varying vec2 vQ; varying float vA; uniform float uSila; void main(){ float d = dot(vQ, vQ), a = exp(-d * 7.0) + 0.25 * exp(-d * 2.2); gl_FragColor = vec4(vec3(1.0, 0.86, 0.62) * a * vA * uSila * smoothstep(1.0, 0.6, d), 1.0); }`;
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
  c *= uExp * v; float lu = dot(c, vec3(0.3, 0.55, 0.15)); c = max(vec3(0.0), mix(vec3(lu), c, 1.06)); c = 1.0 - exp(-c); c = mix(c, uTmaC, uTma); c = mix(c, vec3(1.0, 0.965, 0.88), uBl);
  c = pow(max(c, 0.0), vec3(1.0 / 2.2)); c = mix(c, c * c * (3.0 - 2.0 * c), 0.5 * (1.0 - uTma));   // víc rozdílu mezi žárem a stínem
  c += (hsh(gl_FragCoord.xy + fract(uT) * 91.0) - 0.5) / 160.0;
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

export function createObjem(renderer, tV) {
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
    tri = new THREE.BufferGeometry();
  tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const U = {
      tN: { value: null },
      tV: { value: tV },
      uPos: { value: new THREE.Vector2(1.1, 0.7) },
      uKr: { value: 44 },
      uDt: { value: 0.05 },
      uM: { value: new THREE.Matrix3() },
      uTan: { value: new THREE.Vector2(1, 1) },
      uR: { value: 1 },
      uZ: { value: 0 },
      uT: { value: 0 },
      uTk: { value: 0 },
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
      m = new THREE.Mesh(
        tri,
        new THREE.ShaderMaterial({
          uniforms: u,
          vertexShader: QVS,
          fragmentShader: fs,
          depthTest: false,
          depthWrite: false,
        })
      );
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
      k = (kval >= 2 ? 0.6 : kval === 1 ? 0.46 : 0.34) * Math.min(1, pr),
      w = Math.max(64, Math.round(W * k)),
      h = Math.max(48, Math.round(H * k));
    if (!rt || rt.width !== w || rt.height !== h) {
      if (rt) rt.dispose();
      rt = new THREE.WebGLRenderTarget(w, h, {
        type: THREE.HalfFloatType,
        depthBuffer: false,
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
      });
      V.tA.value = rt.texture;
      V.uPx.value.set(1 / w, 1 / h);
    }
    U.uKr.value = kval >= 2 ? 54 : kval === 1 ? 42 : 30;
    U.uDt.value = kval >= 2 ? 0.038 : kval === 1 ? 0.052 : 0.08;
    const ac = renderer.autoClear;
    renderer.setRenderTarget(rt);
    renderer.render(s1, cam);
    renderer.setRenderTarget(null);
    renderer.autoClear = ac;
    renderer.render(s2, cam);
  };
  /* jiskry */
  const JU = { uZ: { value: 0 }, uVz: { value: 0 }, uT: U.uT, uSila: { value: 1 } };
  let js = null;
  O.jiskry = (kamera, z, vz, sila) => {
    if (!js) {
      const g = new THREE.InstancedBufferGeometry(),
        n = 1600,
        a = new Float32Array(n * 4);
      for (let i = 0; i < a.length; i++) a[i] = Math.random();
      g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
      g.setIndex([0, 1, 2, 0, 2, 3]);
      g.setAttribute('aP', new THREE.InstancedBufferAttribute(a, 4));
      g.instanceCount = n;
      const m = new THREE.Mesh(
        g,
        new THREE.ShaderMaterial({
          uniforms: JU,
          vertexShader: JIS_VS,
          fragmentShader: JIS_FS,
          transparent: true,
          depthTest: false,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
        })
      );
      m.frustumCulled = false;
      js = new THREE.Scene();
      js.add(m);
    }
    JU.uZ.value = z;
    JU.uVz.value += (vz - JU.uVz.value) * 0.2;
    JU.uSila.value = sila;
    if (sila > 0.01) renderer.render(js, kamera);
  };
  /* překlad shaderů dopředu: nakreslí se jeden malý snímek do vlastního cíle */
  O.zahrej = () => {
    const c = new THREE.WebGLRenderTarget(16, 9, { type: THREE.HalfFloatType, depthBuffer: false }),
      t0 = renderer.getRenderTarget();
    renderer.setRenderTarget(c);
    renderer.render(s1, cam);
    V.tA.value = c.texture;
    renderer.setRenderTarget(t0);
    renderer.compile(s2, cam);
    V.tA.value = rt ? rt.texture : null;
    c.dispose();
  };
  O.zahod = () => {
    if (rt) rt.dispose();
    rt = null;
  };
  return O;
}
