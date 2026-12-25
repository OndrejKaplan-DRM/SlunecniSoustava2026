// Soustava 200 – vesnice a města v krajině Země (3.0b). Kde a jak hustě se staví, se řídí nočními světly v místě
// přistání (modrý kanál pomocné mapy earth_aux, NASA Black Marble ~20 km): tma = žádné domy, slabé světlo = vesnice
// (shluky domů se sedlovou střechou na loukách), silné = město (bloky a výškové domy v pravoúhlé síti ulic).
// 3.2: město = obytné bloky kolem dvorů (činžovní domy v řadě, na okraji i paneláky, ve velkoměstech mimo Evropu skleněné věže)
// ve stejné síti ulic, jakou kreslí na zem fasady.js; pozorovatel stojí na náměstí. Vesnice má náves s kostelem a domy
// podél silnic. Fasády, střechy a večerní okna: dlaždice a shader v fasady.js.
import * as THREE from 'three';
import { AS } from '../core/asset.js';
import { VOZY, vuz } from '../data/vozy.js';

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
/* --- tvary (jednotkové, měřítko dává instance): aCast 0 zeď, 1 taška, 2 plochá střecha a podhled, 3 světlo --- */
function tvar(plochy) {
  const pos = [],
    cast = [],
    nrm = [];
  for (const [k, ...b] of plochy) {
    const [p, q, r] = b,
      u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]],
      v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]],
      n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]],
      l = Math.hypot(...n);
    for (const c of b.length === 4 ? [b[0], b[1], b[2], b[0], b[2], b[3]] : b) {
      pos.push(...c);
      nrm.push(n[0] / l, n[1] / l, n[2] / l);
      cast.push(k);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  g.setAttribute('aCast', new THREE.Float32BufferAttribute(cast, 1));
  return g;
}
const steny = (x, z, y0, y1, k = 0) => [
  [k, [-x, y0, z], [x, y0, z], [x, y1, z], [-x, y1, z]],
  [k, [x, y0, -z], [-x, y0, -z], [-x, y1, -z], [x, y1, -z]],
  [k, [x, y0, z], [x, y0, -z], [x, y1, -z], [x, y1, z]],
  [k, [-x, y0, -z], [-x, y0, z], [-x, y1, z], [-x, y1, -z]],
];
const TVAR = {
  zed: () => tvar([...steny(0.5, 0.5, 0, 1), [2, [-0.5, 1, 0.5], [0.5, 1, 0.5], [0.5, 1, -0.5], [-0.5, 1, -0.5]]]),
  /* sedlová střecha: hřeben podél x v y = 1, štíty o kousek zapuštěné pod krytinou, zespodu podhled přesahu */
  strecha: () => {
    const k = 0.478;
    return tvar([
      [1, [-0.5, 0, 0.5], [0.5, 0, 0.5], [0.5, 1, 0], [-0.5, 1, 0]],
      [1, [0.5, 0, -0.5], [-0.5, 0, -0.5], [-0.5, 1, 0], [0.5, 1, 0]],
      [0, [k, 0, k], [k, 0, -k], [k, 2 * k, 0]],
      [0, [-k, 0, -k], [-k, 0, k], [-k, 2 * k, 0]],
      /* podhled nejde až k rovině štítu (hrana v rovině zdi by dělala čárkovanou linku), přesah má spodek krytiny */
      [2, [-k, 0, -0.5], [k, 0, -0.5], [k, 0, 0.5], [-k, 0, 0.5]],
      ...[
        [k, 0.5],
        [-0.5, -k],
      ].flatMap(([a, b]) => [
        [2, [b, 0, 0.5], [a, 0, 0.5], [a, 1, 0], [b, 1, 0]],
        [2, [a, 0, -0.5], [b, 0, -0.5], [b, 1, 0], [a, 1, 0]],
      ]),
    ]);
  },
  /* vzdálený blok: čtyři křídla kolem dvora v jednom kuse */
  kvartal: () => {
    const v = 0.26,
      h = 0.38,
      y = 1.235,
      p = [];
    for (const [c, s] of [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
    ]) {
      /* strana s vnější normálou (s, 0, c) */
      const b = (a, w, yy) => [a * c + w * s, yy, w * c - a * s];
      p.push(
        [0, b(-0.5, 0.5, 0), b(0.5, 0.5, 0), b(0.5, 0.5, 1), b(-0.5, 0.5, 1)],
        [0, b(v, v, 0), b(-v, v, 0), b(-v, v, 1), b(v, v, 1)],
        [1, b(-0.5, 0.5, 1), b(0.5, 0.5, 1), b(h, h, y), b(-h, h, y)],
        [1, b(v, v, 1), b(-v, v, 1), b(-h, h, y), b(h, h, y)]
      );
    }
    return tvar(p);
  },
  /* pouliční lampa: sloup 4,4 m, na něm lucerna (svítí shader) a stříška */
  lampa: () =>
    tvar([
      ...steny(0.09, 0.09, 0, 0.9, 2),
      ...steny(0.05, 0.05, 0.9, 4.3, 2),
      ...steny(0.17, 0.17, 4.3, 4.85, 3),
      [2, [-0.24, 4.85, 0.24], [0.24, 4.85, 0.24], [0, 5.1, 0]],
      [2, [0.24, 4.85, 0.24], [0.24, 4.85, -0.24], [0, 5.1, 0]],
      [2, [0.24, 4.85, -0.24], [-0.24, 4.85, -0.24], [0, 5.1, 0]],
      [2, [-0.24, 4.85, -0.24], [-0.24, 4.85, 0.24], [0, 5.1, 0]],
    ]),
};

/* rozteč ulic (m); blok má 50 m, ulice i s chodníky 20 m */
const ST = 70;
/* kruh města: střed, poloměr, natočení ulic – stejný pro barvu země (teren.js), ulice (fasady.js) i domy. Síť je posunutá tak,
   aby pozorovatel (stan = kde dosedne kamera) stál uprostřed bloku [ni, nj] – ten zůstane prázdný jako náměstí */
export function mestoKruh(seed, urb, stan = [0, 0], breh = null) {
  if (!(urb > 0.3)) return null;
  if (breh && (breh.plaz || breh.utes)) return zaPlazi(seed, urb, breh);
  const ax = hash(7, 7, seed + 601) * Math.PI,
    c = Math.cos(ax),
    s = Math.sin(ax),
    R = 900 + 3200 * (urb - 0.45),
    x = (hash(1, 1, seed + 602) - 0.5) * 0.8 * R,
    z = (hash(2, 2, seed + 602) - 0.5) * 0.8 * R,
    ni = Math.round((c * x + s * z) / ST),
    nj = Math.round((c * z - s * x) / ST);
  return {
    cx: stan[0] - (c * ni - s * nj) * ST,
    cz: stan[1] - (s * ni + c * nj) * ST,
    R,
    ax,
    ni,
    nj,
    f1: hash(3, 3, seed + 602) * TAU,
    f2: hash(4, 4, seed + 602) * TAU,
  };
}
/* 3.3: přistání na břehu: město začíná až za pláží a náspem, od vody do vnitrozemí */
function zaPlazi(seed, urb, breh) {
  const [ix, iy] = breh.smer,
    R = 700 + 2600 * (urb - 0.3),
    ax = Math.atan2(-iy, ix),
    /* vlnění okraje (mestoDc) se natočí tak, aby k vodě byl okraj rovný a nejblíž: město pak lemuje pláž, ne jen se jí dotkne */
    th = Math.atan2(iy, -ix),
    d = R / 1.24 + (breh.utes ? 1100 : 58) + 14 * hash(1, 1, seed + 602);
  return {
    cx: ix * d,
    cz: -iy * d,
    R,
    ax,
    ni: 999,
    nj: 999,
    f1: Math.PI / 2 - 2 * th,
    f2: Math.PI / 2 - 5 * th,
  };
}
/* vzdálenost od středu města: 0 střed, 1 okraj – ten je členitý (stejný vzorec má shader ulic ve fasady.js) */
export function mestoDc(M, x, z) {
  const dx = x - M.cx,
    dz = z - M.cz,
    th = Math.atan2(dz, dx);
  return (Math.hypot(dx, dz) / M.R) * (1 + 0.14 * Math.sin(2 * th + M.f1) + 0.1 * Math.sin(5 * th + M.f2));
}

/* krajina bez zástavby */
export const ZADNE = {
  meshes: [],
  nechat: () => -1,
  zed: () => null,
  obzor: null,
  silnice: [],
  veci: null,
  aleje: [],
  n: 0,
};

/**
 * Domy kolem místa přistání (jen Země). o = { seed, lat, lon, kg, urb (0–1), lite, mesto, stan }, ter = krajina (yAt, gridY, kindAt).
 * Vrací { meshes, nechat(x, z) = hustota stromů na m² (−1 bez omezení, 0 nic), zed(x, z, r) = náraz do domu, obzor = obrys domů, silnice, n… }.
 */
export function buildBudovy(o, ter) {
  const urb = o.urb || 0,
    seed = o.seed,
    H = (a, b, s) => hash(a, b, seed + s),
    /* suché podnebí (Köppen B): ploché střechy a hliněné zdi, a jen kde opravdu svítí sídlo (Ondřej 17. 12.: evropská vesnice
       uprostřed Sahary) */
    sucho = o.kg >= 4 && o.kg <= 7,
    [px, pz] = o.stan || [0, 0],
    odsud = (x, z) => Math.hypot(x - px, z - pz),
    lon = ((((o.lon + 180) % 360) + 360) % 360) - 180,
    evropa = o.lat > 35 && o.lat < 72 && lon > -12 && lon < 45,
    /* věže: hlavně Amerika, východní Asie a Austrálie; v Africe a na Blízkém východě jen výjimečně */
    vezi = evropa ? 0 : sucho ? 0.15 : o.lat > -36 && o.lat < 38 && lon > -20 && lon < 60 ? 0.35 : 1,
    /* vzdálenost od čáry, po které kamera přiletěla (z místa přistání na místo dosednutí): tam nic vysokého */
    pl = Math.hypot(px, pz),
    odLetu = (x, z) => {
      const t = pl > 1 ? Math.max(0, Math.min(1, (x * px + z * pz) / (pl * pl))) : 1;
      return Math.hypot(x - px * t, z - pz * t);
    },
    kostely = !sucho && (evropa || lon < -30 || (o.lat < -10 && lon > 110));
  if (urb < (sucho ? 0.12 : 0.04)) return ZADNE;
  /* seznamy instancí: [x, y, z, natočení, w, h, d, r, styl, valba] */
  const L = { zed: [], strecha: [], kvartal: [], lampa: [] },
    obrys = new Map() /* půdorysy blízkých domů pro chodce (buňky 16 m) */,
    plne = new Set(); /* buňky 10 m s domem: nerostou v nich stromy ani tráva */
  let domy = 0;
  /* překážka pro chodce: obdélník [střed, natočení, půldélky v místních osách x a z] */
  const prekazka = (x, z, rot, hw, hd) => {
    const q = [x, z, Math.cos(rot), Math.sin(rot), hw, hd],
      m = Math.hypot(hw, hd) + 0.6;
    for (let i = Math.floor((x - m) / 16); i <= Math.floor((x + m) / 16); i++)
      for (let j = Math.floor((z - m) / 16); j <= Math.floor((z + m) / 16); j++) {
        const k = i + ',' + j;
        if (!obrys.has(k)) obrys.set(k, []);
        obrys.get(k).push(q);
      }
  };
  /* výška viditelné mřížky (jemný reliéf v dálce mřížka nemá) */
  const yG = (a, b) => {
    const g = ter.gridY ? ter.gridY(a, b) : -1e9;
    return g < -1e8 ? ter.yAt(a, b) : g;
  };
  const pevnina = (x, z) => {
    const k = ter.kindAt(x, z);
    return k === 2 || k === 3;
  };
  /* dům: střed, šířka × výška zdí × hloubka, natočení (místní +z = průčelí), styl (fasady.js), střecha { hr, valba, ox, oz },
     slepe = zdi k sousedům bez oken (1 vlevo, 2 vpravo) */
  const dum = (x, z, w, h, d, rot, r, styl, st, kolize, slepe = 0) => {
    const c = Math.cos(rot),
      s = Math.sin(rot),
      R = (a, b) => [x + a * c + b * s, z - a * s + b * c];
    let y = 1e9;
    for (const [a, b] of [
      [-w / 2, -d / 2],
      [w / 2, -d / 2],
      [-w / 2, d / 2],
      [w / 2, d / 2],
    ])
      y = Math.min(y, yG(...R(a, b)));
    y -= 0.3;
    L.zed.push([x, y, z, rot, w, h, d, r, styl, slepe]);
    if (st) {
      const ox = st.ox || 0,
        oz = st.oz === undefined ? 0.35 : st.oz,
        sk = st.hr / (d / 2);
      /* o pár cm výš, než kde by se plocha střechy dotkla hrany zdi: jinak zeď prosvítá čárkovanou čarou */
      const zd = Math.min(0.08, sk * oz * 0.5);
      L.strecha.push([
        x,
        y + h - sk * oz + zd,
        z,
        rot,
        w + 2 * ox,
        st.hr + sk * oz,
        d + 2 * oz,
        r,
        styl + 7,
        st.valba || 0,
      ]);
    }
    if (kolize) prekazka(x, z, rot, w / 2, d / 2);
    for (let a = -w / 2; a <= w / 2 + 0.1; a += Math.min(8, w / 2))
      for (let b = -d / 2; b <= d / 2 + 0.1; b += Math.min(8, d / 2)) {
        const [u, v] = R(a, b);
        plne.add(Math.floor(u / 10) + ',' + Math.floor(v / 10));
      }
    return y;
  };
  /* komín nebo strojovna výtahu: a, b = místo v půdorysu domu, y0 = kde začíná */
  const nastavba = (x, z, rot, a, b, y0, w, h, d, beton) =>
    L.zed.push([
      x + a * Math.cos(rot) + b * Math.sin(rot),
      y0,
      z - a * Math.sin(rot) + b * Math.cos(rot),
      rot,
      w,
      h,
      d,
      beton ? 0.2 : 0.05 + 0.09 * hash(Math.round(x), Math.round(z), seed),
      6,
      0,
    ]);

  /* kostel: loď (délka × výška × šířka) se strmou střechou, jedna nebo dvě věže s jehlanem, za lodí presbytář; k = měřítko */
  const kostel = (x, z, rot, r, k, dveVeze) => {
    const v = (a, b) => [x + a * Math.cos(rot) + b * Math.sin(rot), z - a * Math.sin(rot) + b * Math.cos(rot)],
      dl = 17 * k,
      si = 8.6 * k,
      vy = 7.6 * k,
      sv = 5 * Math.sqrt(k),
      hv = (15.5 + 4 * r) * k,
      y = dum(x, z, dl, vy, si, rot, r, 5, { hr: 6.2 * k, ox: 0.2, oz: 0.4 }, true);
    for (const b of dveVeze ? [-(si - sv) / 2, (si - sv) / 2] : [0]) {
      const [tx, tz] = v(-dl / 2 - sv / 2 + 0.4, b);
      dum(tx, tz, sv, hv, sv, rot, r, 5, { hr: 1.7 * sv, valba: 1, ox: 0.25, oz: 0.25 }, true);
    }
    const [px2, pz2] = v(dl / 2 + 2 * k - 0.3, 0);
    dum(px2, pz2, 4 * k, 6.4 * k, 6 * k, rot, r, 5, { hr: 3.4 * k, valba: 0.55, ox: 0.2, oz: 0.3 }, true);
    domy++;
    return y;
  };

  /* --- věci v ulicích (mobiliar.js) a stromořadí --- */
  const veci = { stan: [px, pz], auto: [], lavicka: [], kos: [], kasna: [] },
    aleje = [];
  /* auto na místě x, z s předkem ve směru (hx, hz); stoupání a náklon podle vozovky */
  const zaparkuj = (x, z, hx, hz, r) => {
    const d = vuz((r * 7.31) % 1),
      v = VOZY[d],
      rot = Math.atan2(-hz, hx),
      a = yG(x + hx * 1.3, z + hz * 1.3),
      b = yG(x - hx * 1.3, z - hz * 1.3),
      e = yG(x + hz * 0.8, z - hx * 0.8),
      f = yG(x - hz * 0.8, z + hx * 0.8);
    veci.auto.push([x, (a + b + e + f) / 4, z, rot, Math.atan2(a - b, 2.6), Math.atan2(e - f, 1.6), d, r]);
    prekazka(x, z, rot, v.L / 2, v.W / 2);
  };

  /* --- město: bloky 50 × 50 m kolem dvorů, od pozorovatele ven; blízké po domech, vzdálené v jednom kuse --- */
  const M = o.mesto !== undefined ? o.mesto : mestoKruh(seed, urb),
    kruhy = [],
    silnice = [],
    BMAX = o.lite ? 1100 : 3600,
    cm = M ? Math.cos(M.ax) : 1,
    sm = M ? Math.sin(M.ax) : 0,
    /* ze sítě ulic do krajiny a zpět */
    ven = (a, b) => [M.cx + cm * a - sm * b, M.cz + sm * a + cm * b],
    dov = (x, z) => [cm * (x - M.cx) + sm * (z - M.cz), cm * (z - M.cz) - sm * (x - M.cx)];
  const park = new Set();
  let bloky = 0;
  if (M) {
    const n = Math.ceil((1.32 * M.R) / ST),
      B = [],
      /* chrám na rohu náměstí, který bude po příletu v záběru (kamera letí ve směru pohledu) */
      sm0 = pl > 1 ? [(cm * px + sm * pz) / pl, (cm * pz - sm * px) / pl] : [H(1, 3, 618) - 0.5, H(2, 3, 618) - 0.5],
      chram = [M.ni + (sm0[0] < 0 ? -1 : 1), M.nj + (sm0[1] < 0 ? -1 : 1)],
      L1 = o.lite ? 2.3 : 4.3,
      L2 = o.lite ? 4.5 : 9.5;
    for (let i = -n; i <= n; i++)
      for (let j = -n; j <= n; j++) {
        const dc = mestoDc(M, ...ven(i * ST, j * ST)),
          di = i - M.ni,
          dj = j - M.nj;
        if (dc > 1 || (!di && !dj)) continue;
        B.push([di * di + dj * dj, i, j, dc]);
      }
    B.sort((p, q) => p[0] - q[0]);
    for (const [q2, i, j, dc] of B) {
      const vzd = Math.sqrt(q2),
        [x0, z0] = ven(i * ST, j * ST),
        r0 = H(i, j, 607);
      if (!pevnina(x0, z0) || L.zed.length > BMAX) continue;
      /* parky a řidší okraj; kolem náměstí vždy domy */
      if (q2 > 2.5 && H(i, j, 603) < 0.07 + 0.35 * dc * dc) {
        park.add(i + ',' + j);
        continue;
      }
      bloky++;
      /* chrám u rohu náměstí: jeho věže jsou vidět přes střechy a poznáš podle nich, kde stojíš */
      if (kostely && i === chram[0] && j === chram[1]) {
        const [x, z] = ven(i * ST + 2, j * ST);
        kostel(x, z, -M.ax + (H(3, 3, 618) < 0.5 ? 0 : Math.PI), 0.35 + 0.6 * r0, 1.9, H(4, 3, 618) < 0.6);
        park.add(i + ',' + j);
        continue;
      }
      const t = H(i, j, 604),
        vez =
          urb > 0.6 && odLetu(x0, z0) > 62 && t < vezi * Math.min(0.55, (urb - 0.5) * 1.5) * Math.max(0, 1 - dc * 2.2),
        panel = !vez && q2 > 10 && dc > (evropa ? 0.6 : 0.4) && H(i, j, 605) < (sucho ? 0.25 : 0.5),
        plocha = sucho || !evropa,
        patra = (sucho ? 1 : evropa ? 3 : 4) + Math.floor(H(i, j, 606) * (sucho ? 2.4 : 2.2) + 0.8 * (1 - dc)),
        styl = sucho ? 1 : 0,
        vyska = (p) => (styl === 1 ? 0.6 + 3 * p : 5.5 + 3.4 * p),
        blizko = vzd < L2;
      if (vez) {
        /* skleněné věže na společné podnoži */
        const k = H(i, j, 608),
          a = 24 + 12 * H(i, j, 609),
          v = 38 + 150 * k * k * Math.min(1, urb) * (1 - dc) + 20 * H(i, j, 610),
          [x, z] = ven(i * ST + (18 - a / 2) * (k < 0.5 ? -1 : 1) * 0.6, j * ST + (18 - a / 2) * 0.4);
        dum(x0, z0, 48, 7.5, 48, -M.ax, r0, 4, null, blizko);
        const y = dum(x, z, a, v, a * (0.8 + 0.3 * k), -M.ax, r0, 4, null, false);
        nastavba(x, z, -M.ax, 0, 0, y + v, a * 0.55, 4.5, a * 0.4, true);
        domy += 2;
        continue;
      }
      if (panel) {
        /* sídliště: jeden nebo dva dlouhé domy, na střeše strojovny výtahů */
        const dva = H(i, j, 611) < 0.6,
          p = 5 + Math.floor(7 * H(i, j, 612)),
          kol = H(i, j, 613) < 0.5 ? 0 : Math.PI / 2;
        for (const b of dva ? [-16, 16] : [0]) {
          const [x, z] = ven(i * ST + (kol ? b : 0), j * ST + (kol ? 0 : b)),
            v = 0.3 + 2.8 * (p + 1) + 0.6,
            rot = -M.ax + kol,
            y = dum(x, z, 48, v, 12, rot, (r0 * 7.7 + b * 0.01 + 1) % 1, 2, null, blizko);
          if (blizko) for (const a of [-12, 12]) nastavba(x, z, rot, a, 0, y + v, 5, 2.6, 4, true);
          domy++;
        }
        continue;
      }
      if (!blizko) {
        /* daleko: celý blok jedním kusem */
        const v = vyska(patra),
          y = Math.min(...[-20, 20].flatMap((a) => [-20, 20].map((b) => yG(...ven(i * ST + a, j * ST + b))))) - 0.3;
        if (plocha) L.zed.push([x0, y, z0, -M.ax, 50, v, 50, r0, styl, 0]);
        else L.kvartal.push([x0, y, z0, -M.ax, 50, v, 50, r0, styl, 0]);
        domy++;
        continue;
      }
      /* čtyři řady domů kolem dvora; vedle sebe různě vysoké a různě barevné */
      const D = 12.5,
        cele = vzd < L1;
      for (let e = 0; e < 4; e++) {
        const boc = e > 1,
          del = boc ? 50 - 2 * D : 50,
          nd = cele ? (boc ? 2 : 3) : boc ? 1 : 2,
          th = [0, Math.PI, Math.PI / 2, -Math.PI / 2][e],
          rez = [0];
        for (let k = 1; k < nd; k++) rez.push((k + 0.32 * (H(i * 5 + k, j * 5 + e, 614) - 0.5)) / nd);
        rez.push(1);
        /* na okraji města bloky otevřené, bez jedné strany */
        if (dc > 0.62 && boc && H(i, j * 2 + e, 615) < 0.6 && q2 > 2.5) continue;
        for (let k = 0; k < nd; k++) {
          const u = ((rez[k] + rez[k + 1]) / 2 - 0.5) * del,
            w = (rez[k + 1] - rez[k]) * del,
            h1 = H(i * 11 + k, j * 11 + e, 616),
            r = (h1 * 13.7 + r0) % 1,
            p = Math.max(1, patra + (h1 < 0.24 ? -1 : h1 > 0.76 ? 1 : 0)),
            v = vyska(p),
            b = 25 - D / 2,
            /* místo v síti: podél strany u, ven b */
            [x, z] = ven(i * ST + Math.cos(th) * u + Math.sin(th) * b, j * ST - Math.sin(th) * u + Math.cos(th) * b),
            rot = -M.ax + th,
            hr = 4.3 + 0.9 * ((h1 * 7) % 1),
            slepe = (k || boc ? 1 : 0) + (k < nd - 1 || boc ? 2 : 0),
            /* o 3 cm širší: mezi sousedy jinak prosvítala vlásečnice pozadí */
            y = dum(x, z, w + 0.03, v, D, rot, r, styl, plocha ? null : { hr }, true, slepe);
          domy++;
          if (cele && !sucho) {
            const kk = plocha ? 0 : hr - 0.7;
            nastavba(x, z, rot, w * (0.5 - 0.06), -0.9, y + v + kk - 0.6, 0.95, 2.1, 0.6);
            if (h1 > 0.4) nastavba(x, z, rot, -w * 0.18, 1.0, y + v + kk - 0.6, 1.5, 1.9, 0.6);
          }
        }
      }
    }
    /* lampy po obou stranách ulic v okolí náměstí (ve stejných místech svítí kaluže světla na zemi, fasady.js) */
    const dl = o.lite ? 2 : 4;
    for (let a = -dl; a < dl; a++)
      for (let b = -2 * dl; b < 2 * dl; b++)
        for (const st of [-6, 6])
          for (const smer of [0, 1]) {
            const u = (smer ? M.nj : M.ni) * ST + ST / 2 + a * ST + st,
              v = (smer ? M.ni : M.nj) * ST + 17.5 + b * (ST / 2),
              [x, z] = smer ? ven(v, u) : ven(u, v);
            if (mestoDc(M, x, z) > 0.95 || !pevnina(x, z)) continue;
            L.lampa.push([x, yG(x, z) - 0.05, z, -M.ax, 1, 1, 1, 0.2, 6, 0]);
          }
    /* auta u obrubníků po obou stranách ulic (předkem ve směru jízdy vpravo) a stromořadí v každé čtvrté ulici */
    const DA = o.lite ? 130 : 330,
      DS = o.lite ? 260 : 520,
      na = Math.ceil(DS / ST) + 1,
      plno = sucho ? 0.22 : evropa ? 0.62 : 0.52;
    for (const smer of [0, 1])
      for (let a = -na; a < na; a++)
        for (let b = -na; b <= na; b++) {
          const osa = (smer ? M.nj : M.ni) + a,
            u0 = osa * ST + ST / 2,
            v0 = ((smer ? M.ni : M.nj) + b) * ST,
            misto = (u, v) => (smer ? ven(v, u) : ven(u, v)),
            [sx, sz] = misto(u0, v0),
            r0 = odsud(sx, sz),
            dc = mestoDc(M, sx, sz);
          if (r0 > DS || dc > 0.94) continue;
          const alej = H(osa * 2 + smer, 5, 617) < 0.25;
          for (const st of [-1, 1]) {
            if (alej)
              for (let k = 0; k < 6; k++) {
                const [x, z] = misto(u0 + 7.1 * st, v0 - 21.9 + 8.76 * k);
                if (pevnina(x, z)) aleje.push([x, z]);
              }
            if (r0 > DA) continue;
            /* směr jízdy v síti: strana ulice je po pravé ruce */
            const [gx, gz] = smer ? [st, 0] : [0, -st],
              hx = cm * gx - sm * gz,
              hz = sm * gx + cm * gz;
            for (let k = 0; k < 7; k++) {
              const h = (q) => H(osa * 16 + k * 2 + smer, b * 4 + st, 620 + q);
              if (h(0) > plno * (1 - 0.35 * dc)) continue;
              const [x, z] = misto(u0 + (3.92 + 0.14 * h(1)) * st, v0 - 18.6 + 6.2 * k + 0.6 * (h(2) - 0.5));
              if (pevnina(x, z)) zaparkuj(x, z, hx, hz, h(3));
            }
          }
        }
    /* náměstí: dvě řady stromů s lavičkami, kašna se sloupem stranou pohledu na chrám */
    const a0 = M.ni * ST,
      b0 = M.nj * ST,
      napric = H(5, 3, 618) < 0.5,
      na_ = (u, v) => (napric ? ven(a0 + v, b0 + u) : ven(a0 + u, b0 + v));
    for (const st of [-1, 1]) {
      for (let k = 0; k < 6; k++) {
        const [x, z] = na_(20.6 * st, -16 + 6.4 * k);
        if (pevnina(x, z)) aleje.push([x, z]);
      }
      for (let k = 0; k < 7; k++) {
        const [x, z] = na_(18.7 * st, -19.2 + 6.4 * k),
          [cx, cz] = na_(0, -19.2 + 6.4 * k),
          rot = Math.atan2(cx - x, cz - z);
        if (!pevnina(x, z)) continue;
        if (k === 0 || k === 6) veci.kos.push([x, yG(x, z), z, rot]);
        else {
          veci.lavicka.push([x, yG(x, z), z, rot]);
          prekazka(x, z, rot, 0.85, 0.25);
        }
      }
    }
    if (!sucho) {
      const th = Math.atan2(sm0[1], sm0[0]) + (H(6, 3, 618) < 0.5 ? 0.62 : -0.62),
        [x, z] = ven(a0 + 13 * Math.cos(th), b0 + 13 * Math.sin(th));
      if (pevnina(x, z)) {
        veci.kasna.push([x, yG(x, z) - 0.04, z, -M.ax + Math.PI / 8]);
        prekazka(x, z, -M.ax, 3.1, 3.1);
      }
    }
  }

  /* --- vesnice a předměstí: hlavní silnice s příčnými, domy na parcelách po obou stranách, uprostřed kostel --- */
  const nV = Math.round(2 + 10 * Math.min(1, urb * 2.2)),
    NMAX = L.zed.length + (o.lite ? 700 : 2400),
    mimoMesto = (x, z, r) => !M || mestoDc(M, x, z) > 1.02 + r / M.R;
  for (let v = 0; v < nV && L.zed.length < NMAX; v++) {
    const r = v === 0 && !M ? 130 + 190 * H(v, 1, 501) : 420 + 4300 * Math.sqrt(H(v, 1, 501)),
      th = H(v, 2, 501) * TAU,
      cx = px + r * Math.sin(th),
      cz = pz - r * Math.cos(th),
      ax = H(v, 3, 501) * Math.PI,
      n = Math.round(14 + 60 * H(v, 4, 501) * (0.4 + urb)),
      R = 70 + 2.6 * n,
      ca = Math.cos(ax),
      sa = Math.sin(ax);
    if (!mimoMesto(cx, cz, R)) continue;
    kruhy.push([cx, cz, R + 30, 0.004]);
    /* silnice: [střed, směr, půldélka] – hlavní a dvě příčné */
    const cesty = [[cx, cz, ax, R]];
    for (const [t, d] of [
      [-0.3, 0.5],
      [0.38, 0.42],
    ])
      cesty.push([cx + ca * t * R, cz + sa * t * R, ax + Math.PI / 2, d * R]);
    if (silnice.length < 6) silnice.push(...cesty);
    const obsaz = [];
    if (kostely && v % 2 === 0 && n > 20) {
      const kx = cx - sa * 21 + ca * 6,
        kz = cz + ca * 21 + sa * 6;
      if (odsud(kx, kz) > 60 && pevnina(kx, kz)) {
        kostel(kx, kz, -ax, 0.9 * H(v, 8, 501), 1, false);
        obsaz.push([kx, kz, 21]);
      }
    }
    for (const [ci, [sx, sz, sm2, del]] of cesty.entries()) {
      const c = Math.cos(sm2),
        s = Math.sin(sm2);
      for (const str of [-1, 1]) {
        let t = -del + (ci ? 6 : 0) + 8 * H(ci, str + 3, 520 + v);
        for (let k = 0; t < del && k < 60; k++) {
          const h = (q) => H(k * 4 + ci, str + 2 + v * 5, 530 + q),
            w = (sucho ? 6.5 : 9) + 4.5 * h(0),
            d = (sucho ? 6 : 8) + 2.4 * h(1),
            mez = 6 + 9 * h(2),
            stitem = !sucho && h(3) < 0.35 /* štítem do ulice */,
            sir = stitem ? d : w,
            hl = stitem ? w : d,
            m = t + sir / 2,
            off = str * (6.5 + 4 * h(4) + hl / 2),
            x = sx + c * m - s * off,
            z = sz + s * m + c * off;
          t += sir + mez;
          /* ne přes jinou silnici, kostel, vodu ani na pozorovateli */
          if (!ci && cesty.slice(1).some(([ax2, az2]) => Math.abs((ax2 - sx) * c + (az2 - sz) * s - m) < sir / 2 + 5))
            continue;
          if (ci && Math.abs((x - cx) * -sa + (z - cz) * ca) < 22 + hl / 2) continue;
          if (obsaz.some(([a, b, q]) => Math.hypot(a - x, b - z) < q + sir / 2)) continue;
          if (odsud(x, z) < 42 + sir / 2 || !pevnina(x, z)) continue;
          if (L.zed.length >= NMAX) break;
          /* průčelí k silnici */
          const rot = -sm2 + (str > 0 ? Math.PI : 0) + (stitem ? Math.PI / 2 : 0) + (h(5) - 0.5) * 0.08,
            rr = h(6),
            pat = sucho ? 1 + Math.floor(h(7) * 1.8) : h(7) < 0.55 ? 1 : 2,
            vys = sucho ? 0.6 + 3 * pat : 0.45 + 2.9 * pat,
            hr = d * (0.36 + 0.1 * h(8)),
            bl = odsud(x, z) < 700;
          const y = dum(
            x,
            z,
            w,
            vys,
            d,
            rot,
            rr,
            sucho ? 1 : 3,
            sucho ? null : { hr, valba: h(9) < 0.22 ? 0.3 : 0, ox: 0.3, oz: 0.45 },
            bl
          );
          domy++;
          if (bl && !sucho) nastavba(x, z, rot, w * 0.22, -0.5, y + vys + hr - 1.3, 0.6, 2.2, 0.6);
          /* auto vedle domu předkem k silnici */
          if (odsud(x, z) < (o.lite ? 140 : 340) && h(13) < (sucho ? 0.15 : 0.5)) {
            const a = w / 2 + 1.75,
              b = d / 2 - 2.2;
            zaparkuj(
              x + a * Math.cos(rot) + b * Math.sin(rot),
              z - a * Math.sin(rot) + b * Math.cos(rot),
              Math.sin(rot),
              Math.cos(rot),
              h(14)
            );
          }
          /* kůlna nebo garáž za domem */
          if (bl && h(10) < 0.45) {
            const za = 5 + 4 * h(11),
              b = stitem ? d * 0.5 * (h(12) - 0.5) : -(d / 2 + za),
              a = stitem ? w / 2 + za : w * (h(12) - 0.5);
            dum(
              x + a * Math.cos(rot) + b * Math.sin(rot),
              z - a * Math.sin(rot) + b * Math.cos(rot),
              4.6,
              2.6,
              5.5,
              rot,
              (rr + 0.3) % 1,
              sucho ? 1 : 3,
              sucho ? null : { hr: 1.7, ox: 0.2, oz: 0.3 },
              true
            );
          }
        }
      }
    }
  }

  aleje.sort((p, q) => odsud(...p) - odsud(...q)); /* stromy nejblíž pozorovateli první, kdyby došel počet */

  /* --- instance --- */
  const meshes = [],
    m4 = new THREE.Matrix4(),
    qt = new THREE.Quaternion(),
    ps = new THREE.Vector3(),
    sc = new THREE.Vector3(),
    ay = new THREE.Vector3(0, 1, 0);
  for (const jm of Object.keys(L)) {
    const sez = L[jm];
    if (!sez.length) continue;
    const g = TVAR[jm](),
      a1 = new Float32Array(sez.length * 4),
      a2 = new Float32Array(sez.length * 2),
      mat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    mat.userData.budova = jm;
    /* štít je o kousek zapuštěný pod krytinou: do mapy stínů patří obě strany střechy, jinak mezerou podél štítu prosvítá Slunce
       a na protějším domě je čárkovaná čára */
    if (jm === 'strecha') mat.shadowSide = THREE.DoubleSide;
    const im = new THREE.InstancedMesh(g, mat, sez.length);
    sez.forEach(([x, y, z, rot, w, h, d, r, styl, valba], k) => {
      m4.compose(ps.set(x, y, z), qt.setFromAxisAngle(ay, rot), sc.set(w, h, d));
      im.setMatrixAt(k, m4);
      a1.set([r, w, h, d], k * 4);
      a2.set([styl, valba], k * 2);
    });
    g.setAttribute('aBud', new THREE.InstancedBufferAttribute(a1, 4));
    g.setAttribute('aBu2', new THREE.InstancedBufferAttribute(a2, 2));
    im.castShadow = jm !== 'kvartal';
    im.receiveShadow = true;
    im.instanceMatrix.needsUpdate = true;
    meshes.push(im);
  }

  /* hustota stromů v zástavbě (na m²): na ulicích, náměstí a místě domu 0, v parku 0,006, v pruhu stromořadí hustě, ve vesnici
     zahrady 0,004; mimo zástavbu −1 (bez omezení) */
  const nechat = (x, z) => {
    if (plne.has(Math.floor(x / 10) + ',' + Math.floor(z / 10))) return 0;
    if (M && mestoDc(M, x, z) < 1) {
      const [a, b] = dov(x, z),
        i = Math.round(a / ST),
        j = Math.round(b / ST),
        u = Math.abs(a - i * ST),
        w = Math.abs(b - j * ST);
      if (i === M.ni && j === M.nj && Math.max(u, w) < 25.5) return 0;
      if (Math.max(u, w) < 24.5) return park.has(i + ',' + j) ? 0.006 : 0.002;
      return 0; /* stromořadí stojí na pevných místech (aleje) */
    }
    /* 3.3: mezi pláží a městem park, ne les */
    if (M && ter.breh && ter.breh.plaz && ter.odVody(x, z) < 520 && Math.hypot(x, z) < 1.6 * M.R) return 0.0014;
    for (const [sx, sz, ax, del] of silnice) {
      const dx = x - sx,
        dz = z - sz,
        t = dx * Math.cos(ax) + dz * Math.sin(ax);
      if (Math.abs(t) < del + 4 && Math.abs(dz * Math.cos(ax) - dx * Math.sin(ax)) < 4) return 0;
    }
    let p = -1;
    for (const [a, b, R, q] of kruhy) if ((x - a) * (x - a) + (z - b) * (z - b) < R * R) p = p < 0 ? q : Math.min(p, q);
    return p;
  };
  /* náraz chodce do domu: nejkratší cesta ven z půdorysu zvětšeného o r → [x, z, nx, nz], jinak null */
  const zed = (x, z, r) => {
    const c = obrys.get(Math.floor(x / 16) + ',' + Math.floor(z / 16));
    if (!c) return null;
    for (const [cx, cz, co, si, hw, hd] of c) {
      const dx = x - cx,
        dz = z - cz,
        a = dx * co - dz * si,
        b = dx * si + dz * co,
        pa = hw + r - Math.abs(a),
        pb = hd + r - Math.abs(b);
      if (pa <= 0 || pb <= 0) continue;
      const na = pa < pb ? Math.sign(a) || 1 : 0,
        nb = pa < pb ? 0 : Math.sign(b) || 1,
        nx = na * co + nb * si,
        nz = nb * co - na * si,
        k = Math.min(pa, pb);
      return [x + nx * k, z + nz * k, nx, nz];
    }
    return null;
  };
  /* výška obrysu domů nad obzorem z bodu (x, y, z) po půl stupni azimutu (od severu k východu, radiány): za domem nesvítí
     oslnění Sluncem a neukazují se jména hvězd */
  const N = 720,
    kr = TAU / N,
    SI = Float64Array.from({ length: N }, (_, k) => Math.sin(k * kr)),
    CO = Float64Array.from({ length: N }, (_, k) => Math.cos(k * kr)),
    /* půdorysy do 900 m od pozorovatele: x, z, cos, sin, půlšířka, půlhloubka, vršek, výška sedla (0 = zeď), poloměr */
    PU = [L.zed, L.strecha, L.kvartal].flatMap((sez, j) =>
      sez
        .filter(([x, , z]) => odsud(x, z) < 900)
        .map(([x, y, z, rot, w, h, d]) => [
          x,
          z,
          Math.cos(rot),
          Math.sin(rot),
          w / 2,
          d / 2,
          y + h,
          j === 1 ? h : 0,
          Math.sqrt(w * w + d * d) / 2,
        ])
    );
  const obzor = (ox, oy, oz, out) => {
    /* v průběhu tangenty úhlů, nakonec převod; domy jsou seřazené od nejbližších, takže vzdálené většinou jen neprojdou testem */
    out.fill(-9);
    for (const [x, z, c, s, w, d, vr, sedlo, r] of PU) {
      const dx = ox - x,
        dz = oz - z,
        D = Math.sqrt(dx * dx + dz * dz),
        top = vr - oy;
      if (top < 0) continue;
      const nej = top / Math.max(D - r, 0.05),
        uh = D > r ? Math.asin(r / D) : Math.PI,
        az = Math.atan2(-dx, dz),
        a0 = dx * c - dz * s,
        b0 = dx * s + dz * c;
      for (let k = Math.ceil((az - uh) / kr); k * kr <= az + uh; k++) {
        const i = ((k % N) + N) % N;
        if (out[i] >= nej) continue;
        const da = SI[i] * c + CO[i] * s || 1e-9,
          db = SI[i] * s - CO[i] * c || 1e-9,
          p1 = (-w - a0) / da,
          p2 = (w - a0) / da,
          q1 = (-d - b0) / db,
          q2 = (d - b0) / db,
          t1 = Math.max(Math.min(p1, p2), Math.min(q1, q2), 0.05),
          t2 = Math.min(Math.max(p1, p2), Math.max(q1, q2));
        if (t2 <= t1) continue;
        /* nejvyšší bod nad paprskem: u zdi blízká hrana, u sedlové střechy hřeben */
        let t = t1,
          v0 = top;
        if (sedlo) {
          t = Math.max(t1, Math.min(t2, -b0 / db));
          v0 -= sedlo * Math.min(1, Math.abs(b0 + db * t) / d);
        }
        if (v0 / t > out[i]) out[i] = v0 / t;
      }
    }
    for (let i = 0; i < N; i++) out[i] = out[i] < -8 ? -2 : Math.atan(out[i]);
    return out;
  };
  return {
    meshes,
    nechat,
    zed,
    obzor,
    silnice,
    veci,
    aleje,
    mesto: M,
    n: domy,
    domy,
    bloky,
    kusy: Object.fromEntries([...Object.entries(L), ...Object.entries(veci).slice(1)].map(([k, v]) => [k, v.length])),
  };
}
