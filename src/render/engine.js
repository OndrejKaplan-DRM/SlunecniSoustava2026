// Soustava 200 – vykreslování a kamera. Skutečná měřítka: 1 jednotka = 1 km, kamera je vždy v počátku (plovoucí počátek),
// polohy těles se odečítají v 64 bitech. Těleso menší než ~1 px se nekreslí jako koule, ale jako značka na 2D plátně.
import { skupiny, cyklus } from '../core/slunce_aktivita.js';
import { AS } from '../core/asset.js';
import HI_IDS from '../data/hi.json';
import * as THREE from 'three';
import {
  B,
  N,
  P,
  idx,
  par,
  kids,
  root,
  SUN,
  EARTH,
  MOON,
  AU,
  updateAll,
  local,
  orbitSamples,
  period,
  semi,
  basis,
  spinRate,
  shape,
  jdNow,
  RING,
} from '../core/sim.js';
import * as SH from './shaders.js';
import { siteFrame, applyLightTime, clearLightTime } from '../core/misto.js';
import { createBelts } from './belts.js';
import { createL2 } from './l2.js';
import { createNitro } from './nitro.js';
import { createGranulace } from './granulace.js';
import { createFiltry } from './slunce_filtry.js';
import { RELIEF } from './relief.js';
import { createKrajina } from './krajina.js';
import { STAR_N, STAR_POS, STAR_MAG, STAR_TK, CON_LINES, CON_IDS, STAR_NAMES } from '../data/stardata.js';
import { CON_CZ, STAR_CZ } from '../data/connames.js';
import CAT from '../data/cat.json';

const DEG = Math.PI / 180,
  FOV = 45;
export const RATES = [1, 60, 600, 3600, 21600, 86400, 604800, 2592000, 31557600, 315576000];
export const RATE_LABEL = [
  'skutečný čas',
  '1 minuta / s',
  '10 minut / s',
  '1 hodina / s',
  '6 hodin / s',
  '1 den / s',
  '1 týden / s',
  '30 dní / s',
  '1 rok / s',
  '10 let / s',
];
const TYPE_COL = {
  planet: '#9fc2ff',
  dwarf: '#d7b9ff',
  moon: '#b9c4d6',
  asteroid: '#c9a57a',
  comet: '#8fe3ff',
  tno: '#c9a0ff',
  centaur: '#9fd6b0',
  interstellar: '#ff9f6b',
  star: '#ffd98a',
};
const hex = (c) =>
  '#' +
  c
    .map((x) =>
      Math.round(Math.min(1, Math.max(0, x)) * 255)
        .toString(16)
        .padStart(2, '0')
    )
    .join('');
function tempRGB(K) {
  const t = K / 100;
  const r = t <= 66 ? 1 : Math.min(1, 1.292936 * Math.pow(t - 60, -0.1332));
  const g =
    t <= 66
      ? Math.min(1, Math.max(0, 0.39008 * Math.log(t) - 0.63184))
      : Math.min(1, 1.129891 * Math.pow(t - 60, -0.0755));
  const b = t >= 66 ? 1 : t <= 19 ? 0 : Math.min(1, Math.max(0, 0.5432 * Math.log(t - 10) - 1.19625));
  return [r, g, b];
}
const dec64 = (s, T) => {
  const b = atob(s),
    u = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
  return new T(u.buffer);
};
const ORB_TH = [9, 0.95, 0.62, 0.48, 0.34, 0]; /* práh významu dráhy pro stupně 0–5 */
const sstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const CON_LV = [0, 1, 2.4, 4]; /* 1.5: stupeň 2 je tenčí a o něco slabší než plný stupeň 3 */
export function createEngine(canvas, overlay) {
  const S = {
    jd: jdNow(),
    rateIdx: 1,
    paused: false,
    focus: EARTH,
    sel: EARTH,
    hover: -1,
    orbMode: 2 /* 0 vypnuto, 1–5 stupně podle významu tělesa (viz ORB_TH) */,
    orbFade: true /* 1.9: dráha jako mizející stopa za tělesem (false = rovnoměrná čára) */,
    evSet:
      null /* 1.9: množina těles právě ukazovaného úkazu (jinak null); ostatní drobná tělesa, pásy a sondy ustoupí */,
    surf: null /* 1.10 pohled z povrchu: { i, lat, lon, az, el, fov, track, ox, oy, air } – kamera stojí na tělese a dívá se na oblohu */,
    skyDim: 0 /* 1.10: o kolik denní obloha přesvítí hvězdy a Mléčnou dráhu (0–1) */,
    labMode: 1,
    realBright: false,
    disco: false,
    conMode: 0,
    poleFx: 0 /* 1 → 0: probliknutí planet a drah při pohledu přesně shora nebo zdola */,
    starNames: false,
    sunMode: 0,
    sunWhite: false /* 3.0b: skutečná bílá barva Slunce (výchozí žlutá jako v atlasech) */,
    lock: false,
    gamma: 0,
    fps: 60,
    quality: 2,
    R: null,
    on: { focus() {}, select() {}, visit() {}, hud() {}, arrive() {}, flare() {}, fly() {} },
    overlays: [] /* kreslicí funkce 2D vrstvy (ctx, e) – moduly se přidávají přes push, pořadí = pořadí kreslení */,
    ticks: [] /* funkce volané jednou za snímek (dt v sekundách), před pohybem kamery – např. držené klávesy */,
    bus: {
      /* jednoduchá sběrnice událostí mezi moduly rozhraní: 'card' (karta překreslena), 'panel' (okno otevřeno/zavřeno), 'mission', 'mode' */
      h: {},
      on(ev, fn) {
        (this.h[ev] || (this.h[ev] = [])).push(fn);
      },
      emit(ev, a, b) {
        const l = this.h[ev];
        if (l) for (const fn of l) fn(a, b);
      },
    },
    items: [],
    camPos: new Float64Array(3),
  };
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    logarithmicDepthBuffer: true,
    powerPreference: 'high-performance',
  });
  /* 1.7: rozlišení vykreslování má strop v počtu bodů (4K televize, okno přes dva monitory) – jinak by na velké ploše
     spadla plynulost a s ní kvalita. Strop podle stupně kvality 0–2. */
  const PX_BUD = [1.7e6, 2.6e6, 4.4e6];
  const prFor = (w, h) =>
    Math.max(
      0.4,
      Math.min(
        S.quality >= 2 ? Math.min(window.devicePixelRatio || 1, 1.5) : S.quality === 1 ? 1 : 0.75,
        Math.sqrt(PX_BUD[Math.max(0, Math.min(2, S.quality))] / Math.max(1, w * h))
      )
    );
  let PR = prFor(window.innerWidth, window.innerHeight),
    lastArea = 0;
  renderer.setPixelRatio(PR);
  renderer.setClearColor(0x000000, 1);
  const krajina = createKrajina(S, renderer);
  S.krajina = krajina;
  const nitro = createNitro(S, renderer); /* 3.1: nitro Slunce – řez, ponor, sklenice, mikroskop */
  S.nitro = nitro;
  const scene = new THREE.Scene(),
    camera = new THREE.PerspectiveCamera(FOV, 1, 1, 1e12);
  nitro.scena(scene, camera); /* 3.1: kvůli překladu shaderů řezu dopředu */
  camera.matrixAutoUpdate = false;
  const ctx = overlay.getContext('2d');
  let W = 1,
    H = 1,
    F = 1,
    fovNow = FOV; /* 1.10: zorné pole se mění jen při pohledu z povrchu (dalekohled) */
  const setFov = (v) => {
    if (v === fovNow) return;
    fovNow = v;
    camera.fov = v;
    F = H / 2 / Math.tan((v * DEG) / 2);
  };
  function resize() {
    W = canvas.clientWidth || window.innerWidth;
    H = canvas.clientHeight || window.innerHeight;
    /* okno se výrazně změnilo (jiný monitor, celá obrazovka): kvalita dostane novou šanci */
    if (lastArea && Math.abs(Math.log((W * H) / lastArea)) > 0.25 && S.quality < 2) {
      S.quality = 2;
      S.requal = true;
    }
    lastArea = W * H;
    PR = prFor(W, H);
    renderer.setPixelRatio(PR);
    try {
      starMat.uniforms.uPx.value = Math.max(1, PR);
      cstMat.uniforms.uPx.value = Math.max(1, PR);
    } catch (e) {
      /* hvězdy ještě nejsou vytvořené (první volání při startu) */
    }
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    const d = Math.min(window.devicePixelRatio || 1, 2);
    overlay.width = Math.round(W * d);
    overlay.height = Math.round(H * d);
    ctx.setTransform(d, 0, 0, d, 0, 0);
    F = H / 2 / Math.tan((fovNow * DEG) / 2);
    wake();
  }
  window.addEventListener('resize', resize);

  // ---------- obloha: Mléčná dráha + 7 000 hvězd (Yale BSC) ----------
  const loader = new THREE.TextureLoader();
  const loadTex = (name, cb, srgb = true) =>
    loader.load(
      AS('maps/' + name + '.webp'),
      (t) => {
        t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        t.wrapS = THREE.RepeatWrapping;
        t.anisotropy = 4;
        try {
          renderer.initTexture(t);
        } catch (e) {
          /* nahraje se při prvním kreslení */
        }
        cb(t);
        wake();
      },
      undefined,
      () => cb(null)
    );
  const ce = Math.cos(23.4392911 * DEG),
    se = Math.sin(23.4392911 * DEG);
  const s2eq = new THREE.Matrix3().set(1, 0, 0, 0, -se, -ce, 0, ce, -se); // scéna (x, y, z) → ekliptika (x, −z, y) → rovník
  const skyMat = new THREE.ShaderMaterial({
    uniforms: { tSky: { value: null }, uS2Eq: { value: s2eq }, uGain: { value: 0.9 } },
    vertexShader: SH.SKY_VS,
    fragmentShader: SH.SKY_FS,
    side: THREE.BackSide,
    depthTest: false,
    depthWrite: false,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), skyMat);
  sky.frustumCulled = false;
  sky.renderOrder = -30;
  sky.visible = false;
  scene.add(sky);
  loadTex('milkyway', (t) => {
    if (t) {
      skyMat.uniforms.tSky.value = t;
      sky.visible = true;
    }
  });
  let starMat;
  {
    const pos = dec64(STAR_POS, Float32Array),
      mag = dec64(STAR_MAG, Uint8Array),
      tk = dec64(STAR_TK, Uint8Array),
      Pp = new Float32Array(STAR_N * 3),
      M = new Float32Array(STAR_N),
      C = new Float32Array(STAR_N * 3);
    for (let i = 0; i < STAR_N; i++) {
      const ra = pos[i * 2] * DEG,
        de = pos[i * 2 + 1] * DEG,
        x = Math.cos(de) * Math.cos(ra),
        y = Math.cos(de) * Math.sin(ra),
        z = Math.sin(de),
        ey = ce * y + se * z,
        ez = -se * y + ce * z;
      Pp[i * 3] = x;
      Pp[i * 3 + 1] = ez;
      Pp[i * 3 + 2] = -ey;
      M[i] = mag[i] / 30 - 2;
      C.set(tempRGB(Math.exp(Math.log(2000) + (tk[i] / 255) * Math.log(20))), i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(Pp, 3));
    g.setAttribute('aMag', new THREE.BufferAttribute(M, 1));
    g.setAttribute('aCol', new THREE.BufferAttribute(C, 3));
    starMat = new THREE.ShaderMaterial({
      uniforms: { uPx: { value: PR }, uNoc: { value: 0 }, uGain: { value: 1 } },
      vertexShader: SH.STAR_VS,
      fragmentShader: SH.STAR_FS,
      transparent: true,
      depthTest: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const pts = new THREE.Points(g, starMat);
    pts.frustumCulled = false;
    pts.renderOrder = -20;
    scene.add(pts);
  }
  /* 1.8a: hlavní pás planetek a Kuiperův pás (ilustrační tečky na skutečných typech drah) */
  const belts = (S.belts = createBelts(scene, S, sstep));

  const eq2s = (ra, de) => {
    const x = Math.cos(de) * Math.cos(ra),
      y = Math.cos(de) * Math.sin(ra),
      z = Math.sin(de);
    return new THREE.Vector3(x, -se * y + ce * z, -(ce * y + se * z));
  };
  const cons = [],
    starLab = [];
  let conMat,
    cstMat,
    conSeg = null,
    dipMat = [],
    conT = -1e9,
    conLv = 0,
    conPrev = 0;
  S.eq2s = (ra, de) => eq2s(ra, de);
  {
    const li = dec64(CON_LINES, Int16Array),
      LP = new Float32Array((li.length / 4) * 6),
      LT = new Float32Array((li.length / 4) * 2),
      LS = new Float32Array((li.length / 4) * 2),
      ends = new Map(),
      LD = new Float32Array((li.length / 4) * 2),
      del = {};
    let k = 0;
    for (const part of CON_IDS.split(',')) {
      const [id, cnt] = part.split(':'),
        c = new THREE.Vector3();
      for (let j = 0; j < +cnt; j++, k++) {
        const a = eq2s((li[k * 4] / 100 + 180) * DEG, (li[k * 4 + 1] / 100) * DEG),
          b = eq2s((li[k * 4 + 2] / 100 + 180) * DEG, (li[k * 4 + 3] / 100) * DEG);
        LP.set([a.x, a.y, a.z, b.x, b.y, b.z], k * 6);
        c.add(a).add(b);
        LT[k * 2 + 1] = 1;
        LS[k * 2] = LS[k * 2 + 1] = a.angleTo(b);
        ends.set(li[k * 4] + ',' + li[k * 4 + 1], a);
        ends.set(li[k * 4 + 2] + ',' + li[k * 4 + 3], b);
        if (del[id] === undefined) del[id] = Math.random();
        LD[k * 2] = LD[k * 2 + 1] = del[id];
      }
      const prev = cons.find((x) => x.id === id);
      if (prev) prev.c.add(c);
      else cons.push({ id, name: CON_CZ[id] || id, c });
    }
    cons.forEach((x) => x.c.normalize());
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(LP, 3));
    g.setAttribute('aT', new THREE.BufferAttribute(LT, 1));
    g.setAttribute('aLen', new THREE.BufferAttribute(LS, 1));
    g.setAttribute('aDel', new THREE.BufferAttribute(LD, 1));
    // jádro čáry + čtyři kopie posunuté o pixel se slabou intenzitou = jemný lem
    const cu = { uA: { value: 0.5 }, uG: { value: 99 }, uKid: { value: 0 }, uLv: { value: 0 } },
      mk = (fr) =>
        new THREE.ShaderMaterial({
          uniforms: {
            uA: cu.uA,
            uG: cu.uG,
            uKid: cu.uKid,
            uLv: cu.uLv,
            uFr: { value: fr },
            uOff: { value: new THREE.Vector2() },
            uC: { value: new THREE.Vector3(1, 1, 1) },
          },
          vertexShader: SH.CON_VS,
          fragmentShader: SH.CON_FS,
          transparent: true,
          depthTest: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });
    conMat = mk(1);
    conMat.cu = cu;
    S.conLines = new THREE.Group();
    S.conLines.visible = false;
    conMat.fringe = [];
    for (let q = 0; q < 5; q++) {
      const m = q ? mk(0.13) : conMat,
        l = new THREE.LineSegments(g, m);
      l.frustumCulled = false;
      l.renderOrder = -15;
      S.conLines.add(l);
      if (q) conMat.fringe.push(m);
    }
    scene.add(S.conLines);
    conSeg = LP;
    // Velký vůz: sedm hvězd Velké medvědice, v Česku vnímaných jako samostatný obrazec – silnější, teplejší čára a vlastní jméno.
    {
      const DIP = [
          [206.885, 49.313],
          [200.981, 54.925],
          [193.507, 55.96],
          [183.857, 57.033],
          [178.458, 53.695],
          [165.46, 56.382],
          [165.932, 61.751],
          [183.857, 57.033],
        ],
        ev = [...ends.values()]; // Alkaid, Mizar, Alioth, Megrez, Phecda, Merak, Dubhe, Megrez (RA, Dec J2000)
      const pt = DIP.map(([ra, de]) => {
        const v = eq2s(ra * DEG, de * DEG);
        let b = v,
          bd = Math.cos(0.6 * DEG);
        for (const e of ev) {
          const d = e.dot(v);
          if (d > bd) {
            bd = d;
            b = e;
          }
        }
        return b;
      }); // přichytit na konce stávajících čar
      const n = pt.length - 1,
        P = new Float32Array(n * 6),
        T = new Float32Array(n * 2),
        L = new Float32Array(n * 2),
        D = new Float32Array(n * 2),
        c = new THREE.Vector3();
      for (let j = 0; j < n; j++) {
        P.set([pt[j].x, pt[j].y, pt[j].z, pt[j + 1].x, pt[j + 1].y, pt[j + 1].z], j * 6);
        T[j * 2 + 1] = 1;
        L[j * 2] = L[j * 2 + 1] = pt[j].angleTo(pt[j + 1]);
        D[j * 2] = D[j * 2 + 1] = 0.2;
        c.add(pt[j]);
      }
      const dg = new THREE.BufferGeometry();
      dg.setAttribute('position', new THREE.BufferAttribute(P, 3));
      dg.setAttribute('aT', new THREE.BufferAttribute(T, 1));
      dg.setAttribute('aLen', new THREE.BufferAttribute(L, 1));
      dg.setAttribute('aDel', new THREE.BufferAttribute(D, 1));
      S.conDip = new THREE.Group();
      S.conDip.visible = false;
      dipMat = [];
      for (let q = 0; q < 5; q++) {
        const m = mk(q ? 0.42 : 0.9),
          l = new THREE.LineSegments(dg, m);
        l.frustumCulled = false;
        l.renderOrder = -14.5;
        S.conDip.add(l);
        dipMat.push(m);
      }
      scene.add(S.conDip);
      cons.push({ id: 'dip', name: 'Velký vůz', c: c.normalize(), dip: true });
    }
    const sp = dec64(STAR_POS, Float32Array),
      seen = new Set();
    // hvězdy na koncích čar: dohledat v katalogu (nejjasnější do 0,3°), aby zář seděla přesně na hvězdě a měla její jas a barvu
    {
      const smag = dec64(STAR_MAG, Uint8Array),
        stk = dec64(STAR_TK, Uint8Array),
        SV = new Float32Array(STAR_N * 3),
        ev = [...ends.values()],
        n = ev.length,
        EP = new Float32Array(n * 3),
        EM = new Float32Array(n),
        EC = new Float32Array(n * 3),
        lim = Math.cos(0.3 * DEG);
      for (let i = 0; i < STAR_N; i++) {
        const v = eq2s(sp[i * 2] * DEG, sp[i * 2 + 1] * DEG);
        SV[i * 3] = v.x;
        SV[i * 3 + 1] = v.y;
        SV[i * 3 + 2] = v.z;
      }
      let hit = 0;
      for (let j = 0; j < n; j++) {
        const v = ev[j];
        let best = -1,
          bm = 99;
        for (let i = 0; i < STAR_N; i++) {
          if (SV[i * 3] * v.x + SV[i * 3 + 1] * v.y + SV[i * 3 + 2] * v.z < lim) continue;
          const m = smag[i] / 30 - 2;
          if (m < bm) {
            bm = m;
            best = i;
          }
        }
        if (best >= 0) {
          hit++;
          EP[j * 3] = SV[best * 3];
          EP[j * 3 + 1] = SV[best * 3 + 1];
          EP[j * 3 + 2] = SV[best * 3 + 2];
          EM[j] = bm;
          EC.set(tempRGB(Math.exp(Math.log(2000) + (stk[best] / 255) * Math.log(20))), j * 3);
        } else {
          EP[j * 3] = v.x;
          EP[j * 3 + 1] = v.y;
          EP[j * 3 + 2] = v.z;
          EM[j] = 4.8;
          EC.set([0.85, 0.9, 1], j * 3);
        }
      }
      const sg = new THREE.BufferGeometry();
      sg.setAttribute('position', new THREE.BufferAttribute(EP, 3));
      sg.setAttribute('aMag', new THREE.BufferAttribute(EM, 1));
      sg.setAttribute('aCol', new THREE.BufferAttribute(EC, 3));
      cstMat = new THREE.ShaderMaterial({
        uniforms: { uPx: { value: PR }, uS: { value: 0 }, uKid: cu.uKid },
        vertexShader: SH.CST_VS,
        fragmentShader: SH.CST_FS,
        transparent: true,
        depthTest: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      S.conStars = new THREE.Points(sg, cstMat);
      S.conStars.frustumCulled = false;
      S.conStars.renderOrder = -14;
      S.conStars.visible = false;
      scene.add(S.conStars);
      S.conStat = { ends: n, hit };
    }
    for (const [i, n] of STAR_NAMES) {
      if (i > 60 || seen.has(n)) continue;
      seen.add(n);
      starLab.push({ name: STAR_CZ[n] || n, c: eq2s(sp[i * 2] * DEG, sp[i * 2 + 1] * DEG) });
    }
  }
  // ---------- tělesa ----------
  const gran = createGranulace(); /* 3.2: zrna Slunce, načtou se až u něj */
  const filtry = createFiltry(() => wake()); /* 3.2: skutečné snímky v H-alfa a 304 Å, načtou se až s filtrem */
  const GEO = [
    new THREE.SphereGeometry(1, 32, 16),
    new THREE.SphereGeometry(1, 96, 48),
    new THREE.SphereGeometry(1, 256, 128),
  ];
  const QUAD = new THREE.PlaneGeometry(2, 2),
    RIBBON = new THREE.PlaneGeometry(1, 1, 1, 32);
  RIBBON.translate(0, 0.5, 0);
  const blank = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1);
  blank.needsUpdate = true;
  const ringTex = (fn) => {
    const d = new Uint8Array(256 * 4);
    for (let k = 0; k < 256; k++) {
      const c = fn(k / 255);
      d.set(c, k * 4);
    }
    const t = new THREE.DataTexture(d, 256, 1);
    t.colorSpace = THREE.SRGBColorSpace;
    t.magFilter = t.minFilter = THREE.LinearFilter;
    t.needsUpdate = true;
    return t;
  };
  const band = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));
  const RINGS = {
    saturn: {
      io: [74510, 140390],
      op: 1,
      tex: ringTex((x) => {
        const k = Math.round(x * 255) * 4;
        return [RING[k], RING[k + 1], RING[k + 2], RING[k + 3]];
      }),
    },
    jupiter: {
      io: [92000, 226000],
      op: 1,
      /* 2.3: prachové prstence jsou zepředu skoro neviditelné – slabší halo a pavučinové prstence, hlavní prstenec zůstává */
      tex: ringTex((x) => [150, 120, 95, 30 * band(x, 0.26, 0.02) + 2.5 * (x < 0.27 ? 1 : 0.3)]),
    },
    uranus: {
      io: [38000, 51500],
      op: 1,
      tex: ringTex((x) => [
        150,
        160,
        170,
        4 +
          190 * band(x, 0.975, 0.012) +
          70 *
            (band(x, 0.29, 0.006) +
              band(x, 0.33, 0.006) +
              band(x, 0.5, 0.006) +
              band(x, 0.58, 0.006) +
              band(x, 0.69, 0.006) +
              band(x, 0.76, 0.006)),
      ]),
    },
    neptune: {
      io: [41900, 63500],
      op: 1,
      tex: ringTex((x) => [
        140,
        140,
        160,
        6 + 120 * band(x, 0.97, 0.012) + 60 * band(x, 0.52, 0.012) + 25 * band(x, 0.0, 0.03),
      ]),
    },
    chariklo: {
      io: [385, 410],
      op: 1,
      tex: ringTex((x) => [190, 190, 190, 200 * band(x, 0.24, 0.1) + 110 * band(x, 0.8, 0.06)]),
    },
    haumea: { io: [2250, 2330], op: 1, tex: ringTex((x) => [170, 170, 170, 150 * band(x, 0.5, 0.3)]) },
  };
  const ATM = {
    earth: [0.025, 1.0, [0.3, 0.55, 1.0]],
    venus: [0.02, 0.6, [1.0, 0.9, 0.65]],
    mars: [0.015, 0.3, [0.9, 0.62, 0.45]],
    titan: [0.09, 0.75, [0.95, 0.62, 0.25]],
    pluto: [0.04, 0.22, [0.35, 0.5, 0.9]],
    triton: [0.02, 0.08, [0.6, 0.7, 0.9]],
  };
  const RIMC = {
    jupiter: [0.9, 0.8, 0.65],
    saturn: [0.95, 0.87, 0.65],
    uranus: [0.6, 0.9, 0.95],
    neptune: [0.35, 0.5, 1.0],
  };
  const RIM = {
    venus: 0.3,
    mars: 0.22,
    titan: 0.35,
    jupiter: 0.14,
    saturn: 0.14,
    uranus: 0.22,
    neptune: 0.25,
    pluto: 0.06,
  };
  /* sklon magnetického dipólu k ose rotace ve stupních (Země 9,2; Jupiter 9,6; Saturn < 1; Uran 59; Neptun 47) */
  const MAGTILT = { earth: 9.21, jupiter: 9.6, saturn: 0, uranus: 59, neptune: 47 };
  /* zeměpisná délka severního geomagnetického pólu (střed oválu polární záře): Země 72,76° z. d. – NOAA, WMM2025 pro 2025.0
     (80,79° s. š. geocentricky; jižní pól protilehlý: 80,79° j. š., 107,24° v. d.). Do 1.8m −107° (blíž dávné poloze
     severního magnetického pólu v Kanadě). Ostatní planety: směr náklonu jen ilustrační. */
  const MAGAZ = { earth: -72.76 };
  const magPole = (deg, id) => {
    const t = deg * DEG,
      az = MAGAZ[id] !== undefined ? MAGAZ[id] * DEG : -1.87;
    return new THREE.Vector3(Math.sin(t) * Math.cos(az), Math.sin(t) * Math.sin(az), Math.cos(t));
  };
  const AUR = {
    earth: [
      [0.55, 0.36, 0.035, 0],
      [0.25, 1.0, 0.45],
    ],
    jupiter: [
      [0.5, 0.26, 0.035, 3],
      [0.55, 0.45, 1.0],
    ],
    saturn: [
      [0.3, 0.24, 0.03, 5],
      [0.6, 0.5, 1.0],
    ],
    uranus: [
      [0.2, 0.5, 0.06, 7],
      [0.5, 0.8, 1.0],
    ],
  };
  // výtrysky: gejzíry Enceladu u jižního pólu, sopečné chocholy Io (Pele, Loki) – směr v soustavě tělesa, délka a šířky v poloměrech
  const PLUME = {
    enceladus: [
      [[0, 0, -1], 2.2, 0.08, 0.9, [0.75, 0.88, 1.0], 0.5],
      [[0.12, 0.05, -0.99], 1.6, 0.06, 0.6, [0.75, 0.88, 1.0], 0.35],
    ],
    io: [
      [[-0.24, 0.92, -0.32], 0.22, 0.03, 0.3, [0.95, 0.9, 0.7], 0.5],
      [[0.61, 0.76, 0.22], 0.14, 0.03, 0.22, [0.8, 0.9, 1.0], 0.4],
    ],
  };
  const kindOf = (b) =>
    b.id === 'earth'
      ? 4
      : (b.atm && b.atm.gas) || b.id === 'venus' || b.id === 'titan'
        ? 2
        : b.type === 'comet'
          ? 3
          : b.type === 'tno' || (b.type === 'dwarf' && b.id !== 'ceres') || (b.type === 'moon' && (b.albedo || 0) > 0.3)
            ? 1
            : 0;
  const occOf = B.map((b, i) => {
    const o = [];
    if (par[i] >= 0 && par[i] !== SUN) o.push(par[i]);
    const ks = [...kids[i]].sort((x, y) => B[y].R - B[x].R);
    for (const k of ks) {
      if (o.length >= 4) break;
      if (i === SUN) break;
      o.push(k);
    }
    return o;
  });
  const R = B.map(() => ({
    mesh: null,
    tex: 0,
    used: 0,
    pr: 0,
    dist: 1,
    z: 0,
    sx: 0,
    sy: 0,
    orbit: null,
    rel: new THREE.Vector3(),
  }));
  S.R = R;
  const gamU = { fill: { value: 0 }, gam: { value: 1 } };
  /* úroveň 2 map (dlaždice 16k/8k, render/l2.js) – jeden atlas pro těleso v ohnisku */
  const l2 = createL2({ THREE, renderer, AS, wake: () => wake() });
  S.l2 = l2;
  let texCount = 0;
  const m9 = new Array(9);

  function makeBody(i) {
    const b = B[i],
      sp = shape[i],
      r = R[i],
      isSun = i === SUN,
      col = b.col || b.color || [0.6, 0.6, 0.6];
    const U = {
      tMap: { value: blank },
      tHi: { value: blank },
      uHi: { value: 0 },
      tL2: l2.U.tL2,
      tL2i: l2.U.tL2i,
      uL2s: l2.U.uL2s,
      uL2: { value: new THREE.Vector4(1, 1, 4, 0) },
      tAux: { value: blank },
      uCity: { value: 1 },
      tLights: { value: blank },
      uLights: { value: 0 },
      tRel: { value: blank },
      uRel: { value: new THREE.Vector4() },
      tCl: { value: blank } /* Země: oblačnost (NASA Blue Marble), uClH = podrobná 8192 px */,
      uClH: { value: 0 },
      uRed: { value: i === MOON ? 1 : 0 },
      tRing: { value: blank },
      uHasMap: { value: 0 },
      uHasAux: { value: 0 },
      uKind: { value: kindOf(b) },
      uDet: { value: 0 },
      uSeed: { value: sp.seed * 7 },
      uFill: gamU.fill,
      uGam: gamU.gam,
      uAtmK: { value: RIM[b.id] || 0 },
      uSunR: { value: 0.005 },
      uRad: { value: b.R },
      uTime: { value: 0 },
      uCol: { value: new THREE.Vector3(...col) },
      uSun: { value: new THREE.Vector3(1, 0, 0) },
      uAtmCol: { value: new THREE.Vector3(...((ATM[b.id] && ATM[b.id][2]) || RIMC[b.id] || [1, 1, 1])) },
      uPole: { value: new THREE.Vector3(0, 1, 0) },
      uCtr: { value: r.rel },
      uRingSh: { value: new THREE.Vector3(0, 1, 0) },
      uRot: { value: new THREE.Matrix3() },
      uOcc: { value: [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()] },
      uAur: { value: new THREE.Vector4(...(AUR[b.id] ? AUR[b.id][0] : [0, 0.3, 0.05, 0])) },
      uAurC: { value: new THREE.Vector3(...(AUR[b.id] ? AUR[b.id][1] : [0, 0, 0])) },
      uAurP: { value: magPole(MAGTILT[b.id] || 0, b.id) },
      uExp: { value: 1 },
      uAbc: { value: new THREE.Vector3(...sp.a) },
      uShp: { value: new THREE.Vector3(sp.lump, sp.neck, sp.seed) },
      uMode: { value: S.sunMode },
      uFlare: { value: new THREE.Vector4(1, 0, 0, 0) },
      uQ: { value: 2 },
      uCor: { value: 0 },
      uAR: { value: isSun ? Array.from({ length: 24 }, () => new THREE.Vector4(0, 0, 1, 0)) : [] },
      uAB: { value: isSun ? Array.from({ length: 24 }, () => new THREE.Vector4(0, 0.5, 1, 0.03)) : [] },
      uBila: { value: 0 },
      uRez: { value: new THREE.Vector4(0, 0, 0, 0) } /* 3.1: řez Sluncem (render/nitro.js) */,
      uZv: { value: new THREE.Vector4(0, 0, 0, 0) } /* 3.1: chvění Slunce jako zvon */,
      uNeu: { value: new THREE.Vector2(0.1, 1) } /* 3.1 (P02): filtr neutrina */,
      tGran: { value: isSun ? gran.tex : null } /* 3.2: zrna ze skutečného filmu (render/granulace.js) */,
      tHa: { value: isSun ? filtry.sada(0).tp : null } /* 3.2: povrch ve filtru (render/slunce_filtry.js) */,
      uHa: { value: 0 },
      uGran: { value: new THREE.Vector2(0, 0) },
    };
    const mat = new THREE.ShaderMaterial({
      uniforms: U,
      vertexShader: isSun ? SH.SUN_VS : SH.BODY_VS,
      fragmentShader: isSun ? SH.SUN_FS : SH.BODY_FS,
    });
    const mesh = new THREE.Mesh(GEO[1], mat);
    mesh.matrixAutoUpdate = false;
    mesh.frustumCulled = false;
    scene.add(mesh);
    r.mesh = mesh;
    r.U = U;
    if (isSun) makeLoops(mesh);
    const rg = RINGS[b.id];
    if (rg) {
      const g = new THREE.RingGeometry(rg.io[0] / b.R, rg.io[1] / b.R, 160, 1);
      const rm = new THREE.ShaderMaterial({
        uniforms: {
          tRing: { value: rg.tex },
          uSun: U.uSun,
          uPole: U.uPole,
          uCtr: U.uCtr,
          uIO: { value: new THREE.Vector3(rg.io[0] / b.R, rg.io[1] / b.R, rg.op) },
          uRad: U.uRad,
          uSunR: U.uSunR,
          uFill: gamU.fill,
          uGam: gamU.gam,
          uFlat: { value: 1 - (b.flat || 0) },
          uOcc: { value: b.id === 'jupiter' ? 0.12 : b.id === 'neptune' ? 0.25 : b.id === 'uranus' ? 0.5 : 1 },
        },
        vertexShader: SH.RING_VS,
        fragmentShader: SH.RING_FS,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
      });
      const ring = new THREE.Mesh(g, rm);
      ring.frustumCulled = false;
      mesh.add(ring);
      U.tRing.value = rg.tex;
      U.uRingSh.value.set(rg.io[0] / b.R, rg.io[1] / b.R, b.id === 'saturn' ? 1 : 0.5);
    }
    const at = ATM[b.id];
    if (at) {
      const am = new THREE.ShaderMaterial({
        uniforms: {
          uCtr: U.uCtr,
          uSun: U.uSun,
          uC: { value: new THREE.Vector3(...at[2]) },
          uRad: U.uRad,
          uH: { value: at[0] },
          uK: { value: at[1] },
          uFill: gamU.fill,
        },
        vertexShader: SH.ATM_VS,
        fragmentShader: SH.ATM_FS,
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const a = new THREE.Mesh(GEO[1], am);
      a.scale.setScalar(1 + at[0]);
      a.frustumCulled = false;
      mesh.add(a);
    }
    if (isSun || b.type === 'comet' || b.coma) {
      const gm = new THREE.ShaderMaterial({
        uniforms: {
          uS: { value: 1 },
          uC: { value: new THREE.Vector3(...(isSun ? [1, 0.74, 0.42] : [0.7, 0.92, 1])) },
          uI: { value: 1 },
          uCore: { value: 0.1 },
          uDiskD: { value: 0.25 },
          uRay: { value: isSun ? 1 : 0 },
          uCor: { value: 0 },
          uCR: { value: 0.06 },
          uAx: { value: new THREE.Vector2(0, 1) },
          uSt: { value: Array.from({ length: 8 }, () => new THREE.Vector4()) },
        },
        vertexShader: SH.GLOW_VS,
        fragmentShader: SH.GLOW_FS,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      r.glow = new THREE.Mesh(QUAD, gm);
      r.glow.frustumCulled = false;
      r.glow.matrixAutoUpdate = false;
      scene.add(r.glow);
    }
    if (PLUME[b.id])
      r.plumes = PLUME[b.id].map((q) => {
        const tm = new THREE.ShaderMaterial({
          uniforms: {
            uN: { value: new THREE.Vector3() },
            uA: { value: new THREE.Vector3() },
            uB: { value: new THREE.Vector3(0, 1, 0) },
            uL: { value: q[1] * b.R },
            uW0: { value: q[2] * b.R },
            uW1: { value: q[3] * b.R },
            uCurv: { value: 0 },
            uC: { value: new THREE.Vector3(...q[4]) },
            uI: { value: q[5] },
            uFall: { value: 1.6 },
          },
          vertexShader: SH.TAIL_VS,
          fragmentShader: SH.TAIL_FS,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
        });
        const m = new THREE.Mesh(RIBBON, tm);
        m.frustumCulled = false;
        m.visible = false;
        scene.add(m);
        m.userData.d = q[0];
        return m;
      });
    if (b.type === 'comet' || b.coma) {
      r.tails = [
        [0.45, 0.68, 1],
        [1, 0.9, 0.72],
      ].map((c) => {
        const tm = new THREE.ShaderMaterial({
          uniforms: {
            uN: { value: r.rel },
            uA: { value: new THREE.Vector3() },
            uB: { value: new THREE.Vector3() },
            uL: { value: 1 },
            uW0: { value: 1 },
            uW1: { value: 1 },
            uCurv: { value: 0 },
            uC: { value: new THREE.Vector3(...c) },
            uI: { value: 0 },
            uFall: { value: 1.5 },
          },
          vertexShader: SH.TAIL_VS,
          fragmentShader: SH.TAIL_FS,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
        });
        const m = new THREE.Mesh(RIBBON, tm);
        m.frustumCulled = false;
        scene.add(m);
        return m;
      });
    }
  }
  /* 3.0: skupiny skvrn podle slunečního cyklu (skutečné číslo skvrn SILSO pro daný měsíc, src/core/slunce_aktivita.js);
     nad nimi magnetické smyčky, protuberance a erupce. Přepočet, když se datum posune o víc než čtvrt hodiny. */
  const AR = [],
    SKV = { jd: -1e9, list: [] };
  function obnovSkvrny(U) {
    if (Math.abs(S.jd - SKV.jd) < 0.01) return;
    SKV.jd = S.jd;
    const L = (SKV.list = skupiny(S.jd, 24));
    AR.length = 0;
    for (let k = 0; k < 24; k++) {
      const g = L[k],
        v = U.uAR.value[k],
        w = U.uAB.value[k];
      if (!g) {
        v.set(0, 0, 1, 0);
        w.set(0, 0.5, 1, 0.03);
        continue;
      }
      const lo = g.lon * DEG,
        la = g.lat * DEG;
      v.set(Math.cos(la) * Math.cos(lo), Math.cos(la) * Math.sin(lo), Math.sin(la), g.A);
      w.set(g.sklon, g.seed, g.n, g.roz);
      AR.push(new THREE.Vector3(v.x, v.y, v.z));
    }
  }
  S.slunceCyklus = () => Object.assign(cyklus(S.jd), { skupiny: SKV.list.length });
  S.setSunWhite = (b) => {
    S.sunWhite = !!b;
    S.wake && S.wake();
  };
  /* 3.0b: místo tělesa (šířka, délka jako v mapě: délka = (u − 0,5)·360°, stejně jako S.subPoint) → směr kamery [yaw, pitch] */
  const nadM = new Array(9);
  const smerMista = (i, lat, lon, jd) => {
    basis(i, jd, nadM);
    const la = lat * DEG,
      lo = lon * DEG,
      bx = Math.cos(la) * Math.cos(lo),
      by = Math.cos(la) * Math.sin(lo),
      bz = Math.sin(la),
      m = nadM;
    return [bx * m[0] + by * m[3] + bz * m[6], bx * m[1] + by * m[4] + bz * m[7], bx * m[2] + by * m[5] + bz * m[8]];
  };
  S.smerNad = (i, lat, lon) => {
    const v = smerMista(i, lat, lon, S.jd);
    return [Math.atan2(v[2], v[0]), Math.asin(Math.max(-1, Math.min(1, v[1])))];
  };
  /* posunout čas nejvýš o ±0,6 dne tak, aby bylo místo co nejblíž místnímu poledni (Velká rudá skvrna na denní straně) */
  S.polednePro = (i, lat, lon) => {
    if (!B[i] || i === 0) return 0;
    const sx = -P[i * 3],
      sy = -P[i * 3 + 1],
      sz = -P[i * 3 + 2],
      sl = Math.hypot(sx, sy, sz) || 1,
      jd0 = S.jd;
    let best = -2,
      bj = jd0;
    for (let k = -96; k <= 96; k++) {
      const jd = jd0 + (k * 0.6) / 96,
        v = smerMista(i, lat, lon, jd),
        d = (v[0] * sx + v[1] * sy + v[2] * sz) / sl;
      if (d > best) ((best = d), (bj = jd));
    }
    S.jd = bj;
    wake();
    return bj - jd0;
  };
  /* 3.0: kamera nad k-tou největší skupinou skvrn (výpravy a karta Slunce); vys = výška nad povrchem v poloměrech Slunce */
  S.ukazSkvrnu = (k = 0, vys) => {
    if (S.surf) return false;
    if (S.focus !== SUN) S.jump(SUN);
    SKV.jd = -1e9;
    obnovSkvrny(R[SUN].U);
    const g = SKV.list[Math.min(k, SKV.list.length - 1)];
    if (!g) return false;
    const m = new Array(9);
    basis(SUN, S.jd, m);
    const lo = g.lon * DEG,
      la = g.lat * DEG,
      bx = Math.cos(la) * Math.cos(lo),
      by = Math.cos(la) * Math.sin(lo),
      bz = Math.sin(la),
      vx = bx * m[0] + by * m[3] + bz * m[6],
      vy = bx * m[1] + by * m[4] + bz * m[7],
      vz = bx * m[2] + by * m[5] + bz * m[8];
    S.autoRot = false;
    cam.yaw = Math.atan2(vz, vx);
    cam.pitch = Math.asin(Math.max(-1, Math.min(1, vy)));
    if (vys) cam.altT = celeAlt(SUN, vys * shape[SUN].rmax);
    return true;
  };
  /* koronograf: přilbové paprsky v soustavě Slunce [šířka °, délka °, šířka rad, síla] – ilustrace, rozložení jako kolem maxima cyklu */
  const STREAM = [
    [8, 20, 0.3, 1],
    [-14, 200, 0.28, 1],
    [38, 110, 0.22, 0.8],
    [-42, 290, 0.24, 0.8],
    [-5, 115, 0.2, 0.6],
    [24, 300, 0.2, 0.7],
    [57, 240, 0.17, 0.5],
    [-60, 60, 0.17, 0.5],
  ].map((a) => {
    const lo = a[1] * DEG,
      la = a[0] * DEG;
    return [Math.cos(la) * Math.cos(lo), Math.cos(la) * Math.sin(lo), Math.sin(la), a[2], a[3]];
  });
  let loops = null;
  function makeLoops(mesh) {
    const U = R[SUN].U;
    const m = new THREE.ShaderMaterial({
      uniforms: {
        uCtr: U.uCtr,
        uRad: U.uRad,
        uRot: U.uRot,
        uTime: U.uTime,
        uMode: U.uMode,
        uFlare: U.uFlare,
        uAR: U.uAR,
        uAB: U.uAB,
        uI: { value: 0 },
        uErupt: { value: 0 },
        tPr: { value: filtry.sada(0).to },
        uPr: { value: 0 },
        uPas: { value: new THREE.Vector3(0.12, 1.002, 4096) },
      },
      vertexShader: SH.PROM_VS,
      fragmentShader: SH.PROM_FS,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    loops = new THREE.Mesh(GEO[0], m);
    loops.scale.setScalar(1.8);
    loops.frustumCulled = false;
    mesh.add(loops);
  }
  let flare = { t: -1, next: 4, k: 0 };
  S.flareNow = (k) => {
    flare.next = 0;
    flare.force = k;
  };
  S.setSunMode = (m) => {
    S.sunMode = m;
    S.filtrPredem(m);
    wake();
  };
  /* skutečné snímky pro filtr předem (příběh P17 je potřebuje hned po stisku tlačítka) */
  S.filtrPredem = (m) => filtry.nacti(m, S.granMaly);
  S.filtrStav = (m) => (({ stav, podil }) => ({ stav, podil }))(filtry.sada(m)); /* zkoušky */
  function needTex(i) {
    const r = R[i];
    if (r.tex !== 0) return;
    r.tex = 1;
    loadTex(B[i].id, (t) => {
      if (!t) {
        r.tex = -1;
        return;
      }
      r.tex = 2;
      texCount++;
      r.U.tMap.value = t;
      r.U.uHasMap.value = 0.001;
      r.mw = t.image.width || 512;
    });
    if (i === EARTH) {
      loadTex(
        'earth_aux',
        (t) => {
          if (t) {
            r.U.tAux.value = t;
            r.U.uHasAux.value = 1;
          }
        },
        false
      );
      loadTex(
        'earth_clouds',
        (t) => {
          if (!t) return;
          r.mraky = t;
          if (!r.U.uClH.value) r.U.tCl.value = t;
        },
        false
      );
    }
  }
  // Velké mapy (maps/hi/<id>.webp, seznam src/hi.json): stahují se až zblízka po příletu, dekódují se mimo hlavní vlákno (createImageBitmap)
  // a prolnou se přes malou mapu. V paměti nejvýš HI_MAX; na telefonu a tabletu a při snížené kvalitě (S.quality 0) se nenačítají.
  const HI_ZOOM = new Set(['venus']),
    HI = new Set(HI_IDS),
    hiLog = [],
    hiPin = new Set(); /* velké mapy načtené předem na úvodu: nevyhazují se */
  /* kolik velkých map smí být v paměti vedle připíchnutých (těleso v ohnisku a jedno předchozí). 3.3: připíchnuté se počítaly dvakrát
     (jednou tady, jednou vynecháním ze seznamu níž) a ve výkonné třídě zůstávalo v grafice až 12 velkých map místo 7 */
  const HI_MAX = 2;
  let hiBusy = false;
  S.hiLog = hiLog;
  S.hiOff = false;
  const hiCan = () =>
    !S.hiOff &&
    S.quality > 0 &&
    typeof createImageBitmap === 'function' &&
    renderer.capabilities.maxTextureSize >= 4096 &&
    /* telefon velké mapy nenačítá; tablet jen když na ně má paměť (S.hiTab nastaví rozhraní podle třídy zařízení) */
    !/\bmob\b/.test(document.body.className) &&
    (S.hiTab || !/\btab\b/.test(document.body.className));
  /* Doplňkové mapy k velké mapě (verze 1.8m), jeden kanál (R8), načítají se po velké mapě tělesa a zahazují se s ní:
     - Země: noční světla, NASA Black Marble 2016 (3 km), 8192 × 4096 (43 MB v grafice se zmenšeninami); bez nich zůstávají
       světla z malé pomocné mapy (2048 px); 3.2: oblačnost NASA Blue Marble 8192 × 4096 (bez ní 2048 px);
     - Měsíc, Mars, Merkur, Země, Ceres a Vesta: reliéf – sklony terénu k východu a k severu z výškových map, 5760 × 2880
       každý, nad sebou v jednom obrázku (44 MB); shader podle nich nakloní normálu a spočítá stíny u rozhraní dne a noci
       (relief.js, tools/maps/relief.py). */
  const EXTRA = {
    earth: [
      { url: 'maps/hi/earth_clouds.webp', tex: 'tCl', on: 'uClH', zpet: 'mraky' },
      { url: 'maps/hi/earth_lights.webp', tex: 'tLights', on: 'uLights' },
    ],
  };
  for (const id in RELIEF)
    (EXTRA[id] || (EXTRA[id] = [])).push({
      url: `maps/hi/${id}_relief.webp`,
      tex: 'tRel',
      on: 'uRel',
      relief: RELIEF[id],
    });
  /* 3.3: jakmile je velká mapa v grafice, rozbalený obrázek se z paměti pustí (reliéf 5760² drží 132 MB, oblačnost Země 134 MB). Kdo ztratí
     grafiku, mapu nemá z čeho nahrát znovu, proto ji webglcontextlost zahodí a po návratu se stáhne ze složky nebo z mezipaměti. */
  function doGrafiky(t, bm) {
    try {
      renderer.initTexture(t);
      bm.close();
    } catch (e) {
      /* nahraje se při prvním kreslení, obrázek zatím zůstane */
    }
  }
  /* r.xt[k]: 0 = ne, 1 = stahuje se, 2 = v grafice, −1 = nejde; další mapa až po předchozí */
  function needExtra(i, k = 0) {
    const r = R[i],
      e = (EXTRA[B[i].id] || [])[k],
      X = r.xt || (r.xt = []);
    if (!e) return;
    const dal = () => needExtra(i, k + 1);
    if (X[k]) return;
    if (typeof window !== 'undefined' && window.S200_ASSETS && !window.S200_ASSETS[e.url]) return dal();
    X[k] = 1;
    fetch(AS(e.url))
      .then((q) => {
        if (!q.ok) throw new Error('http');
        return q.blob();
      })
      .then((bl) =>
        createImageBitmap(bl, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' })
      )
      .then((bm) => {
        if (r.hi !== 2 || X[k] !== 1) {
          bm.close();
          if (X[k] === 1) X[k] = 0;
          return;
        }
        const t = new THREE.Texture(bm);
        t.flipY = false;
        t.format = THREE.RedFormat;
        t.internalFormat = 'R8';
        t.colorSpace = THREE.NoColorSpace;
        t.wrapS = THREE.RepeatWrapping;
        t.needsUpdate = true;
        r.xpx = (r.xpx || 0) + bm.width * bm.height;
        doGrafiky(t, bm);
        r.U[e.tex].value = t;
        if (e.relief) r.relief = e.relief;
        else r.U[e.on].value = 1;
        X[k] = 2;
        uvolni(i);
        wake();
        dal();
      })
      .catch(() => {
        X[k] = -1;
        dal();
      });
  }
  /* Nejvýš HI_MAX velkých map vedle připíchnutých; nad rozpočtem paměti (třída zařízení, S.rozpocet) se nejdřív pustí doplňky těles
     mimo ohnisko (reliéf, oblačnost, noční světla), potom celé velké mapy. Déle nepoužité dřív. */
  function uvolni(i) {
    const jina = [];
    for (let j = 0; j < N; j++) if (R[j].hi === 2 && j !== i && j !== S.focus) jina.push(j);
    jina.sort((a, b) => R[a].used - R[b].used);
    const volne = jina.filter((j) => !hiPin.has(j));
    while (volne.length > HI_MAX - 1) dropHi(volne.shift());
    for (const j of jina) if (S.texMem() > S.rozpocet) dropExtra(j);
    while (volne.length && S.texMem() > S.rozpocet) dropHi(volne.shift());
  }
  function dropExtra(i) {
    const r = R[i];
    (EXTRA[B[i].id] || []).forEach((e, k) => {
      const X = r.xt || [];
      if (X[k] === 2) {
        const t = r.U[e.tex].value;
        r.U[e.tex].value = (e.zpet && r[e.zpet]) || blank;
        if (e.relief) {
          r.relief = null;
          r.relN = 0;
          r.U[e.on].value.x = 0;
        } else r.U[e.on].value = 0;
        t.dispose();
        if (t.image && t.image.close) t.image.close();
      }
      if (X[k] > 0) X[k] = 0;
    });
    r.xpx = 0;
  }
  function dropHi(i) {
    const r = R[i];
    dropExtra(i);
    if (r.hi !== 2) return;
    const t = r.U.tHi.value;
    r.U.tHi.value = blank;
    r.U.uHi.value = 0;
    r.hi = 0;
    t.dispose();
    if (t.image && t.image.close) t.image.close();
  }
  function needHi(i) {
    const r = R[i],
      id = B[i].id;
    if (r.hi || hiBusy || !HI.has(id) || !hiCan()) return;
    const url = 'maps/hi/' + id + '.webp';
    if (typeof window !== 'undefined' && window.S200_ASSETS && !window.S200_ASSETS[url]) {
      r.hi = -1;
      return;
    } // soubor na flashku bez velkých map
    r.hi = 1;
    hiBusy = true;
    const t0 = performance.now();
    let t1 = 0;
    fetch(AS(url))
      .then((q) => {
        if (!q.ok) throw new Error('http');
        return q.blob();
      })
      .then((bl) => {
        t1 = performance.now();
        return createImageBitmap(bl, {
          imageOrientation: 'flipY',
          premultiplyAlpha: 'none',
          colorSpaceConversion: 'none',
        });
      })
      .then((bm) => {
        hiBusy = false;
        const t2 = performance.now();
        if (r.tex !== 2 || !hiCan()) {
          bm.close();
          r.hi = 0;
          return;
        }
        const t = new THREE.Texture(bm);
        t.flipY = false;
        t.colorSpace = THREE.SRGBColorSpace;
        t.wrapS = THREE.RepeatWrapping;
        t.anisotropy = 4;
        t.needsUpdate = true;
        const sirka = bm.width;
        doGrafiky(t, bm);
        r.U.tHi.value = t;
        r.U.uHi.value = 0.001;
        r.hi = 2;
        r.hw = sirka;
        hiLog.push({
          id,
          load: Math.round(t1 - t0),
          decode: Math.round(t2 - t1),
          upload: Math.round(performance.now() - t2),
          w: sirka,
        });
        uvolni(i);
        wake();
      })
      .catch(() => {
        hiBusy = false;
        r.hi = -1;
      });
  }
  function dropTex(now) {
    if (texCount <= 18) return;
    for (let i = 0; i < N; i++) {
      const r = R[i];
      if (r.tex === 2 && now - r.used > 20000 && i !== S.focus && !hiPin.has(i)) {
        dropHi(i);
        r.U.tMap.value.dispose();
        r.U.tMap.value = blank;
        r.U.uHasMap.value = 0;
        r.tex = 0;
        texCount--;
      }
    }
  }

  // ---------- dráhy ----------
  const ORB_N = 320;
  let orbBudget = 0;
  const o64 = new Float64Array((ORB_N + 1) * 3),
    oPh = new Float32Array(ORB_N + 1);
  /* 1.9 mizející dráhy (vzor NASA Eyes): čára je nejjasnější těsně za tělesem a slábne proti směru pohybu,
     takže je směr oběhu vidět i při zastaveném čase. S.orbFade = false vrátí rovnoměrnou čáru. */
  /* 3.0: konec stopy se ztrácí skoro do nuly (dřív 0,2 – stopa pak působila jako rovnoměrná elipsa) */
  const ORB_LO = 0.03,
    ORB_GAIN = 1.9,
    orbFull = { value: 0 };
  function orbitLine(i) {
    const r = R[i];
    if (r.orbit) return r.orbit;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((ORB_N + 1) * 3), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array((ORB_N + 1) * 4).fill(1), 4));
    const b = B[i],
      c = new THREE.Color(
        b.type === 'planet' && b.col ? hex(b.col.map((x) => 0.35 + x * 0.75)) : TYPE_COL[b.type] || '#888'
      );
    const line = new THREE.Line(
      g,
      new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: 0.5, depthWrite: false, vertexColors: true })
    );
    /* 2.3: při přeletu nad pólem se mizející stopa na okamžik spojí v celou elipsu a jemně zazáří (orbFull 1 → 0) */
    line.material.onBeforeCompile = (sh) => {
      sh.uniforms.uFull = orbFull;
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uFull;')
        .replace(
          '#include <color_fragment>',
          '#include <color_fragment>\n diffuseColor.a = mix(diffuseColor.a, opacity, uFull); diffuseColor.rgb *= 1.0 + 0.8 * uFull;'
        );
    };
    line.frustumCulled = false;
    line.matrixAutoUpdate = false;
    line.renderOrder = -5;
    scene.add(line);
    return (r.orbit = { line, built: -1e99, base: c.getHex(), fade: null });
  }
  function buildOrbit(i) {
    const o = orbitLine(i),
      fade = !!S.orbFade;
    orbitSamples(i, S.jd, ORB_N, o64, oPh);
    o.line.geometry.attributes.position.array.set(o64);
    o.line.geometry.attributes.position.needsUpdate = true;
    const ca = o.line.geometry.attributes.color,
      c = ca.array;
    for (let k = 0; k <= ORB_N; k++) {
      const q = 1 - oPh[k],
        w = fade ? 1 + 0.9 * q ** 14 : 1; /* u tělesa je stopa výrazně bělejší (výraznější začátek) */
      c[k * 4] = c[k * 4 + 1] = c[k * 4 + 2] = w;
      c[k * 4 + 3] = fade ? ORB_LO + (1 - ORB_LO) * q ** 1.5 : 1;
    }
    ca.needsUpdate = true;
    o.fade = fade;
    o.built = S.jd;
  }

  // ---------- kamera ----------
  const cam = { yaw: 0.6, pitch: 0.25, alt: 30000, altT: 30000, ly: 0, lp: 0, fly: null };
  const fwd = new THREE.Vector3(),
    right = new THREE.Vector3(),
    up = new THREE.Vector3(),
    L2CAM = { fwd, right, up },
    dv = new THREE.Vector3(),
    tmp = new THREE.Vector3(),
    tmp2 = new THREE.Vector3(),
    Y = new THREE.Vector3(0, 1, 0),
    mm = new THREE.Matrix4();
  const minAlt = (i) => Math.max(shape[i].rmax * 0.015, 1e-4),
    /* 3.2: obrazovka na výšku (telefon) – o výšce rozhoduje šířka, ať je vidět celý kotouč (Saturn i s prstenci). Záběr, ve kterém se
       těleso nevejde ani na výšku, je detail a zůstává beze změny */
    celeAlt = (i, alt) => {
      if (W >= H || !(alt > 0)) return alt;
      const R0 = shape[i].rmax,
        r = R0 * (B[i].id === 'saturn' ? 2.33 : 1),
        k = (R0 + alt) / r;
      if (k <= 1 || F / Math.sqrt(k * k - 1) > H / 2) return alt;
      return Math.max(alt, r * Math.hypot(1, F / (0.455 * W)) - R0);
    },
    arriveAlt = (i) => celeAlt(i, shape[i].rmax * (RINGS[B[i].id] && B[i].id === 'saturn' ? 6.5 : i === SUN ? 4 : 3.4));
  const dirOf = (yaw, pitch, out) =>
    out.set(Math.cos(pitch) * Math.cos(yaw), Math.sin(pitch), Math.cos(pitch) * Math.sin(yaw));
  let lastInput = performance.now(),
    poleIn = false,
    poleD = -1;
  const wake = () => {
    lastInput = performance.now();
  };
  function sunSide(i) {
    if (i === SUN) return [cam.yaw, 0.3];
    const x = -P[i * 3],
      y = -P[i * 3 + 1],
      z = -P[i * 3 + 2],
      l = Math.hypot(x, y, z);
    const yaw = Math.atan2(z, x) + 0.65;
    return [
      yaw,
      B[i].id === 'saturn' ? osvetlenePrstence(i, yaw, [x / l, y / l, z / l]) : Math.asin(y / l) * 0.5 + 0.18,
    ];
  }
  /* 3.2: k Saturnu se přilétá nad tu stranu prstenců, na kterou svítí Slunce (z druhé jsou jen tmavý stín); 20° nad jejich rovinou.
     Sklon p kamery řeší cos p · (vodorovný směr · pól) + sin p · pól_y = ± sin 20° */
  function osvetlenePrstence(i, yaw, k) {
    const m = basis(i, S.jd, []),
      po = [m[6], m[7], m[8]],
      cil = Math.sin(0.35) * (k[0] * po[0] + k[1] * po[1] + k[2] * po[2] < 0 ? -1 : 1),
      a = Math.cos(yaw) * po[0] + Math.sin(yaw) * po[2],
      b = po[1],
      q = Math.acos(Math.max(-1, Math.min(1, cil / Math.hypot(a, b)))),
      p = [Math.atan2(b, a) + q, Math.atan2(b, a) - q].map((u) => Math.atan2(Math.sin(u), Math.cos(u)));
    return Math.abs(p[0]) < Math.abs(p[1]) ? p[0] : p[1];
  }
  /* 3.0b: směr z tělesa ke Slunci jako [yaw, pitch] kamery (výpravy: pohled na terminátor a noční stranu) */
  S.smerKeSlunci = (i) => {
    const x = -P[i * 3],
      y = -P[i * 3 + 1],
      z = -P[i * 3 + 2],
      l = Math.hypot(x, y, z) || 1;
    return [Math.atan2(z, x), Math.asin(y / l)];
  };
  S.flyTo = (j, opts = {}) => {
    if (j < 0 || j >= N) return;
    /* 2.4: z povrchu se neodlétá jedním kliknutím – povrch napřed ukáže těleso na obloze, teprve druhá žádost vzlétne
       (ui/povrch.js, událost 'surfGo'); opts.force = odletět hned (po animovaném vzletu, úkazy) */
    if (S.surf) {
      if (!opts.force) return S.bus.emit('surfGo', j, opts);
      S.setSurf(null);
    }
    if (S.trans && !opts.force) return;
    wake();
    S.sel = j;
    S.on.select(j);
    S.bus.emit('fly', j); /* 1.8a: pozornost se přesouvá k tělesu – rozhraní uklidí okna, která by zůstala viset */
    if (j === S.focus && !cam.fly) {
      cam.altT = opts.alt || arriveAlt(j);
      cam.fly = { ph: 2, t: 0, ly: cam.ly, lp: cam.lp };
      return;
    }
    const i = S.focus,
      D = Math.hypot(P[j * 3] - P[i * 3], P[j * 3 + 1] - P[i * 3 + 1], P[j * 3 + 2] - P[i * 3 + 2]);
    S.on.fly(j);
    if (!R[j].mesh) makeBody(j);
    needTex(j); // mapu cíle načíst už během letu, ať po příletu nic neproblikne
    cam.fly = {
      ph: 0,
      t: 0,
      to: j,
      alt0: cam.alt,
      altA: Math.max(cam.alt, Math.min(D * 0.3, shape[i].rmax * 400)),
      ly: cam.ly,
      lp: cam.lp,
      arr: opts.alt || arriveAlt(j),
      f0: null,
    };
  };
  let nakl = 0,
    naklC = 0;
  S.naklon = (rad, hned) => {
    naklC = rad;
    if (hned) nakl = rad;
    wake();
  };
  S.flying = () => !!cam.fly;
  S.cil = () => (cam.fly && cam.fly.to !== undefined ? cam.fly.to : S.focus); /* 3.0b: kam se právě letí (výpravy) */
  S.arriveAlt = (i) => arriveAlt(i);
  S.celeAlt = celeAlt;
  S.trans = false; /* 2.4: probíhá přistání nebo vzlet (vstup myši a kolečka se ignoruje) */
  S.cons = cons;
  S.lookSky = (c) => {
    cam.pitch = Math.asin(Math.max(-1, Math.min(1, -c.y)));
    cam.yaw = Math.atan2(-c.z, -c.x);
    cam.ly = cam.lp = 0;
    wake();
  }; // zkušební háček: natočit pohled na místo na obloze
  S.jump = (j) => {
    if (S.surf) S.setSurf(null);
    S.focus = S.sel = j;
    cam.fly = null;
    cam.alt = cam.altT = arriveAlt(j);
    const s = sunSide(j);
    cam.yaw = s[0];
    cam.pitch = s[1];
    cam.ly = cam.lp = 0;
    S.on.focus(j);
    S.on.select(j);
    wake();
  };
  S.home = () => {
    S.flyTo(SUN, { alt: 42 * AU });
    cam.homePitch = true;
  };
  S.select = (j) => {
    S.sel = j;
    S.on.select(j);
    wake();
  };
  /* 2.4: záměrné gesto kolečkem (nebo prsty) na okraji rozsahu – vzlet z povrchu a přistání. Dávka kroků, která na okraj
     dojela, se nepočítá (setrvačné posouvání touchpadu ji protáhne); počítá se až NOVÁ dávka po pauze ≥ 350 ms a potřebuje
     EDGE_N kroků během 1,5 s. Průběh ukazuje kroužek (S.edge). */
  const EDGE_N = 4;
  function edgeStep(g, atEdge, now) {
    const gap = now - (g.last || 0);
    g.last = now;
    if (!atEdge) {
      g.at = 0;
      g.n = 0;
      return false;
    }
    if (!g.at) g.at = now;
    if (gap > 350) {
      g.b0 = now;
      g.n = 0;
    }
    if (!(g.b0 > g.at)) return false;
    if (now - g.b0 > 1500) {
      g.b0 = now;
      g.n = 0;
    }
    g.n++;
    S.edge = { kind: g.kind, p: Math.min(1, g.n / EDGE_N), t: now };
    if (g.n >= EDGE_N) {
      g.n = 0;
      g.at = now;
      return true;
    }
    return false;
  }
  const gOut = { kind: 'out' },
    gIn = { kind: 'in' };
  S.zoom = (k) => {
    if (S.trans) return;
    if (nitro.uvnitr()) return nitro.hloub(k);
    if (S.surf) {
      /* na povrchu kolečko nemění výšku, ale zorné pole (dalekohled); při nejširším poli další dávka ven = vzlet */
      const q = S.surf,
        now = performance.now(),
        atMax = k > 1 && q.fov >= SURF_FOV[1] - 0.5;
      if (k > 1 && edgeStep(gOut, atMax, now)) {
        S.bus.emit('surfLeave', { why: 'kolecko' });
        return wake();
      }
      if (k > 1 && !atMax && q.fov * k >= SURF_FOV[1] - 0.5) S.bus.emit('surfEdge', 'out');
      if (k < 1) gOut.at = 0;
      q.fov = Math.min(SURF_FOV[1], Math.max(SURF_FOV[0], q.fov * k));
      return wake();
    }
    /* kdo u povrchu točí kolečkem dál blíž (novou dávkou při nejmenší výšce), chce přistát (posílá 'zoomIn') */
    {
      const now = performance.now(),
        atMin = k < 1 && !cam.fly && cam.altT <= minAlt(S.focus) * 1.02 && S.focus !== SUN;
      if (k < 1 && edgeStep(gIn, atMin, now)) S.bus.emit('zoomIn', S.focus);
      if (k < 1 && !atMin && cam.altT * k <= minAlt(S.focus) * 1.02 && S.focus !== SUN) S.bus.emit('surfEdge', 'in');
      if (k > 1) gIn.at = 0;
    }
    cam.altT = Math.min(3e11, Math.max(minAlt(S.focus), cam.altT * k));
    if (cam.fly && cam.fly.ph === 2) cam.fly = null;
    wake();
  };
  const surfTurn = (dx, dy) => {
    /* rozhlížení z povrchu: tah „drží oblohu“ – doprava se obloha posune doprava; sledování tělesa tím končí */
    const q = S.surf,
      k = (fovNow * DEG) / H;
    if (q.track >= 0) {
      q.track = -1;
      q.ox = q.oy = 0;
      S.bus.emit('surf', q);
    }
    q.az -= (dx * k) / Math.max(0.2, Math.cos(q.el));
    q.el = Math.min(SURF_EL[1], Math.max(SURF_EL[0], q.el + dy * k));
    wake();
  };
  S.rotate = (dx, dy) => {
    if (S.trans) return;
    if (nitro.uvnitr()) return nitro.toc(dx, dy);
    if (S.surf) return surfTurn(dx, dy);
    const i = S.focus,
      k = Math.min(0.005, (cam.alt / shape[i].rmax) * ((2 * Math.tan((FOV * DEG) / 2)) / H));
    /* 1.6: dětské rozhraní se zastaví nad pólem (kvůli orientaci); dospělé se otáčí volně i přes pól */
    if (S.kid) {
      cam.yaw += dx * k;
      cam.pitch = Math.min(1.553, Math.max(-1.553, cam.pitch + dy * k));
    } else {
      cam.yaw += dx * k * (Math.cos(cam.pitch) < 0 ? -1 : 1);
      cam.pitch += dy * k;
      if (cam.pitch > Math.PI) cam.pitch -= 2 * Math.PI;
      else if (cam.pitch < -Math.PI) cam.pitch += 2 * Math.PI;
    }
    wake();
  };
  S.look = (dx, dy) => {
    if (S.trans) return;
    if (nitro.uvnitr()) return nitro.toc(-dx, dy);
    if (S.surf) return surfTurn(-dx, dy);
    cam.ly = Math.max(-3.1, Math.min(3.1, cam.ly + dx * 0.0035));
    cam.lp = Math.max(-1.5, Math.min(1.5, cam.lp + dy * 0.0035));
    if (cam.fly && cam.fly.ph === 2) cam.fly = null;
    wake();
  };
  S.resetLook = () => {
    cam.fly = cam.fly || { ph: 2, t: 0, ly: cam.ly, lp: cam.lp };
    wake();
  };
  S.cam = cam;
  const ease = (u) => u * u * (3 - 2 * u);
  /* ---------- 1.10 pohled z povrchu ----------
     Kamera stojí na místě (lat, lon) tělesa, „nahoře“ je místní zenit. Směr pohledu: azimut (0 = sever, π/2 = východ)
     a výška nad obzorem. Zorné pole 0,25–75° (kolečko = dalekohled). track ≥ 0: pohled drží zvolené těleso, případně
     posunuté o (ox, oy) bodů od středu obrazu (volná plocha vedle karty úkazu). */
  const SURF_FOV = [0.25, 75],
    SURF_EL = [-1.5, 1.5533] /* 2.3: s krajinou se dá podívat i pod nohy (dřív −20°) */,
    SURF_TRACK_EL = -0.35,
    sN = new THREE.Vector3(),
    sE = new THREE.Vector3(),
    sNo = new THREE.Vector3(),
    sD = new THREE.Vector3();
  /* 2.1: místní soustavu počítá core/misto.js (zploštělý elipsoid, planetografická šířka) – stejný kód měří zkouška proti Horizons */
  const sF = {};
  function surfFrame(q) {
    const i = q.i;
    siteFrame(i, q.lat, q.lon, S.jd, sF);
    sN.set(sF.n[0], sF.n[1], sF.n[2]);
    sE.set(sF.e[0], sF.e[1], sF.e[2]);
    sNo.set(sF.no[0], sF.no[1], sF.no[2]);
    const C = S.camPos;
    C[0] = P[i * 3] + sF.p[0];
    C[1] = P[i * 3 + 1] + sF.p[1];
    C[2] = P[i * 3 + 2] + sF.p[2];
  }
  /* směr k tělesu j z místa pozorovatele: [azimut, výška nad obzorem] v radiánech (po surfFrame) */
  function surfDir(j, out) {
    const C = S.camPos;
    sD.set(P[j * 3] - C[0], P[j * 3 + 1] - C[1], P[j * 3 + 2] - C[2]).normalize();
    out[0] = Math.atan2(sD.dot(sE), sD.dot(sNo));
    out[1] = Math.asin(Math.max(-1, Math.min(1, sD.dot(sN))));
    return out;
  }
  const sAE = [0, 0];
  function surfCamera(dt) {
    const q = S.surf,
      i = q.i;
    S.focus = i;
    cam.fly = null;
    cam.ly = cam.lp = 0;
    cam.alt = cam.altT = minAlt(i);
    q.fov = Math.min(SURF_FOV[1], Math.max(SURF_FOV[0], q.fov));
    if (!q.fovNow) q.fovNow = q.fov;
    const lf = Math.log(q.fov / q.fovNow);
    if (Math.abs(lf) > 1e-3) {
      q.fovNow *= Math.exp(lf * (1 - Math.exp(-dt * 9)));
      wake();
    } else q.fovNow = q.fov;
    setFov(q.fovNow);
    surfFrame(q);
    let tracked = false;
    if (q.track >= 0 && q.track !== i) {
      surfDir(q.track, sAE);
      q.az = sAE[0];
      q.el = Math.max(
        SURF_TRACK_EL,
        sAE[1]
      ); /* sledované těleso pod obzorem: nejvýš 20° pod obzor (pak by se díval do země) */
      tracked = true;
    }
    const el = tracked ? q.el : Math.min(SURF_EL[1], Math.max(SURF_EL[0], q.el)),
      ce = Math.cos(el);
    fwd
      .set(0, 0, 0)
      .addScaledVector(sE, ce * Math.sin(q.az))
      .addScaledVector(sNo, ce * Math.cos(q.az))
      .addScaledVector(sN, Math.sin(el));
    const mkRight = () => {
      right.crossVectors(fwd, sN);
      if (right.lengthSq() < 1e-8)
        right.set(0, 0, 0).addScaledVector(sE, Math.cos(q.az)).addScaledVector(sNo, -Math.sin(q.az));
      right.normalize();
      up.crossVectors(right, fwd).normalize();
    };
    mkRight();
    if (tracked && (q.ox || q.oy)) {
      /* sledované těleso nemá být uprostřed, ale o (ox, oy) bodů vedle: pootočit pohled */
      tmp2.copy(fwd);
      for (let k = 0; k < 6; k++) {
        fwd
          .copy(tmp2)
          .addScaledVector(right, -q.ox / F)
          .addScaledVector(up, q.oy / F)
          .normalize();
        mkRight();
      }
    }
    mm.makeBasis(right, up, tmp.copy(fwd).negate());
    camera.matrix.copy(mm);
    camera.matrixWorld.copy(mm);
    camera.matrixWorldInverse.copy(mm).invert();
    camera.near = 1e-4;
    camera.far = 1e12;
    camera.updateProjectionMatrix();
  }
  S.setSurf = (o, opt = {}) => {
    if (!o) {
      if (!S.surf) return;
      /* vzlet: kamera se vrátí na oběžnou dráhu přímo nad místo, kde stála (2.4: opt.alt = výška při předání z animace) */
      surfFrame(S.surf);
      const i = S.surf.i;
      S.surf = null;
      S.skyDim = 0;
      setFov(FOV);
      cam.pitch = Math.asin(Math.max(-1, Math.min(1, sN.y)));
      cam.yaw = Math.atan2(sN.z, sN.x);
      cam.ly = cam.lp = 0;
      cam.fly = null;
      cam.alt = opt.alt || shape[i].rmax * 0.05;
      cam.altT = opt.alt || arriveAlt(i);
      S.bus.emit('surf', null);
      return wake();
    }
    cam.fly = null;
    S.focus = S.sel = o.i;
    S.surf = {
      i: o.i,
      lat: o.lat,
      lon: o.lon,
      az: o.az || 0,
      el: o.el === undefined ? 0.3 : o.el,
      fov: o.fov || 60,
      fovNow: 0,
      track: o.track === undefined ? -1 : o.track,
      ox: o.ox || 0,
      oy: o.oy || 0,
      air: o.air !== false,
      quiet: !!o.quiet,
      lt: o.lt !== false,
      snih: o.snih /* 3.1: sníh zadaný příběhem (0–1); jinak podle podnebí a data */,
      utes: o.utes /* 3.3: výška útesu (m), na jehož hraně se stojí (data/mista.js) */,
    };
    surfFrame(S.surf);
    S.on.focus(o.i);
    S.on.select(o.i);
    S.bus.emit('surf', S.surf);
    wake();
  };
  /* místo na tělese i, nad kterým kamera právě stojí: [šířka, délka] ve stupních */
  S.subPoint = (i = S.focus) => {
    basis(i, S.jd, m9);
    dirOf(cam.yaw, cam.pitch, dv);
    const x = dv.x * m9[0] + dv.y * m9[1] + dv.z * m9[2],
      y = dv.x * m9[3] + dv.y * m9[4] + dv.z * m9[5],
      z = dv.x * m9[6] + dv.y * m9[7] + dv.z * m9[8];
    return [Math.asin(Math.max(-1, Math.min(1, z))) / DEG, Math.atan2(y, x) / DEG];
  };
  /* 2.3: místo na tělese i pod bodem obrazu (x, y v bodech CSS): [šířka, délka] ve stupních, nebo null mimo kotouč.
     Paprsek z kamery protne kouli o poloměru tělesa (u zploštělých a nepravidelných těles stačí na hrubé místo). */
  S.screenLL = (i, x, y) => {
    if (S.surf || i < 0 || !B[i]) return null;
    const C = S.camPos,
      ax = (x - W / 2) / F,
      ay = -(y - H / 2) / F;
    dv.copy(fwd).addScaledVector(right, ax).addScaledVector(up, ay).normalize();
    const cx = P[i * 3] - C[0],
      cy = P[i * 3 + 1] - C[1],
      cz = P[i * 3 + 2] - C[2],
      Rr = B[i].R,
      tca = cx * dv.x + cy * dv.y + cz * dv.z,
      d2 = cx * cx + cy * cy + cz * cz - tca * tca;
    if (tca <= 0 || d2 > Rr * Rr) return null;
    const t = tca - Math.sqrt(Rr * Rr - d2),
      hx = dv.x * t - cx,
      hy = dv.y * t - cy,
      hz = dv.z * t - cz,
      l = Math.hypot(hx, hy, hz) || 1;
    basis(i, S.jd, m9);
    const bx = (hx * m9[0] + hy * m9[1] + hz * m9[2]) / l,
      by = (hx * m9[3] + hy * m9[4] + hz * m9[5]) / l,
      bz = (hx * m9[6] + hy * m9[7] + hz * m9[8]) / l;
    return [Math.asin(Math.max(-1, Math.min(1, bz))) / DEG, Math.atan2(by, bx) / DEG];
  };
  /* 2.3: je kamera „blízko“ tělesa? (po Přiblížit; dvojklik pak přistane místo dalšího přibližování) */
  S.nearBody = (i = S.focus) => i === S.focus && !cam.fly && cam.altT <= shape[i].rmax * 1.25;
  /* směr k tělesu j při pohledu z povrchu: { az, el } v radiánech, nebo null mimo tento režim */
  S.surfDir = (j) => {
    if (!S.surf) return null;
    surfFrame(S.surf);
    const o = surfDir(j, [0, 0]);
    return { az: o[0], el: o[1] };
  };
  S.surfBasis = () => ({ n: sN, e: sE, no: sNo });
  /* 3.1: kamera pro ilustrace přes obraz (průhledná Země na kartě Země): směry v soustavě poloh P a ohnisko v bodech */
  S.camVec = () => ({ fwd, right, up, F, W, H });
  /* 2.3: je směr v (scéna, od pozorovatele) pod obzorem nebo za terénem krajiny? (hvězdy, jména a značky se pak nekreslí) */
  S.under = (v) => {
    if (!S.surf) return false;
    const l = Math.hypot(v.x, v.y, v.z) || 1,
      el = Math.asin(Math.max(-1, Math.min(1, (v.x * sN.x + v.y * sN.y + v.z * sN.z) / l)));
    if (el > 1.3) return false;
    const az = Math.atan2(v.x * sE.x + v.y * sE.y + v.z * sE.z, v.x * sNo.x + v.y * sNo.y + v.z * sNo.z),
      hz = S.krajina && S.krajina.on() && S.krajina.horizonEl ? S.krajina.horizonEl(az) : 0;
    return el < (hz === null ? 0 : hz) - 0.0015;
  };
  S.surfSite = () => sF;
  S.fov = () => fovNow;
  function updateCamera(dt) {
    if (S.surf) return surfCamera(dt);
    let i = S.focus;
    const fl = cam.fly;
    let blend = 0,
      toDir = null;
    if (!fl || fl.ph === 2)
      cam.alt = Math.exp(Math.log(cam.alt) + (Math.log(cam.altT) - Math.log(cam.alt)) * (1 - Math.exp(-dt * 7)));
    if (fl && fl.ph === 2) {
      fl.t += dt / 0.6;
      const e = ease(Math.min(1, fl.t));
      cam.ly = fl.ly * (1 - e);
      cam.lp = fl.lp * (1 - e);
      if (cam.homePitch) cam.pitch += (0.9 - cam.pitch) * Math.min(1, dt * 4);
      if (fl.t >= 1.6) {
        cam.fly = null;
        cam.homePitch = false;
      }
    }
    if (fl && fl.ph === 0) {
      fl.t += dt / 1.15;
      const e = ease(Math.min(1, fl.t));
      cam.alt = Math.exp(Math.log(fl.alt0) + (Math.log(fl.altA) - Math.log(fl.alt0)) * e);
      blend = e;
      toDir = fl.to;
    }
    if (S.lock && !fl) {
      // kamera se otáčí s tělesem
      basis(i, S.jd, m9);
      const a = spinRate(i) * S.dJd;
      tmp.set(m9[6], m9[7], m9[8]);
      dirOf(cam.yaw, cam.pitch, dv).applyAxisAngle(tmp, a);
      cam.pitch = Math.asin(Math.max(-1, Math.min(1, dv.y)));
      cam.yaw = Math.atan2(dv.z, dv.x);
    }
    if ((S.kid || S.lock) && Math.cos(cam.pitch) < 0) {
      /* návrat z polohy „přes pól“ do běžného rozsahu (dětské rozhraní, zámek na povrch) */
      cam.pitch = Math.sign(cam.pitch) * (Math.PI - Math.abs(cam.pitch));
      cam.yaw += Math.PI;
    }
    if (S.kid) cam.pitch = Math.min(1.553, Math.max(-1.553, cam.pitch));
    {
      /* pohled přesně shora nebo zdola: jemné probliknutí planet a jejich drah (pokus, verze 1.6) */
      const sd = Math.abs(cam.pitch) - Math.PI / 2,
        pd = Math.abs(sd),
        crossed = sd * poleD < 0 && Math.abs(sd - poleD) < 1.2; /* přelet přes pól mezi dvěma snímky */
      poleD = sd;
      if (pd < 0.035 || crossed) {
        if ((!poleIn || crossed) && !fl) {
          poleIn = true;
          S.poleFx = 1;
        }
      } else if (pd > 0.09) poleIn = false;
      if (S.poleFx > 0) {
        S.poleFx *= Math.exp(-dt * 1.5);
        if (S.poleFx < 0.02) S.poleFx = 0;
        else wake();
      }
      /* celé elipsy: rychlý náběh a pomalejší návrat ke stopě (asi 1,5 s) */
      orbFull.value = Math.min(1, S.poleFx * 1.8) ** 1.5;
    }
    dirOf(cam.yaw, cam.pitch, dv);
    const flipY = Math.cos(cam.pitch) < 0 ? -1 : 1,
      rYx = Math.sin(cam.yaw),
      rYz = -Math.cos(cam.yaw);
    const dist = shape[i].rmax + cam.alt,
      C = S.camPos;
    C[0] = P[i * 3] + dv.x * dist;
    C[1] = P[i * 3 + 1] + dv.y * dist;
    C[2] = P[i * 3 + 2] + dv.z * dist;
    fwd.copy(dv).negate();
    right.set(rYx, 0, rYz); /* = (fwd × Y) se znaménkem podle strany pólu; plynulé i přesně nad pólem */
    up.crossVectors(right, fwd);
    /* 3.1: příběh si umí pohled naklonit od středu tělesa k obzoru (S.naklon); mimo příběh je náklon 0 */
    if (nakl !== naklC) {
      nakl = Math.abs(naklC - nakl) < 1e-4 ? naklC : nakl + (naklC - nakl) * (1 - Math.exp(-dt * 1.1));
      wake();
    }
    const lpk = cam.lp + nakl;
    if (cam.ly || lpk) {
      const cl = Math.cos(lpk);
      tmp
        .copy(fwd)
        .multiplyScalar(cl * Math.cos(cam.ly))
        .addScaledVector(right, cl * Math.sin(cam.ly))
        .addScaledVector(up, Math.sin(lpk));
      fwd.copy(tmp).normalize();
    }
    if (toDir !== null) {
      tmp.set(P[toDir * 3] - C[0], P[toDir * 3 + 1] - C[1], P[toDir * 3 + 2] - C[2]).normalize();
      fwd.lerp(tmp, blend).normalize();
      if (fwd.lengthSq() < 0.5) fwd.copy(tmp);
    }
    if (Math.abs(fwd.y) > 0.9995) right.set(rYx, 0, rYz);
    else right.crossVectors(fwd, Y).normalize().multiplyScalar(flipY);
    up.crossVectors(right, fwd).normalize();
    if (fl && fl.ph === 0 && fl.t >= 1) {
      // přepnutí středu: kamera zůstává na místě, dál se přibližuje k novému tělesu
      const j = fl.to;
      dv.set(C[0] - P[j * 3], C[1] - P[j * 3 + 1], C[2] - P[j * 3 + 2]);
      const d = dv.length();
      dv.divideScalar(d);
      S.focus = j;
      cam.pitch = Math.asin(dv.y);
      cam.yaw = Math.atan2(dv.z, dv.x);
      cam.alt = Math.max(minAlt(j), d - shape[j].rmax);
      cam.ly = cam.lp = 0;
      const s = sunSide(j);
      let dy = s[0] - cam.yaw;
      dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      cam.fly = {
        ph: 1,
        t: 0,
        a0: cam.alt,
        a1: fl.arr,
        y0: cam.yaw,
        p0: cam.pitch,
        dy,
        p1: cam.homePitch ? 0.9 : s[1],
      };
      S.on.focus(j);
    } else if (fl && fl.ph === 1) {
      fl.t += dt / 1.9;
      const u = Math.min(1, fl.t),
        e = ease(u),
        e2 = ease(Math.min(1, u * 1.15));
      cam.alt = Math.exp(Math.log(fl.a0) + (Math.log(fl.a1) - Math.log(fl.a0)) * e);
      cam.yaw = fl.y0 + fl.dy * e2;
      cam.pitch = fl.p0 + (fl.p1 - fl.p0) * e2;
      if (u >= 1) {
        cam.fly = null;
        cam.homePitch = false;
        cam.altT = cam.alt;
        S.on.arrive(S.focus);
      }
    }
    mm.makeBasis(right, up, tmp.copy(fwd).negate());
    camera.matrix.copy(mm);
    camera.matrixWorld.copy(mm);
    camera.matrixWorldInverse.copy(mm).invert();
    camera.near = Math.max(1e-6, cam.alt * 0.2);
    camera.far = 1e12;
    camera.updateProjectionMatrix();
  }

  // ---------- snímek ----------
  let last = performance.now(),
    acc = 0,
    frames = 0,
    slow = 0,
    fast = 0,
    qDrop = 0,
    qUps = 0,
    hudT = 0,
    skip = 0,
    raf = 0;
  const v4 = new THREE.Vector3();
  /* 2.6: zvětšení kotoučů na obloze z povrchu „jako okno“ (Ondřej 6. 12., volba a). Na výšku 68° zorného pole se vejde na
     obrazovku, která z oka zabírá jen ~18° (14″ z ~55 cm) – oknem té velikosti by byl Měsíc K = tan(fov/2) / tan(9°) ≈ 4,3×
     větší. Všechna tělesa stejně (poměry zůstanou), velké kotouče se stlačí (zdánlivý poloměr nejvýš ~5°), při užším poli
     K → 1 (dalekohled = skutečnost). Plynule během přistání a vzletu (S.diskRamp 0 → 1 po křivce výšky) a plynule zpět na ×1,
     když se kotouč tělesa blíží ke Slunci (zatmění, přechod) – jinak by zvětšené kotouče zakryly Slunce dřív a déle. */
  const DISK_A = 5 * DEG,
    TAN9 = Math.tan(9 * DEG);
  S.realDisc = false; /* v panelu z povrchu „skutečná velikost“ */
  S.diskRamp = null; /* 0–1 během přistání a vzletu (pristani.js, povrch.js) */
  S.disk = { k: 1, K: 1, w: 0, g: 1 };
  function diskSet() {
    const d = S.disk;
    let w = 0;
    if (S.trans && S.diskRamp != null) w = S.diskRamp;
    else if (S.surf) w = S.surf.desc && S.diskRamp != null ? S.diskRamp : 1;
    const fk = S.trans && S.diskFov > 0 ? S.diskFov : fovNow /* během přechodu podle cílového pole na povrchu */,
      K = Math.max(1, Math.tan((fk * DEG) / 2) / TAN9);
    let g = 1;
    if (w > 0 && K > 1.0001) {
      const C = S.camPos,
        sx = P[SUN * 3] - C[0],
        sy = P[SUN * 3 + 1] - C[1],
        sz = P[SUN * 3 + 2] - C[2],
        ds = Math.hypot(sx, sy, sz),
        aS = Math.atan(B[SUN].R / Math.max(1, ds));
      for (let j = 0; j < N; j++) {
        if (j === SUN || (S.surf && j === S.surf.i) || (S.trans && j === S.diskSkip)) continue;
        const x = P[j * 3] - C[0],
          y = P[j * 3 + 1] - C[1],
          z = P[j * 3 + 2] - C[2],
          dj = Math.hypot(x, y, z);
        if (dj >= ds) continue; /* za Sluncem ho zakrýt nemůže */
        const aj = Math.atan(B[j].R / Math.max(1, dj));
        if (aj < aS * 0.01) continue; /* tak malé, že kotouč Slunce viditelně nezakryje */
        const sep = Math.acos(Math.max(-1, Math.min(1, (x * sx + y * sy + z * sz) / (dj * ds)))),
          sum = aS + aj,
          a = K * sum,
          t = Math.max(0, Math.min(1, (sep - a) / a));
        g = Math.min(g, t * t * (3 - 2 * t));
      }
    }
    d.K = K;
    d.w = w;
    d.g = g;
    const k = S.realDisc ? 1 : 1 + (K - 1) * w * g;
    if (Math.abs(k - d.k) > 1e-4) wake();
    d.k = k;
  }
  /* násobek poloměru tělesa s úhlovým poloměrem a (rad) pro současné zvětšení */
  S.diskM = (a) => {
    const k = S.disk.k;
    if (k <= 1.0001 || !(a > 0)) return 1;
    const a2 = Math.max(a, DISK_A * Math.tanh((k * a) / DISK_A));
    return Math.tan(Math.min(a2, 1.4)) / Math.tan(Math.min(a, 1.4));
  };

  let novaKvalita = false;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dtR = Math.min(0.1, (now - last) / 1000),
      rate = S.paused ? 0 : Math.sign(S.rateIdx) * RATES[Math.abs(S.rateIdx) - 1];
    for (const fn of S.ticks) fn(Math.min(0.05, dtR)); /* vstup z klávesnice dřív než rozhodnutí o klidu */
    /* 2.4: pojistka – přechod (přistání, vzlet) nikdy nezablokuje vstup na víc než 9 s */
    if (S.trans) {
      if (!S._tr0) S._tr0 = performance.now();
      else if (performance.now() - S._tr0 > 9000) S.trans = false;
    } else S._tr0 = 0;
    const idle =
      now - lastInput > 2500 && !cam.fly && Math.abs(rate) <= 60 && Math.abs(Math.log(cam.alt / cam.altT)) < 1e-3;
    if (idle && ++skip % 4) return; // v klidu jen ~15 snímků/s (šetří starý notebook)
    /* 3.2: nová kvalita se nastaví až před kreslením – změna plátna po nakreslení ho smazala a obraz na okamžik zčernal */
    if (novaKvalita) {
      novaKvalita = false;
      resize();
    }
    const dt = idle ? Math.min(0.25, (now - last) / 1000) : dtR;
    last = now;
    S.dJd = (rate * dt) / 86400;
    S.jd += S.dJd;
    updateAll(S.jd);
    /* 2.1: z povrchu se ukazují zdánlivé polohy – tam, kde tělesa byla, když z nich vyšlo světlo (planety až o 1,5′ jinde,
       měsíce Jupiteru vůči planetě až o půl jejího poloměru). Ukázky zatmění (quiet) zůstávají u okamžitých poloh. */
    S.ltOn = !!(S.surf && S.surf.lt !== false && !S.surf.quiet);
    if (S.ltOn) S.ltSun = applyLightTime(S.surf.i, S.jd);
    else clearLightTime();
    updateCamera(dt);
    diskSet();
    if (belts.update(S.camPos, F, cam.alt, PR, dt)) wake();
    const C = S.camPos,
      big = [];
    S.items.length = 0;
    for (let i = 0; i < N; i++) {
      const r = R[i],
        b = B[i],
        rel = r.rel;
      rel.set(P[i * 3] - C[0], P[i * 3 + 1] - C[1], P[i * 3 + 2] - C[2]);
      const dist = rel.length(),
        z = rel.dot(fwd),
        rm = shape[i].rmax,
        dm = S.disk.k > 1.0001 && !(S.surf && i === S.surf.i) ? S.diskM(Math.atan(B[i].R / Math.max(1, dist))) : 1,
        pr = (rm / dist) * F * dm;
      r.dist = dist;
      r.dm = dm;
      r.z = z;
      r.pr = pr;
      if (z > 0) {
        r.sx = W / 2 + (rel.dot(right) / z) * F;
        r.sy = H / 2 - (rel.dot(up) / z) * F;
      } else {
        r.sx = r.sy = -1e6;
      }
      if (S.surf && i === S.surf.i) {
        /* pohled z povrchu: těleso pod nohama se nekreslí (zem dělá 2D vrstva), ani se kvůli němu nenačítají mapy */
        if (r.mesh) r.mesh.visible = false;
        if (r.plumes) for (const m of r.plumes) m.visible = false;
        if (r.glow) r.glow.visible = false;
        if (r.tails) r.tails[0].visible = r.tails[1].visible = false;
        r.sx = r.sy = -1e6;
        r.z = -1;
        r.pr = 0;
        continue;
      }
      const on =
        pr > 0.9 &&
        z > -rm &&
        (z <= 0 ||
          (r.sx > -pr * 1.5 - 60 && r.sx < W + pr * 1.5 + 60 && r.sy > -pr * 1.5 - 60 && r.sy < H + pr * 1.5 + 60) ||
          dist < rm * 4);
      const active = b.type === 'comet' || b.coma || i === SUN;
      if (!on && !active) {
        if (r.mesh) r.mesh.visible = false;
        if (r.plumes) for (const m of r.plumes) m.visible = false;
        continue;
      }
      if (!r.mesh) makeBody(i);
      const U = r.U,
        mesh = r.mesh;
      mesh.visible = on;
      if (on) {
        r.used = now;
        if (pr > 2.5) needTex(i);
        if (U.uHasMap.value > 0 && U.uHasMap.value < 1) {
          U.uHasMap.value = Math.min(1, U.uHasMap.value + dt * 2.2);
          wake();
        }
        if (i === S.focus && pr > Math.min(250, H * 0.34) && !cam.fly && r.tex === 2 && !r.hi) needHi(i);
        if (r.hi === 2) {
          /* doplňky (reliéf, mraky, světla) jen pro těleso v ohnisku, ne už při načítání úvodu */
          if (i === S.focus && !cam.fly && pr > Math.min(250, H * 0.34)) needExtra(i);
          // prolnutí velké mapy; u těles, kde velká mapa ukazuje jiný jev než malá (Venuše: povrch pod oblačností), řídí míru jen velikost kotouče – při oddálení se oblačnost zase zatáhne
          const tg = HI_ZOOM.has(b.id)
              ? Math.max(0.001, Math.min(1, (pr - Math.min(230, H * 0.31)) / Math.min(120, H * 0.16)))
              : 1,
            v = U.uHi.value;
          if (Math.abs(tg - v) > 0.0005) {
            U.uHi.value = v + Math.sign(tg - v) * Math.min(Math.abs(tg - v), dt * 1.1);
            wake();
          }
        }
        if (U.uExp)
          U.uExp.value =
            S.realBright && i !== SUN
              ? Math.min(1, Math.pow(AU / Math.hypot(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]), 2))
              : 1;
        if (r.plumes)
          for (const m of r.plumes) {
            const d = m.userData.d;
            m.visible = pr > 25;
            if (m.visible) {
              basis(i, S.jd, m9);
              const u = m.material.uniforms;
              u.uA.value.set(
                m9[0] * d[0] + m9[3] * d[1] + m9[6] * d[2],
                m9[1] * d[0] + m9[4] * d[1] + m9[7] * d[2],
                m9[2] * d[0] + m9[5] * d[1] + m9[8] * d[2]
              );
              u.uN.value.copy(rel).addScaledVector(u.uA.value, b.R * 0.98);
            }
          }
        basis(i, S.jd, m9);
        const s = b.R * dm; /* 2.6: zvětšení kotoučů z povrchu */
        mesh.matrix.set(
          m9[0] * s,
          m9[3] * s,
          m9[6] * s,
          rel.x,
          m9[1] * s,
          m9[4] * s,
          m9[7] * s,
          rel.y,
          m9[2] * s,
          m9[5] * s,
          m9[8] * s,
          rel.z,
          0,
          0,
          0,
          1
        );
        mesh.matrixWorldNeedsUpdate = true;
        U.uRot.value.set(m9[0], m9[3], m9[6], m9[1], m9[4], m9[7], m9[2], m9[5], m9[8]);
        U.uPole.value.set(m9[6], m9[7], m9[8]);
        if (i === S.focus)
          l2.frame(i, b.id, U.uL2, {
            now,
            dt,
            can: r.hi === 2 && hiCan(),
            pr,
            W,
            H,
            F,
            c: rel,
            R: b.R,
            m9,
            cam: L2CAM,
          });
        else if (U.uL2.value.w) U.uL2.value.w = 0;
        mesh.geometry = GEO[pr > 260 ? 2 : pr > 14 ? 1 : 0];
        if (i !== SUN) {
          const hx = P[i * 3],
            hy = P[i * 3 + 1],
            hz = P[i * 3 + 2],
            hd = Math.hypot(hx, hy, hz);
          U.uSun.value.set(-hx / hd, -hy / hd, -hz / hd);
          U.uSunR.value = 696000 / hd;
          const rl =
            r.relief; /* skutečný reliéf a stíny hor (relief.js), vypínač v tajném menu; po nahrání mapy naběhne za 0,7 s */
          if (rl) {
            if (!(r.relN >= 1)) {
              r.relN = Math.min(1, (r.relN || 0) + dt * 1.4);
              wake();
            }
            const z = S.efekty && !S.efekty.relief ? 0 : r.relN;
            U.uRel.value.set(z / rl.k, rl.nebe, rl.max, S.quality > 0 ? z : 0);
          }
          const oc = occOf[i];
          for (let k = 0; k < 4; k++) {
            const j = oc[k];
            if (j === undefined) U.uOcc.value[k].w = 0;
            else U.uOcc.value[k].set(P[j * 3] - hx, P[j * 3 + 1] - hy, P[j * 3 + 2] - hz, B[j].R);
          }
          {
            const th = (r.hi === 2 ? (l2.has(b.id) ? l2.grid(b.id)[0] * 1024 : r.hw) : r.mw || 512) * 0.22;
            U.uDet.value =
              S.quality > 0 && pr > th
                ? Math.min(1, (pr - th) / (th * 1.5)) * (kindOf(b) === 2 || i === EARTH ? 0.25 : 1)
                : 0;
          }
          if (i === EARTH) {
            U.uTime.value = ((S.jd - 2451545) * 0.02) % 1;
            /* noční světla měst: elektrické osvětlení je z vesmíru znát zhruba od 80. let 19. století; dřív je noční strana tmavá.
               Do budoucnosti je necháváme, jaká jsou dnes – nevíme, jak bude vypadat. */
            U.uCity.value = Math.max(0, Math.min(1, (2000 + (S.jd - 2451545) / 365.25 - 1880) / 80));
          }
        } else {
          U.uTime.value = (now * 0.00002) % 100;
          if (pr > 220 && gran.stav === 'nic') gran.nacti(S.granMaly);
          U.uGran.value.set(gran.ok, (now * 0.00064) % 16);
          if (filtry.krok(dt)) wake();
          const fi = filtry.sada(S.sunMode);
          [U.tHa.value, U.uHa.value] = [fi.tp, fi.podil];
          U.uMode.value = S.sunMode;
          U.uCor.value = S.sunMode === 3 ? sstep(5, 16, pr) : 0; /* z dálky zůstává Slunce vidět jako hvězda */
          U.uQ.value = S.quality;
          U.uBila.value = S.sunWhite ? 1 : 0;
          /* 3.1 (P02): filtr neutrina – podíl zachycených druhů (elektronová 0,317 podle SNO, zbytek napůl) */
          U.uNeu.value.y = [0.317, 0.6585, 1][(S.neuDruhy || 3) - 1];
          obnovSkvrny(U);
          nitro.slunce(mesh, U, dt, now, b.R);
          if (loops) {
            const lu = loops.material.uniforms;
            lu.uI.value =
              (S.sunMode === 0 || S.sunMode === 4 ? 0.0 : 1.0) * Math.min(1, pr / (S.sunMode === 3 ? 50 : 120));
            lu.uErupt.value = flare.t >= 0 ? flare.t : 0;
            [lu.tPr.value, lu.uPr.value] = [fi.to, fi.podil];
            lu.uPas.value.fromArray(fi.pas);
            loops.visible = lu.uI.value > 0.01 && pr > 30;
          }
          flare.next -= dt;
          if (flare.t < 0 && flare.next <= 0 && AR.length) {
            /* erupce: větší skupina = častěji (výběr podle plochy) */
            let k = 0;
            if (flare.force !== undefined) k = Math.min(flare.force, AR.length - 1);
            else {
              let sum = 0;
              for (const g of SKV.list) sum += g.A;
              let x = Math.random() * sum;
              while (k < AR.length - 1 && (x -= SKV.list[k].A) > 0) k++;
            }
            flare.k = k;
            flare.force = undefined;
            flare.t = 0;
            U.uFlare.value.set(AR[flare.k].x, AR[flare.k].y, AR[flare.k].z, 0);
            if (pr > 60) S.on.flare();
          }
          if (flare.t >= 0) {
            flare.t += dt / 3.5;
            const e = flare.t < 0.12 ? flare.t / 0.12 : Math.max(0, 1 - (flare.t - 0.12) / 0.88);
            U.uFlare.value.w = e * e * (S.sunMode === 0 || S.sunMode === 3 ? 0.35 : 1);
            if (flare.t >= 1) {
              flare.t = -1;
              flare.next = 6 + Math.random() * 9;
            }
            wake();
          }
        }
        if (pr > 5 && z > 0) big.push(i);
      }
      if (r.glow) {
        const g = r.glow.material.uniforms;
        let core,
          I = 1;
        if (i === SUN) {
          core = Math.max(b.R, (2.6 * dist) / F);
          g.uS.value = core * 16;
          I =
            (S.sunMode === 2 ? 0.2 : S.sunMode === 1 ? 0.13 : S.sunMode === 4 ? 0.12 : 0.3) *
            (0.08 + 0.92 * Math.min(1, Math.max(0, dist / b.R - 1) / 7));
          /* 3.0: v bílém světle a při zatmění bílá záře (skutečná barva Slunce z vesmíru), ve filtrech barva filtru */
          if (S.sunMode === 4) g.uC.value.set(0.62, 0.82, 1);
          else if (S.sunMode === 1) g.uC.value.set(1, 0.24, 0.1);
          else if (S.sunMode === 2) g.uC.value.set(1, 0.42, 0.14);
          else if (!S.sunWhite) g.uC.value.set(1, 0.74, 0.42);
          else g.uC.value.set(1, 0.93, 0.84);
          if (g.uDiskD) g.uDiskD.value = S.sunWhite ? 0.9 : 0.25; /* žluté: záře přes kotouč skoro jako ve 2.6 */
          const kc = r.U.uCor.value;
          g.uCor.value = kc;
          if (kc > 0) {
            /* průmět osy Slunce a přilbových paprsků na obrazovku (sloupce uRot = osy tělesa ve scéně) */
            const e = r.U.uRot.value.elements,
              c = camera.matrixWorld.elements;
            const pj = (x, y, z, o) => {
              const wx = e[0] * x + e[3] * y + e[6] * z,
                wy = e[1] * x + e[4] * y + e[7] * z,
                wz = e[2] * x + e[5] * y + e[8] * z;
              o.x = wx * c[0] + wy * c[1] + wz * c[2];
              o.y = wx * c[4] + wy * c[5] + wz * c[6];
            };
            pj(0, 0, 1, g.uAx.value);
            for (let k = 0; k < 8; k++) {
              const s = STREAM[k],
                o = g.uSt.value[k];
              pj(s[0], s[1], s[2], o);
              o.z = s[3];
              o.w = s[4];
            }
            g.uCR.value = b.R / g.uS.value;
          }
        } else {
          const hd = Math.hypot(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]) / AU,
            A = Math.pow(Math.min(1, Math.max(0, (3.6 - hd) / 2.6)), 1.5);
          r.act = A;
          r.hd = hd;
          core = Math.max(b.R * 30 * (0.3 + A), (1.6 * dist) / F);
          g.uS.value = core * 10;
          I = 0.55 * A * sstep(b.R * 30, b.R * 3000, dist);
        }
        g.uCore.value = core / g.uS.value;
        if (i === SUN) I *= nitro.zareK();
        g.uI.value = I;
        r.glow.visible = I > 0.003 && z > -g.uS.value;
        r.glow.matrix.makeTranslation(rel.x, rel.y, rel.z);
        r.glow.matrixWorldNeedsUpdate = true;
      }
      if (r.tails) {
        const A = r.act || 0,
          vis = A > 0.01;
        if (vis) {
          const hx = P[i * 3],
            hy = P[i * 3 + 1],
            hz = P[i * 3 + 2],
            hl = Math.hypot(hx, hy, hz);
          tmp.set(hx / hl, hy / hl, hz / hl);
          local(i, S.jd + 0.5, m9);
          tmp2.set(-(m9[0] - hx), -(m9[1] - hy), -(m9[2] - hz));
          tmp2.addScaledVector(tmp, -tmp2.dot(tmp)).normalize();
          const k = b.fame >= 4 ? 1 : 0.6,
            Lion = (0.35 * AU * A * k) / Math.sqrt(Math.max(0.25, r.hd)),
            near = sstep(b.R * 200, b.R * 20000, dist),
            w0 = Math.max(b.R * 6, (1.2 * dist) / F);
          const set = (m, L, w1, curv, I, fall) => {
            const u = m.material.uniforms;
            u.uA.value.copy(tmp);
            u.uB.value.copy(tmp2);
            u.uL.value = L;
            u.uW0.value = w0;
            u.uW1.value = Math.max(w1, w0);
            u.uCurv.value = curv;
            u.uI.value = I * near;
            u.uFall.value = fall;
            m.visible = true;
          };
          set(r.tails[0], Lion, Lion * 0.035, 0, 0.5 * A, 1.3);
          set(r.tails[1], Lion * 0.55, Lion * 0.12, 0.32, 0.6 * A, 1.9);
        } else {
          r.tails[0].visible = r.tails[1].visible = false;
        }
      }
    }
    // dráhy
    orbBudget = S.orbFade ? 5 : 3;
    const fi = S.focus,
      nearK = 0.3 + 0.7 * sstep(shape[fi].rmax * 30, shape[fi].rmax * 400, cam.alt);
    for (let i = 0; i < N; i++) {
      if (i === SUN) continue;
      const r = R[i],
        b = B[i],
        p = par[i],
        pd = p === SUN ? Math.hypot(C[0], C[1], C[2]) : R[p].dist,
        apx = (semi[i] / Math.max(pd, 1)) * F;
      const hot = i === fi || i === S.sel || i === S.hover || i === par[fi];
      let a = 0;
      if (S.orbMode > 0) {
        /* význam dráhy 0–1: velikost tělesa, blízkost Slunci, blízkost kameře; stupeň 1–5 určuje práh.
           Dětské rozhraní je štíhlejší: nejvýš stupeň 2. */
        const th = ORB_TH[S.kid ? Math.min(S.orbMode, 2) : S.orbMode],
          sizeK = Math.max(0, Math.min(1, (Math.log10(Math.max(b.R, 1)) - 0.5) / 4.3));
        let sc;
        if (p === SUN) {
          const sunK = Math.max(0, Math.min(1, 1 - Math.log10(Math.max(semi[i] / AU, 0.3) / 0.3) / 2.52)),
            camK = Math.max(0, Math.min(1, 1 - Math.log10(Math.max(r.dist / AU, 0.05) / 0.05) / 2.9));
          sc = b.type === 'planet' ? 1 : 0.45 * sizeK + 0.25 * sunK + 0.3 * camK + (b.type === 'dwarf' ? 0.2 : 0);
          a = hot ? 0.8 : sc >= th ? (b.type === 'planet' ? 0.5 * nearK : 0.2 + 0.25 * sc) : 0;
        } else {
          sc = (root[i] === root[fi] ? 0.35 : 0) + 0.4 * sizeK + 0.25 * sstep(40, 400, apx);
          a = (hot ? 0.75 : sc >= th ? 0.26 + 0.2 * sc : 0) * sstep(14, 40, apx);
        }
        a *= sstep(shape[i].rmax * 25, shape[i].rmax * 250, r.dist);
      }
      if (S.poleFx > 0 && b.type === 'planet') a = Math.max(a, 0.9 * S.poleFx);
      if (S.surf) a = 0; /* z povrchu by dráhy byly jen čáry přes oblohu */
      if (a < 0.015) {
        if (r.orbit) r.orbit.line.visible = false;
        continue;
      }
      const o = orbitLine(i),
        Pd = isFinite(period[i]) ? period[i] : 36525,
        chain = i === fi || i === par[fi] || i === S.sel,
        age = Math.abs(S.jd - o.built);
      if (
        (age > Pd * (chain ? 2e-6 : S.orbFade ? 0.0007 : 0.0015) || o.fade !== !!S.orbFade) &&
        (chain || orbBudget-- > 0)
      )
        buildOrbit(i);
      o.line.visible = true;
      o.line.material.opacity = o.fade ? Math.min(1, a * ORB_GAIN) : a;
      if (S.disco) o.line.material.color.setHSL((now * 0.0002 + i * 0.031) % 1, 0.9, 0.6);
      else if (o.base !== undefined && o.line.material.color.getHex() !== o.base) o.line.material.color.setHex(o.base);
      const px = p === SUN ? -C[0] : R[p].rel.x,
        py = p === SUN ? -C[1] : R[p].rel.y,
        pz = p === SUN ? -C[2] : R[p].rel.z;
      o.line.matrix.makeTranslation(px, py, pz);
      o.line.matrixWorldNeedsUpdate = true;
    }
    {
      /* S.conMode má tři zapnuté stupně (1 náznak, 2 čáry se zvýrazněnými hvězdami, 3 navíc jména); shader dál počítá s úrovní 0–4, prostřední úroveň 2 se nepoužívá */
      const conTg = CON_LV[S.conMode] || 0;
      if (S.conMode > 0 && conLv < 0.01 && conPrev === 0) conT = now;
      conPrev = S.conMode;
      const dl = conTg - conLv;
      conLv = Math.abs(dl) < 0.004 ? conTg : conLv + dl * Math.min(1, dtR * 7);
      const on = conLv > 0.004,
        g = (now - conT) / 1000,
        s2 = Math.min(1, Math.max(0, conLv - 1)),
        s3 = Math.min(1, Math.max(0, conLv - 2));
      const sK = Math.min(1, 0.34 * Math.min(conLv, 1) + 0.28 * s2 + 0.38 * s3); // zvýraznění hvězd roste se stupněm
      S.conLines.visible = on;
      S.conStars.visible = on;
      S.conDip.visible = on;
      {
        const ox = 1.3 / W,
          oy = 1.3 / H,
          o = [
            [0, 0],
            [ox, 0],
            [-ox, 0],
            [0, oy],
            [0, -oy],
          ];
        dipMat.forEach((m, q) => {
          m.uniforms.uOff.value.set(o[q][0], o[q][1]);
          if (S.kid) m.uniforms.uC.value.set(1.25, 0.95, 0.5);
          else m.uniforms.uC.value.set(1.1, 1.0, 0.82);
        });
      }
      conMat.cu.uLv.value = conLv;
      /* 1.5: na stupni 2 (čáry bez jmen) je čára tenká – lem z posunutých kopií skoro zmizí; stupeň 3 zůstává plný */
      {
        const ft = S.conMode === 2 ? 0.025 : 0.13;
        for (const m of conMat.fringe) m.uniforms.uFr.value += (ft - m.uniforms.uFr.value) * 0.15;
      }
      conMat.cu.uA.value = 0.5 + S.gamma * 0.25;
      conMat.cu.uKid.value = S.kid ? 1 : 0;
      conMat.cu.uG.value = g;
      cstMat.uniforms.uS.value = sK;
      if (on && (g < 4 || conLv !== conTg)) wake();
      const fr = 0.06 * s2 + 0.09 * s3 + (S.kid ? 0.05 * s2 : 0),
        ox = 2.2 / W,
        oy = 2.2 / H,
        f = conMat.fringe;
      for (const m of f) {
        m.uniforms.uFr.value = fr;
      }
      f[0].uniforms.uOff.value.set(ox, 0);
      f[1].uniforms.uOff.value.set(-ox, 0);
      f[2].uniforms.uOff.value.set(0, oy);
      f[3].uniforms.uOff.value.set(0, -oy);
      for (let q = 1; q < 5; q++) S.conLines.children[q].visible = fr > 0.004;
    }
    /* 2.2: pohled z povrchu s krajinou a oblohou (render/krajina.js) – nejdřív světlo a jas oblohy, podle něj hvězdy */
    const kraj = S.surf && krajina.on();
    if (kraj) krajina.pre({ fwd, right, up, n: sN, fov: fovNow, W, H });
    const noc = kraj ? S.nocOko || 0 : 0; /* 3.1: v noci na povrchu se oko přizpůsobí i hvězdám, nejen krajině */
    starMat.uniforms.uGain.value =
      (1 + S.gamma * 1.2) * (S.disco ? 1.3 + 0.5 * Math.sin(now * 0.008) : 1) * (1 - 0.97 * S.skyDim);
    starMat.uniforms.uNoc.value = noc;
    /* fotka Mléčné dráhy má 0,18° na bod: v dalekohledu (úzké zorné pole) by byla jen rozmazaná skvrna, proto slábne */
    skyMat.uniforms.uGain.value =
      (0.5 + S.gamma * 1.2) * (1 - S.skyDim) * (S.surf ? sstep(2.5, 14, fovNow) : 1) * (1 + 0.4 * noc);
    /* 3.1 (P14): celoobrazová 2D ilustrace (pec, mračno…) zakrývá vše – svět se nekreslí */
    if (S.zakryto && S.zakryto()) renderer.clear();
    else {
      if (nitro.uvnitr()) nitro.render(W, H, dt, now);
      else if (kraj) krajina.render(scene, camera);
      else renderer.render(scene, camera);
      if (S.pruhledna) S.pruhledna.render(W, H, now); /* průhledná Země přes skutečnou (render/pruhledna_zeme.js) */
    }
    drawOverlay(big);
    // návštěva, HUD, výkon
    if (!cam.fly && cam.alt < shape[fi].rmax * 14) S.on.visit(fi);
    frames++;
    acc += now - (frame.t0 || now);
    frame.t0 = now;
    if (frames >= 30) {
      const ms = acc / frames;
      S.fps = 1000 / ms;
      if (!idle) {
        if (S.requal) {
          S.requal = false;
          slow = 0;
          fast = 0;
        }
        if (ms > 42) slow++;
        else slow = Math.max(0, slow - 1);
        /* 1.7: kvalita se umí i vrátit – po delší plynulé době (a nejdřív 40 s po snížení), nejvýš třikrát */
        if (ms < 24) fast++;
        else fast = 0;
        if (fast >= 12 && S.quality < 2 && now - qDrop > 40000 && qUps < 3) {
          S.quality++;
          qUps++;
          fast = 0;
          novaKvalita = true;
        }
        if (slow >= 3 && S.quality > 0) {
          S.quality--;
          novaKvalita = true;
          slow = 0;
          fast = 0;
          qDrop = now;
        }
      }
      frames = 0;
      acc = 0;
      dropTex(now);
    }
    if (now - hudT > 180) {
      hudT = now;
      S.on.hud();
    }
  }

  // ---------- značky a popisky (2D) ----------
  const rects = (S.labRects =
    []); /* obdélníky jmen těles v aktuálním snímku: čtou je moduly 2D vrstvy, aby jména nepřekryly */
  function drawOverlay(big) {
    const tk = S.txtK || 1; /* měřítko písma ve 2D vrstvě (režim velké obrazovky) */
    ctx.clearRect(0, 0, W, H);
    if (nitro.uvnitr()) return; /* 3.1: uvnitř Slunce nejsou žádné popisky těles ani hvězd */
    if (S.zakryto && S.zakryto()) return; /* ani pod 2D ilustrací P14 */
    if (S.conMode === 3 || S.starNames) {
      ctx.textBaseline = 'middle';
      const placed = (S.skyRects =
        []); /* jména souhvězdí a hvězd: ostatní vrstvy (objekty na obloze) se jim vyhýbají */
      const put = (o, star) => {
        const z = o.c.dot(fwd);
        if (z < 0.25) return;
        if (S.surf && S.under(o.c)) return;
        const x = W / 2 + (o.c.dot(right) / z) * F,
          y = H / 2 - (o.c.dot(up) / z) * F;
        if (x < 0 || x > W || y < 50 || y > H - 90) return;
        for (const j of big) {
          const q = R[j];
          if (Math.hypot(q.sx - x, q.sy - y) < q.pr + 6) return;
        }
        if (star) {
          ctx.font = 'italic ' + 11.5 * tk + 'px "S200 Ikony", system-ui, sans-serif';
          ctx.fillStyle = 'rgba(255,236,170,0.85)';
          ctx.fillText(o.name, x + 7, y - 6);
          if (o.wk !== tk) {
            o.w = ctx.measureText(o.name).width;
            o.wk = tk;
          }
          placed.push([x - 6, y - 14, x + 9 + o.w, y + 6]);
          ctx.strokeStyle = 'rgba(255,236,170,0.5)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(x, y, 4.5, 0, 6.2832);
          ctx.stroke();
        } else {
          ctx.font = '600 ' + 10.5 * tk + 'px "S200 Ikony", system-ui, sans-serif';
          ctx.fillStyle = 'rgba(120,160,255,0.8)';
          const t = o.name.toUpperCase().split('').join('\u200a');
          ctx.fillText(t, x - ctx.measureText(t).width / 2, y);
        }
      };
      if (S.conMode === 3) {
        // jména souhvězdí: nesmí ležet přes čáry – hledá se nejbližší volné místo u těžiště; jednou nalezené se drží, dokud vyhovuje
        const sg = [];
        for (let k = 0; k < conSeg.length; k += 6) {
          const z1 = conSeg[k] * fwd.x + conSeg[k + 1] * fwd.y + conSeg[k + 2] * fwd.z,
            z2 = conSeg[k + 3] * fwd.x + conSeg[k + 4] * fwd.y + conSeg[k + 5] * fwd.z;
          if (z1 < 0.2 || z2 < 0.2) continue;
          const x1 = W / 2 + ((conSeg[k] * right.x + conSeg[k + 1] * right.y + conSeg[k + 2] * right.z) / z1) * F,
            y1 = H / 2 - ((conSeg[k] * up.x + conSeg[k + 1] * up.y + conSeg[k + 2] * up.z) / z1) * F,
            x2 = W / 2 + ((conSeg[k + 3] * right.x + conSeg[k + 4] * right.y + conSeg[k + 5] * right.z) / z2) * F,
            y2 = H / 2 - ((conSeg[k + 3] * up.x + conSeg[k + 4] * up.y + conSeg[k + 5] * up.z) / z2) * F;
          if (
            Math.max(x1, x2) < -150 ||
            Math.min(x1, x2) > W + 150 ||
            Math.max(y1, y2) < -150 ||
            Math.min(y1, y2) > H + 150
          )
            continue;
          sg.push(x1, y1, x2, y2);
        }
        const cut = (a, b, c, d, x0, y0, x1, y1) => {
          let t0 = 0,
            t1 = 1;
          const dx = c - a,
            dy = d - b,
            P = [-dx, dx, -dy, dy],
            Q = [a - x0, x1 - a, b - y0, y1 - b];
          for (let i = 0; i < 4; i++) {
            if (P[i] === 0) {
              if (Q[i] < 0) return false;
            } else {
              const r = Q[i] / P[i];
              if (P[i] < 0) {
                if (r > t1) return false;
                if (r > t0) t0 = r;
              } else {
                if (r < t0) return false;
                if (r < t1) t1 = r;
              }
            }
          }
          return true;
        };
        const free = (x0, y0, x1, y1) => {
          for (const q of placed) if (x0 < q[2] && x1 > q[0] && y0 < q[3] && y1 > q[1]) return false;
          for (let i = 0; i < sg.length; i += 4)
            if (cut(sg[i], sg[i + 1], sg[i + 2], sg[i + 3], x0, y0, x1, y1)) return false;
          return true;
        };
        ctx.font = '600 ' + 10.5 * tk + 'px "S200 Ikony", system-ui, sans-serif';
        for (const o of cons) {
          const z = o.c.dot(fwd);
          if (z < 0.25) continue;
          if (S.surf && S.under(o.c)) continue;
          const x = W / 2 + (o.c.dot(right) / z) * F,
            y = H / 2 - (o.c.dot(up) / z) * F;
          if (x < 0 || x > W || y < 50 || y > H - 90) continue;
          let hid = false;
          for (const j of big) {
            const q = R[j];
            if (Math.hypot(q.sx - x, q.sy - y) < q.pr + 6) {
              hid = true;
              break;
            }
          }
          if (hid) continue;
          const t = o.name.toUpperCase().split('').join('\u200a'),
            w = ctx.measureText(t).width,
            m = 5,
            ok = (dx, dy) => free(x + dx - w / 2 - m, y + dy - 7 - m, x + dx + w / 2 + m, y + dy + 7 + m);
          let off = o.off || [0, 0];
          if (!ok(off[0], off[1])) {
            let best = null;
            for (let r = 0; r <= 130 && !best; r += 10)
              for (let a = 0; a < (r ? 12 : 1); a++) {
                const dx = Math.cos(a * 0.5236 + 0.26) * r * 1.5,
                  dy = Math.sin(a * 0.5236 + 0.26) * r;
                if (ok(dx, dy)) {
                  best = [dx, dy];
                  break;
                }
              }
            off = best || [0, 0];
          }
          o.off = off;
          ctx.fillStyle = o.dip
            ? S.kid
              ? 'rgba(255,205,110,0.95)'
              : 'rgba(240,215,160,0.9)'
            : 'rgba(120,160,255,0.8)';
          ctx.fillText(t, x + off[0] - w / 2, y + off[1]);
          placed.push([x + off[0] - w / 2 - m, y + off[1] - 7 - m, x + off[0] + w / 2 + m, y + off[1] + 7 + m]);
        }
      }
      if (S.starNames) for (const s of starLab) put(s, true);
    }
    collect(big, S.labMode > 0 || S.hover >= 0);
    if (S.overlays.length) {
      const e = { W, H, F, fwd, right, up, big, R };
      for (const fn of S.overlays) fn(ctx, e);
    }
  }
  function collect(big, draw) {
    const fi = S.focus,
      items = S.items;
    rects.length = 0;
    for (let i = 0; i < N; i++) {
      const r = R[i],
        b = B[i];
      if (r.z <= 0 || r.sx < -40 || r.sx > W + 40 || r.sy < -40 || r.sy > H + 40) continue;
      if (S.surf && (r.rel.dot(sN) < -0.004 * r.dist || S.under(r.rel)))
        continue; /* 1.10: těleso je pod obzorem; 2.3: nebo za terénem */
      /* 1.9: při ukázce úkazu (S.evSet) mají značku a jméno jen tělesa, která k němu patří, a planety */
      const hot = i === fi || i === S.sel || i === S.hover || (S.evSet !== null && S.evSet.has(i)),
        p = par[i];
      if (S.evSet !== null && !hot && (S.evStrict || (b.type !== 'planet' && b.type !== 'star'))) continue;
      if (!hot && p >= 0 && p !== SUN && r.pr < 3) {
        const q = R[p];
        if (Math.hypot(q.sx - r.sx, q.sy - r.sy) < Math.max(13, q.pr * 0.9)) continue;
      }
      let hid = false;
      for (const j of big) {
        if (j === i) continue;
        const q = R[j];
        if (r.dist > q.dist && Math.hypot(q.sx - r.sx, q.sy - r.sy) < q.pr * 0.97) {
          hid = true;
          break;
        }
      }
      if (hid) continue;
      const small = !(b.type === 'planet' || b.type === 'star' || b.type === 'dwarf' || b.type === 'moon');
      /* pohled z povrchu: drobná tělesa pouhým okem vidět nejsou – na obloze jen vybraná nebo při „všech popiskách“; trpasličí planety až v dalekohledu (pole pod 20°) */
      if (S.surf && !hot && S.labMode !== 2 && r.pr < 1.5 && (small || (b.type === 'dwarf' && fovNow > 20))) continue;
      let pri;
      if (hot) pri = 1000 + (i === S.hover ? 50 : 0);
      else if (b.type === 'star') pri = 300;
      else if (b.type === 'planet') pri = 200;
      else if (b.type === 'dwarf') pri = 120 + b.fame;
      else if (b.type === 'moon') pri = 60 + Math.log10(b.R) * 12 + (root[i] === root[fi] ? 40 : 0);
      else pri = 20 + b.fame * 8 + (r.pr > 1.5 ? 60 : 0);
      const lab =
        hot ||
        (S.labMode === 2 && !S.kid) ||
        (S.labMode >= 1 &&
          /* dětské rozhraní: z měsíců jen ty známé nebo velké, drobná tělesa jen slavná – ať se jména nepřekrývají */
          (S.kid
            ? b.type === 'moon'
              ? b.fame >= 4 || b.R >= 200
              : !small || b.fame >= 4
            : !small || b.fame >= 4 || r.pr > 1.5 || r.dist < 0.05 * AU));
      items.push({ i, sx: r.sx, sy: r.sy, pr: r.pr, pri, lab, dist: r.dist });
    }
    if (!draw) return;
    items.sort((a, b) => b.pri - a.pri);
    /* 3.2: jména se neschovávají pod okna rozhraní ani nelezou do popisků šipek u okraje (S.okna: ui/okna.js, S.sipRects: ui/orient.js) */
    const zabrano = [
      ...(S.okna ? S.okna() : []),
      ...(S.sipRects || []).map(([x, y, w]) => [x - 5, y - 9, x + w + 5, y + 9]),
    ];
    let nlab = 0;
    ctx.textBaseline = 'middle';
    for (const it of items) {
      const b = B[it.i],
        hot = it.pri >= 1000,
        col =
          b.type === 'planet' || b.type === 'star'
            ? hex((b.col || [1, 1, 1]).map((x) => 0.45 + x * 0.7))
            : TYPE_COL[b.type] || '#aaa';
      if (it.pr < 3.5 && it.i !== SUN) {
        const rad = b.type === 'planet' ? 2.6 : b.type === 'dwarf' ? 2.2 : b.type === 'moon' ? 1.7 : 1.4;
        ctx.globalAlpha = hot ? 1 : b.type === 'planet' ? 0.95 : 0.7;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(it.sx, it.sy, rad, 0, 6.2832);
        ctx.fill();
      }
      if (hot && it.pr < 9) {
        ctx.globalAlpha = 0.85;
        ctx.strokeStyle = it.i === S.hover ? '#fff' : '#ffc857';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(it.sx, it.sy, 8, 0, 6.2832);
        ctx.stroke();
      }
      if (!it.lab || (S.labMode === 0 && it.i !== S.hover)) continue;
      if (!hot && nlab > 46) continue;
      const big2 = hot || b.type === 'planet' || b.type === 'star';
      ctx.font =
        (big2 ? '600 ' + 13 * (S.txtK || 1) + 'px ' : 12 * (S.txtK || 1) + 'px ') +
        'system-ui, -apple-system, Segoe UI, sans-serif';
      const name = b.cs,
        w = ctx.measureText(name).width,
        off = it.pr > 3.5 ? Math.min(it.pr, 220) * 0.72 + 7 : 9,
        y = it.sy - (it.pr > 3.5 ? Math.min(it.pr, 220) * 0.72 : 0) - 1;
      let x = it.sx + off;
      if (x + w > W - 4 || y < 10 || y > H - 10) {
        if (!hot) continue;
        if (it.sx > 0 && it.sx < W)
          x = Math.max(8, Math.min(x, W - w - 10)); /* jméno vybraného tělesa okraj neuřízne */
      }
      let clash = false;
      for (const q of rects)
        if (x < q[2] && x + w + 4 > q[0] && y - 8 < q[3] && y + 8 > q[1]) {
          clash = true;
          break;
        }
      if (!hot && !clash) clash = zabrano.some((q) => x < q[2] && x + w > q[0] && y - 8 < q[3] && y + 8 > q[1]);
      if (clash && !hot) continue;
      rects.push([x - 3, y - 8, x + w + 4, y + 8]);
      nlab++;
      ctx.globalAlpha = 0.9;
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(0,0,0,0.75)';
      ctx.strokeText(name, x, y);
      ctx.fillStyle = hot ? '#ffe7ad' : big2 ? '#e9f0ff' : '#b9c3d6';
      ctx.globalAlpha = hot || big2 ? 1 : 0.85;
      ctx.fillText(name, x, y);
    }
    ctx.globalAlpha = 1;
  }
  S.pick = (x, y) => {
    // nejdřív značky nerozlišených těles u kurzoru, pak nejbližší kotouč pod kurzorem
    let best = -1,
      bd = S.pickR || 12,
      disc = -1,
      dd = 1e99;
    for (const it of S.items) {
      const d = Math.hypot(it.sx - x, it.sy - y);
      if (it.pr < 11) {
        if (d < bd) {
          bd = d;
          best = it.i;
        }
      } else if (d < it.pr && it.dist < dd) {
        dd = it.dist;
        disc = it.i;
      }
    }
    if (best >= 0 && disc >= 0 && R[best].dist > dd) return disc;
    return best >= 0 ? best : disc;
  };
  S.setGamma = (g) => {
    S.gamma = g;
    gamU.fill.value = 0.32 * g * g;
    gamU.gam.value = 1 + 0.9 * g;
    wake();
  };
  S.info = (i) => ({
    alt: cam.alt,
    dist: R[i].dist,
    sun: Math.hypot(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]),
    earth: Math.hypot(P[i * 3] - P[EARTH * 3], P[i * 3 + 1] - P[EARTH * 3 + 1], P[i * 3 + 2] - P[EARTH * 3 + 2]),
    parent:
      par[i] > 0
        ? Math.hypot(P[i * 3] - P[par[i] * 3], P[i * 3 + 1] - P[par[i] * 3 + 1], P[i * 3 + 2] - P[par[i] * 3 + 2])
        : 0,
    kmPerPx: (shape[S.focus].rmax + cam.alt) / F,
  });
  S.wake = wake;
  S.R = R;
  S.renderer = renderer;
  /* Přednačtení (úvodní obrazovka): vyrobí těleso, načte jeho mapu a nechá grafickou kartu přeložit shadery dřív, než na ně dojde řada. */
  S.warmTex = (i) =>
    new Promise((res) => {
      if (!R[i].mesh) makeBody(i);
      R[i].used = performance.now();
      needTex(i);
      const t0 = performance.now(),
        iv = setInterval(() => {
          if (R[i].tex === 2 || R[i].tex === -1 || performance.now() - t0 > 7000) {
            clearInterval(iv);
            res();
          }
        }, 40);
    });
  /* Velká mapa předem (chytré načítání): nejdřív malá mapa, pak velká; těleso se „připíchne“, aby mapa zůstala v paměti.
     Vrací true, když se mapa opravdu nahrála. Kapacita pro mapy načítané za letu (2) zůstává navíc. */
  S.warmHi = async (i) => {
    if (!HI.has(B[i].id) || !hiCan()) return false;
    await S.warmTex(i);
    const r = R[i],
      t0 = performance.now();
    if (r.tex !== 2) return false;
    hiPin.add(i);
    while (performance.now() - t0 < 12000) {
      if (r.hi === 2) return true;
      if (r.hi === -1) break;
      if (!r.hi && !hiBusy) needHi(i);
      await new Promise((res) => setTimeout(res, 40));
    }
    hiPin.delete(i);
    return false;
  };
  /* odhad paměti grafické karty pro mapy těles v MB (RGBA se zmenšeninami, 1,33×) */
  S.rozpocet = 300; /* MB, podle třídy zařízení ho nastaví úvod (core/device.js) */
  S.texMem = () => {
    let px = 0;
    for (let i = 0; i < N; i++) {
      const r = R[i];
      if (r.tex === 2) px += ((r.mw || 512) * (r.mw || 512)) / 2;
      if (r.hi === 2) px += ((r.hw || 4096) * (r.hw || 4096)) / 2;
      if (r.xpx) px += r.xpx / 4; /* jeden kanál místo čtyř */
    }
    return (px * 4 * 1.33) / 1048576 + l2.mem();
  };
  S.hiPinned = () => [...hiPin];
  /* pojistka: když grafická karta přijde o kontext (došla paměť), velké mapy se vypnou */
  renderer.domElement.addEventListener('webglcontextlost', () => {
    l2.drop();
    S.hiOff = true;
    hiPin.clear();
    for (let i = 0; i < N; i++) if (R[i].hi === 2) dropHi(i);
  });
  /* 1.7: kontext se po přetažení okna na jiný monitor nebo grafickou kartu umí vrátit – velké mapy se pak zase povolí */
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    S.hiOff = false;
    resize();
  });
  /* pojistka pro přetahování mezi monitory: změna velikosti okna nebo zvětšení systému bez události resize */
  {
    let lw = window.innerWidth,
      lh = window.innerHeight,
      ld = window.devicePixelRatio;
    setInterval(() => {
      if (window.innerWidth !== lw || window.innerHeight !== lh || window.devicePixelRatio !== ld) {
        lw = window.innerWidth;
        lh = window.innerHeight;
        ld = window.devicePixelRatio;
        window.dispatchEvent(new Event('resize'));
      }
    }, 700);
  }
  S.warmGPU = async () => {
    try {
      if (renderer.compileAsync) await renderer.compileAsync(scene, camera);
      else renderer.compile(scene, camera);
    } catch (e) {
      /* přeloží se při prvním kreslení */
    }
    /* jeden zkušební snímek 32 × 32 se vším viditelným: ovladač (hlavně Direct3D ve Windows) dokončuje překlad až při prvním kreslení */
    const vis = [];
    scene.traverse((o) => {
      if (o.isMesh || o.isPoints || o.isLine) vis.push([o, o.visible]);
    });
    const rt = new THREE.WebGLRenderTarget(32, 32),
      prev = renderer.getRenderTarget();
    try {
      for (const v of vis) v[0].visible = true;
      renderer.setRenderTarget(rt);
      renderer.render(scene, camera);
    } catch (e) {
      /* nic */
    }
    renderer.setRenderTarget(prev);
    for (const v of vis) v[0].visible = v[1];
    rt.dispose();
    wake();
  };
  S.progs = () => (renderer.info.programs || []).length;
  S.start = () => {
    resize();
    updateAll(S.jd);
    S.jump(EARTH);
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(frame);
  };
  return S;
}
