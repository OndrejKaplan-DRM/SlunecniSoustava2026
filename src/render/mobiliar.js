// Soustava 200 – věci v ulicích měst a vesnic (3.2): zaparkovaná auta, lavičky, koše a kašna se sloupem. Sítě aut (vlastní návrhy
// bez značek), stavebnice předmětů, lavička a koš jsou z Ondřejova modelu Barrandova (github.com/OndrejKaplan-DRM/Barrandov, MIT).
// Auto má tři podoby: do 20 m podrobnou, do 90 m hrubou, dál jen obrys; přepínají se, když chodec popojde.
import * as THREE from 'three';
import { AS } from '../core/asset.js';
import { FA, LAMPY, zablesk } from './fasady.js';
import AUTA from '../data/auta.js';
import { VOZY } from '../data/vozy.js';

/* látka sítě → barva (lineární), odrazivost při kolmém pohledu, druh (1 lak v barvě vozu, 2 sklo a kov s plným odrazem, 0 matná) */
const LATKY = [
  [0.022, 0.023, 0.025, 0.04, 0],
  [1, 1, 1, 0.05, 1] /* lak */,
  [0.022, 0.023, 0.025, 0.04, 0] /* plast */,
  [0.012, 0.012, 0.013, 0.05, 2] /* leštěný černý plast */,
  [0.016, 0.019, 0.022, 0.06, 2] /* sklo */,
  [0.5, 0.53, 0.56, 0.15, 2] /* světlomet */,
  [0.1, 0.11, 0.115, 0.1, 2],
  [0.6, 0.62, 0.66, 0.05, 2],
  [0.36, 0.012, 0.01, 0.09, 2] /* zadní světlo */,
  [0.7, 0.69, 0.67, 0.09, 0],
  [0.02, 0.02, 0.021, 0.05, 0] /* mřížka */,
  [0.019, 0.019, 0.02, 0.02, 0] /* pneumatika */,
  [0.36, 0.37, 0.385, 0.3, 0] /* ráfek */,
  [0.26, 0.25, 0.24, 0.2, 0],
  [0.76, 0.76, 0.74, 0.04, 0] /* značka */,
  [0.02, 0.07, 0.4, 0.04, 0],
  [0.02, 0.02, 0.02, 0.04, 0],
  [0.45, 0.46, 0.47, 0.6, 2] /* chrom */,
  [0.01, 0.01, 0.01, 0.02, 0] /* podběh */,
];
/* barvy laku podle četnosti na ulici (Barrandov: měřeno na ortofotu) */
const LAKY = [
  [0.72, 0.73, 0.73, 22],
  [0.022, 0.023, 0.026, 20],
  [0.16, 0.165, 0.17, 16],
  [0.42, 0.43, 0.44, 13],
  [0.03, 0.065, 0.17, 10],
  [0.3, 0.02, 0.02, 8],
  [0.07, 0.075, 0.08, 6],
  [0.1, 0.16, 0.24, 3],
  [0.05, 0.11, 0.07, 2],
  [0.24, 0.17, 0.1, 2],
  [0.55, 0.3, 0.05, 1],
];
const lak = (r) => {
  let s = LAKY.reduce((a, b) => a + b[3], 0) * r;
  for (const b of LAKY) if ((s -= b[3]) <= 0) return b;
  return LAKY[0];
};
/* stavebnice: poloha, normála, barva, [odrazivost, druh] */
class Dilna {
  constructor() {
    this.p = [];
    this.n = [];
    this.c = [];
    this.o = [];
    this.i = [];
    this.lat(0.5, 0.5, 0.5);
  }
  lat(r, g, b, odraz = 0.04, druh = 0) {
    this.L = [r, g, b, odraz, druh];
    return this;
  }
  v(x, y, z, nx, ny, nz) {
    this.p.push(x, y, z);
    this.n.push(nx, ny, nz);
    this.c.push(this.L[0], this.L[1], this.L[2]);
    this.o.push(this.L[3], this.L[4]);
    return this.p.length / 3 - 1;
  }
  quad(a, b, c, d) {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      w = [d[0] - a[0], d[1] - a[1], d[2] - a[2]],
      n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]],
      l = Math.hypot(...n) || 1,
      k = [a, b, c, d].map((q) => this.v(...q, n[0] / l, n[1] / l, n[2] / l));
    this.i.push(k[0], k[1], k[2], k[0], k[2], k[3]);
    return this;
  }
  /* kvádr: rozměry a střed spodní stěny */
  box(w, h, d, x = 0, y = 0, z = 0) {
    const a = x - w / 2,
      b = x + w / 2,
      e = y + h,
      f = z - d / 2,
      g = z + d / 2;
    return this.quad([a, y, g], [b, y, g], [b, e, g], [a, e, g])
      .quad([b, y, f], [a, y, f], [a, e, f], [b, e, f])
      .quad([b, y, g], [b, y, f], [b, e, f], [b, e, g])
      .quad([a, y, f], [a, y, g], [a, e, g], [a, e, f])
      .quad([a, e, g], [b, e, g], [b, e, f], [a, e, f]);
  }
  /* rotační těleso z obrysu [poloměr, výška]; hrany = počet stran, ostre = hranol místo oblého */
  profil(b, hrany, ostre, x = 0, z = 0) {
    const kr = (Math.PI * 2) / hrany;
    for (let k = 0; k < hrany; k++) {
      const a0 = k * kr,
        a1 = a0 + kr,
        am = a0 + kr / 2;
      for (let j = 0; j + 1 < b.length; j++) {
        const [r0, y0] = b[j],
          [r1, y1] = b[j + 1],
          s = Math.hypot(y1 - y0, r1 - r0) || 1,
          nr = (y1 - y0) / s,
          ny = (r0 - r1) / s,
          bod = (r, y, a) => {
            const m = ostre ? am : a;
            return this.v(x + r * Math.cos(a), y, z + r * Math.sin(a), nr * Math.cos(m), ny, nr * Math.sin(m));
          },
          q = [bod(r0, y0, a0), bod(r1, y1, a0), bod(r1, y1, a1), bod(r0, y0, a1)];
        if (r0 > 1e-4) this.i.push(q[0], q[1], q[3]);
        if (r1 > 1e-4) this.i.push(q[1], q[2], q[3]);
      }
    }
    return this;
  }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('aC', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('aO', new THREE.Float32BufferAttribute(this.o, 2));
    g.setIndex(this.i);
    return g;
  }
}

/* auto v dálce: 46 trojúhelníků se správným obrysem, okny, koly a světly */
function autoDalka({ id, L, W, H, b }) {
  const R = AUTA[id].T[3],
    van = id === 'van',
    sed = id === 'sedan',
    g = new Dilna(),
    f = L / 2,
    w = (W / 2) * 0.97,
    v = (W / 2) * (van ? 0.9 : 0.78),
    hp = b * (van ? 0.86 : 0.74),
    xp = f - (van ? 0.62 : 1.02),
    xs = f - (van ? 1.35 : 1.78),
    xz = -f + (sed ? 0.72 : 0.1),
    xr = -f + (sed ? 1.38 : van ? 0.08 : 0.55),
    y = 0.24;
  const bok = (a, c, d, e, z, u) => {
    for (const s of [1, -1]) {
      const P = [
        [a[0], a[1], s * z],
        [c[0], c[1], s * z],
        [d[0], d[1], s * u],
        [e[0], e[1], s * u],
      ];
      if (s > 0) g.quad(...P);
      else g.quad(P[1], P[0], P[3], P[2]);
    }
  };
  const celo = (x0, y0, x1, y1, z0, z1, s) =>
    g.quad([x0, y0, z0 * s], [x0, y0, -z0 * s], [x1, y1, -z1 * s], [x1, y1, z1 * s]);
  const vrch = (x0, y0, x1, y1, z) => g.quad([x0, y0, z], [x1, y1, z], [x1, y1, -z], [x0, y0, -z]);
  const lakuj = () => g.lat(...LATKY[1]),
    sklo = () => g.lat(...LATKY[4]);
  lakuj();
  bok([-f, y], [xp, y], [xp, b], [-f, b], w, w);
  bok([xp, y], [f, y], [f, hp], [xp, b], w, w);
  celo(f, y, f, hp, w, w, 1);
  celo(-f, y, -f, b, w, w, -1);
  vrch(xp, b, f, hp, w);
  vrch(-f, b, xz, b, w);
  vrch(xr, H, xs, H, v);
  if (van) {
    bok([xz, b], [xp - 1.1, b], [xp - 1.1, H], [xr, H], w, v);
    sklo();
    bok([xp - 1.1, b], [xp, b], [xs, H], [xp - 1.1, H], w, v);
  } else {
    sklo();
    bok([xz, b], [xp, b], [xs, H], [xr, H], w, v);
  }
  celo(xp, b, xs, H, w, v, 1);
  if (van) lakuj();
  celo(xz, b, xr, H, w, v, -1);
  g.lat(...LATKY[11]);
  for (const x of [f - 0.82, -f + 0.82])
    bok([x - R, 0], [x + R, 0], [x + R * 0.8, R * 1.95], [x - R * 0.8, R * 1.95], w + 0.012, w + 0.012);
  for (const s of [1, -1]) {
    const a = s > 0 ? [w * 0.95, w * 0.5] : [-w * 0.5, -w * 0.95];
    g.lat(...LATKY[5]).quad(
      [f + 0.008, hp - 0.2, a[0]],
      [f + 0.008, hp - 0.2, a[1]],
      [f + 0.008, hp - 0.04, a[1]],
      [f + 0.008, hp - 0.04, a[0]]
    );
    g.lat(...LATKY[8]).quad(
      [-f - 0.008, b - 0.22, a[1]],
      [-f - 0.008, b - 0.22, a[0]],
      [-f - 0.008, b - 0.05, a[0]],
      [-f - 0.008, b - 0.05, a[1]]
    );
  }
  return g.geo();
}
/* podrobná síť z dat (tools/krajina/auta.py) */
function autoSit(B, id, u) {
  const [o, nv, ni] = AUTA[id].lod[u],
    p = new Int16Array(B, o, nv * 3),
    m = new Uint8Array(B, o + nv * 9, nv),
    P = new Float32Array(nv * 3),
    C = new Float32Array(nv * 3),
    O = new Float32Array(nv * 2),
    g = new THREE.BufferGeometry();
  for (let i = 0; i < nv * 3; i++) P[i] = p[i] / 1e4;
  for (let i = 0; i < nv; i++) {
    const L = LATKY[m[i] & 31] || LATKY[2];
    C.set([L[0], L[1], L[2]], i * 3);
    O[i * 2] = L[3];
    O[i * 2 + 1] = L[4];
  }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(B, o + nv * 6, nv * 3), 3, true));
  g.setAttribute('aC', new THREE.BufferAttribute(C, 3));
  g.setAttribute('aO', new THREE.BufferAttribute(O, 2));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(B, o + nv * 10, ni), 1));
  return g;
}

const PISKOVEC = [0.4, 0.33, 0.235, 0.03, 0];
const VECI = {
  /* lavička: litinové boky, prkna sedáku a opěradla (sedí se směrem k +z) */
  lavicka: () => {
    const g = new Dilna().lat(0.06, 0.065, 0.07);
    for (const s of [-0.62, 0.62]) g.box(0.06, 0.42, 0.42, s, 0, 0).box(0.05, 0.46, 0.05, s, 0.42, -0.2);
    g.lat(0.19, 0.085, 0.033);
    for (let k = 0; k < 4; k++) g.box(1.7, 0.035, 0.085, 0, 0.43, -0.12 + k * 0.105);
    for (let k = 0; k < 3; k++) g.box(1.7, 0.085, 0.035, 0, 0.54 + k * 0.12, -0.21 - k * 0.02);
    return g.geo();
  },
  kos: () =>
    new Dilna()
      .lat(0.014, 0.017, 0.02)
      .profil(
        [
          [0.05, 0],
          [0.05, 0.13],
        ],
        8
      )
      .lat(0.034, 0.065, 0.045)
      .profil(
        [
          [0, 0.12],
          [0.2, 0.12],
          [0.22, 0.88],
          [0.235, 0.9],
          [0.2, 0.96],
          [0, 0.98],
        ],
        14
      )
      .geo(),
  /* kašna: osmiboká nádrž na schodu, voda, uprostřed sloup s pozlacenou koulí */
  kasna: () => {
    const g = new Dilna().lat(...PISKOVEC);
    g.profil(
      [
        [4.1, 0],
        [4.1, 0.16],
        [3.35, 0.16],
      ],
      8,
      true
    );
    g.profil(
      [
        [3.3, 0.16],
        [3.3, 0.26],
        [3.18, 0.34],
        [3.12, 0.78],
        [3.3, 0.86],
        [3.3, 0.97],
        [2.88, 0.97],
        [2.88, 0.5],
      ],
      8,
      true
    );
    /* podstavec, sloup s patkou a hlavicí */
    g.profil(
      [
        [0.95, 0.5],
        [0.95, 1.25],
        [1.08, 1.32],
        [1.08, 1.44],
        [0.86, 1.5],
        [0.8, 2.75],
        [0.98, 2.86],
        [0.98, 2.98],
        [0.5, 3.02],
      ],
      4,
      true
    );
    g.profil(
      [
        [0.5, 3.0],
        [0.5, 3.1],
        [0.42, 3.18],
        [0.45, 3.26],
        [0.36, 3.34],
        [0.365, 5.2],
        [0.3, 7.3],
        [0.35, 7.36],
        [0.3, 7.44],
        [0.36, 7.62],
        [0.52, 7.86],
      ],
      20
    );
    g.profil(
      [
        [0.62, 7.84],
        [0.62, 7.98],
        [0, 8.0],
      ],
      4,
      true
    );
    g.lat(0.72, 0.44, 0.11, 0.55, 2);
    const kule = [];
    for (let k = 0; k <= 10; k++) {
      const a = (k / 10) * Math.PI;
      kule.push([0.34 * Math.sin(a), 8.3 - 0.34 * Math.cos(a)]);
    }
    g.profil(kule, 20);
    /* voda: tmavá hladina s plným odrazem oblohy */
    g.lat(0.012, 0.03, 0.03, 0.04, 3);
    g.profil(
      [
        [2.9, 0.72],
        [0, 0.72],
      ],
      8,
      true
    );
    return g.geo();
  },
  /* měkký stín pod autem: tmavá skvrna těsně nad vozovkou (rozměr dává instance) */
  stin: () => new Dilna().lat(0, 0, 0, 0, 5).quad([-0.5, 0, 0.5], [0.5, 0, 0.5], [0.5, 0, -0.5], [-0.5, 0, -0.5]).geo(),
};

let sitB = null,
  sitP = null;
function nactiSite(hotovo) {
  if (!sitP)
    sitP = fetch(AS('krajina/auta.bin'))
      .then((r) => {
        if (!r.ok) throw new Error('http');
        return r.arrayBuffer();
      })
      .then((b) => (sitB = b))
      .catch(() => null);
  sitP.then((b) => b && hotovo());
}

const VPARS = `
attribute vec3 aC; attribute vec2 aO; attribute vec3 iB;
varying vec3 vAc, vNw, vLp; flat varying vec2 vAo;`;
const FPARS = `
uniform vec4 uMe; uniform float uVec;
varying vec3 vAc, vNw, vLp; flat varying vec2 vAo;
vec3 gEm = vec3(0.0), gGl = vec3(0.0); float gAl = 1.0;
${LAMPY}
vec3 predmet() {
  float k = vAo.y;
  if (k > 4.5) { vec2 q = abs(vLp.xz) * 2.0; gAl = 0.72 * (1.0 - smoothstep(0.55, 1.0, max(q.x, q.y))) ; return vec3(0.0); }
  vec3 V = normalize(cameraPosition - vWp), N = normalize(vNw);
  float zr = texture2D(uDet, vWp.xz * 0.31 + vWp.y * vec2(0.43, 0.37)).r;
  if (k > 2.5) N = normalize(N + vec3(zr - 0.5, 0.0, texture2D(uDet, vWp.xz * 0.27 + 0.4).r - 0.5) * 0.10);
  vec3 R = reflect(-V, N);
  float nv = max(dot(N, V), 0.0), F = vAo.x + (1.0 - vAo.x) * pow(1.0 - nv, 5.0) * (k > 0.5 ? 1.0 : 0.3);
  #ifdef VUZ
  float ao = mix(0.30, 1.0, smoothstep(0.02, 0.60, vLp.y)); /* pod vozem a u podběhů je tma */
  #else
  float ao = mix(0.72, 1.0, smoothstep(0.0, 0.12, vLp.y));
  #endif
  vec3 c = vAc * (k < 0.5 ? 0.72 + 0.56 * zr : 1.0) * ao;
  #if NUM_HEMI_LIGHTS > 0
  /* odraz: nebe nad střechami protějších domů, pod nimi šedá ulice; kov barví odraz svou barvou */
  vec3 nebe = hemisphereLights[0].skyColor * RECIPROCAL_PI;
  gEm = mix(nebe * 0.17, nebe * mix(1.6, 0.85, clamp(R.y * 1.5, 0.0, 1.0)), smoothstep(0.08, 0.34, R.y)) * F * ao * (vAo.x > 0.5 ? vAc * 1.5 : vec3(1.0));
  #endif
  #if NUM_DIR_LIGHTS > 0
  if (k > 0.5) {
    vec3 Nv = normalize((viewMatrix * vec4(N, 0.0)).xyz), Vv = normalize((viewMatrix * vec4(V, 0.0)).xyz);
    gGl = min(directionalLights[0].color * 14.0 * pow(max(dot(Nv, normalize(Vv + directionalLights[0].direction)), 0.0), 520.0) * F, vec3(2.0));
  }
  #endif
  gEm += c * vec3(1.0, 0.63, 0.32) * lampy(vWp.xz) * 1.6;
  return c * (1.0 - F);
}`;
export function mobiliarPatch(mat) {
  const ob = mat.onBeforeCompile,
    key = mat.customProgramCacheKey ? mat.customProgramCacheKey() : '';
  mat.customProgramCacheKey = () => key + 'mob1';
  mat.onBeforeCompile = (sh, r) => {
    if (ob) ob(sh, r);
    sh.uniforms.uMe = FA.uMe;
    sh.uniforms.uVec = FA.uVec;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>' + VPARS).replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
  vAc = aO.y > 0.5 && aO.y < 1.5 ? iB : aC; vAo = aO; vLp = position;
  vNw = mat3(instanceMatrix) * normal;`
    );
    sh.fragmentShader = zablesk(sh.fragmentShader)
      .replace('void main() {', FPARS + '\nvoid main() {')
      .replace(
        '#include <color_fragment>',
        '#include <color_fragment>\n  diffuseColor.rgb = predmet(); diffuseColor.a *= gAl;'
      );
  };
  return mat;
}

/**
 * Sítě věcí v ulicích. seznam = { auta: [[x, y, z, natočení, stoupání, náklon, vůz, r]], lavicky, kose, kasny: [[x, y, z, natočení]] }.
 * Vrací { meshes, podle(x, z) } – podle() přepne podrobnost aut podle vzdálenosti od chodce.
 */
export function buildMobiliar(seznam, lite, hotovo) {
  const meshes = [],
    m4 = new THREE.Matrix4(),
    e = new THREE.Euler(0, 0, 0, 'YZX'),
    q = new THREE.Quaternion(),
    p = new THREE.Vector3(),
    jedna = new THREE.Vector3(1, 1, 1),
    sc = new THREE.Vector3();
  const sit = (geo, n, stin, pruhledne, vuz) => {
    const mat = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: !!pruhledne, depthWrite: !pruhledne });
    if (vuz) mat.defines = { VUZ: 1 };
    if (pruhledne) Object.assign(mat, { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    mat.userData.mobiliar = 1;
    const im = new THREE.InstancedMesh(geo, mat, n);
    geo.setAttribute('iB', new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3));
    im.castShadow = !!stin;
    im.receiveShadow = !pruhledne;
    im.count = 0;
    meshes.push(im);
    return im;
  };
  for (const jm of ['lavicka', 'kos', 'kasna']) {
    const s = seznam[jm] || [];
    if (!s.length) continue;
    const im = sit(VECI[jm](), s.length, true);
    s.forEach(([x, y, z, rot], k) =>
      im.setMatrixAt(k, m4.compose(p.set(x, y, z), q.setFromEuler(e.set(0, rot, 0)), jedna))
    );
    im.count = s.length;
  }
  const A = seznam.auto || [];
  if (!A.length) return { meshes, podle() {}, stav: () => null };
  /* matice a barvy všech aut jednou, podle vzdálenosti se jen rozdělují do sítí */
  const M = new Float32Array(A.length * 16),
    stin = sit(VECI.stin(), A.length, false, true),
    druhy = VOZY.map((v, k) => {
      const n = A.filter((a) => a[6] === k).length;
      return n ? { v, n, L: [null, null, sit(autoDalka(v), n, false, false, true)] } : null;
    });
  A.forEach(([x, y, z, rot, st, nk, d], k) => {
    q.setFromEuler(e.set(nk, rot, st));
    m4.compose(p.set(x, y, z), q, jedna).toArray(M, k * 16);
    const v = VOZY[d];
    stin.setMatrixAt(k, m4.compose(p.set(x, y + 0.025, z), q, sc.set(v.L * 1.12, 1, v.W * 1.3)));
  });
  stin.count = A.length;
  const D1 = lite ? 0 : 20,
    D2 = lite ? 34 : 90;
  let posl = null;
  const podle = (x, z, znovu) => {
    if (!znovu && posl && Math.hypot(x - posl[0], z - posl[1]) < 4) return false;
    posl = [x, z];
    for (const d of druhy) if (d) for (const im of d.L) if (im) im.count = 0;
    A.forEach((a, k) => {
      const d = druhy[a[6]],
        r = Math.hypot(a[0] - x, a[2] - z),
        u = d.L[0] && r < D1 ? 0 : d.L[1] && r < D2 ? 1 : 2,
        im = d.L[u],
        j = im.count++;
      im.instanceMatrix.array.set(M.subarray(k * 16, k * 16 + 16), j * 16);
      im.geometry.attributes.iB.array.set(lak(a[7]).slice(0, 3), j * 3);
    });
    for (const d of druhy)
      if (d)
        for (const im of d.L)
          if (im) {
            im.instanceMatrix.needsUpdate = true;
            im.geometry.attributes.iB.needsUpdate = true;
          }
    return true;
  };
  podle(...(seznam.stan || [0, 0]));
  /* podrobné sítě přidat, až se načtou; do té doby stojí v ulici hrubé obrysy */
  const pridej = () => {
    for (const d of druhy)
      if (d)
        for (const u of D1 ? [0, 1] : [1])
          if (!d.L[u]) {
            d.L[u] = sit(autoSit(sitB, d.v.id, u), d.n, true, false, true);
            hotovo(d.L[u]);
          }
    podle(...posl, true);
  };
  nactiSite(pridej);
  /* zkoušky: aut celkem a kolik jich je podrobných, hrubých a jen obrysem */
  const stav = () => ({
    aut: A.length,
    podle: [0, 1, 2].map((u) => druhy.reduce((s, d) => s + (d && d.L[u] ? d.L[u].count : 0), 0)),
  });
  return { meshes, podle, stav };
}
