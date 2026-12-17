// Soustava 200 – vesnice a města v krajině Země (3.0b). Kde a jak hustě se staví, se řídí nočními světly v místě
// přistání (modrý kanál pomocné mapy earth_aux, NASA Black Marble ~20 km): tma = žádné domy, slabé světlo = vesnice
// (shluky domů se sedlovou střechou na loukách), silné = město (bloky a výškové domy v pravoúhlé síti ulic).
// Domy jsou kvádry se střechou; okna, barva omítky a tašek a večerní svícení oken kreslí shader (bez textur).
import * as THREE from 'three';
import { AS } from '../core/asset.js';

const TAU = Math.PI * 2;
let SV = null,
  SVp = null;
/* noční světla: modrý kanál earth_aux (2048 × 1024) */
export function nactiSvetla() {
  if (SVp) return SVp;
  SVp = fetch(AS('maps/earth_aux.webp'))
    .then((r) => r.blob())
    .then((b) => createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }))
    .then((bm) => {
      const c = document.createElement('canvas');
      c.width = bm.width;
      c.height = bm.height;
      const g = c.getContext('2d', { willReadFrequently: true });
      g.drawImage(bm, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data,
        v = new Uint8Array(c.width * c.height);
      for (let k = 0; k < v.length; k++) v[k] = d[k * 4 + 2];
      SV = { w: c.width, h: c.height, v };
      return SV;
    })
    .catch(() => null);
  return SVp;
}
/* zastavěnost 0–1 v místě: světla nad pozadím (pozadí mapy ~28), nejjasnější města 255 */
export function zastavenost(lat, lon) {
  if (!SV) return -1;
  const fx = (((lon + 180) % 360) / 360) * SV.w - 0.5,
    fy = ((90 - lat) / 180) * SV.h - 0.5,
    x0 = Math.floor(fx),
    y0 = Math.floor(fy),
    tx = fx - x0,
    ty = fy - y0;
  const at = (x, y) => SV.v[Math.max(0, Math.min(SV.h - 1, y)) * SV.w + (((x % SV.w) + SV.w) % SV.w)];
  const b =
    at(x0, y0) * (1 - tx) * (1 - ty) +
    at(x0 + 1, y0) * tx * (1 - ty) +
    at(x0, y0 + 1) * (1 - tx) * ty +
    at(x0 + 1, y0 + 1) * tx * ty;
  return Math.max(0, Math.min(1, (b - 34) / 200));
}

function hash(ix, iy, s) {
  let h = (ix * 374761393 + iy * 668265263 + s * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
/* dům: kvádr 1 × 1 × 1 (spodek v y = 0) a sedlová střecha nad ním (hřeben podél osy x); atribut 'cast' 0 zeď, 1 střecha */
function domGeo(stit) {
  const pos = [],
    cast = [],
    nrm = [];
  const quad = (a, b, c, d, n, k) => {
    for (const p of [a, b, c, a, c, d]) (pos.push(...p), nrm.push(...n), cast.push(k));
  };
  const x0 = -0.5,
    x1 = 0.5,
    z0 = -0.5,
    z1 = 0.5;
  quad([x0, 0, z1], [x1, 0, z1], [x1, 1, z1], [x0, 1, z1], [0, 0, 1], 0);
  quad([x1, 0, z0], [x0, 0, z0], [x0, 1, z0], [x1, 1, z0], [0, 0, -1], 0);
  quad([x1, 0, z1], [x1, 0, z0], [x1, 1, z0], [x1, 1, z1], [1, 0, 0], 0);
  quad([x0, 0, z0], [x0, 0, z1], [x0, 1, z1], [x0, 1, z0], [-1, 0, 0], 0);
  if (stit) {
    /* střecha: výška 0,5 nad zdí (v násobku výšky domu se upraví měřítkem), přesah 0,06 */
    const h = 1.5,
      o = 0.06,
      s = Math.SQRT1_2;
    quad([x0 - o, 1 - o * 0.5, z1 + o], [x1 + o, 1 - o * 0.5, z1 + o], [x1 + o, h, 0], [x0 - o, h, 0], [0, s, s], 1);
    quad([x1 + o, 1 - o * 0.5, z0 - o], [x0 - o, 1 - o * 0.5, z0 - o], [x0 - o, h, 0], [x1 + o, h, 0], [0, s, -s], 1);
    /* štíty */
    for (const [x, n] of [
      [x1, 1],
      [x0, -1],
    ]) {
      const t =
        n > 0
          ? [
              [x, 1, z1],
              [x, 1, z0],
              [x, h, 0],
            ]
          : [
              [x, 1, z0],
              [x, 1, z1],
              [x, h, 0],
            ];
      for (const p of t) (pos.push(...p), nrm.push(n, 0, 0), cast.push(0));
    }
  } else quad([x0, 1, z1], [x1, 1, z1], [x1, 1, z0], [x0, 1, z0], [0, 1, 0], 1);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  g.setAttribute('aCast', new THREE.Float32BufferAttribute(cast, 1));
  return g;
}

/* kruh města (střed, poloměr, natočení ulic) – stejný pro barvu země (teren.js) i pro domy */
export function mestoKruh(seed, urb) {
  if (!(urb > 0.45)) return null;
  return {
    cx: (hash(1, 1, seed + 602) - 0.5) * 1200,
    cz: (hash(2, 2, seed + 602) - 0.5) * 1200,
    R: 900 + 3200 * (urb - 0.45),
    ax: hash(7, 7, seed + 601) * Math.PI,
  };
}

/**
 * Domy kolem místa přistání (jen Země). o = { seed, lat, lon, urb (0–1), lite }, ter = krajina (yAt, kindAt).
 * Vrací { meshes, vol(x, z) → je tu zástavba? } – stromy se pak v městě řídí.
 */
export function buildBudovy(o, ter, fbm) {
  const urb = o.urb || 0,
    seed = o.seed,
    out = [];
  /* 3.0b: v suchém podnebí (Köppen B) ploché střechy a hliněné zdi, a jen kde opravdu svítí sídlo (Ondřej 17. 12.: evropská
     vesnice uprostřed Sahary) */
  const sucho = o.kg >= 4 && o.kg <= 7;
  if (urb < (sucho ? 0.12 : 0.04)) return { meshes: out, nechat: () => -1, n: 0 };
  const domy = [],
    bloky = [];
  const volne = (x, z, r) => {
    if (Math.hypot(x, z) < 45 + r) return false;
    const k = ter.kindAt(x, z);
    return k === 2 || k === 3;
  };
  /* vesnice a předměstí: shluky domů podél ulice; první shluk blízko místa přistání (ať jsou domy vidět) */
  const nV = Math.round(2 + 10 * Math.min(1, urb * 2.2)),
    NMAX = o.lite ? 900 : 2600,
    kruhy = [];
  for (let v = 0; v < nV && domy.length < NMAX; v++) {
    const r = v === 0 ? 160 + 260 * hash(v, 1, seed + 501) : 350 + 4300 * Math.sqrt(hash(v, 1, seed + 501)),
      th = hash(v, 2, seed + 501) * TAU,
      cx = r * Math.sin(th),
      cz = -r * Math.cos(th),
      ax = hash(v, 3, seed + 501) * Math.PI,
      n = Math.round(12 + 70 * hash(v, 4, seed + 501) * (0.4 + urb)),
      R = 60 + 3.2 * n;
    kruhy.push([cx, cz, R + 30, 0.004]);
    for (let k = 0; k < n * 3 && domy.length < NMAX; k++) {
      /* domy po obou stranách hlavní ulice a několika příčných */
      const t = (hash(k, 5, seed + v) - 0.5) * 2 * R,
        side = hash(k, 6, seed + v) < 0.5 ? -1 : 1,
        lane = Math.floor(hash(k, 7, seed + v) * 3) - 1,
        off = side * (9 + 7 * hash(k, 8, seed + v)) + lane * 48,
        x = cx + Math.cos(ax) * t - Math.sin(ax) * off,
        z = cz + Math.sin(ax) * t + Math.cos(ax) * off;
      if (Math.hypot(x - cx, z - cz) > R || !volne(x, z, 8)) continue;
      const w = (sucho ? 6 : 8) + 5 * hash(k, 9, seed + v),
        d = (sucho ? 6 : 7) + 4 * hash(k, 10, seed + v),
        h = sucho ? 3.2 + 2.6 * hash(k, 11, seed + v) : 4.5 + 3.5 * hash(k, 11, seed + v);
      domy.push([
        x,
        z,
        w,
        h,
        d,
        ax + (lane ? Math.PI / 2 : 0) + (hash(k, 12, seed) - 0.5) * 0.12,
        hash(k, 13, seed + v),
      ]);
    }
  }
  /* město: pravoúhlá síť ulic, bloky domů, k centru výš */
  const M = mestoKruh(seed, urb);
  if (M) {
    const ax = M.ax,
      Rm = M.R,
      st = 70,
      cxm = M.cx,
      czm = M.cz,
      BMAX = o.lite ? 900 : 3200;
    kruhy.push([cxm, czm, Rm, 0.0012]);
    /* všechny bloky v kruhu, pak jen BMAX nejbližších k pozorovateli (jinak by limit uťal půlku města) */
    const kand = [];
    for (let i = -Math.ceil(Rm / st); i <= Math.ceil(Rm / st); i++)
      for (let j = -Math.ceil(Rm / st); j <= Math.ceil(Rm / st); j++) {
        const bx = i * st,
          bz = j * st,
          x0 = cxm + Math.cos(ax) * bx - Math.sin(ax) * bz,
          z0 = czm + Math.sin(ax) * bx + Math.cos(ax) * bz,
          dc = Math.hypot(bx, bz) / Rm;
        if (dc > 1 || hash(i, j, seed + 603) < 0.08 + 0.4 * dc * dc) continue; /* parky a řidší okraj */
        /* blok 50 × 50 m: 2–4 domy po obvodu */
        const nb = 2 + Math.floor(hash(i, j, seed + 604) * 3);
        for (let k = 0; k < nb; k++) {
          const u = (k + 0.5) / nb - 0.5,
            x = x0 + Math.cos(ax) * u * 46,
            z = z0 + Math.sin(ax) * u * 46;
          if (!volne(x, z, 12)) continue;
          /* výška: většinou 4–9 pater (evropské město), jen v samém centru velkoměsta občas výšková budova */
          const hr = hash(i * 7 + k, j, seed + 605),
            vez = urb > 0.9 && dc < 0.2 && hash(i, j * 3 + k, seed + 608) < 0.02,
            hh = vez ? 45 + 110 * hr : 11 + 16 * hr + 8 * (1 - dc);
          kand.push([x, z, 46 / nb - 3, hh, 22 + 20 * hash(k, j, seed + 606), ax, hash(i, k + j, seed + 607)]);
        }
      }
    kand.sort((p, q) => p[0] * p[0] + p[1] * p[1] - q[0] * q[0] - q[1] * q[1]);
    for (const b of kand.slice(0, BMAX)) bloky.push(b);
  }
  /* výška viditelné mřížky (jemný reliéf v dálce mřížka nemá) */
  const yG = (a, b) => {
    const g = ter.gridY ? ter.gridY(a, b) : -1e9;
    return g < -1e8 ? ter.yAt(a, b) : g;
  };
  const mk = (list, stit, styl = 0) => {
    if (!list.length) return null;
    const g = domGeo(stit),
      aB = new Float32Array(list.length * 4),
      mat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    mat.userData.budova = { stit: stit ? 1 : 0, styl };
    const im = new THREE.InstancedMesh(g, mat, list.length),
      m4 = new THREE.Matrix4(),
      qt = new THREE.Quaternion(),
      ps = new THREE.Vector3(),
      sc = new THREE.Vector3(),
      ay = new THREE.Vector3(0, 1, 0);
    list.forEach(([x, z, w, h, d, rot, r], k) => {
      /* spodek o kus pod terénem (svah) */
      const y = Math.min(yG(x - w / 2, z), yG(x + w / 2, z), yG(x, z - d / 2), yG(x, z + d / 2)) - 0.3;
      ps.set(x, y, z);
      qt.setFromAxisAngle(ay, rot);
      sc.set(w, h, d);
      m4.compose(ps, qt, sc);
      im.setMatrixAt(k, m4);
      aB[k * 4] = r;
      aB[k * 4 + 1] = w;
      aB[k * 4 + 2] = h;
      aB[k * 4 + 3] = d;
    });
    g.setAttribute('aBud', new THREE.InstancedBufferAttribute(aB, 4));
    im.count = list.length;
    im.castShadow = true;
    im.receiveShadow = true;
    im.instanceMatrix.needsUpdate = true;
    return im;
  };
  const a = sucho ? mk(domy, false, 1) : mk(domy, true),
    b = mk(bloky, false, sucho ? 1 : 0);
  if (a) out.push(a);
  if (b) out.push(b);
  /* kde je město, stromy jen v parcích (vrací true = tady nestavět strom) */
  const all = domy.concat(bloky);
  const cell = new Map(),
    key = (x, z) => Math.floor(x / 40) + ',' + Math.floor(z / 40);
  for (const [x, z] of all) cell.set(key(x, z), 1);
  /* zástavba = buňka s domem nebo plocha vesnice či města (stromy tam jen jako zahrady a parky) */
  /* hustota stromů v zástavbě (stromů na m²): ve vesnici zahrady 0,004, ve městě parky a stromořadí 0,0012, na místě domu 0;
     mimo zástavbu −1 (bez omezení) */
  const nechat = (x, z) => {
    if (cell.has(key(x, z))) return 0;
    let p = -1;
    for (const [a, b, R, q] of kruhy) if ((x - a) * (x - a) + (z - b) * (z - b) < R * R) p = p < 0 ? q : Math.min(p, q);
    return p;
  };
  return {
    meshes: out,
    nechat,
    n: all.length,
    domy: domy.length,
    bloky: bloky.length,
  };
}

/* materiál domů: barva omítky a střechy podle náhody, okna v síti 3 × 3 m, večer svítí */
export function budovyPatch(mat) {
  const ob = mat.onBeforeCompile,
    key = mat.customProgramCacheKey ? mat.customProgramCacheKey() : '',
    stit = mat.userData.budova ? mat.userData.budova.stit : 1,
    styl = mat.userData.budova ? mat.userData.budova.styl || 0 : 0;
  mat.customProgramCacheKey = () => key + 'bud' + stit + styl;
  mat.onBeforeCompile = (sh, r) => {
    if (ob) ob(sh, r);
    sh.uniforms.uStit = { value: stit };
    sh.uniforms.uStyl = { value: styl };
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nattribute float aCast; attribute vec4 aBud; varying float vCast; varying vec4 vBud; varying vec3 vLp; varying vec3 vLn;'
      )
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n  vCast = aCast; vBud = aBud; vLp = position * vec3(aBud.y, aBud.z, aBud.w); vLn = normal;'
      );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform float uStit, uStyl; varying float vCast; varying vec4 vBud; varying vec3 vLp; varying vec3 vLn;'
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
  {
    float r = vBud.x;
    vec3 om = mix(mix(vec3(0.62, 0.58, 0.50), vec3(0.70, 0.62, 0.42), fract(r * 7.3)), vec3(0.78, 0.76, 0.72), step(0.6, fract(r * 3.1)));
    vec3 st = uStit > 0.5 ? mix(vec3(0.42, 0.16, 0.10), vec3(0.30, 0.22, 0.20), step(0.7, fract(r * 5.7))) : vec3(0.34, 0.34, 0.35);
    if (uStit < 0.5) om = mix(om, vec3(0.55, 0.60, 0.66), step(0.75, fract(r * 11.3)) * step(30.0, vBud.z)); /* skleněné věže */
    /* suché podnebí: hliněné a omítnuté zdi v barvě písku, plochá střecha stejně */
    if (uStyl > 0.5) { om = mix(vec3(0.70, 0.58, 0.42), vec3(0.82, 0.73, 0.58), fract(r * 7.3)); om = mix(om, vec3(0.62, 0.45, 0.31), step(0.72, fract(r * 3.1))); st = om * 0.9; }
    vec3 c = vCast > 0.5 ? st : om;
    float win = 0.0;
    if (vCast < 0.5 && abs(vLn.y) < 0.5) {
      float u = abs(vLn.x) > 0.5 ? vLp.z : vLp.x, v = vLp.y;
      vec2 g = vec2(fract(u / 3.0), fract(v / 3.0));
      win = step(0.3, g.x) * step(g.x, 0.75) * step(0.35, g.y) * step(g.y, 0.8) * step(1.2, v) * step(v, vBud.z - 0.8);
      c = mix(c, vec3(0.08, 0.09, 0.11), win * 0.85);
    }
    diffuseColor.rgb *= c;
    vWinK = win * step(0.45, fract(r * 13.7 + floor(vLp.y / 3.0) * 0.37 + floor((abs(vLn.x) > 0.5 ? vLp.z : vLp.x) / 3.0) * 0.61));
  }`
      )
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n  totalEmissiveRadiance += vec3(1.0, 0.72, 0.38) * vWinK * smoothstep(0.1, 0.6, uNight) * 0.9;'
      )
      .replace('void main() {', 'float vWinK = 0.0;\nvoid main() {');
  };
  return mat;
}
