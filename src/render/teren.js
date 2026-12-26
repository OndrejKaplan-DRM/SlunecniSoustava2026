// Krajina pod nohama pro pohled z povrchu (verze 2.2): terén kolem pozorovatele v metrech, místní soustava x = východ, y = nahoru,
// z = jih. Mřížka je polární (jemná u nohou, hrubá u obzoru, do 150 km), výšky = zakřivení tělesa + reliéf podle typu krajiny
// (data/krajiny.js): vzdálené kopce, zvlnění, krátery všech velikostí (hustota jako na nasyceném povrchu, N(>D) ~ D⁻²), duny,
// hřebeny ledu. Barva = mapa tělesa v místě každého vrcholu (sharp: vzorek obrázku), na Zemi i druh krajiny podle mapy (moře,
// les, poušť, led); břeh, dno a hladina podle skutečného pobřeží (breh.js). Kameny, oblázky a stromy jako InstancedMesh. Vše je ze semínka místa: stejné místo = stejná krajina.
import * as THREE from 'three';
import { mestoDc } from './budovy.js';
import { duna as dunaV, dunyJsou } from './duny.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const TAU = Math.PI * 2;
/* od téhle hloubky (m) dno shora není vidět a nekreslí se (stejné číslo má hladina, voda.js) */
export const DNO_MAX = 30;
/* ---------- šum ---------- */
function hash2(ix, iy, s) {
  let h = (ix * 374761393 + iy * 668265263 + s * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
/* gradientní šum 2D, výsledek asi −1…1 */
function gnoise(x, y, s) {
  const ix = Math.floor(x),
    iy = Math.floor(y),
    fx = x - ix,
    fy = y - iy,
    u = fx * fx * fx * (fx * (fx * 6 - 15) + 10),
    v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const g = (cx, cy, dx, dy) => {
    const a = hash2(cx, cy, s) * TAU;
    return Math.cos(a) * dx + Math.sin(a) * dy;
  };
  const n00 = g(ix, iy, fx, fy),
    n10 = g(ix + 1, iy, fx - 1, fy),
    n01 = g(ix, iy + 1, fx, fy - 1),
    n11 = g(ix + 1, iy + 1, fx - 1, fy - 1);
  return 1.4 * (n00 + (n10 - n00) * u + (n01 - n00) * v + (n00 - n10 - n01 + n11) * u * v);
}
export function fbm(x, y, s, oct, lac = 2.03, gain = 0.5) {
  let a = 1,
    f = 1,
    t = 0,
    n = 0;
  for (let k = 0; k < oct; k++) {
    t += a * gnoise(x * f, y * f, s + k * 17);
    n += a;
    a *= gain;
    f *= lac;
  }
  return t / n;
}
/* totéž, ale jen vlny, které mřížka udrží: lk = kolik roztečí prstenců má první oktáva; pod dvě rozteče vlna zmizí, od čtyř je celá.
   Kratší vlny mřížka v dálce chytila jen v úhlu, ne do hloubky, a svahy kráterů pak vypadaly jako srst (Mars, 25. 12. 2026). */
export function fbmK(x, y, s, oct, lk) {
  let a = 1,
    f = 1,
    t = 0,
    n = 0;
  for (let k = 0; k < oct; k++) {
    const w = lk / f / 2 - 1;
    if (w > 0) t += (w < 1 ? w * w * (3 - 2 * w) : 1) * a * gnoise(x * f, y * f, s + k * 17);
    n += a;
    a *= 0.5;
    f *= 2.03;
  }
  return t / n;
}
export function ridged(x, y, s, oct) {
  let a = 1,
    f = 1,
    t = 0,
    n = 0;
  for (let k = 0; k < oct; k++) {
    /* zaoblený hřbet: místo přistání je uzel mřížky šumu, kde je každá oktáva nula, a ostré hrany |šum| se tam sbíhaly jako paprsky od
       nohou (Pluto 25. 12. 2026: svislé pruhy jiného jasu) */
    const g = gnoise(x * f, y * f, s + k * 31),
      v = 1 + 0.05 - Math.sqrt(g * g + 0.0025);
    t += a * v * v;
    n += a;
    a *= 0.5;
    f *= 2.1;
  }
  return t / n;
}
export const seedOf = (id, lat, lon) => {
  let h = 2166136261;
  const s = `${id}|${lat.toFixed(4)}|${lon.toFixed(4)}`;
  for (let k = 0; k < s.length; k++) h = Math.imul(h ^ s.charCodeAt(k), 16777619);
  return (h >>> 0) % 100000;
};
/* ---------- krátery: nasycená populace, oktávy po dvojnásobcích průměru ---------- */
export function craterField(p, seed, dMax) {
  const oct = [];
  if (!p.krat) return null;
  for (let D = Math.min(dMax || 1e9, p.maly ? 400 : 4000), k = 0; D >= 1.2; D /= 2, k++) {
    /* hustota kráterů nad průměrem D ~ D⁻²: na buňku o hraně c připadá stálý počet; mladé povrchy mají míň */
    oct.push({ D, c: D * 2.6, p: Math.min(0.9, 0.55 * p.krat), s: seed + k * 101, dep: D < 300 ? 0.19 : 0.12 });
  }
  return (x, y, minD, out) => {
    let h = 0,
      ej = 0;
    for (const o of oct) {
      if (o.D < minD) break;
      /* nejmenší krátery, které mřížka ještě udrží, dorůstají plynule */
      const vh = Math.min(1, (o.D / minD - 1) / 0.8);
      const gx = Math.floor(x / o.c),
        gy = Math.floor(y / o.c);
      for (let a = -1; a <= 1; a++)
        for (let b = -1; b <= 1; b++) {
          const cx = gx + a,
            cy = gy + b;
          if (hash2(cx, cy, o.s) > o.p) continue;
          const D = o.D * (0.55 + 0.9 * hash2(cx, cy, o.s + 1)),
            px = (cx + hash2(cx, cy, o.s + 2)) * o.c,
            py = (cy + hash2(cx, cy, o.s + 3)) * o.c,
            r = Math.hypot(x - px, y - py) / (D / 2);
          if (r > 2.6) continue;
          /* stáří: část kráterů je zahlazená */
          const age = 0.35 + 0.65 * hash2(cx, cy, o.s + 4),
            dep = o.dep * D * age,
            rim = 0.036 * D * age;
          /* val klesá k okraji dosahu přesně na nulu (1 / 2,6³ = 0,0569): dřív tam u kráteru o průměru 1 km zůstal schod 2 m
             a mřížka z něj udělala zubatou černou čáru přes celou krajinu (Měsíc, Apollo 15) */
          h += vh * (r < 1 ? (r * r - 1) * dep + rim * (r * r * r) : (rim * (1 / (r * r * r) - 0.0569)) / 0.9431);
          if (r < 2.2) ej = Math.max(ej, (1 - age) * (r < 1 ? 0.6 : 1 - (r - 1) / 1.2));
        }
    }
    if (out) out[0] = ej;
    return h;
  };
}
/* Země: druh krajiny podle barvy mapy (sRGB 0–255) */
export function biome(r, g, b) {
  if (Math.min(r, g, b) > 175) return 'led';
  /* 2.4: i tmavé moře podrobné mapy (modrozelené, skoro černé) – proti vodní masce earth_aux: méně moří vydávaných za les */
  if ((b > 1.5 * r && b > 1.15 * g) || (b >= 1.3 * r && b >= 1.05 * g && 0.2126 * r + 0.7152 * g + 0.0722 * b < 90))
    return 'more';
  /* zeleň (les, louky) a tmavá pole mírného pásu; světlé a načervenalé = poušť, step, skály */
  if ((g >= 0.95 * r && g > 1.15 * b) || (0.2126 * r + 0.7152 * g + 0.0722 * b < 105 && r < 1.45 * b)) return 'les';
  return 'poust';
}
const lin = (v) => Math.pow(v / 255, 2.2);
/* podíl Slunce nad terénem z úhlové vůle paprsku: měkký okraj stínu (polostín přes ~1°); stejně počítá shader (krajina.js) */
export const svit = (m) => {
  const u = Math.max(0, Math.min(1, (m + 0.004) / 0.02));
  return u * u * (3 - 2 * u);
};
/* podíl písku s dunami v místě (m od přistání, z na jih): 1 duny, 0 štěrková pláň mezi nimi */
export function ergMaska(o, x, z) {
  const f = fbm(x / 9000, z / 9000, o.seed + 91, 3) + 0.25 * fbm(x / 900, z / 900, o.seed + 92, 2) + 0.42,
    t = Math.max(0, Math.min(1, f / 0.2));
  return t * t * (3 - 2 * t);
}
/* podíl 0–1 rozbitý šumem n na skvrny; krajní hodnoty zůstávají */
const skvrny = (v, n) =>
  v < 0.003
    ? 0
    : v > 0.997
      ? 1
      : Math.max(0, Math.min(1, 0.5 + 2.4 * (v - 0.5 + n * Math.min(1, 4 * v * (1 - v) + 0.2))));

/**
 * Stavba krajiny. o = { T (typ z krajiny.js), R (km), seed, map: {w, h, d (RGBA)} nebo null, lat, lon (°), col (barva tělesa 0–1), id, eye (m) }
 * Vrací { group, eyeY, minDist, info }.
 */
/* 2.3 (chůze): stavba mřížky po kouscích – generátor vrací řízení po každých dvou prstencích (o.slice), takže nová mřížka
   kolem chodce vzniká na pozadí během několika desítek snímků bez zaškobrtnutí; buildTeren ji postaví najednou */
export function buildTeren(o) {
  const it = buildTerenGen(o);
  for (;;) {
    const r = it.next();
    if (r.done) return r.value;
  }
}
/* index trojúhelníků závisí jen na velikosti mřížky – sdílený mezi stavbami */
const IDX = new Map();
function gridIndex(NA, NR) {
  const k = NA + ',' + NR;
  if (IDX.has(k)) return IDX.get(k);
  const ix = new Uint32Array(NA * 3 + (NR - 1) * NA * 6);
  let n = 0;
  for (let a = 0; a < NA; a++) {
    ix[n++] = 0;
    ix[n++] = 1 + ((a + 1) % NA);
    ix[n++] = 1 + a;
  }
  for (let k2 = 0; k2 < NR - 1; k2++)
    for (let a = 0; a < NA; a++) {
      const a1 = (a + 1) % NA,
        i0 = 1 + k2 * NA + a,
        i1 = 1 + k2 * NA + a1,
        j0 = 1 + (k2 + 1) * NA + a,
        j1 = 1 + (k2 + 1) * NA + a1;
      if (k2 & 1) {
        ix[n++] = i0;
        ix[n++] = i1;
        ix[n++] = j1;
        ix[n++] = i0;
        ix[n++] = j1;
        ix[n++] = j0;
      } else {
        ix[n++] = i0;
        ix[n++] = i1;
        ix[n++] = j0;
        ix[n++] = i1;
        ix[n++] = j1;
        ix[n++] = j0;
      }
    }
  IDX.set(k, ix);
  return ix;
}
export function* buildTerenGen(o) {
  const T = o.T,
    Rm = o.R * 1000,
    seed = o.seed,
    earth = o.id === 'earth',
    deck = T.typ === 'mraky',
    lat0 = (o.lat * Math.PI) / 180,
    lon0 = (o.lon * Math.PI) / 180,
    dem = o.dem || null,
    /* s výškovou mapou dělá velké tvary mapa; šum a krátery jen pod její rozlišení */
    craters = craterField(T, seed, dem ? Math.min(800, dem.res * 0.45) : 0),
    /* dosah: do 150 km, na malých tělesech kus koule (horizont je blízko) */
    /* 2.3: z vyvýšeného místa (Olympus Mons) je obzor dál – terén až k němu (o.rFar), jinak by hora vypadala jako náhorní rovina */
    rMax = Math.min(Math.max(150000, o.rFar || 0), Rm * (T.maly ? 0.9 : 0.6)),
    rMin = 0.35,
    /* telefon: řidší mřížka */
    /* 3.2: v písečném moři hustší, ať mají hřebeny dun čistou čáru i v dálce */
    /* 3.3: u vody také, čára břehu je na každém trojúhelníku vidět */
    jemna = o.erg || (o.breh && (o.breh.plaz || o.breh.ostrov || o.breh.utes)),
    /* 3.3: víc prstenců a míň výsečí (dřív 384 × 170): trojúhelníky byly do hloubky pětkrát delší než do šířky */
    NA = o.lite ? 256 : jemna ? 448 : 336,
    NR = o.lite ? 130 : jemna ? 250 : 216,
    q = Math.pow(rMax / rMin, 1 / (NR - 1)),
    map = o.map,
    alb = o.alb || 1,
    base = (o.col || [0.5, 0.5, 0.5]).map((v) => Math.pow(v, 2.2) * (o.alb || 1));
  /* vzorek mapy v (šířka, délka) v radiánech → lineární barva, druh krajiny */
  const sample = (la, lo, out) => {
    if (!map) {
      out[0] = base[0];
      out[1] = base[1];
      out[2] = base[2];
      out[3] = 0;
      return out;
    }
    const u = (((lo / TAU + 0.5) % 1) + 1) % 1,
      v = Math.min(0.9999, Math.max(0, 0.5 - la / Math.PI)),
      fx = u * map.w - 0.5,
      fy = v * map.h - 0.5,
      x0 = Math.floor(fx),
      y0 = Math.max(0, Math.min(map.h - 1, Math.floor(fy))),
      y1 = Math.min(map.h - 1, y0 + 1),
      tx = fx - x0,
      ty = Math.max(0, Math.min(1, fy - y0)),
      X0 = ((x0 % map.w) + map.w) % map.w,
      X1 = (X0 + 1) % map.w,
      d = map.d;
    for (let k = 0; k < 3; k++) {
      const a = d[(y0 * map.w + X0) * 4 + k],
        b = d[(y0 * map.w + X1) * 4 + k],
        c = d[(y1 * map.w + X0) * 4 + k],
        e = d[(y1 * map.w + X1) * 4 + k];
      out[k] = (a + (b - a) * tx) * (1 - ty) + (c + (e - c) * tx) * ty;
    }
    out[3] = 1;
    return out;
  };
  /* (vzdálenost r m, azimut θ od severu k východu) → šířka a délka (azimutální ekvidistantní zobrazení, přesné) */
  const sl0 = Math.sin(lat0),
    cl0 = Math.cos(lat0);
  const toLL = (r, th, out) => {
    const dlt = r / Rm,
      sd = Math.sin(dlt),
      cd = Math.cos(dlt),
      la = Math.asin(Math.max(-1, Math.min(1, sl0 * cd + cl0 * sd * Math.cos(th))));
    out[0] = la;
    out[1] = lon0 + Math.atan2(Math.sin(th) * sd * cl0, cd - sl0 * Math.sin(la));
    return out;
  };
  /* konvektivní věže obrů: p = podíl buněk 70 × 70 km s věží, H = rozsah výšek (m), k = síla zvlnění vrstvy.
     Jupiter: věže asi 50 km široké i vysoké (Juno, PIA21647); Saturn hlouběji pod oparem (výšková škála 59,5 km), Uran a Neptun
     skoro hladké (Neptun: jednotlivá vyvýšená oblaka nad hlubší vrstvou, Voyager 2) – Saturn, Uran a Neptun jsou odhad */
  const DK = {
      jupiter: { p: 0.13, H: [12000, 40000], k: 1 },
      saturn: { p: 0.05, H: [8000, 22000], k: 0.6 },
      uranus: { p: 0.03, H: [3000, 8000], k: 0.4 },
      neptune: { p: 0.08, H: [4000, 12000], k: 0.4 },
    },
    dk = deck ? DK[o.id] || DK.jupiter : null,
    CELL = 70000;
  /* věž = několik kup (laloků) různé velikosti, jako květák kupovité oblačnosti; obrys a vršky zvlněné šumem */
  const tower = (x, y) => {
    const cx = Math.floor(x / CELL),
      cy = Math.floor(y / CELL);
    let h = 0;
    for (let j = -1; j <= 1; j++)
      for (let i = -1; i <= 1; i++) {
        const gx = cx + i,
          gy = cy + j;
        if (hash2(gx, gy, seed + 41) > dk.p) continue;
        const px = (gx + 0.2 + 0.6 * hash2(gx, gy, seed + 42)) * CELL,
          py = (gy + 0.2 + 0.6 * hash2(gx, gy, seed + 43)) * CELL;
        /* ne nad pozorovatelem ani těsně u něj (zakryla by výhled) */
        if (Math.hypot(px, py) < 34000) continue;
        const H = dk.H[0] + (dk.H[1] - dk.H[0]) * hash2(gx, gy, seed + 44),
          rr = 0.55 * H * (0.8 + 0.5 * hash2(gx, gy, seed + 45));
        if (Math.abs(x - px) > 1.6 * rr || Math.abs(y - py) > 1.6 * rr) continue;
        const wob = 1 + 0.18 * fbm(x / 5000, y / 5000, seed + 46, 3);
        for (let l = 0; l < 5; l++) {
          const a = hash2(gx * 7 + l, gy, seed + 50) * TAU,
            o = l ? rr * (0.25 + 0.4 * hash2(gx, gy * 7 + l, seed + 51)) : 0,
            r = rr * (l ? 0.38 + 0.3 * hash2(gx + l, gy, seed + 52) : 0.62),
            hl = H * (l ? 0.45 + 0.4 * hash2(gx, gy + l, seed + 53) : 1),
            d = Math.hypot(x - px - o * Math.cos(a), y - py - o * Math.sin(a)) / (r * wob);
          if (d < 1) h = Math.max(h, hl * Math.pow(1 - d * d, 0.42));
        }
      }
    /* „květák“ na povrchu věže */
    return h > 0 ? h * (0.84 + 0.16 * Math.abs(fbm(x / 3200, y / 3200, seed + 47, 3))) : 0;
  };
  /* písečné moře (o.erg = mohutnost dun, 0 = není): 3.2 tvar dun z buněčného automatu větru a písku (duny.js); mezi dunami
     místy štěrkové pláně */
  const ergM = (x, y) => (o.erg ? ergMaska(o, x, -y) : 0),
    dunaF = [0, 0],
    jih = lat0 < 0,
    duna = (x, y, minD, out) => (dunyJsou() ? dunaV(x, y, minD, o.erg, jih, out) : 0),
    smR = [0, 0, 0, 0];
  /* reliéf (m) v bodě (x východ, y sever); minD = nejmenší kráter, který má smysl při hustotě mřížky */
  const ej = [0];
  let krok = 0.1; /* rozteč prstenců v místě (m) */
  /* 1 = uvnitř města, 0 = venku, na okraji přechod */
  const meste = (x, y) => Math.max(0, Math.min(1, (1.15 - mestoDc(o.mesto, x, -y)) / 0.2));
  const relief = (x, y, minD, la, lo) => {
    if (deck) {
      /* oblačná vrstva obra (2.2b): mírné zvlnění (stovky metrů na desítky km, sklon do ~8°) a „kupky“ navrchu; dřív kupy 1–3 km
         na 6 km se sklonem přes 60° (vypadalo jako sněhové kopce). Juno: mezi pásy hladká vrstva, v ní ojedinělé konvektivní věže
         asi 50 km široké a 50 km vysoké, které vrhají stín na oblaka pod sebou (PIA21647) – ty jsou tady zvlášť (věž). */
      const b = fbm(x / 30000, y / 30000, seed, 3),
        c = fbm(x / 7000, y / 7000, seed + 7, 4);
      return (
        dk.k *
          (600 * b +
            150 * c +
            110 * Math.abs(fbm(x / 2500, y / 2500, seed + 9, 4)) +
            22 * fbm(x / 160, y / 160, seed + 10, 3)) +
        tower(x, y)
      );
    }
    let h = 0;
    if (dem && la !== undefined) h += dem.at(la, lo);
    else if (T.far)
      h += T.far * (0.65 * ridged(x / 26000, y / 26000, seed, 5) + 0.35 * fbm(x / 9000, y / 9000, seed + 3, 4));
    /* 3.2: ve městě jsou ulice srovnané: zůstanou jen velké tvary (kopce), drobné vlny a hrboly ne */
    let me = 0,
      er = 0;
    if (earth && o.erg && la !== undefined) {
      er = ergM(x, y);
      if (er > 0.005) {
        sample(la, lo, smR);
        if (/les|more/.test(biome(smR[0], smR[1], smR[2]))) er = 0;
        else h += er * duna(x, y, minD);
      }
    }
    if (o.mesto) me = meste(x, y);
    if (T.mid)
      h +=
        T.mid *
        (1 - 0.8 * er) *
        ((me < 1 ? (1 - me) * fbmK(x / 600, y / 600, seed + 5, 5, 600 / krok) : 0) +
          (me > 0 ? 0.7 * me * fbm(x / 900, y / 900, seed + 5, 2) : 0));
    if (T.near && me < 1) h += (1 - me) * T.near * fbmK(x / 7, y / 7, seed + 11, 4, 7 / krok);
    if (T.duny) {
      /* lineární duny ve směru západ–východ (Titan: výška asi 100 m, rozestup 2–3 km) */
      const w = y / 2600 + 0.35 * fbm(x / 9000, y / 9000, seed + 13, 3);
      h += 90 * Math.pow(Math.abs(Math.sin(w * Math.PI)), 1.6) * (0.6 + 0.4 * fbm(x / 20000, 0, seed + 14, 2));
    }
    if (T.hrebeny) {
      /* dvojité hřebeny Europy: přímé pruhy v náhodných směrech */
      for (let k = 0; k < 4; k++) {
        const a = hash2(k, 1, seed) * Math.PI,
          off = hash2(k, 2, seed) * 4000,
          dd = Math.abs(((x * Math.cos(a) + y * Math.sin(a) + off) % 4000) - 2000);
        h += 110 * Math.max(0, 1 - Math.abs(dd - 120) / 160) + 110 * Math.max(0, 1 - Math.abs(dd + 120 - 0) / 160);
      }
    }
    if (craters) h += craters(x, y, minD, ej);
    else ej[0] = 0;
    return h;
  };
  /* 3.3: Země – výška nad hladinou podle skutečného břehu (breh.js); BT = [výška m, podíl skály, podíl pláže, vzdálenost od břehu m].
     Pevnina k vodě klesá, kopce začínají až za pláží; u členitého pobřeží blíž a vyšší. */
  const br = o.breh || null,
    BT = [0, 0, 0, 0, 0],
    /* město u vody stojí na pobřežní rovině, kopce začínají až za ním */
    rovina = br && o.mesto,
    kopce = rovina ? 0.8 : br && br.plaz ? 1 + 1.3 * br.clen : 1,
    rampa = br ? (rovina ? [60, 1500 + 1200 * (1 - br.clen)] : [30, 90 + 900 * (1 - 0.65 * br.clen)]) : null,
    /* 3.3: kopec za pláží stoupá nejvýš asi 30°, kde stojí vesnice, tam 15° (na Lofotách byly domy zapuštěné ve stěně přes 40°) */
    strmost = 1.5 / (br && o.urb > 0.04 ? 0.27 : 0.58);
  const nadVodou = (x, y, minD, la, lo) => {
    const s = br.s(x, y, la, lo);
    br.tvar(x, y, s, BT, minD);
    BT[3] = s;
    if (rovina && s > 0) {
      /* ulice jsou srovnané až k vodě: nábřeží místo skal, od něj zem mírně stoupá */
      const me = meste(x, y);
      if (me > 0) {
        BT[0] += me * (1.9 * Math.min(1, s / 9) + 0.015 * Math.min(s, 250) + 0.004 * Math.max(0, s - 250) - BT[0]);
        BT[1] *= 1 - me;
      }
    }
    if (s > rampa[0]) {
      const k = kopce * Math.max(0, relief(x, y, minD, la, lo) - (T.far || 0) * 0.15 + 12),
        t = Math.min(1, (s - rampa[0]) / Math.max(rampa[1] - rampa[0], strmost * k));
      BT[0] += t * t * (3 - 2 * t) * k;
    }
    return BT[0];
  };
  /* --- mřížka --- */
  const nV = NA * NR + 1,
    pos = new Float32Array(nV * 3),
    col = new Float32Array(nV * 3),
    rr = new Float32Array(NR),
    ll = [0, 0],
    sm = [0, 0, 0, 0],
    kinds = earth ? new Uint8Array(nV) : null,
    /* 3.3: hloubka vody (m, na souši záporná výška nad hladinou) a vzdálenost od břehu směrem k moři – pro hladinu (voda.js) */
    hlb = br ? new Float32Array(nV) : null,
    brV = br ? new Float32Array(nV) : null,
    /* 3.0b: podíl písku a štěrku (detail půdy na Zemi: tráva / písek s čeřinami / štěrk) */
    pz = earth ? new Float32Array(nV * 2) : null;
  for (let k = 0; k < NR; k++) rr[k] = k === 0 ? rMin : rMin * Math.pow(q, k);
  /* hladina v bodě mřížky (x, z vůči jejímu středu), i se zakřivením Země */
  const hladY = (x, z) => {
    const X = x + (o.cx || 0),
      Y = (o.cy || 0) - z,
      r2 = X * X + Y * Y;
    return -h0 - (Rm - Math.sqrt(Math.max(0, Rm * Rm - r2)));
  };
  /* výška pozorovatele (střed); na Zemi nad hladinou */
  const h0 = br ? nadVodou(0, 0, 0.5, lat0, lon0) : relief(0, 0, 0.5, lat0, lon0),
    water0 = br ? h0 : 0;
  /* 3.3: barva půdy u vody z mapy kus ve vnitrozemí: bod mapy má 10 km a na břehu je v něm i moře (kolem Rudého moře tak vznikal
     zelený pás). U pozorovatele stačí jeden vzorek. */
  const smB = [0, 0, 0, 0],
    barvaU = (la, lo, s, out) => {
      for (const d of [12, 6, 3]) {
        const g = s < 1e8 ? o.breh.dovnitr(la, lo, 8) : null;
        if (!g) break;
        const e = (d * (1 - (0.35 * Math.min(4064, Math.max(0, s))) / 4064) * 1000) / Rm;
        sample(la + g[1] * e, lo + (g[0] * e) / Math.max(0.05, Math.cos(la)), out);
        if (biome(out[0], out[1], out[2]) !== 'more') return true;
      }
      sample(la, lo, out);
      return biome(out[0], out[1], out[2]) !== 'more';
    },
    maB = br && earth ? barvaU(lat0, lon0, br.s(0, 0, lat0, lon0), smB) : false;
  const KIND = { more: 1, les: 2, poust: 3, led: 4 };
  /* 2.3 (chůze): mřížka může mít střed jinde než místo přistání (cx, cy = metry na východ a sever); výšky, barvy i zakřivení
     se počítají v soustavě místa přistání, takže nová mřížka kolem chodce navazuje na starou */
  const cx = o.cx || 0,
    cy = o.cy || 0;
  const setV = (v, x, y, rl) => {
    krok = Math.max(0.1, rl * (q - 1));
    const minD = Math.max(1.2, 1.6 * krok),
      r = Math.hypot(x, y);
    toLL(r, Math.atan2(x, y), ll);
    let h = br ? nadVodou(x, y, minD, ll[0], ll[1]) : relief(x, y, minD, ll[0], ll[1]);
    const drop = Rm - Math.sqrt(Math.max(0, Rm * Rm - r * r)); /* zakřivení: přesně koule */
    let zMapy = true;
    if (br && maB && r < 2500) ((sm[0] = smB[0]), (sm[1] = smB[1]), (sm[2] = smB[2]), (sm[3] = 1));
    else if (br && earth && BT[3] > 0) zMapy = barvaU(ll[0], ll[1], BT[3], sm);
    else sample(ll[0], ll[1], sm);
    let c0 = lin(sm[0]) * alb,
      c1 = lin(sm[1]) * alb,
      c2 = lin(sm[2]) * alb;
    if (!sm[3]) {
      c0 = sm[0];
      c1 = sm[1];
      c2 = sm[2];
    }
    {
      /* albedo nad 0,9 neexistuje (mapy světlých těles přepočtené na albedo z katalogu by ho jinde překročily) */
      const mx = Math.max(c0, c1, c2);
      if (mx > 0.9) {
        c0 *= 0.9 / mx;
        c1 *= 0.9 / mx;
        c2 *= 0.9 / mx;
      }
    }
    if (o.ground) {
      /* půda, kterou mapa neukazuje (Venuše a Titan pod oblaky): barva z barevných snímků sond */
      const v = 0.85 + 0.3 * fbm(x / 3000, y / 3000, seed + 31, 3);
      c0 = o.ground[0] * v;
      c1 = o.ground[1] * v;
      c2 = o.ground[2] * v;
    }
    if (T.sat !== undefined) {
      const l = 0.2126 * c0 + 0.7152 * c1 + 0.0722 * c2;
      c0 = l + (c0 - l) * T.sat;
      c1 = l + (c1 - l) * T.sat;
      c2 = l + (c2 - l) * T.sat;
      /* 3.2: světlé prachové kraje Marsu (Tharsis, Olympus) nesvítí jako pomeranč: jas i sytost stlačit k barvě snímků vozítek */
      if (T.typ === 'mars' && l > 0.17) {
        const kj = Math.pow(0.17 / l, 0.5),
          l2 = l * kj;
        c0 = l2 + (c0 * kj - l2) * 0.82;
        c1 = l2 + (c1 * kj - l2) * 0.82;
        c2 = (l2 + (c2 * kj - l2) * 0.82) * (0.7 + 0.3 * kj);
      }
    }
    if (br && !earth) {
      /* břeh jezera na jiném tělese: skála a štěrk místo barvy z mapy, dno trochu tmavší */
      const uz = 1 - Math.max(0, Math.min(1, (minD - 14) / 50)),
        n1 = 0.8 + 0.8 * fbm(x / 4.5, y / 4.5, seed + 441, 3),
        sk = (0.4 + 0.6 * uz) * BT[1] * (1 - 0.6 * BT[4]),
        pl = BT[3] < 0 ? 1 : BT[2] * uz * (1 - sk);
      c0 += (br.M.pisek[0] * n1 - c0) * pl;
      c1 += (br.M.pisek[1] * n1 - c1) * pl;
      c2 += (br.M.pisek[2] * n1 - c2) * pl;
      c0 += (br.M.skala[0] * n1 - c0) * sk;
      c1 += (br.M.skala[1] * n1 - c1) * sk;
      c2 += (br.M.skala[2] * n1 - c2) * sk;
    }
    if (deck) {
      /* oblačná pokrývka: vršky kup světlé, mezery tmavší (Jupiter a Saturn do hněda – hlubší oblaka) */
      const t = Math.max(0, Math.min(1, (h - h0) / 3200 + 0.55)),
        kk = 0.5 + 0.62 * t,
        br = o.id === 'jupiter' || o.id === 'saturn' ? 1 : 0;
      c0 *= kk;
      c1 *= kk * (1 - br * 0.14 * (1 - t));
      c2 *= kk * (1 - br * 0.28 * (1 - t));
      /* věže: jasně bílé vršky (led amoniaku a vody) */
      const wt = 0.85 * Math.max(0, Math.min(1, (h - h0 - 1500) / 8000));
      c0 += (0.78 - c0) * wt;
      c1 += (0.78 - c1) * wt;
      c2 += (0.76 - c2) * wt;
    }
    if (T.typ === 'sira') {
      /* 3.2: Io nebyla žlutá jako máslo: směs síry, bílé jinovatky oxidu siřičitého, oranžových polysulfidů a tmavého popela
         ve skvrnách od metrů po stovky metrů; průměr drží barvu mapy v místě */
      const S1 = (a, b, v) => {
          const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
          return t * t * (3 - 2 * t);
        },
        a = 1.8 * fbm(x / 34, y / 34, seed + 71, 4),
        b = 1.8 * fbm(x / 5, y / 5, seed + 72, 3),
        c = 1.8 * fbm(x / 150, y / 150, seed + 73, 4),
        jin = 0.62 * S1(0.08, 0.6, 0.65 * a + 1.1 * fbm(x / 11, y / 11, seed + 74, 3) + 0.25 * b),
        orz = 0.55 * S1(0.12, 0.7, c - 0.35 * a - 0.3 * b),
        pop = 0.5 * S1(0.2, 0.75, -a - 0.45 * c + 0.25 * b),
        l = 0.2126 * c0 + 0.7152 * c1 + 0.0722 * c2;
      c0 *= 0.9;
      c1 *= 0.86;
      c2 *= 0.8;
      c0 += (l * 1.12 - c0) * jin;
      c1 += (l * 1.1 - c1) * jin;
      c2 += (l * 0.98 - c2) * jin;
      c0 += (l * 0.92 - c0) * orz;
      c1 += (l * 0.5 - c1) * orz;
      c2 += (l * 0.16 - c2) * orz;
      c0 += (l * 0.3 - c0) * pop;
      c1 += (l * 0.25 - c1) * pop;
      c2 += (l * 0.17 - c2) * pop;
    }
    const nn = 0.82 + 0.36 * (0.5 + 0.5 * fbm(x / 35, y / 35, seed + 21, 3)) * (T.typ === 'led' ? 0.8 : 1);
    let k = nn * (T.ton || 1) * (1 + 0.5 * ej[0]);
    if (br) {
      hlb[v] = -BT[0];
      brV[v] = -BT[3];
    }
    if (earth) {
      let bk = biome(sm[0], sm[1], sm[2]);
      /* 3.2: světlý písek a solné pláně v horkém a mírném podnebí nejsou led (Touggourt v Alžírsku stál na ledovci) */
      if (bk === 'led' && o.kg > 0 && o.kg < 17) bk = 'poust';
      /* 3.3: co je voda, říká skutečné pobřeží; mapa se pletla (stíny na sněhu v Norsku) a malé ostrovy v ní nejsou */
      if (bk === 'more' || !zMapy)
        bk = o.kg === 30 || sm[0] + sm[1] + sm[2] > 260 ? 'led' : o.kg >= 4 && o.kg <= 7 ? 'poust' : 'les';
      if (br && BT[3] < 0) bk = br.led ? 'led' : 'more';
      kinds[v] = KIND[bk];
      if (bk === 'more') {
        /* dno: písek s oblázky, u skalnatého břehu kámen, místy louky mořské trávy; do hloubky tmavne (nánosy a řasy) */
        const M = br.M,
          d = -BT[0],
          n1 = fbm(x / 2.3, y / 2.3, seed + 431, 2),
          tr = br.M.led
            ? 0
            : Math.max(0, Math.min(1, (fbm(x / 31, y / 31, seed + 432, 3) - 0.02) / 0.1)) *
              Math.max(0, Math.min(1, (d - (br.jezero ? 0.7 : 1.6)) / 1.6)) *
              (1 - BT[1]) *
              (br.ostrov ? 0 : 0.85),
          u = BT[1],
          v1 = (0.95 + 0.14 * n1) * (1 - 0.35 * Math.min(1, d / 18));
        for (let q = 0; q < 3; q++) {
          const pi = M.pisek[q] * v1,
            sk = M.skala[q] * (0.62 + 0.3 * n1) * (q === 1 ? 1.06 : 0.94),
            ta = [0.035, 0.05, 0.02][q] * (1 + 0.4 * n1),
            c = pi + (ta - pi) * tr + (sk - pi) * u * (1 - tr);
          if (q === 0) c0 = c;
          else if (q === 1) c1 = c;
          else c2 = c;
        }
        k = 1;
        pz[v * 2] = 1;
        pz[v * 2 + 1] = M.oblazky * (0.55 + 0.9 * n1) * (1 - u) + 2 * u;
      } else if (bk === 'les') {
        /* louka: mapa ukazuje směs lesů a polí, zblízka je pod nohama tráva (3.0b: barva podle podnebí a období, skvrny
           sytější a světlejší trávy po desítkách metrů) */
        const g = 0.55 + 0.25 * fbm(x / 400, y / 400, seed + 41, 3),
          tr = o.trava || [0.045, 0.085, 0.02],
          sk = fbm(x / 60, y / 60, seed + 42, 3),
          tg = 1 + 0.12 * sk;
        c0 = c0 * (1 - g) + tr[0] * (1 - 0.15 * sk) * g;
        c1 = c1 * (1 - g) + tr[1] * tg * g;
        c2 = c2 * (1 - g) + tr[2] * g;
      } else if (bk === 'poust') {
        /* 3.0b: poušť nebyla všude stejná (Ondřej 17. 12.): velké skvrny načervenalého a bledého písku, štěrkové pláně (reg)
           tmavší a šedohnědé, na dunách světlé hřbety a návětrné svahy, tmavší stinné úpatí */
        const L = fbm(x / 2400, y / 2400, seed + 61, 3),
          M = fbm(x / 110, y / 110, seed + 62, 3),
          er = o.erg ? ergM(x, y) : 0;
        const L2 = fbm(x / 700, y / 700, seed + 64, 3);
        c0 *= (1 + 0.16 * L) * (1 + 0.08 * L2);
        c1 *= (1 - 0.02 * L) * (1 + 0.05 * L2);
        c2 *= (1 - 0.2 * L) * (1 + 0.02 * L2);
        const gv = (1 - er) * Math.max(0, Math.min(1, 0.45 + 1.5 * M)) * (o.erg ? 0.6 : 0.35);
        c0 += (c0 * 0.6 - c0) * gv;
        c1 += (c1 * 0.6 - c1) * gv;
        c2 += (c2 * 0.7 - c2) * gv;
        if (er > 0.01) {
          duna(x, y, minD, dunaF);
          const p = dunaF[0],
            lee = dunaF[1],
            b = er * (0.14 * p - 0.1 * (1 - p) - 0.08 * lee);
          c0 *= 1 + b * 1.1;
          c1 *= 1 + b;
          c2 *= 1 + b * 0.8;
        }
        pz[v * 2] = 1;
        pz[v * 2 + 1] = gv / 0.6;
      } else if (bk === 'led') {
        if (br && br.led && br.jezero && BT[3] < 0) {
          /* zamrzlé jezero: čistý tmavý led, vítr z něj sníh odnesl do jazyků */
          const sn = Math.max(0, Math.min(1, (fbm(x / 26, y / 9, seed + 436, 3) + 0.02 + 0.08 * (o.snih || 0)) * 4.5)),
            cl = 0.9 + 0.3 * fbm(x / 60, y / 60, seed + 437, 2);
          c0 = 0.1 * cl * (1 - sn) + 0.74 * sn;
          c1 = 0.17 * cl * (1 - sn) + 0.79 * sn;
          c2 = 0.21 * cl * (1 - sn) + 0.86 * sn;
          k = 1;
          pz[v * 2] = 1;
          pz[v * 2 + 1] = sn - 1;
          h += 0.05 * sn;
        } else {
          c0 = 0.72;
          c1 = 0.76;
          c2 = 0.84;
          /* 3.2: uprostřed ledovce nejsou kameny, ale sastrugi – hřebínky, které do sněhu vyřezal vítr (po směru větru dlouhé) */
          pz[v * 2] = 1; /* povrch jako písek: čeřiny od větru, bez zeleného protisvětla trávy */
          pz[v * 2 + 1] = 0.5;
          const wl = Math.max(0, Math.min(1, 1.6 - rl / 70));
          if (wl > 0) {
            const u = x * 0.86 + y * 0.51,
              w = -x * 0.51 + y * 0.86,
              z = Math.max(0, 1 - 5.5 * Math.abs(fbm(u / 5.5, w / 1.3, seed + 81, 2))),
              m = Math.max(0, Math.min(1, 0.45 + 1.7 * fbm(x / 24, y / 24, seed + 82, 2)));
            h += 0.24 * z * m * wl;
          }
        }
      }
      if (br && bk !== 'more' && (BT[1] > 0.003 || BT[2] > 0.003)) {
        /* 3.3: pláž a pobřežní skála přes barvu z mapy; na temeni skal roste tráva */
        const M = br.M,
          /* v dálce je pláž užší než dílek mřížky: její barva by se rozlila na celý svah */
          uz = 1 - Math.max(0, Math.min(1, (minD - 14) / 50)),
          n1 = fbm(x / 4.5, y / 4.5, seed + 441, 3),
          /* hranice písek × tráva × skála v chomáčích, ne měkkým přechodem; skvrny nejmenší, jaké síť v té dálce unese */
          mk = Math.max(7, 2.2 * minD),
          n2 = 0.8 * fbm(x / mk, y / mk, seed + 443, 2),
          pl = skvrny(BT[2] * uz, n2),
          sk = skvrny((0.4 + 0.6 * uz) * BT[1] * (1 - (bk === 'les' && !br.ostrov ? 0.85 : 0.2) * BT[4]), n2),
          a1 = 0.97 + 0.12 * n1,
          a2 = 0.86 + 0.5 * n1;
        c0 += (M.pisek[0] * a1 - c0) * pl;
        c1 += (M.pisek[1] * a1 - c1) * pl;
        c2 += (M.pisek[2] * a1 - c2) * pl;
        c0 += (M.skala[0] * a2 - c0) * sk;
        c1 += (M.skala[1] * a2 - c1) * sk;
        c2 += (M.skala[2] * a2 - c2) * sk;
        k += (1 - k) * Math.max(pl, sk);
        pz[v * 2] += (1 - pz[v * 2]) * Math.max(pl, sk);
        pz[v * 2 + 1] += (M.oblazky * Math.max(0, 0.6 + 1.2 * n1) - pz[v * 2 + 1]) * pl;
        pz[v * 2 + 1] += (2 - pz[v * 2 + 1]) * sk;
        if (pl > 0.5) kinds[v] = 5;
        else if (sk > 0.45) kinds[v] = 6;
      }
      /* 3.0b: ve městě dlažba a asfalt, jen parky zůstávají zelené (souřadnice jako v budovy.js: x, −y) */
      if (o.mesto && bk !== 'more' && bk !== 'led') {
        const M = o.mesto,
          dc = mestoDc(M, x, -y);
        if (dc < 1) {
          const park = fbm(x / 260, y / 260, seed + 93, 3) > 0.22 ? 0.25 : 1,
            m = (1 - Math.pow(dc, 6)) * 0.28 * park /* dvory a zahrady; ulice kreslí od 3.2 shader (fasady.js) */,
            g = 0.085 + 0.03 * fbm(x / 9, y / 9, seed + 94, 2);
          c0 += (g - c0) * m;
          c1 += (g - c1) * m;
          c2 += (g * 1.04 - c2) * m;
        }
      }
      /* 3.0b: sezónní sníh (o.snih z podnebí a data): souvisle, nebo ve skvrnách podle šumu */
      if (o.snih > 0 && bk !== 'more' && bk !== 'led') {
        const sm =
          br && BT[3] < 2.5 && !br.led
            ? 0
            : o.snih >= 1
              ? 1
              : Math.max(0, Math.min(1, (fbm(x / 70, y / 70, seed + 91, 3) + o.snih - 0.5) * 4));
        /* 3.1: sníh lehce do modra (odráží oblohu) a s jemnými závějemi – čistě bílý pod nízkým Sluncem vypadal jako písek */
        const sv = 1 + 0.06 * fbm(x / 11, y / 11, seed + 92, 2);
        pz[v * 2] = Math.max(pz[v * 2], sm);
        pz[v * 2 + 1] += (0.6 - pz[v * 2 + 1]) * sm;
        c0 += (0.66 * sv - c0) * sm;
        c1 += (0.71 * sv - c1) * sm;
        c2 += (0.8 * sv - c2) * sm;
      }
    }
    pos[v * 3] = x - cx;
    pos[v * 3 + 1] = h - h0 - drop;
    pos[v * 3 + 2] = -(y - cy);
    col[v * 3] = c0 * k;
    col[v * 3 + 1] = c1 * k;
    col[v * 3 + 2] = c2 * k;
  };
  setV(0, cx, cy, 0);
  for (let k = 0; k < NR; k++) {
    for (let a = 0; a < NA; a++) {
      const th = ((a + (k & 1) * 0.5) / NA) * TAU,
        r = rr[k];
      setV(1 + k * NA + a, cx + r * Math.sin(th), cy + r * Math.cos(th), r);
    }
    if (o.slice) yield 0;
  }
  const ix = gridIndex(NA, NR);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  if (pz) geo.setAttribute('pz', new THREE.BufferAttribute(pz, 2));
  /* 3.3: terén jen tam, kde je vidět (hluboké dno ne, v úsporné verzi žádné), hladina z týchž trojúhelníků – kde se s terénem protíná,
     je přesně čára břehu */
  let ixT = ix,
    ixV = null,
    ixP = null;
  if (br) {
    const dno = o.lite ? 0.02 : DNO_MAX,
      T1 = new Uint32Array(ix.length),
      V1 = new Uint32Array(ix.length),
      P1 = o.lite ? null : new Uint32Array(ix.length);
    let nT = 0,
      nW = 0,
      nP = 0;
    for (let t = 0; t < ix.length; t += 3) {
      const a = ix[t],
        b = ix[t + 1],
        c = ix[t + 2],
        ha = hlb[a],
        hb = hlb[b],
        hc = hlb[c];
      if (!(ha > dno && hb > dno && hc > dno)) ((T1[nT++] = a), (T1[nT++] = b), (T1[nT++] = c));
      if (ha > -0.25 || hb > -0.25 || hc > -0.25) ((V1[nW++] = a), (V1[nW++] = b), (V1[nW++] = c));
      /* podklad: mělčina, za kterou se dno ztrácí v hloubce */
      if (P1 && Math.max(ha, hb, hc) > 0.4 && Math.min(ha, hb, hc) < DNO_MAX)
        ((P1[nP++] = a), (P1[nP++] = b), (P1[nP++] = c));
    }
    ixT = T1.slice(0, nT);
    /* jen vlhký písek bez vody ještě není hladina */
    let mok = false;
    for (let k = 0; k < nV && !mok; k++) mok = hlb[k] > 0.05;
    if (nW && mok) {
      ixV = V1.slice(0, nW);
      if (nP) ixP = P1.slice(0, nP);
    }
    if (o.slice) yield 0;
  }
  geo.setIndex(new THREE.BufferAttribute(ixT, 1));
  /* normály po kouscích (stejně jako three computeVertexNormals: součet normál trojúhelníků ve vrcholu) */
  const nrA = new Float32Array(nV * 3);
  for (let t = 0; t < ix.length; t += 3) {
    const a = ix[t] * 3,
      b = ix[t + 1] * 3,
      c = ix[t + 2] * 3,
      cbx = pos[c] - pos[b],
      cby = pos[c + 1] - pos[b + 1],
      cbz = pos[c + 2] - pos[b + 2],
      abx = pos[a] - pos[b],
      aby = pos[a + 1] - pos[b + 1],
      abz = pos[a + 2] - pos[b + 2],
      nx = cby * abz - cbz * aby,
      ny = cbz * abx - cbx * abz,
      nz = cbx * aby - cby * abx;
    nrA[a] += nx;
    nrA[a + 1] += ny;
    nrA[a + 2] += nz;
    nrA[b] += nx;
    nrA[b + 1] += ny;
    nrA[b + 2] += nz;
    nrA[c] += nx;
    nrA[c + 1] += ny;
    nrA[c + 2] += nz;
    if (o.slice && t % 24000 === 0 && t) yield 0;
  }
  for (let v = 0; v < nV * 3; v += 3) {
    const l = Math.hypot(nrA[v], nrA[v + 1], nrA[v + 2]) || 1;
    nrA[v] /= l;
    nrA[v + 1] /= l;
    nrA[v + 2] /= l;
  }
  geo.setAttribute('normal', new THREE.BufferAttribute(nrA, 3));
  geo.computeBoundingSphere();
  if (!deck && !earth) {
    /* 2.3: strmé svahy tmavší (holá skála, méně prachu) – hloubka krajiny je pak vidět i při rovnoměrném světle
       (stěna kaldery Olympu, svahy kráterů) */
    const nrm = geo.attributes.normal.array,
      col = geo.attributes.color.array;
    for (let v = 0; v < nV; v++) {
      const sl = 1 - nrm[v * 3 + 1],
        t = Math.max(0, Math.min(1, (sl - 0.04) / 0.22)),
        k = 1 - 0.32 * t * t * (3 - 2 * t);
      col[v * 3] *= k;
      col[v * 3 + 1] *= k * 0.97;
      col[v * 3 + 2] *= k * 0.95;
    }
    geo.attributes.color.needsUpdate = true;
  }
  /* stín terénu: vidí vrchol Slunce? (pochod paprskem k Slunci nad mřížkou; 1 = ano, 0 = ve stínu kopce nebo hrany kráteru) */
  /* 3.2: uložená je úhlová vůle paprsku nad terénem (rad, ±0,03), na podíl světla ji převádí až shader v každém bodě obrazu –
     z hotového podílu měla hranice stínu dun schody po vrcholech mřížky */
  const visA = new Float32Array(nV).fill(0.03);
  geo.setAttribute('vis', new THREE.BufferAttribute(visA, 1));
  let voda = null,
    podklad = null;
  if (ixV) {
    const p = new Float32Array(nV * 3);
    for (let v = 0; v < nV; v++) {
      const x = pos[v * 3],
        z = pos[v * 3 + 2];
      p[v * 3] = x;
      p[v * 3 + 1] = hladY(x, z);
      p[v * 3 + 2] = z;
    }
    voda = new THREE.BufferGeometry();
    voda.setAttribute('position', new THREE.BufferAttribute(p, 3));
    voda.setAttribute('hlb', new THREE.BufferAttribute(hlb, 1));
    voda.setAttribute('brh', new THREE.BufferAttribute(brV, 1));
    voda.setAttribute('vis', geo.attributes.vis);
    if (ixP) {
      podklad = voda.clone();
      for (const k of ['position', 'hlb', 'brh', 'vis']) podklad.setAttribute(k, voda.attributes[k]);
      podklad.setIndex(new THREE.BufferAttribute(ixP, 1));
    }
    voda.setIndex(new THREE.BufferAttribute(ixV, 1));
    voda.computeBoundingSphere();
  }
  const lq = Math.log(q);
  /* 3.3: vrchní plocha: dno pod vodou zakrývá hladina (obzor, zaostření) */
  const vrchY = (x, z) => {
    const g = gridY(x, z);
    return br && g > -1e8 ? Math.max(g, hladY(x, z)) : g;
  };
  const gridY = (x, z) => {
    const r = Math.hypot(x, z);
    if (r <= rMin) return pos[1];
    if (r >= rMax) return -1e9;
    const kf = Math.log(r / rMin) / lq,
      k0 = Math.min(NR - 2, Math.floor(kf)),
      t = kf - k0,
      th = (Math.atan2(x, -z) + TAU) % TAU;
    const ring = (k) => {
      const af = (th / TAU) * NA - (k & 1) * 0.5,
        a0 = Math.floor(af),
        ta = af - a0,
        i0 = 1 + k * NA + (((a0 % NA) + NA) % NA),
        i1 = 1 + k * NA + ((((a0 + 1) % NA) + NA) % NA);
      return pos[i0 * 3 + 1] * (1 - ta) + pos[i1 * 3 + 1] * ta;
    };
    return ring(k0) * (1 - t) + ring(k0 + 1) * t;
  };
  /* viditelnost Slunce v bodě (x, z) podle nejbližšího vrcholu mřížky – pro kameny */
  const visAt = (x, z) => {
    const r = Math.hypot(x, z);
    if (r <= rMin) return svit(visA[0]);
    if (r >= rMax) return 1;
    const k = Math.min(NR - 1, Math.max(0, Math.round(Math.log(r / rMin) / lq))),
      th = (Math.atan2(x, -z) + TAU) % TAU,
      a = Math.round((th / TAU) * NA - (k & 1) * 0.5);
    return svit(visA[1 + k * NA + (((a % NA) + NA) % NA)]);
  };
  /* 3.1 (tráva): výška viditelné mřížky, druh krajiny, barva půdy a stín terénu v jednom bodě najednou
     out = [y, druh, r, g, b, viditelnost Slunce]; (x, z) vůči středu mřížky */
  const trsAt = (x, z, out) => {
    const r = Math.hypot(x, z);
    let v = 0;
    out[0] = gridY(x, z);
    if (r > rMin) {
      const k = Math.max(0, Math.min(NR - 1, Math.round(Math.log(r / rMin) / lq))),
        a = Math.round((((Math.atan2(x, -z) + TAU) % TAU) / TAU) * NA - (k & 1) * 0.5);
      v = 1 + k * NA + (((a % NA) + NA) % NA);
    }
    out[1] = kinds ? kinds[v] : 0;
    out[2] = col[v * 3];
    out[3] = col[v * 3 + 1];
    out[4] = col[v * 3 + 2];
    out[5] = svit(visA[v]);
  };
  /* s = směr ke Slunci v soustavě krajiny (x východ, y nahoru, z jih), jednotkový */
  /* po kouscích (slice): vrací řízení po každých 1 500 vrcholech */
  const computeVisGen = function* (s, slice) {
    const sh = Math.hypot(s[0], s[2]);
    if (s[1] <= -0.05 || sh < 1e-6) {
      visA.fill(s[1] > 0 ? 0.03 : -0.03);
      geo.attributes.vis.needsUpdate = true;
      return;
    }
    const ux = s[0] / sh,
      uz = s[2] / sh,
      te = s[1] / sh;
    for (let v = 0; v < nV; v++) {
      const px = pos[v * 3],
        py = pos[v * 3 + 1] + 0.3,
        pz = pos[v * 3 + 2];
      let m = 1;
      for (let t = 2; t < 70000; t *= 1.36) {
        const x = px + ux * t,
          z = pz + uz * t,
          gy = gridY(x, z);
        if (gy < -1e8) break;
        const c = (py + te * t - gy) / t;
        if (c < m) m = c;
        if (m < -0.03) break;
      }
      visA[v] = Math.max(-0.03, Math.min(0.03, m));
      if (slice && v % 400 === 399) yield 0;
    }
    geo.attributes.vis.needsUpdate = true;
  };
  const computeVis = (s) => {
    for (const _ of computeVisGen(s, false));
  };
  const group = new THREE.Group();
  /* výška terénu pod bodem (x, z) ve stejné soustavě jako mřížka – pro kameny a stromy */
  const yAt = (x, z) => {
    const y = -z,
      r = Math.hypot(x, y),
      drop = Rm - Math.sqrt(Math.max(0, Rm * Rm - r * r));
    toLL(r, Math.atan2(x, y), ll);
    return (br ? nadVodou : relief)(x, y, Math.max(1.2, r * 0.09), ll[0], ll[1]) - h0 - drop;
  };
  /* druh krajiny Země v bodě (podle nejbližšího vrcholu mřížky) */
  const kindAt = (x, z) => {
    if (!kinds) return 0;
    const r = Math.hypot(x, z);
    if (r < rMin) return kinds[0];
    const k = Math.max(0, Math.min(NR - 1, Math.round(Math.log(r / rMin) / Math.log(q)))),
      th = (Math.atan2(x, -z) + TAU) % TAU,
      a = Math.round((th / TAU) * NA - (k & 1) * 0.5);
    return kinds[1 + k * NA + (((a % NA) + NA) % NA)];
  };
  /* 2.3: profil obzoru z bodu (px, pz) ve výšce oka eye: pro každý stupeň azimutu (od severu k východu) největší výška
     terénu nad vodorovnou rovinou v radiánech – hvězdy, jména a značky pod ním jsou za terénem a nekreslí se */
  const horizon = (px, pz, eye, out = new Float32Array(360), a0 = 0, a1 = 360) => {
    const y0 = gridY(px, pz) + eye;
    for (let a = a0; a < a1; a++) {
      const th = ((a + 0.5) * Math.PI) / 180,
        sx = Math.sin(th),
        sz = -Math.cos(th);
      let m = -Math.PI / 2;
      for (let t = 1.5; t < rMax; t *= 1.15) {
        const y = vrchY(px + sx * t, pz + sz * t);
        if (y < -1e8) break;
        const e = Math.atan2(y - y0, t);
        if (e > m) m = e;
      }
      out[a] = m;
    }
    return out;
  };
  return {
    geo,
    group,
    yAt,
    gridY,
    kindAt,
    h0,
    rMax,
    deck,
    water0,
    hasWater: !!voda,
    voda,
    podklad,
    hladY: br ? hladY : null,
    vrchY,
    breh: br,
    /* vzdálenost od vody (m) v bodě krajiny (x východ, z jih); bez vody nekonečno */
    odVody: (x, z) => {
      if (!br) return Infinity;
      toLL(Math.hypot(x, z), Math.atan2(x, -z), ll);
      return br.s(x, -z, ll[0], ll[1]);
    },
    computeVis,
    computeVisGen,
    visAt,
    trsAt,
    horizon,
    cx,
    cy,
    info: { NA, NR, rMax },
  };
}
/* ---------- kameny, oblázky, stromy ---------- */
/* 3.0b: kameny jsou v kameny.js (tvary, velikosti podle Golombeka, rozmístění) */
/* stromy: jen na Zemi a jen tam, kde mapa ukazuje les nebo trávu (nikdy na jiném tělese) */
export function buildTrees(o, ter) {
  if (o.id !== 'earth') return [];
  const seed = o.seed,
    cone = mergeVertices(new THREE.ConeGeometry(1, 1, 9, 3).deleteAttribute('normal').deleteAttribute('uv')),
    ball = mergeVertices(new THREE.IcosahedronGeometry(1, 1).deleteAttribute('normal').deleteAttribute('uv'));
  /* koruny nepravidelné: zvlněný povrch, smrk s patry větví */
  for (const [g, k] of [
    [cone, 0.12],
    [ball, 0.22],
  ]) {
    const p = g.attributes.position;
    for (let j = 0; j < p.count; j++) {
      const x = p.getX(j),
        y = p.getY(j),
        z = p.getZ(j),
        n = 1 + k * gnoise(x * 2.3 + y, z * 2.3, 91) + (g === cone ? 0.1 * Math.sin(y * 18) : 0);
      p.setXYZ(j, x * n, y, z * n);
    }
    g.computeVertexNormals();
  }
  cone.translate(0, 0.5, 0);
  ball.translate(0, 0.5, 0);
  const mat = new THREE.MeshLambertMaterial({ color: 0xffffff }),
    NJ = o.lite ? 1800 : 5000,
    NL = o.lite ? 1000 : 3000,
    jeh = new THREE.InstancedMesh(cone, mat, NJ),
    lis = new THREE.InstancedMesh(ball, mat, NL),
    m4 = new THREE.Matrix4(),
    qt = new THREE.Quaternion(),
    sc = new THREE.Vector3(),
    ps = new THREE.Vector3(),
    cc = new THREE.Color();
  let nj = 0,
    nl = 0;
  for (let k = 0; k < 40000 && (nj < NJ || nl < NL); k++) {
    const u = hash2(k, 1, seed + 77),
      r = 70 * Math.pow(5000 / 70, u),
      th = hash2(k, 2, seed + 77) * TAU,
      x = r * Math.sin(th),
      z = -r * Math.cos(th);
    if (ter.kindAt(x, z) !== 2) continue;
    /* lesy v ostrůvcích, louky mezi nimi */
    const f = fbm(x / 900, z / 900, seed + 78, 4);
    if (f < 0.12) continue;
    const y = ter.yAt(x, z),
      hgt = 9 + 16 * hash2(k, 3, seed + 77),
      con = hash2(k, 4, seed + 77) < 0.55;
    qt.identity();
    if (con && nj < NJ) {
      sc.set(hgt * 0.22, hgt, hgt * 0.22);
      ps.set(x, y - 0.5, z);
      m4.compose(ps, qt, sc);
      jeh.setMatrixAt(nj, m4);
      const v = 0.75 + 0.5 * hash2(k, 5, seed);
      cc.setRGB(0.012 * v, 0.028 * v, 0.012 * v);
      jeh.setColorAt(nj++, cc);
    } else if (!con && nl < NL) {
      sc.set(hgt * 0.33, hgt * 0.8, hgt * 0.33);
      ps.set(x, y + hgt * 0.15, z);
      m4.compose(ps, qt, sc);
      lis.setMatrixAt(nl, m4);
      const v = 0.75 + 0.5 * hash2(k, 6, seed);
      cc.setRGB(0.022 * v, 0.045 * v, 0.016 * v);
      lis.setColorAt(nl++, cc);
    }
  }
  jeh.count = nj;
  lis.count = nl;
  for (const m of [jeh, lis]) {
    /* stromy začínají 70 m od pozorovatele, stín do mapy stínů by stál tisíce kreslení navíc */
    m.castShadow = false;
    m.receiveShadow = true;
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }
  return [jeh, lis].filter((m) => m.count > 0);
}
