// 3.0b: kameny podle skutečných kamenných polí (Ondřej 17. 12.: „kameny jako z Duke Nukem 3D … všechno oblázky, stejné tvarem,
// ve spirálách … podívej se na fotku Marsu“). Tvary: ostrohranné úlomky (konvexní obal náhodných bodů = ploché lomové stěny),
// desky (vrstvy usazenin, zčásti zapuštěné), protáhlé úlomky, zvětralé balvany, oblázky (Titan). Každý typ ve dvou variantách.
// Velikosti podle Golombek & Rapp (1997, JGR 102, 4117) a Golombek a kol. (2003, JGR 108, 8086): podíl plochy pokrytý kameny
// o průměru ≥ D je F(D) = k·exp(−q·D), q(k) = 1,79 + 0,152/k, k = podíl plochy pod všemi kameny (Mars 5–40 %, Pathfinder 19 %).
// Počet kamenů na m² s průměrem v (D, D + dD) je k·q·e^(−qD)/(π D²/4) dD: hodně malých, málo velkých, bez umělých mezí.
// Rozmístění silným hashem (žádné spirály), shluky podle šumu; výška z viditelné mřížky terénu, kámen zapuštěný.
import * as THREE from 'three';
import { mestoDc } from './budovy.js';
import { ConvexGeometry } from 'three/examples/jsm/geometries/ConvexGeometry.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { fbm, ergMaska } from './teren.js';

const TAU = Math.PI * 2;
export function hS(ix, iy, s) {
  let h =
    Math.imul(ix | 0, 0x27d4eb2d) ^
    Math.imul((iy | 0) + 0x632be5ab, 0x165667b1) ^
    Math.imul((s | 0) + 0x9e3779b9, 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 16), 0x27d4eb2f);
  h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}
/* hladký šum 3D pro zvětralé balvany (hodnotový, stačí) */
function vn3(x, y, z, s) {
  const xi = Math.floor(x),
    yi = Math.floor(y),
    zi = Math.floor(z),
    fx = x - xi,
    fy = y - yi,
    fz = z - zi,
    u = fx * fx * (3 - 2 * fx),
    v = fy * fy * (3 - 2 * fy),
    w = fz * fz * (3 - 2 * fz),
    h = (a, b, c) => hS(xi + a + (zi + c) * 7919, yi + b, s);
  const l = (a, b, t) => a + (b - a) * t,
    x00 = l(h(0, 0, 0), h(1, 0, 0), u),
    x10 = l(h(0, 1, 0), h(1, 1, 0), u),
    x01 = l(h(0, 0, 1), h(1, 0, 1), u),
    x11 = l(h(0, 1, 1), h(1, 1, 1), u);
  return l(l(x00, x10, v), l(x01, x11, v), w) * 2 - 1;
}
/* typy tvarů: 0 úlomek, 1 deska, 2 oblázek, 3 protáhlý úlomek, 4 zvětralý balvan */
export const TVARY = 5;
/* směs tvarů podle typu krajiny (podíly) */
const SMES = {
  mars: [0.4, 0.2, 0, 0.15, 0.25],
  regolit: [0.45, 0.08, 0, 0.12, 0.35],
  venuse: [0.2, 0.75, 0, 0.05, 0],
  titan: [0, 0, 0.85, 0, 0.15],
  /* Země: kameny hlavně v poušti – ostrohranné úlomky s pouštním lakem (ne říční oblázky) */
  zeme: [0.55, 0.2, 0, 0.15, 0.1],
  led: [0.55, 0.25, 0, 0.1, 0.1],
  sira: [0.5, 0.2, 0, 0.1, 0.2],
  duny: [0, 0, 0.5, 0, 0.5],
  kometa: [0.5, 0.15, 0, 0.1, 0.25],
  /* 3.3: břeh – vlny kameny ohladily, ostré jsou jen čerstvě odlomené */
  breh: [0.12, 0.14, 0.04, 0.36, 0.34],
};
/* 3.3: stojí se u vody (pláž, skalisko, útes)? */
export const naBrehu = (o) => !!(o.breh && (o.breh.plaz || o.breh.ostrov || o.breh.utes));
export const typKamenu = (o) => (naBrehu(o) ? 'breh' : o.T.typ);
const smesOf = (typ) => SMES[typ] || SMES.regolit;
function vyberTvar(mix, u) {
  let a = 0;
  for (let t = 0; t < TVARY; t++) {
    a += mix[t];
    if (u < a) return t;
  }
  return mix.findIndex((v) => v > 0);
}
/* geometrie kamene: průměr (největší vodorovný rozměr) 1, spodek y = 0; userData.h = výška / průměr */
export function rockGeo(seed, tvar) {
  const R = (k) => hS(k, tvar * 31 + 5, seed);
  let g;
  if (tvar === 0 || tvar === 1 || tvar === 3) {
    const pts = [];
    if (tvar === 1) {
      /* deska: nepravidelný mnohoúhelník nahoře a dole, horní plocha mírně skloněná */
      const m = 6 + Math.floor(R(1) * 3),
        hh = 0.16 + 0.14 * R(2),
        tx = (R(3) - 0.5) * 0.12,
        tz = (R(4) - 0.5) * 0.12,
        bz = 0.5 + 0.35 * R(5);
      for (let k = 0; k < m; k++) {
        const a = ((k + 0.25 + 0.5 * R(10 + k)) / m) * TAU,
          r = 0.78 + 0.22 * R(20 + k),
          x = Math.cos(a) * r,
          z = Math.sin(a) * r * bz;
        pts.push(new THREE.Vector3(x * (0.9 + 0.1 * R(30 + k)), 0, z));
        pts.push(
          new THREE.Vector3(x * (0.82 + 0.1 * R(40 + k)), hh * (0.8 + 0.2 * R(50 + k)) + tx * x + tz * z, z * 0.9)
        );
      }
    } else {
      /* úlomek: konvexní obal náhodných bodů zploštělého elipsoidu, 1–2 velké lomové plochy */
      const m = 15 + Math.floor(R(1) * 8),
        /* seříznutý vršek: úlomky nejsou jehlany (Ondřej: kameny jako z Duke Nukem 3D) */
        vrch = 0.3 + 0.35 * R(6),
        sx = tvar === 3 ? 1.55 : 1,
        sy = (tvar === 3 ? 0.42 : 0.5) + 0.25 * R(2),
        sz = (tvar === 3 ? 0.55 : 0.7) + 0.3 * R(3),
        lom = [];
      for (let k = 0; k < 1 + Math.floor(R(4) * 2); k++) {
        const u = R(60 + k) * 2 - 1,
          f = R(70 + k) * TAU,
          q = Math.sqrt(1 - u * u);
        lom.push([q * Math.cos(f), u * 0.6, q * Math.sin(f), 0.35 + 0.3 * R(80 + k)]);
      }
      for (let k = 0; k < m; k++) {
        const u = R(10 + k) * 2 - 1,
          f = R(20 + k) * TAU,
          q = Math.sqrt(1 - u * u),
          r = 0.7 + 0.3 * R(30 + k);
        let x = q * Math.cos(f) * r,
          y = u * r,
          z = q * Math.sin(f) * r;
        for (const [a1, a2, a3, d] of lom) {
          const e = x * a1 + y * a2 + z * a3 - d;
          if (e > 0) ((x -= a1 * e), (y -= a2 * e), (z -= a3 * e));
        }
        pts.push(new THREE.Vector3(x * sx, Math.min(vrch, Math.max(-0.35, y)) * sy, z * sz));
      }
    }
    g = new ConvexGeometry(pts);
  } else {
    /* zvětralý balvan / oblázek: hladký, zaoblený (dvacetistěn ×1 dělený, šum, u balvanu 2–3 odštěpené plochy) */
    g = mergeVertices(
      new THREE.IcosahedronGeometry(1, tvar === 2 ? 1 : 2).deleteAttribute('normal').deleteAttribute('uv')
    );
    const p = g.attributes.position,
      cuts = [];
    if (tvar === 4)
      for (let k = 0; k < 2 + Math.floor(R(4) * 2); k++) {
        const u = R(60 + k) * 1.6 - 0.8,
          f = R(70 + k) * TAU,
          q = Math.sqrt(1 - u * u);
        cuts.push([q * Math.cos(f), u, q * Math.sin(f), 0.6 + 0.25 * R(80 + k)]);
      }
    const sx = tvar === 2 ? 1 : 1,
      sy = tvar === 2 ? 0.5 + 0.15 * R(2) : 0.62 + 0.2 * R(2),
      sz = tvar === 2 ? 0.72 + 0.2 * R(3) : 0.75 + 0.25 * R(3),
      A = tvar === 2 ? 0.07 : 0.22;
    for (let k = 0; k < p.count; k++) {
      let x = p.getX(k),
        y = p.getY(k),
        z = p.getZ(k);
      const n = vn3(x * 1.4, y * 1.4, z * 1.4, seed) * 0.7 + vn3(x * 3.1, y * 3.1, z * 3.1, seed + 9) * 0.3,
        sc = 1 + A * n;
      ((x *= sc), (y *= sc), (z *= sc));
      for (const [a1, a2, a3, d] of cuts) {
        const e = x * a1 + y * a2 + z * a3 - d;
        if (e > 0) ((x -= a1 * e), (y -= a2 * e), (z -= a3 * e));
      }
      /* spodek zploštělý: kámen leží */
      if (y < -0.3) y = -0.3 + (y + 0.3) * 0.25;
      p.setXYZ(k, x * sx, y * sy, z * sz);
    }
    g.computeVertexNormals();
  }
  /* normovat: průměr 1, spodek y = 0, střed nad počátkem */
  g.computeBoundingBox();
  const bb = g.boundingBox,
    d = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z);
  g.translate(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2);
  g.scale(1 / d, 1 / d, 1 / d);
  const h = (bb.max.y - bb.min.y) / d;
  /* zastínění u země (štěrbina mezi kamenem a půdou) a zaprášený vršek */
  const p = g.attributes.position,
    nn = g.attributes.normal,
    col = new Float32Array(p.count * 3);
  for (let k = 0; k < p.count; k++) {
    const t = p.getY(k) / Math.max(1e-6, h),
      ao = 0.4 + 0.6 * Math.min(1, t / 0.5),
      prach = Math.max(0, nn.getY(k)) * 0.22 * t;
    col[k * 3] = ao * (1 + prach);
    col[k * 3 + 1] = ao * (1 + prach * 0.9);
    col[k * 3 + 2] = ao * (1 + prach * 0.75);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.userData.h = h;
  return g;
}
/* tabulka velikostí podle Golombeka: hustota počtu n(D) = pref·e^(−qD)/D², kumulativně C(D) = ∫ D..Dmax */
function tabulka(k, Dmin, Dmax) {
  const q = 1.79 + 0.152 / k,
    N = 96,
    D = new Float64Array(N),
    C = new Float64Array(N);
  for (let i = 0; i < N; i++) D[i] = Dmin * Math.pow(Dmax / Dmin, i / (N - 1));
  C[N - 1] = 0;
  for (let i = N - 2; i >= 0; i--) {
    const f = (x) => Math.exp(-q * x) / (x * x);
    C[i] = C[i + 1] + 0.5 * (f(D[i]) + f(D[i + 1])) * (D[i + 1] - D[i]);
  }
  const pref = (4 * k * q) / Math.PI,
    Cat = (x) => {
      if (x <= D[0]) return C[0];
      if (x >= D[N - 1]) return 0;
      const t = (Math.log(x / Dmin) / Math.log(Dmax / Dmin)) * (N - 1),
        i = Math.floor(t);
      return C[i] + (C[i + 1] - C[i]) * (t - i);
    };
  return {
    k,
    q,
    /* počet kamenů na m² s průměrem v (a, b) */
    G: (a, b = Dmax) => Math.max(0, pref * (Cat(a) - Cat(b))),
    /* průměr kamene z rozdělení omezeného na (a, b), u ∈ (0, 1) */
    D: (a, b, u) => {
      const ca = Cat(a),
        cb = Cat(Math.min(b, Dmax)),
        c = ca - u * (ca - cb);
      let lo = 0,
        hi = N - 1;
      while (hi - lo > 1) {
        const m = (lo + hi) >> 1;
        if (C[m] > c) lo = m;
        else hi = m;
      }
      const t = (C[lo] - c) / Math.max(1e-12, C[lo] - C[hi]);
      return Math.max(a, Math.min(b, D[lo] + (D[hi] - D[lo]) * t));
    },
  };
}
/* podíl plochy pod kameny k podle typu krajiny (T.kam = dřívější relativní hustota) a místa na Zemi (poušť: štěrk a kameny) */
function kamParam(o) {
  const T = o.T;
  return {
    k: Math.min(0.3, Math.max(0.003, 0.12 * (T.kam || 0))),
    kPoust: 0.07,
    Dmax: Math.max(0.35, 4 * (T.kamMax || 0.5)),
  };
}
/* na Zemi kameny jen v poušti (mimo pole dun) a řídce na skalách/ledu; jinde tráva */
function zemeOk(o, ter, x, z) {
  const kd = ter.kindAt(x - ter.cx, z + ter.cy);
  if (kd === 1) {
    /* 3.3: na dně u břehu, víc u skal */
    if (!ter.voda) return 0;
    const hl = ter.hladY(x - ter.cx, z + ter.cy) - yGrid(ter, x, z);
    return hl > 3.5
      ? 0
      : 0.05 + 0.5 * o.breh.M.oblazky * (hl < 0.6 ? 1 : 0.4) + (o.breh.ostrov ? 0.5 : 0.9 * o.breh.skala(x, -z));
  }
  if (o.id !== 'earth') return ter.voda && ter.odVody(x, z) < 0.6 ? (o.breh.lava ? 0 : 0.35) : 1;
  if (kd === 5) return 0.03 + 0.55 * o.breh.M.oblazky; /* pláž */
  if (kd === 6) return o.breh.ostrov ? 0.5 : 0.85; /* pobřežní skála */
  if (kd === 3) {
    if (!o.erg) return 1;
    /* písečné moře (erg) bez kamenů – stejná maska jako duny v teren.js */
    const m = ergMaska(o, x, z);
    return m > 0.4 ? 0 : m > 0 ? 0.35 : 1;
  }
  /* 3.1: pod souvislým sněhem jsou drobné kameny zasypané (P14: kameny na holé pláni sněhu vypadaly jako poušť) */
  const zas = 1 - 0.85 * Math.min(1, o.snih || 0);
  if (kd === 4) return 0; /* 3.2: na ledovci uprostřed Grónska žádné kameny neleží */
  return 0.06 * zas;
}
export const NEAR_R = 40;
const NEAR_DMAX = 0.32;
/* barva kamene: tmavý (čedič) až světlý zaprášený, jas různý */
function barva(o, h1, h2, out) {
  const a = o.rockCol || [0.3, 0.28, 0.26],
    b = o.rockLight || a,
    t = Math.pow(h1, 1.6),
    v = 0.78 + 0.44 * h2;
  out[0] = (a[0] + (b[0] - a[0]) * t) * v;
  out[1] = (a[1] + (b[1] - a[1]) * t) * v;
  out[2] = (a[2] + (b[2] - a[2]) * t) * v;
  return out;
}
const yGrid = (ter, x, z) => {
  const g = ter.gridY ? ter.gridY(x - ter.cx, z + ter.cy) : -1e9;
  return g < -1e8 ? ter.yAt(x, z) : g;
};
/* nejnižší bod viditelné mřížky pod kamenem (střed a 6 bodů obvodu) */
export function zem(ter, x, z, rr) {
  let y = yGrid(ter, x, z);
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * TAU;
    y = Math.min(y, yGrid(ter, x + rr * Math.cos(a), z + rr * Math.sin(a)));
  }
  return y;
}
/* vložit kámen do skupiny podle tvaru a varianty (a podle toho, zda vrhá stín) */
function pridat(sk, key, x, y, z, D, yaw, tlt, ax, az, col, h, sink, rr) {
  let s = sk.get(key);
  if (!s) sk.set(key, (s = { m: [], c: [], xz: [], rt: [], gr: [] }));
  s.m.push(x, y, z, D, yaw, tlt, ax, az);
  s.c.push(col[0], col[1], col[2]);
  s.xz.push(x, z);
  s.rt.push(0.45 * D * Math.max(ax, az), y + h * D);
  s.gr.push(rr, sink * h * D);
}
const m4 = new THREE.Matrix4(),
  qt = new THREE.Quaternion(),
  eu = new THREE.Euler(),
  sc3 = new THREE.Vector3(),
  ps3 = new THREE.Vector3();
function skupinyNaMeshe(sk, geos, mat, meshes) {
  for (const [key, s] of sk) {
    const n = s.xz.length / 2;
    if (!n) continue;
    const gi = key >> 1,
      im = new THREE.InstancedMesh(geos[gi], mat, n);
    for (let k = 0; k < n; k++) {
      const b = k * 8;
      eu.set(s.m[b + 5] * Math.cos(s.m[b + 4] * 3.1), s.m[b + 4], s.m[b + 5] * Math.sin(s.m[b + 4] * 2.3));
      qt.setFromEuler(eu);
      sc3.set(s.m[b + 3] * s.m[b + 6], s.m[b + 3], s.m[b + 3] * s.m[b + 7]);
      ps3.set(s.m[b], s.m[b + 1], s.m[b + 2]);
      m4.compose(ps3, qt, sc3);
      im.setMatrixAt(k, m4);
    }
    im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(s.c), 3);
    im.userData.base = new Float32Array(s.c);
    im.userData.xz = new Float32Array(s.xz);
    im.userData.rt = new Float32Array(s.rt);
    im.userData.gr = new Float32Array(s.gr);
    im.castShadow = (key & 1) === 1;
    im.receiveShadow = true;
    im.instanceMatrix.needsUpdate = true;
    meshes.push(im);
  }
}
/* sada geometrií pro těleso: 2 varianty každého použitého tvaru (index = tvar·2 + varianta) */
export function rockGeos(seed, typ) {
  const mix = smesOf(typ),
    out = [];
  for (let t = 0; t < TVARY; t++)
    for (let v = 0; v < 2; v++) out.push(mix[t] > 0 ? rockGeo(seed + 101 * t + 977 * v, t) : null);
  return out;
}
export function rockMat() {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, color: 0xffffff });
  m.userData.kamen = 1;
  return m;
}
/* kameny v okolí místa přistání (6–420 m), ≥ 0,3 m; menší jsou kolem chodce (nearRocks) */
export function buildRocks(o, ter) {
  const T = o.T,
    seed = o.seed,
    meshes = [];
  if (!T.kam || ter.deck) return meshes;
  const P = kamParam(o),
    mix = smesOf(typKamenu(o)),
    geos = rockGeos(seed, typKamenu(o)),
    mat = rockMat(),
    tab = tabulka(o.id === 'earth' ? P.kPoust : P.k, 0.02, P.Dmax),
    sk = new Map(),
    col = [0, 0, 0],
    R0 = 6,
    R1 = T.maly ? 160 : 420,
    NR = 40,
    cap = o.lite ? 2600 : 6000;
  /* očekávané počty v prstencích (průměr ≥ max(0,3 m, 0,006 r): menší by v dálce byly pod bodem obrazu) */
  const kr = [];
  let sum = 0;
  for (let i = 0; i < NR; i++) {
    const ra = R0 * Math.pow(R1 / R0, i / NR),
      rb = R0 * Math.pow(R1 / R0, (i + 1) / NR),
      Dm = Math.max(NEAR_DMAX, 0.006 * Math.sqrt(ra * rb)),
      lam = Math.PI * (rb * rb - ra * ra) * tab.G(Dm);
    kr.push([ra, rb, Dm, lam]);
    sum += lam;
  }
  const f = Math.min(1, cap / Math.max(1, sum));
  let id = 0;
  for (const [ra, rb, Dm, lam] of kr) {
    const nC = Math.round(lam * f * 1.6);
    for (let k = 0; k < nC; k++, id++) {
      const h = (j) => hS(id, j, seed + 55),
        r = Math.sqrt(ra * ra + h(0) * (rb * rb - ra * ra)),
        th = h(1) * TAU,
        x = r * Math.sin(th),
        z = -r * Math.cos(th);
      /* shluky (u kráterů, v pásech): přijmout s pravděpodobností podle šumu, v průměru 1/1,6 */
      const pr = Math.min(1, Math.max(0.04, 0.62 + 1.15 * fbm(x / 45, z / 45, seed + 57, 2)));
      if (h(2) > pr * zemeOk(o, ter, x, z)) continue;
      if (o.mesto && mestoDc(o.mesto, x, z) < 0.98) continue;
      if (o.nechat && o.nechat(x, z) === 0) continue; /* na silnici a v domě kameny neleží */
      const D = tab.D(Dm, P.Dmax, h(3)),
        t = vyberTvar(mix, h(4)),
        gi = t * 2 + (h(5) < 0.5 ? 0 : 1),
        g = geos[gi];
      if (!g) continue;
      const ax = 0.85 + 0.3 * h(6),
        az = 0.85 + 0.3 * h(7),
        rr = 0.42 * D * Math.max(ax, az),
        sink = t === 1 ? 0.35 + 0.35 * h(8) : 0.12 + 0.3 * h(8),
        y = zem(ter, x, z, rr) - sink * g.userData.h * D,
        tlt = (t === 1 ? 0.12 : t === 2 ? 0.5 : 0.3) * (h(9) * 2 - 1);
      barva(o, h(10), h(11), col);
      pridat(sk, gi * 2 + (D >= 0.5 ? 1 : 0), x, y, z, D, h(12) * TAU, tlt, ax, az, col, g.userData.h, sink, rr);
    }
  }
  skupinyNaMeshe(sk, geos, mat, meshes);
  return meshes;
}
/* pořadí buněk kolem chodce od nejbližší (stačí jednou) */
let PORADI = null;
function poradi(C) {
  if (PORADI) return PORADI;
  const m = Math.ceil(NEAR_R / C) + 1,
    a = [];
  for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) a.push([i, j, Math.hypot(i, j)]);
  a.sort((p, q) => p[2] - q[2]);
  return (PORADI = a);
}
/* 2.3/3.0b (chůze): drobné kameny 6–32 cm do 40 m od chodce v buňkách 3 × 3 m ukotvených v místě (stejná buňka = stejné
   kameny i po přestavbě). Nejmenší jen blízko (průměr ≥ 0,0075 · vzdálenost), ke hranici dorostou z nuly – nic neproblikne.
   out.d: po 10 číslech x, y, z, D, yaw, náklon, ax, az, h·sink, index geometrie; out.c barvy; vrací počet. */
export function nearRocks(o, ter, wx, wz, out) {
  const T = o.T,
    seed = o.seed + 901,
    C = 3;
  let n = 0;
  if (!T.kam || ter.deck) return 0;
  const P = kamParam(o),
    mix = smesOf(typKamenu(o)),
    tab = out.tab || (out.tab = tabulka(o.id === 'earth' ? P.kPoust : P.k, 0.02, P.Dmax)),
    geoH = out.geoH,
    D0 = 0.06,
    D1 = Math.min(NEAR_DMAX, P.Dmax),
    lam0 = Math.min(70, C * C * tab.G(D0, D1)),
    col = [0, 0, 0],
    ci = Math.floor(wx / C),
    cj = Math.floor(wz / C);
  for (const [di, dj] of poradi(C)) {
    const i = ci + di,
      j = cj + dj,
      cx = (i + 0.5) * C,
      cz = (j + 0.5) * C;
    if (Math.hypot(cx - wx, cz - wz) > NEAR_R + 3) continue;
    const ok = zemeOk(o, ter, cx, cz);
    if (!ok) continue;
    if (o.mesto && mestoDc(o.mesto, cx, cz) < 0.98) continue;
    if (o.nechat && o.nechat(cx, cz) === 0) continue;
    /* shluky jako u velkých kamenů */
    const ro = Math.min(1.8, Math.max(0.03, 0.62 + 1.15 * fbm(cx / 45, cz / 45, o.seed + 57, 2))) / 0.62,
      lam = lam0 * ro * ok,
      cnt = Math.floor(lam + hS(i, j, seed));
    for (let m = 0; m < cnt; m++) {
      if (n >= out.cap) return n;
      const h = (q) => hS(i * 64 + m, j, seed + 1 + q * 7),
        x = (i + h(0)) * C,
        z = (j + h(1)) * C,
        d = Math.hypot(x - wx, z - wz);
      if (d > NEAR_R) continue;
      const D = tab.D(D0, D1, h(2)),
        Dmin = Math.max(D0, 0.0075 * d);
      if (D < Dmin) continue;
      if (!ter.voda && ter.kindAt(x - ter.cx, z + ter.cy) === 1) continue;
      const t = vyberTvar(mix, h(3)),
        gi = t * 2 + (h(4) < 0.5 ? 0 : 1),
        gh = geoH[gi];
      if (gh === undefined) continue;
      const grow = Math.min(1, (D - Dmin) / (0.3 * Dmin), (NEAR_R - d) / 8),
        Dv = D * Math.max(0.05, grow),
        ax = 0.85 + 0.3 * h(5),
        az = 0.85 + 0.3 * h(6),
        sink = t === 1 ? 0.35 + 0.35 * h(7) : 0.12 + 0.3 * h(7),
        rr = 0.42 * Dv * Math.max(ax, az),
        y = zem(ter, x, z, rr) - sink * gh * Dv,
        k = n * 10;
      out.d[k] = x;
      out.d[k + 1] = y;
      out.d[k + 2] = z;
      out.d[k + 3] = Dv;
      out.d[k + 4] = h(8) * TAU;
      out.d[k + 5] = (t === 1 ? 0.12 : t === 2 ? 0.5 : 0.3) * (h(9) * 2 - 1);
      out.d[k + 6] = ax;
      out.d[k + 7] = az;
      out.d[k + 8] = sink * gh * Dv;
      out.d[k + 9] = gi;
      barva(o, h(10), h(11), col);
      out.c[n * 3] = col[0];
      out.c[n * 3 + 1] = col[1];
      out.c[n * 3 + 2] = col[2];
      n++;
    }
  }
  return n;
}
/* po přestavbě mřížky (chůze) posadit kameny znovu na viditelný terén – jinak by u nohou levitovaly nebo se propadly */
export function usadit(meshes, ter) {
  for (const im of meshes) {
    const gr = im.userData.gr,
      xz = im.userData.xz,
      rt = im.userData.rt;
    if (!gr || !xz || im.userData.near) continue;
    const a = im.instanceMatrix.array;
    for (let k = 0; k < im.count; k++) {
      const y = zem(ter, xz[k * 2], xz[k * 2 + 1], gr[k * 2]) - gr[k * 2 + 1],
        dy = y - a[k * 16 + 13];
      a[k * 16 + 13] = y;
      if (rt) rt[k * 2 + 1] += dy;
    }
    im.instanceMatrix.needsUpdate = true;
  }
}
