// Soustava 200 – stromy v krajině Země (3.0b): obrázky stromů z 8 stran (atlas z tools/krajina/stromy, EZ-Tree MIT + vlastní
// palma) na obdélnících natočených ke kameře. Ukáže se pohled nejbližší směru, odkud se díváš (dva sousední se prolnou),
// normála z atlasu dává koruně světlou a stinnou stranu podle skutečného Slunce. Druhy podle zeměpisné šířky, krajiny
// v místě a ročního období (listnáče v zimě bez listí, na podzim žloutnou).
import * as THREE from 'three';
import { AS } from '../core/asset.js';
import { ATLAS, DRUHY } from '../data/stromy.js';
import { FA, LAMPY } from './fasady.js';
import { maSit } from './stromy3d.js';

const TAU = Math.PI * 2;
let TEX = null;
/* atlas se načte jednou; dokud není načtený, stromy se nekreslí (prázdná textura by dala černé čtverce) */
export function stromyTex(wake) {
  if (TEX) return TEX;
  const L = new THREE.TextureLoader(),
    T = { ok: 0, cb: [] };
  const hotovo = () => {
    if (++T.ok === 2) for (const f of T.cb.splice(0)) f();
    if (wake) wake();
  };
  T.a = L.load(AS('krajina/stromy_a.webp'), hotovo, undefined, () => (T.chyba = 1));
  T.n = L.load(AS('krajina/stromy_n.webp'), hotovo, undefined, () => (T.chyba = 1));
  T.a.colorSpace = THREE.SRGBColorSpace;
  T.a.anisotropy = 4;
  T.n.colorSpace = THREE.NoColorSpace;
  for (const t of [T.a, T.n]) t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  TEX = T;
  if (typeof window !== 'undefined') window.__stromyTex = T; /* zkoušky */
  return T;
}

/* den v roce na severní polokouli (jižní posunutá o půl roku) */
export function denRoku(jd, lat) {
  const d = new Date((jd - 2440587.5) * 86400000),
    n = (Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - Date.UTC(d.getUTCFullYear(), 0, 1)) / 86400000;
  return lat < 0 ? (n + 182.5) % 365.25 : n;
}
/* 3.0b: barva trávy (lineární RGB) podle podnebí a ročního období (Ondřej 17. 12.: „příroda na jaře šťavnatě zelená“):
   jaro sytě zelené, léto zelené, v suchém létě (Středomoří) a mimo jaro ve stepi sláma, podzim a zima bez sněhu do hněda */
export function travaBarva(kg, lat, jd) {
  const n = denRoku(jd, lat),
    JARO = [0.055, 0.15, 0.024],
    LETO = [0.06, 0.125, 0.027],
    SUCHO = [0.12, 0.1, 0.045],
    PODZIM = [0.07, 0.095, 0.032],
    ZIMA = [0.062, 0.078, 0.036];
  if (kg === 1 || kg === 2) return [0.045, 0.13, 0.025];
  if (kg === 3) return Math.abs(lat) < 5 || (n > 120 && n < 300) ? [0.06, 0.13, 0.03] : SUCHO;
  if (kg >= 4 && kg <= 7) return n > 85 && n < 150 ? [0.075, 0.12, 0.034] : SUCHO;
  if (kg >= 8 && kg <= 10) return n > 150 && n < 290 ? SUCHO : n > 60 && n < 150 ? JARO : LETO;
  if (kg === 29) return n > 160 && n < 240 ? [0.06, 0.1, 0.035] : [0.07, 0.08, 0.045];
  if (Math.abs(lat) < 23) return LETO;
  if (n >= 80 && n < 160) return JARO;
  if (n >= 160 && n < 235) return LETO;
  if (n >= 235 && n < 320) return PODZIM;
  return ZIMA;
}
/* roční období listnáčů mírného pásu: 0 léto, 1 podzim (žloutnou), 2 zima (bez listí) */
export function obdobi(lat, jd) {
  const L = Math.abs(lat);
  if (L < 30) return 0;
  const n = denRoku(jd, lat),
    /* 3.2: podle fenologických zahrad v Evropě (Rötzer a Chmielewski 2001, Climate Research 18: v Česku začíná vegetace 15.–25. dubna
       a končí 25.–30. října, začátek se k severu opožďuje o 2,3 dne na 100 km; dub letní raší 17. dubna a je plně olistěný 6. května,
       Bartošová, MENDELU). Na 50° s. š.: listí od 27. dubna, žloutne od 4. října, holé stromy od 5. listopadu – dřív měla Praha
       holé stromy už 17. října. Jižněji než 50° v podzimu odhad podle Japonska a východu USA. */
    z0 = 309 - (L - 50) * (L > 50 ? 1.5 : 2),
    p0 = z0 - 32,
    z1 = 117 + (L - 50) * 2.5;
  if (n >= z0 || n < z1) return 2;
  if (n >= p0) return 1;
  return 0;
}
/* Köppen-Geigerova klasifikace podnebí (Beck a kol. 2018, CC BY 4.0; tools/data/koppen.py): mapa 2160 × 1080, hodnota = třída
   1 Af, 2 Am, 3 Aw, 4 BWh, 5 BWk, 6 BSh, 7 BSk, 8–10 Cs*, 11–13 Cw*, 14 Cfa, 15 Cfb, 16 Cfc, 17–28 D*, 29 ET, 30 EF, 0 moře */
let KG = null,
  KGp = null;
export function nactiKoppen() {
  if (KGp) return KGp;
  KGp = fetch(AS('krajina/koppen.png'))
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
      for (let k = 0; k < v.length; k++) v[k] = d[k * 4];
      KG = { w: c.width, h: c.height, v };
      return KG;
    })
    .catch(() => null);
  return KGp;
}
/* třída v místě; u pobřeží (moře v buňce) nejčastější třída pevniny v okolí */
export function kgAt(lat, lon) {
  if (!KG) return -1;
  const y0 = Math.floor(((90 - lat) / 180) * KG.h),
    x0 = Math.floor((((lon + 180) % 360) / 360) * KG.w);
  const at = (x, y) => KG.v[Math.max(0, Math.min(KG.h - 1, y)) * KG.w + (((x % KG.w) + KG.w) % KG.w)];
  const v = at(x0, y0);
  if (v) return v;
  const n = new Map();
  for (let dy = -3; dy <= 3; dy++)
    for (let dx = -3; dx <= 3; dx++) {
      const u = at(x0 + dx, y0 + dy);
      if (u) n.set(u, (n.get(u) || 0) + 1);
    }
  let best = 0,
    bv = 0;
  for (const [u, c] of n) if (c > best) ((best = c), (bv = u));
  return bv;
}
/* sníh na zemi v zimě podle podnebí (0 nic, 0–1 skvrny, 1 souvisle) – hrubé meze podle dne v roce, neověřeno proti měření
   sněhové pokrývky: subarktické podnebí a tundra souvisle od poloviny října do května, kontinentální s teplým létem skvrnitě
   od poloviny prosince do začátku března, s horkým létem skvrnitě v lednu a únoru */
export function snih(kg, lat, jd) {
  if (kg < 0) return 0;
  const n = denRoku(jd, lat),
    v = (a, b) => (a > b ? n >= a || n < b : n >= a && n < b);
  if ([19, 20, 23, 24, 27, 28, 29].includes(kg)) return v(290, 130) ? 1 : v(275, 145) ? 0.5 : 0;
  if ([18, 22, 26].includes(kg)) return v(349, 69) ? 0.35 : 0;
  if ([17, 21, 25].includes(kg)) return v(349, 59) ? 0.35 : 0;
  return 0;
}
/* skladba lesa: [druh, váha] a hustota (0–1) podle podnebí; bez mapy podle zeměpisné šířky */
export function skladba(lat, jd, pust, kg = -1) {
  const L = Math.abs(lat),
    s = obdobi(lat, jd),
    /* listnáče shazují listí jen tam, kde je zima (mírný pás bez suchého léta, kontinentální, studená step) */
    opad = kg < 0 ? L >= 30 : kg === 7 || (kg >= 14 && kg <= 28 && !(kg === 14 && L < 30)),
    zima = opad && s === 2,
    podz = opad && s === 1,
    dub = zima ? 'dub_z' : 'dub',
    jas = zima ? 'jasan_z' : 'jasan',
    bri = zima ? 'briza_z' : podz ? 'briza_p' : 'briza';
  const R = (mix, h) => ({ mix, h, zima, podzim: podz });
  if (kg >= 0) {
    if (kg === 1 || kg === 2)
      return R(
        [
          ['tropicky', 0.7],
          ['palma', 0.12],
          ['ker', 0.18],
        ],
        1
      );
    if (kg === 3)
      return R(
        [
          ['akacie', 0.58],
          ['ker', 0.32],
          ['tropicky', 0.05],
          ['palma', 0.05],
        ],
        0.4
      );
    if (kg === 4 || kg === 5)
      return R(
        kg === 4
          ? [
              ['ker', 0.85],
              ['akacie', 0.15],
            ]
          : [['ker', 1]],
        0.06
      );
    if (kg === 6)
      return R(
        [
          ['akacie', 0.4],
          ['ker', 0.6],
        ],
        0.25
      );
    if (kg === 7)
      return R(
        [
          ['ker', 0.7],
          ['borovice', 0.3],
        ],
        0.22
      );
    if (kg >= 8 && kg <= 10)
      return R(
        [
          ['borovice', 0.35],
          ['dub', 0.3],
          ['ker', 0.25],
          ['palma', kg === 8 ? 0.1 : 0],
        ],
        0.7
      );
    if (kg === 11)
      return R(
        [
          ['tropicky', 0.35],
          ['dub', 0.25],
          ['palma', 0.1],
          ['ker', 0.3],
        ],
        0.8
      );
    if (kg === 12 || kg === 13)
      return R(
        [
          ['borovice', 0.3],
          ['dub', 0.3],
          ['tropicky', 0.15],
          ['ker', 0.25],
        ],
        0.75
      );
    if (kg === 14)
      return R(
        [
          [dub, 0.3],
          ['borovice', 0.25],
          [jas, 0.1],
          ['palma', L < 33 ? 0.1 : 0],
          ['ker', 0.25],
        ],
        0.85
      );
    if (kg === 15 || kg === 16)
      return R(
        [
          [dub, 0.24],
          [jas, 0.14],
          [bri, 0.1],
          ['smrk', 0.26],
          ['borovice', 0.16],
          ['ker', 0.1],
        ],
        0.85
      );
    if ([17, 18, 21, 22, 25, 26].includes(kg))
      return R(
        [
          ['smrk', 0.3],
          ['borovice', 0.2],
          [dub, 0.2],
          [bri, 0.15],
          [jas, 0.05],
          ['ker', 0.1],
        ],
        0.9
      );
    if (kg >= 17 && kg <= 28)
      return R(
        [
          ['smrk', 0.55],
          ['borovice', 0.2],
          [bri, 0.2],
          ['ker', 0.05],
        ],
        0.85
      );
    if (kg === 29) return R([['ker', 1]], 0.15);
    if (kg === 30) return R([], 0);
  }
  if (L > 70) return R([['ker', 1]], 0.15);
  if (pust)
    return R(
      L < 30
        ? [
            ['akacie', 0.55],
            ['ker', 0.45],
          ]
        : [
            ['ker', 0.7],
            ['borovice', 0.3],
          ],
      0.3
    );
  if (L < 15)
    return R(
      [
        ['tropicky', 0.7],
        ['palma', 0.12],
        ['ker', 0.18],
      ],
      1
    );
  if (L < 25)
    return R(
      [
        ['tropicky', 0.4],
        ['palma', 0.22],
        ['akacie', 0.13],
        ['ker', 0.25],
      ],
      0.8
    );
  if (L < 36)
    return R(
      [
        ['borovice', 0.35],
        [dub, 0.25],
        ['ker', 0.25],
        ['palma', 0.15],
      ],
      0.75
    );
  if (L < 50)
    return R(
      [
        [dub, 0.24],
        [jas, 0.14],
        [bri, 0.1],
        ['smrk', 0.26],
        ['borovice', 0.16],
        ['ker', 0.1],
      ],
      0.85
    );
  if (L < 60)
    return R(
      [
        ['smrk', 0.42],
        ['borovice', 0.24],
        [bri, 0.2],
        [dub, 0.05],
        ['ker', 0.09],
      ],
      0.9
    );
  return R(
    [
      ['smrk', 0.55],
      ['borovice', 0.2],
      [bri, 0.2],
      ['ker', 0.05],
    ],
    0.85
  );
}
const LISTNAC = new Set(['dub', 'jasan', 'briza', 'tropicky', 'akacie', 'ker']);

function hash(ix, iy, s) {
  let h = (ix * 374761393 + iy * 668265263 + s * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/* 3.3: křoviny na svahu za pláží a na mysech (u Středozemního moře hustá makchie, jinde řidší), v chomáčích. Lesy jsou v ostrůvcích po
   stovkách metrů, a holý svah nad pláží proto vypadal jako duna. */
function kroviny(o, ter, fbm) {
  const br = ter.breh;
  if (!br || br.utes || br.ostrov || br.led || o.pust || o.kg === 30) return [];
  const seed = o.seed,
    cil = Math.round((o.kg >= 8 && o.kg <= 10 ? 640 : 240) * (o.lite ? 0.5 : 1)),
    ven = [];
  for (let k = 0; k < cil * 14 && ven.length < cil; k++) {
    const r = 42 * Math.pow(560 / 42, hash(k, 1, seed + 177)),
      th = hash(k, 2, seed + 177) * TAU,
      x = r * Math.sin(th),
      z = -r * Math.cos(th);
    if (
      0.5 + fbm(x / 24, z / 24, seed + 83, 2) + 0.7 * fbm(x / 130, z / 130, seed + 84, 2) <
      0.42 + 0.3 * hash(k, 3, seed + 177)
    )
      continue;
    if (ter.kindAt(x, z) !== 2 || (o.nechat && o.nechat(x, z) >= 0)) continue;
    const S = ter.odVody(x, z);
    if (S > 30 && S < 480) ven.push([x, z]);
  }
  return ven;
}

/**
 * Stromy kolem místa přistání (jen Země). o = { seed, lat, jd, lite }, ter = krajina (yAt, kindAt), fbm = šum krajiny.
 * Vrací pole s jedním InstancedMesh (nebo prázdné, když se atlas nenačetl).
 */
export function buildStromy(o, ter, fbm, wake) {
  const T = stromyTex(wake);
  if (T.chyba) return [];
  if (!DRUHY) return [];
  const seed = o.seed,
    pust = o.pust,
    sk = skladba(o.lat, o.jd || 2451545, pust, o.kg === undefined ? -1 : o.kg),
    mix = sk.mix.filter((m) => m[1] > 0),
    podzim = sk.podzim,
    zima = sk.zima,
    jaro =
      !sk.zima &&
      !sk.podzim &&
      Math.abs(o.lat) > 23 &&
      denRoku(o.jd || 2461000, o.lat) >= 95 &&
      denRoku(o.jd || 2461000, o.lat) < 170,
    tot = mix.reduce((s, m) => s + m[1], 0),
    /* hustota podle podnebí: poušť jen pár keřů, savana řídká */
    /* 3.1: úsporná verze = tatáž krajina: všechny stromy do 260 m a čtvrtina vzdálených (dřív prvních 2 600 ze stejné řady –
       po snížení kvality pak u pozorovatele stály jiné stromy než předtím) */
    NPL = Math.round(7000 * Math.max(0.04, sk.h)),
    /* 3.2: stromořadí v ulicích a na náměstí – pevná místa navíc k volně rostoucím stromům */
    al = (o.aleje || []).slice(0, o.lite ? 300 : 1200),
    kr = kroviny(o, ter, fbm),
    NMAX = (o.lite ? Math.ceil(NPL * 0.6) : NPL) + al.length + kr.length,
    geo = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0),
    aStr = new Float32Array(NMAX * 4);
  const mat = new THREE.MeshLambertMaterial({ map: T.a, normalMap: T.n, alphaTest: 0.36, side: THREE.FrontSide });
  mat.alphaToCoverage = true;
  mat.defines = { STROM: 1 }; /* 3.1: protisvětlo v koruně (krajina.js, patch) */
  mat.userData.strom = { podzim: podzim ? 1 : 0, snih: o.snih || 0 };
  const im = new THREE.InstancedMesh(geo, mat, NMAX),
    m4 = new THREE.Matrix4(),
    qt = new THREE.Quaternion(),
    sc = new THREE.Vector3(),
    ps = new THREE.Vector3(),
    cc = new THREE.Color();
  let n = 0,
    np = 0,
    vyh = 0;
  /* stromořadí má jeden druh pro celé město a menší koruny */
  const ma = (d) => mix.some((m) => m[0] === d),
    /* v mírném pásu duby, v teplých krajích palmy (oba druhy mají i skutečnou síť), na severu břízy */
    alD =
      ma('palma') || ma('tropicky') || ma('akacie') || (o.kg >= 4 && o.kg <= 6)
        ? 'palma'
        : ['dub', 'dub_z', 'briza', 'briza_z', 'briza_p'].find(ma) || null,
    blizke = []; /* stromy, které mají u chodce skutečnou síť (stromy3d.js) */
  /* záporná čísla = pevná místa: nejdřív křoviny, potom stromořadí */
  if (!alD) al.length = 0;
  for (let k = -al.length - kr.length; k < 60000 && np < NPL && n < NMAX; k++) {
    const krov = k < -al.length,
      pev = krov ? kr[-k - 1 - al.length] : k < 0 ? al[-k - 1] : null,
      u = hash(k, 1, seed + 77),
      r = k < 0 ? 100 : 60 * Math.pow(5000 / 60, u),
      th = hash(k, 2, seed + 77) * TAU,
      x = pev ? pev[0] : r * Math.sin(th),
      z = pev ? pev[1] : -r * Math.cos(th);
    if (k >= 0 && ter.kindAt(x, z) !== 2) continue;
    if (k >= 0 && ter.breh && ter.breh.utes && ter.odVody(x, z) < 560)
      continue; /* 3.3: na útesu ve větru stromy nerostou */
    /* 3.0b: v zástavbě stromy jen řídce (zahrady, parky) */
    /* v zástavbě cílová hustota na m²: kandidátů je u pozorovatele víc (rozdělení po log r), proto pravděpodobnost ~ r² */
    const hz = o.nechat && k >= 0 ? o.nechat(x, z) : -1;
    if (hz >= 0 && hash(k, 12, seed) >= (hz * 2 * Math.PI * Math.log(5000 / 60) * r * r) / 60000) {
      vyh++;
      continue;
    }
    /* lesy v ostrůvcích, louky mezi nimi; keře a osamělé stromy i na loukách */
    const f = fbm(x / 900, z / 900, seed + 78, 4),
      solo = hash(k, 9, seed) < 0.04;
    if (k >= 0 && f < (pust || sk.h < 0.5 ? 0.3 : 0.12) && !solo) continue;
    /* druh podle skladby */
    let w = hash(k, 3, seed + 79) * tot,
      d = mix[0][0];
    for (const [id, v] of mix) {
      if ((w -= v) <= 0) {
        d = id;
        break;
      }
    }
    if (solo && d !== 'ker' && hash(k, 10, seed) < 0.5) d = 'ker';
    if (k < 0) d = krov ? 'ker' : alD;
    const D = DRUHY[d];
    if (!D) continue;
    if (k >= 0) np++;
    if (k >= 0 && o.lite && r > 260 && hash(k, 13, seed) > 0.25) continue;
    const vi =
        k < 0 && maSit(d, 0) ? 0 : k < 0 && maSit(d, 1) ? 1 : Math.floor(hash(k, 4, seed) * D[1].length) % D[1].length,
      vr = D[1][vi],
      H =
        k < 0 && !krov
          ? Math.min(8 + 2.6 * hash(k, 5, seed + 3), D[0][1])
          : D[0][0] + (D[0][1] - D[0][0]) * hash(k, 5, seed + 3),
      S = vr[1] * H,
      gy = ter.gridY ? ter.gridY(x, z) : -1e9,
      y = (gy < -1e8 ? ter.yAt(x, z) : gy) + vr[2] * H - 0.15; /* výška viditelné mřížky, ne jemného reliéfu */
    ps.set(x, y, z);
    sc.set(S, S, 1);
    qt.identity();
    m4.compose(ps, qt, sc);
    im.setMatrixAt(n, m4);
    /* barva: listí lesa je tmavší než louka (koruny se navzájem stíní); jehličnany ještě tmavší */
    const v = 0.85 + 0.3 * hash(k, 6, seed),
      tm = d === 'smrk' || d === 'borovice' ? 0.3 : d.endsWith('_z') ? 0.42 : 0.34,
      /* 3.0b: na jaře mladé listí listnáčů světlejší a sytě zelené (Ondřej: příroda na jaře šťavnatě zelená) */
      jr = jaro && LISTNAC.has(d) ? [0.92, 1.22, 0.74] : jaro && d !== 'ker' ? [0.95, 1.08, 0.88] : [1, 1, 1];
    cc.setRGB(tm * v * jr[0], tm * v * (0.95 + 0.1 * hash(k, 7, seed)) * jr[1], tm * v * jr[2]);
    im.setColorAt(n, cc);
    aStr[n * 4] = vr[0];
    aStr[n * 4 + 1] = hash(k, 8, seed) * TAU;
    /* 1 = listnáč (na podzim žloutne), 2 = keř v zimě (suché hnědé větvičky místo listí) */
    aStr[n * 4 + 2] = d === 'ker' && zima ? 2 : LISTNAC.has(d) ? 1 : 0;
    aStr[n * 4 + 3] = hash(k, 11, seed);
    if (!o.lite && maSit(d, vi)) blizke.push([n, x, y - vr[2] * H, z, H, aStr[n * 4 + 1], aStr[n * 4 + 3], d]);
    n++;
  }
  im.count = n;
  geo.setAttribute('aStr', new THREE.InstancedBufferAttribute(aStr, 4));
  im.castShadow = true;
  mat.shadowSide = THREE.DoubleSide;
  im.customDepthMaterial = stinMat(T.a);
  im.receiveShadow = true;
  im.instanceMatrix.needsUpdate = true;
  if (im.instanceColor) im.instanceColor.needsUpdate = true;
  im.visible = T.ok === 2;
  if (!im.visible) T.cb.push(() => (im.visible = true));
  im.userData.blizke = blizke;
  im.userData.stat = { n, kg: o.kg, mix: mix.map((m) => m[0]).join(','), podzim, zima, vyh };
  return n ? [im] : [];
}

/* úprava materiálu stromů – volá se PO patch() krajiny (obal jejího onBeforeCompile) */
/* 3.2: stín stromu – obdélník s obrysem koruny natočený ke Slunci; koruna je zhruba kulatá, proto se do směru ke Slunci naklání
   (při vysokém Slunci by svislý obdélník vrhal jen úzký proužek) */
function stinMat(map) {
  const m = new THREE.MeshDepthMaterial({ map, alphaTest: 0.36 });
  m.customProgramCacheKey = () => 'stromStin';
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uAtl = { value: new THREE.Vector4(ATLAS.cols, ATLAS.rows, ATLAS.views, ATLAS.cell) };
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nattribute vec4 aStr; uniform vec4 uAtl; flat varying float vStr; varying vec2 vQuv;'
      )
      .replace(
        '#include <project_vertex>',
        `vec3 L = normalize(vec3(viewMatrix[0].z, viewMatrix[1].z, viewMatrix[2].z)), sO = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  float sS = length(instanceMatrix[0].xyz), lh = max(length(L.xz), 1e-3), hc = 0.60 * sS;
  vec3 R = vec3(L.z, 0.0, -L.x) / lh, Up = cross(L, R);
  float vf = floor(fract((atan(L.x, L.z) - aStr.y) / 6.2831853) * uAtl.z + 0.5);
  vStr = aStr.x + mod(vf, uAtl.z); vQuv = uv;
  vec4 mvPosition = viewMatrix * vec4(sO + vec3(0.0, hc, 0.0) + R * (position.x * sS) + Up * ((position.y * sS - hc) * mix(lh, 1.0, 0.6)), 1.0);
  gl_Position = projectionMatrix * mvPosition;`
      );
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec4 uAtl; flat varying float vStr; varying vec2 vQuv;')
      .replace(
        '#include <map_fragment>',
        `vec2 sQ = clamp(vQuv, vec2(0.004), vec2(0.996));
  float sI = floor(vStr + 0.5), sR = floor((sI + 0.5) / uAtl.x);
  diffuseColor.a *= texture2D(map, vec2((sI - uAtl.x * sR + sQ.x) / uAtl.x, 1.0 - (sR + 1.0 - sQ.y) / uAtl.y)).a;`
      );
  };
  return m;
}
export function stromyPatch(mat) {
  const ob = mat.onBeforeCompile,
    key = mat.customProgramCacheKey ? mat.customProgramCacheKey() : '';
  mat.customProgramCacheKey = () => key + 'strom';
  const pod = mat.userData.strom ? mat.userData.strom.podzim : 0,
    sn = mat.userData.strom ? mat.userData.strom.snih || 0 : 0;
  mat.onBeforeCompile = (sh, r) => {
    if (ob) ob(sh, r);
    sh.uniforms.uAtl = { value: new THREE.Vector4(ATLAS.cols, ATLAS.rows, ATLAS.views, ATLAS.cell) };
    sh.uniforms.uPodzim = { value: pod };
    sh.uniforms.uSnih = { value: sn };
    sh.uniforms.uMe = FA.uMe;
    sh.uniforms.uVec = FA.uVec;
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nattribute vec4 aStr; uniform vec4 uAtl; flat varying vec4 vStr; varying vec2 vQuv; flat varying float vList;'
      )
      .replace(
        '#include <uv_vertex>',
        `#include <uv_vertex>
  /* obdélník natočený ke kameře kolem svislé osy; pohled z atlasu podle směru ke kameře v soustavě stromu */
  vec3 sO = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  float sS = length(instanceMatrix[0].xyz);
  vec2 dW = cameraPosition.xz - sO.xz; float dL = length(dW); dW = dL > 1e-3 ? dW / dL : vec2(0.0, 1.0);
  float vf = fract((atan(dW.x, dW.y) - aStr.y) / 6.2831853) * uAtl.z, v0 = floor(vf);
  vStr = vec4(aStr.x + mod(v0, uAtl.z), aStr.x + mod(v0 + 1.0, uAtl.z), vf - v0, aStr.w);
  vList = aStr.z; vQuv = uv;
  vec3 sR = vec3(dW.y, 0.0, -dW.x);
  vec3 sP = sO + sR * (position.x * sS) + vec3(0.0, position.y * sS, 0.0);`
      )
      .replace(
        '#include <defaultnormal_vertex>',
        '#include <defaultnormal_vertex>\n  transformedNormal = normalize((viewMatrix * vec4(dW.x, 0.0, dW.y, 0.0)).xyz);'
      )
      .replace(
        '#include <project_vertex>',
        'vec4 mvPosition = viewMatrix * vec4(sP, 1.0);\n  gl_Position = projectionMatrix * mvPosition;'
      )
      /* 3.2: hloubka celého obdélníku podle kmene – obdélníky sousedních stromů se jinak protínají a v korunách je vidět svislý řez */
      .replace(
        '#include <logdepthbuf_vertex>',
        `#include <logdepthbuf_vertex>
  #ifdef USE_LOGARITHMIC_DEPTH_BUFFER
  vFragDepth = 1.0 - (viewMatrix * vec4(sO.x, sP.y, sO.z, 1.0)).z;
  #endif`
      )
      .replace('vWp = (modelMatrix * wpK).xyz;', 'vWp = sP;')
      /* stín domu nebo jiného stromu se čte před korunou směrem ke Slunci: strom nestíní sám sebe (stínuje ho normála z atlasu) */
      .replace(
        '#include <shadowmap_vertex>',
        `#include <shadowmap_vertex>
  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
  { vec3 kS = -normalize(vec3(directionalShadowMatrix[0][0].z, directionalShadowMatrix[0][1].z, directionalShadowMatrix[0][2].z));
    vDirectionalShadowCoord[0] = directionalShadowMatrix[0] * vec4(vec3(sO.x, sP.y, sO.z) + kS * (0.55 * sS + 1.0), 1.0);
    #if NUM_DIR_LIGHT_SHADOWS > 1
    vDirectionalShadowCoord[1] = directionalShadowMatrix[1] * vec4(vec3(sO.x, sP.y, sO.z) + kS * (0.55 * sS + 1.0), 1.0);
    #endif
  }
  #endif`
      );
    const NFM = THREE.ShaderChunk.normal_fragment_maps.replaceAll(
      'texture2D( normalMap, vNormalMapUv )',
      'mix( texture2D( normalMap, sUvA ), texture2D( normalMap, sUvB ), vStr.z )'
    );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform vec4 uAtl, uMe; uniform float uPodzim, uSnih, uVec; flat varying vec4 vStr; varying vec2 vQuv; flat varying float vList;' +
          LAMPY
      )
      .replace(
        '#include <map_fragment>',
        `vec2 sQ = clamp(vQuv, vec2(0.004), vec2(0.996));
  /* číslo buňky zaokrouhlit (interpolace může dát 54,99999 → jiný řádek atlasu = cizí strom v obdélníku) */
  float sIA = floor(vStr.x + 0.5), sIB = floor(vStr.y + 0.5);
  vec2 sCA = vec2(sIA - uAtl.x * floor((sIA + 0.5) / uAtl.x), floor((sIA + 0.5) / uAtl.x));
  vec2 sCB = vec2(sIB - uAtl.x * floor((sIB + 0.5) / uAtl.x), floor((sIB + 0.5) / uAtl.x));
  vec2 sUvA = vec2((sCA.x + sQ.x) / uAtl.x, 1.0 - (sCA.y + 1.0 - sQ.y) / uAtl.y);
  vec2 sUvB = vec2((sCB.x + sQ.x) / uAtl.x, 1.0 - (sCB.y + 1.0 - sQ.y) / uAtl.y);
  vec4 sT = mix(texture2D(map, sUvA), texture2D(map, sUvB), vStr.z);
  /* zmenšeniny textury ztrácejí pokrytí listím – průhlednost se podle stupně zmenšení zesílí */
  vec2 sTx = vec2(fwidth(sUvA.x) * uAtl.x * uAtl.w, fwidth(sUvA.y) * uAtl.y * uAtl.w);
  sT.a *= min(1.9, 1.0 + 0.3 * max(0.0, log2(max(max(sTx.x, sTx.y), 1e-4))));
  /* podzim: zelené listí listnáčů do žluta a oranžova (kmen a větve zůstávají) */
  if (vList > 1.5) {   /* keř v zimě: bez zeleně */
    float l = dot(sT.rgb, vec3(0.3, 0.59, 0.11));
    sT.rgb = l * vec3(0.95, 0.72, 0.5) * 1.1;
  } else if (uPodzim > 0.5 && vList > 0.5) {
    float gr = smoothstep(0.0, 0.05, sT.g - max(sT.r, sT.b) * 0.92), l = dot(sT.rgb, vec3(0.3, 0.59, 0.11));
    vec3 au = mix(vec3(0.62, 0.22, 0.04), vec3(0.85, 0.62, 0.1), vStr.w);
    sT.rgb = mix(sT.rgb, au * l * 2.4, gr * 0.85);
  }
  /* sníh na koruně: plochy obrácené nahoru (normála z atlasu) zbělají */
  if (uSnih > 0.0) {
    vec3 sN = mix(texture2D(normalMap, sUvA), texture2D(normalMap, sUvB), vStr.z).xyz * 2.0 - 1.0;
    float sm = smoothstep(0.15, 0.6, sN.y) * uSnih;
    sT.rgb = mix(sT.rgb, vec3(2.4), sm * 0.75);
  }
  diffuseColor *= sT;`
      )
      .replace('#include <normal_fragment_maps>', NFM)
      /* pouliční lampy osvětlí spodek korun */
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n  if (uVec > 0.2) totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.63, 0.32) * sqrt(lampy(vWp.xz)) * 0.7 * (1.0 - 0.75 * smoothstep(0.35, 0.9, vQuv.y));'
      )
      /* hrany listí vyhlazuje pokrytí vzorků (alphaToCoverage): barva se váží krytím, ať na okraji nesvítí */
      .replace(
        '#include <tonemapping_fragment>',
        '#ifdef ALPHA_TO_COVERAGE\n  gl_FragColor.rgb *= gl_FragColor.a;\n#endif\n#include <tonemapping_fragment>'
      );
  };
  return mat;
}
