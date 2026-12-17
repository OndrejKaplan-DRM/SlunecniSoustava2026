// Soustava 200 – ztracené světlo (3.1, F-SLU-05): náhodná procházka světla jako zlatá nit v prostoru kolem kamery.
// Kroky mají náhodný směr a exponenciálně rozdělenou délku (tak světlo v plynu skutečně skáče; střední krok v zářivé zóně
// je asi milimetr). Procházka je v každém měřítku stejně zamotaná, proto se při „tisíc, milion, miliarda“ jen oddálí
// a naváže další – posun roste s odmocninou počtu skoků.
import * as THREE from 'three';

const VS = /* glsl */ `
attribute vec3 a; attribute vec3 b; attribute float k;
uniform vec2 uRes; uniform float uPocet; uniform float uTl; uniform float uMer; uniform vec3 uStred;
varying float vS; varying float vK; varying float vU;
void main(){
  vec3 A = (a - uStred) * uMer + uStred, B = (b - uStred) * uMer + uStred;
  vec4 pa = projectionMatrix * viewMatrix * vec4(A, 1.0), pb = projectionMatrix * viewMatrix * vec4(B, 1.0);
  if (k > uPocet || pa.w < 0.05 || pb.w < 0.05) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  float f = min(1.0, uPocet - k); pb = mix(pa, pb, f);
  vec2 sa = pa.xy / pa.w * uRes, sb = pb.xy / pb.w * uRes, d = sb - sa; float l = max(length(d), 1e-3); d /= l; vec2 n = vec2(-d.y, d.x);
  float w = uTl * (0.75 + 2.2 / max(pa.w, 0.8)); vec4 p = position.x < 0.5 ? pa : pb; vec2 s = (position.x < 0.5 ? sa - d * w : sb + d * w) + n * position.y * w;
  gl_Position = vec4(s / uRes * p.w, p.z, p.w); vS = position.y; vK = k; vU = 1.0;
}`;
const FS = /* glsl */ `
uniform float uPocet; uniform float uSila; uniform vec3 uBarva; uniform float uOcas; uniform float uInk; varying float vS; varying float vK; varying float vU;
void main(){ float e = abs(vS), st = (uPocet - vK), a = exp(-e * e * 30.0) + 0.20 * exp(-e * e * 5.0);
  float hlava = exp(-st * 0.045), z = mix(0.30, 1.0, hlava) * smoothstep(uOcas, uOcas * 0.75, st);
  /* uInk: v bílém světle jádra by sčítaná zlatá nebyla vidět → krycí tmavší zlatá (míchání s předem vynásobenou alfou) */
  vec3 c = mix(uBarva, vec3(1.0, 0.98, 0.90), hlava * 0.8); c = mix(c, mix(vec3(0.74, 0.32, 0.02), vec3(0.90, 0.46, 0.03), hlava), uInk); float s = a * z * uSila; gl_FragColor = vec4(c * min(s, mix(9.0, 1.0, uInk)), min(1.0, s) * uInk); }`;
const VS_H = /* glsl */ `uniform vec3 uP; uniform vec2 uRes; uniform float uV; varying vec2 vQ;
void main(){ vQ = position.xy; vec4 p = projectionMatrix * viewMatrix * vec4(uP, 1.0); p.xy += position.xy * uV / uRes * p.w; gl_Position = p.w < 0.05 ? vec4(2.0) : p; }`;
const FS_H = /* glsl */ `varying vec2 vQ; uniform float uSila; uniform float uT; uniform float uInk;
void main(){ float r = length(vQ); if (r > 1.0) discard; float a = exp(-r * r * 60.0) * 2.0 + 0.42 * exp(-r * r * 9.0); float an = atan(vQ.y, vQ.x);
  a += 0.22 * pow(abs(cos(an * 2.0 + 0.4)), 22.0) * exp(-r * 4.2); float s = a * (1.0 - r) * uSila; gl_FragColor = vec4(mix(vec3(1.0, 0.93, 0.74) * s, mix(vec3(0.94, 0.48, 0.02), vec3(1.0, 0.93, 0.66), exp(-r * r * 90.0)) * min(1.0, s * 1.5), uInk), min(1.0, s * 1.5) * uInk); }`;

export function createNit(N = 5200) {
  const scena = new THREE.Scene(),
    g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const A = new Float32Array(N * 3),
    Bb = new Float32Array(N * 3),
    Kk = new Float32Array(N);
  for (let i = 0; i < N; i++) Kk[i] = i;
  const aA = new THREE.InstancedBufferAttribute(A, 3),
    aB = new THREE.InstancedBufferAttribute(Bb, 3);
  g.setAttribute('a', aA);
  g.setAttribute('b', aB);
  g.setAttribute('k', new THREE.InstancedBufferAttribute(Kk, 1));
  g.instanceCount = N;
  const U = {
      uRes: { value: new THREE.Vector2(1, 1) },
      uPocet: { value: 0 },
      uTl: { value: 5 },
      uMer: { value: 1 },
      uStred: { value: new THREE.Vector3() },
      uSila: { value: 0 },
      uOcas: { value: 1e9 },
      uBarva: { value: new THREE.Vector3(1.0, 0.72, 0.26) },
      uInk: { value: 0 },
    },
    UH = {
      uP: { value: new THREE.Vector3() },
      uRes: U.uRes,
      uV: { value: 46 },
      uSila: U.uSila,
      uInk: U.uInk,
      uT: { value: 0 },
    };
  const spol = {
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
  };
  const m = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial(Object.assign({ uniforms: U, vertexShader: VS, fragmentShader: FS }, spol))
    ),
    h = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial(Object.assign({ uniforms: UH, vertexShader: VS_H, fragmentShader: FS_H }, spol))
    );
  m.frustumCulled = h.frustumCulled = false;
  scena.add(m, h);
  const T = {
    on: false,
    n: 0,
    pos: new THREE.Vector3(),
    rych: 0,
    cil: 0,
    sila: 0,
    krok: 0.5,
    dos: 0,
    tah: 0.02,
    stred: new THREE.Vector3(0, 0, 0),
    skoku: 0,
    mer: 1,
    merCil: 1,
    prac: 0,
  };
  let sd = 20261217;
  const rnd = () => ((sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0), sd / 4294967296);
  function krok(smer, delka) {
    if (T.n >= N) {
      /* plno: zapomenout nejstarší polovinu */
      const p = N >> 1;
      A.copyWithin(0, p * 3);
      Bb.copyWithin(0, p * 3);
      T.n -= p;
      U.uPocet.value -= p;
    }
    let x, y, z;
    if (smer) [x, y, z] = smer;
    else {
      const c = 2 * rnd() - 1,
        f = 2 * Math.PI * rnd(),
        s = Math.sqrt(1 - c * c);
      x = s * Math.cos(f);
      y = s * Math.sin(f);
      z = c;
    }
    const l = delka || -Math.log(1 - rnd() * 0.985) * T.krok,
      p = T.pos,
      i = T.n * 3;
    A[i] = p.x;
    A[i + 1] = p.y;
    A[i + 2] = p.z;
    /* slabý tah ke středu záběru, ať nit neuteče z obrazu (jen kreslení, ne fyzika) */
    p.x += x * l + (T.stred.x - p.x) * T.tah;
    p.y += y * l + (T.stred.y - p.y) * T.tah;
    p.z += z * l + (T.stred.z - p.z) * T.tah;
    Bb[i] = p.x;
    Bb[i + 1] = p.y;
    Bb[i + 2] = p.z;
    T.n++;
    T.skoku++;
    aA.needsUpdate = aB.needsUpdate = true;
  }
  return {
    /* začít procházku v bodě před kamerou; krokuZaS = rychlost */
    zacni(stred, krokuZaS = 14, opt = {}) {
      T.on = true;
      T.n = 0;
      T.skoku = 0;
      T.cil = 1;
      T.stred.copy(stred);
      T.pos.copy(stred);
      T.rych = krokuZaS;
      T.krok = opt.krok || 0.5;
      T.tah = opt.tah === undefined ? 0.012 : opt.tah;
      T.prac = 0;
      T.sam = T.dos = 0;
      U.uPocet.value = 0;
      U.uStred.value.copy(stred);
      U.uOcas.value = opt.ocas || 1e9;
      U.uMer.value = T.mer = T.merCil = 1;
    },
    rychlost(v) {
      T.rych = v;
    },
    /* skok zvoleným směrem (hra) a pak pár náhodných odskoků */
    strc(smer, delka = 0.9, odrazu = 4) {
      krok(smer, delka);
      for (let i = 0; i < odrazu; i++) krok();
    },
    meritko(v) {
      T.sam = 0;
      T.merCil = v;
    },
    /* držet klubko v poloměru r (jednotky scény) */
    vejdi(r) {
      T.sam = r;
    },
    zhasni() {
      T.cil = 0;
    },
    vypni() {
      T.on = false;
      T.sila = 0;
      T.cil = 0;
    },
    viditelna: () => T.on && (T.sila > 0.01 || T.cil > 0),
    zahrej: (renderer) => renderer.compile(scena, new THREE.PerspectiveCamera()),
    stav: () => ({ skoku: T.skoku, posun: T.pos.distanceTo(T.stred) / T.krok, n: T.n }),
    hlava: () => UH.uP.value,
    /* 0 = září v tmavším plynu, 1 = kreslí se tmavší zlatou do bílého světla */
    ink(v) {
      U.uInk.value = v;
    },
    kresli(renderer, kam, W, H, dt, now) {
      T.sila += (T.cil - T.sila) * Math.min(1, dt * 2.2);
      if (T.cil === 0 && T.sila < 0.01) T.on = false;
      T.prac += T.rych * dt;
      let max = 60;
      while (T.prac >= 1 && max--) {
        krok();
        T.prac--;
      }
      T.prac = Math.min(T.prac, 3);
      /* rychlé bloudění: oddalovat tak, aby se klubko (roste s odmocninou počtu skoků) pořád vešlo do obrazu */
      const dd = T.pos.distanceTo(T.stred);
      T.dos = Math.max(T.dos * (1 - 0.15 * dt), dd);
      if (T.sam) T.merCil = Math.min(1, T.sam / Math.max(1e-3, T.dos));
      /* kreslený konec dobíhá plynule za spočítaným */
      const d = T.n - U.uPocet.value;
      U.uPocet.value += Math.min(d, Math.max(T.rych * dt, d * Math.min(1, dt * 7)));
      T.mer += (T.merCil - T.mer) * Math.min(1, dt * 1.4);
      U.uMer.value = T.mer;
      U.uRes.value.set(W / 2, H / 2);
      U.uTl.value = 5.2 * Math.max(0.5, Math.sqrt(T.mer)) * (H / 720);
      U.uSila.value = T.sila;
      const q = Math.max(0, Math.min(T.n - 1, Math.floor(U.uPocet.value))),
        f = Math.min(1, U.uPocet.value - q),
        i = q * 3,
        p = UH.uP.value;
      if (T.n)
        p.set(A[i] + (Bb[i] - A[i]) * f, A[i + 1] + (Bb[i + 1] - A[i + 1]) * f, A[i + 2] + (Bb[i + 2] - A[i + 2]) * f)
          .sub(U.uStred.value)
          .multiplyScalar(T.mer)
          .add(U.uStred.value);
      else p.copy(T.stred);
      UH.uV.value = 44 + 6 * Math.sin(now * 0.006);
      renderer.render(scena, kam);
    },
  };
}
