// Soustava 200 – břeh moře a jezera v krajině (3.3): z hrubé vzdálenosti od břehu (pobrezi.js, skutečná data) dělá tvar, po kterém se dá
// chodit – pláž, mělčinu, skalnaté mysy a svah dna. Místo přistání na břehu leží vždy 6 m od vody v mírné zátoce, u členitého
// pobřeží mezi skalami; uprostřed oceánu je malé skalisko. Tvar v měřítku stovek metrů, výška skal a materiál jsou ilustrace podle
// podnebí a členitosti břehu, ne mapa. Barvy a útlum vody: Jerlovovy typy vod v hrubých skupinách.
import { fbm } from './teren.js';
import { hS } from './kameny.js';

const DG = Math.PI / 180,
  sm = (a, b, x) => {
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  },
  mix = (a, b, t) => a + (b - a) * t;

/* rozpukaná skála: bloky oddělené spárami (Voronoiovy buňky, každá jinak vysoká a nakloněná); asi −0,8 až 0,7 */
function bloky(x, y, sd) {
  const ix = Math.floor(x),
    iy = Math.floor(y);
  let d1 = 9,
    d2 = 9,
    h = 0;
  for (let j = -1; j <= 1; j++)
    for (let i = -1; i <= 1; i++) {
      const a = ix + i,
        b = iy + j,
        dx = x - a - 0.1 - 0.8 * hS(a, b, sd),
        dy = y - b - 0.1 - 0.8 * hS(a, b, sd + 1),
        d = Math.hypot(dx, dy);
      if (d < d1) {
        d2 = d1;
        d1 = d;
        h = hS(a, b, sd + 2) - 0.5 + 0.8 * ((hS(a, b, sd + 3) - 0.5) * dx + (hS(a, b, sd + 4) - 0.5) * dy);
      } else if (d < d2) d2 = d;
    }
  return h - 0.32 * (1 - sm(0, 0.2, d2 - d1));
}
/* voda: k = útlum světla na metr (R, G, B), r = odrazivost hluboké vody, vlny = sklon vln proti větru 5 m/s, dmuti = výška příboje (m) */
export const VODY = {
  tropicka: { k: [0.3, 0.046, 0.03], r: [0.004, 0.03, 0.055], vlny: 0.8, dmuti: 0.07 },
  stredomorska: { k: [0.32, 0.058, 0.04], r: [0.005, 0.026, 0.05], vlny: 0.7, dmuti: 0.05 },
  ocean: { k: [0.31, 0.05, 0.028], r: [0.005, 0.021, 0.048], vlny: 1, dmuti: 0.09 },
  mirna: { k: [0.42, 0.13, 0.15], r: [0.011, 0.032, 0.036], vlny: 0.9, dmuti: 0.08 },
  studena: { k: [0.4, 0.1, 0.11], r: [0.008, 0.025, 0.034], vlny: 0.95, dmuti: 0.08 },
  jezero: { k: [0.55, 0.23, 0.38], r: [0.009, 0.022, 0.016], vlny: 0.3, dmuti: 0.012 },
  horske: { k: [0.5, 0.12, 0.15], r: [0.01, 0.036, 0.042], vlny: 0.25, dmuti: 0.01 },
  /* metan a etan na Titanu: skoro bez vln (Cassini: nejvýš milimetry až centimetry), do hněda od rozpuštěných organických látek */
  metan: { k: [0.12, 0.2, 0.42], r: [0.006, 0.0035, 0.0012], vlny: 0.05, dmuti: 0.004 },
  lava: { k: [9, 9, 9], r: [0, 0, 0], vlny: 0, dmuti: 0 },
};
/* písek, skála, podíl oblázků a voda podle podnebí (Köppen) a místa */
function latkyBrehu(kg, lat, lon, clen, jezero) {
  const L = Math.abs(lat),
    /* sopečné ostrovy s černým pískem: Island, Kanárské ostrovy, Havaj */
    cerny =
      (lat > 63 && lat < 67 && lon > -25 && lon < -13) ||
      (lat > 27.4 && lat < 29.6 && lon > -18.6 && lon < -13.2) ||
      (lat > 18.7 && lat < 20.4 && lon > -156.3 && lon < -154.6),
    led = kg === 30;
  let o;
  if (jezero)
    o = {
      pisek: [0.3, 0.26, 0.19],
      skala: [0.24, 0.225, 0.2],
      oblazky: 0.55,
      voda: clen > 0.55 || (kg >= 17 && L > 44) || kg === 29 ? 'horske' : 'jezero',
    };
  else if (kg >= 4 && kg <= 7)
    o = {
      pisek: [0.5, 0.4, 0.28],
      skala: [0.38, 0.29, 0.2],
      oblazky: 0.15,
      voda: L < 32 ? 'tropicka' : 'stredomorska',
    };
  else if (kg >= 8 && kg <= 10)
    o = {
      pisek: [0.45, 0.4, 0.32],
      skala: [0.41, 0.395, 0.36],
      oblazky: 0.25 + 0.6 * clen,
      voda: 'stredomorska',
      trava: 1,
    };
  else if ((kg >= 1 && kg <= 3) || (kg < 1 && L < 26))
    o = { pisek: [0.58, 0.52, 0.41], skala: [0.3, 0.25, 0.21], oblazky: 0.05, voda: 'tropicka' };
  else if ((kg >= 11 && kg <= 16) || (kg < 1 && L < 56))
    o = {
      pisek: L < 45 ? [0.45, 0.38, 0.27] : [0.4, 0.33, 0.23],
      skala: [0.25, 0.23, 0.2],
      oblazky: 0.1 + 0.5 * clen,
      voda: L < 40 ? 'stredomorska' : 'mirna',
    };
  else o = { pisek: [0.24, 0.225, 0.205], skala: [0.15, 0.143, 0.135], oblazky: 0.35 + 0.45 * clen, voda: 'studena' };
  if (cerny) ((o.pisek = [0.055, 0.053, 0.052]), (o.skala = [0.06, 0.057, 0.055]));
  if (led) ((o.pisek = [0.62, 0.68, 0.76]), (o.skala = [0.6, 0.68, 0.78]), (o.oblazky = 0));
  o.led = led;
  /* sken skály (povrchy.js): vápenec a pískovec světlé, sopečná a severská tmavší */
  o.vrstva = cerny ? 'cedic' : led ? 'led' : 'skala';
  return o;
}

/** Je voda v místě pod ledem? kg = podnebí (Köppen), den = den v roce počítaný od ledna severní polokoule (na jihu posunutý o půl roku).
 *  Hrubý přehled: led u pólů celý rok, v zimě dál; jezera podle podnebí (Bajkal zamrzá v lednu, taje v květnu). */
export function zamrzla(lat, lon, kg, jezero, den) {
  const zima = (a, b) => den >= a || den < b;
  if (jezero || kg === 30) {
    if (kg === 30) return true;
    if ([19, 20, 23, 24, 27, 28, 29].includes(kg)) return zima(350, 128);
    if (kg >= 17 && kg <= 26) return zima(362, 72);
    return kg >= 14 && kg <= 16 && Math.abs(lat) > 47 && lon > 8 && den >= 8 && den < 52;
  }
  if (lat < 0) return lat < -72 || (lat < -64 && den >= 1 && den < 95) || (lat < -64 && den > 330);
  const atlantik = lon > -15 && lon < 60;
  return (
    lat > 82 || (lat > (atlantik ? 80 : 73) && zima(310, 180)) || (lat > 66 && !atlantik && lon !== 0 && zima(345, 125))
  );
}

/**
 * Břeh kolem místa přistání. o = { vzd(la, lo) vzdálenost od břehu v metrech (+ souš), smer [východ, sever] do vnitrozemí nebo null,
 * clen 0–1 členitost, jezero, plaz (místo je na břehu), ostrov (skalisko na moři), utes (m, přistání na hraně útesu), lat, lon (°), seed, kg }.
 * Vrací s(x, y, la, lo) = vzdálenost od čáry břehu s místními zátokami (m, + souš), tvar(x, y, s, out) → out = [výška nad hladinou (m, − pod ní),
 * podíl skály, podíl pláže, –, podíl temene skály (0 stěna, 1 tráva nahoře)] a látky; x = východ, y = sever od místa přistání.
 */
export function createBreh(o) {
  const { seed, vzd } = o,
    la0 = o.lat * DG,
    lo0 = o.lon * DG,
    clen = Math.max(0, Math.min(1, o.clen || 0)),
    h = (k) => hS(k, 7, seed + 911),
    M = latkyBrehu(o.kg === undefined ? -1 : o.kg, o.lat, o.lon, clen, o.jezero),
    jez = !!o.jezero;
  /* ostrůvek na širém moři: vrchol podmořské sopky, tmavý čedič */
  if (o.ostrov)
    Object.assign(M, {
      skala: [0.115, 0.106, 0.098],
      pisek: [0.3, 0.27, 0.22],
      oblazky: 0.4,
      vrstva: 'cedic',
      voda: 'ocean',
    });
  if (o.latky) Object.assign(M, { vrstva: undefined }, o.latky);
  /* drsnost čáry břehu: písčitá pobřeží hladká, skalnatá členitá i v malém */
  const D = 0.18 + 0.82 * clen,
    sum = (x, y) =>
      D * (230 * fbm(x / 1900, y / 1900, seed + 401, 2) + 105 * fbm(x / 620, y / 620, seed + 402, 2)) +
      (0.3 + 0.7 * D) * (30 * fbm(x / 170, y / 170, seed + 403, 2) + 6 * fbm(x / 42, y / 42, seed + 404, 2));
  const [ix, iy] = o.smer || [0, 1],
    tx = iy,
    ty = -ix,
    /* zátoka: polovina délky na obě strany, prohnutí, délka a výška mysů; strana s vyšším mysem se střídá podle místa */
    str = h(1) < 0.5 ? 0 : 1,
    LZ = jez ? [70 + 60 * h(2), 70 + 60 * h(3)] : [110 + 110 * h(2) - 40 * clen, 110 + 110 * h(3) - 40 * clen],
    CZ = jez ? [10 + 12 * h(4), 10 + 12 * h(5)] : [22 + 26 * h(4), 22 + 26 * h(5)],
    PZ = [0, 1].map((k) => (jez ? 14 + 22 * h(6 + k) : 26 + 74 * (0.25 + 0.75 * clen) * (0.6 + 0.4 * h(6 + k)))),
    WZ = [0, 1].map((k) => 80 + 70 * h(8 + k)),
    HZ = [0, 1].map((k) =>
      jez
        ? o.lava
          ? 9 + 16 * h(10 + k)
          : 1.5 + 5 * clen * h(10 + k) /* jáma s lávou má strmé stěny */
        : (2.5 + (6 + 17 * clen) * (0.55 + 0.45 * h(10 + k))) * (k === str ? 1 : 0.55 + 0.3 * h(12))
    ),
    /* šířka pláže a písečný násep za ní */
    SP = jez ? 7 + 5 * h(14) : mix(46, 20, clen) + 12 * h(14),
    DU = jez ? 0.9 : 1.4 + 1.3 * h(15),
    ST = jez ? 0.1 : mix(0.075, 0.1, M.oblazky),
    /* kde u vody stojí pozorovatel (m od čáry); na útesu nahoře u hrany */
    KD = o.utes ? 0.92 * (26 + 0.16 * o.utes) + 5 : o.lava ? 13 : 6;
  const pin = o.plaz || o.utes ? KD - vzd(la0, lo0) - sum(0, 0) : 0;
  const n0 = 3 * fbm(0, 0, seed + 405, 2);
  const mysV = (t, k) => (Math.abs(t) - LZ[k]) / WZ[k];
  /* čára břehu zátoky: o kolik je v bodě t podél břehu blíž k moři */
  const cara = (t) => {
    if (o.utes) {
      /* útes: stojí se na mysu, po stranách ustupuje břeh do zátok a za nimi vystupují další mysy – jejich stěny jsou odtud vidět */
      const u = Math.abs(t),
        q = t < 0 ? 0 : 1,
        zat = 75 + 45 * h(24 + q),
        mys = 60 + 90 * h(26 + q),
        d = 0.85 + 0.4 * h(28 + q);
      return (
        -KD + zat * sm(14 * d, 105 * d, u) - (zat + mys) * sm(150 * d, 290 * d, u) + 0.7 * mys * sm(400 * d, 560 * d, u)
      );
    }
    const k = t < 0 ? 0 : 1,
      a = Math.min(1, Math.abs(t) / LZ[k]),
      v = mysV(t, k);
    return -KD - CZ[k] * a * a - (v > 0 ? PZ[k] * sm(0, 0.6, v) * (1 - 0.8 * sm(0.95, 2.1, v)) : 0);
  };
  const ostrov = (x, y) => {
    const c = Math.cos(h(20) * 3.14),
      q = Math.sin(h(20) * 3.14),
      u = (x * c + y * q) * 0.72,
      w = -x * q + y * c;
    return 11.5 - Math.hypot(u, w) + 4.6 * (fbm(x / 9.5, y / 9.5, seed + 407, 3) - fbm(0, 0, seed + 407, 3));
  };
  const s = (x, y, la, lo) => {
    if (o.ostrov) {
      const r = Math.hypot(x, y);
      if (r < 900) return ostrov(x, y) - 0.6 * Math.max(0, r - 60);
      return Math.min(-600, vzd(la, lo) + sum(x, y) * sm(900, 3000, r));
    }
    const d = vzd(la, lo),
      r = Math.hypot(x, y);
    if (!pin) return Math.abs(d) < 3900 ? d + sum(x, y) : d;
    const w = sm(330, 1150, r),
      /* posun, kterým břeh prochází u místa přistání, se do 6 km ztratí (data mají přesnost asi kilometr) */
      f = w > 0 ? (Math.abs(d) < 3900 ? d + sum(x, y) : d) + pin * (1 - sm(1500, 6500, r)) : 0;
    if (w >= 1) return f;
    const t = x * tx + y * ty,
      n = x * ix + y * iy,
      b = cara(t),
      sk = (cara(t + 4) - cara(t - 4)) / 8,
      zz = (n - b) / Math.sqrt(1 + sk * sk) + (3 * fbm(x / 46, y / 46, seed + 405, 2) - n0) * sm(4, 40, r);
    return mix(zz, f, w);
  };
  /* skála u vody: na mysech zátoky, dál podle členitosti */
  const skala = (x, y) => {
    const r = Math.hypot(x, y),
      w = pin ? sm(330, 1150, r) : 1;
    let u = 0;
    if (w < 1) {
      const t = x * tx + y * ty,
        v = mysV(t, t < 0 ? 0 : 1),
        l = sm(-0.12, 0.3, v) * (1 - sm(1.6, 2.4, v));
      u = l * Math.min(1, 0.35 + 0.9 * clen + (jez ? -0.2 : 0));
    }
    if (w > 0) {
      const q = sm(0.02, 0.3, fbm(x / 1300, y / 1300, seed + 408, 2) + 0.75 * (clen - 0.42));
      u = mix(u, q, w);
    }
    return u;
  };
  /* vr = kde je za hranou oblé temeno (0 u hrany, 1 ve vnitrozemí): drobné vlny a bloky patří jen ke stěně */
  const vyskaSkal = (x, y, S) => {
    const t = x * tx + y * ty,
      k = t < 0 ? 0 : 1,
      w = pin ? sm(330, 1150, Math.hypot(x, y)) : 1,
      dal = (3 + 26 * clen) * (0.55 + 0.9 * Math.max(0, 0.5 + fbm(x / 420, y / 420, seed + 409, 2)));
    const H = mix(HZ[k], dal, w),
      sr = 3 + 0.42 * H;
    return H * (1 + 0.35 * (1 - 0.85 * sm(1.3 * sr, 3 * sr + 25, S)) * fbm(x / 34, y / 34, seed + 410, 3));
  };
  /* bloky jen tak velké, jaké mřížka krajiny v té vzdálenosti udrží (dil = velikost nejmenšího tvaru, m) */
  const bl = (x, y, a, b, sd, dil) => {
    const w = 1 - sm(0.35, 0.8, dil / a);
    return w > 0 ? w * bloky(x / a, y / b, sd) : 0;
  };
  const tvar = (x, y, S, out, dil = 1.2) => {
    if (o.led && S < 0) {
      /* zamrzlá hladina: skoro rovina, na moři hřbety natlačených ker */
      const r = jez ? 0 : 1 - Math.abs(fbm(x / 34, y / 34, seed + 434, 3)) * 2.6;
      out[0] =
        0.015 * fbm(x / 6, y / 6, seed + 435, 2) + (r > 0.72 ? (r - 0.72) * 4.2 * (1 - sm(0.3, 0.8, dil / 6)) : 0);
      out[1] = out[2] = 0;
      return out;
    }
    if (o.ostrov) {
      const r = Math.hypot(x, y);
      out[1] = 1;
      out[2] = 0;
      if (S >= 0) {
        const k = sm(0, 1.6, S),
          wx = x + 0.7 * fbm(x / 3, y / 3, seed + 423, 2),
          wy = y + 0.7 * fbm(x / 3 + 9, y / 3, seed + 424, 2);
        out[0] =
          1.7 * (1 - Math.exp(-S / 2.6)) +
          0.02 * S +
          k * (0.75 * bloky(wx / 3.1, wy / 2.3, seed + 411) + 0.3 * bloky(wx / 1.05, wy / 0.85, seed + 425)) +
          0.07 * fbm(x / 0.8, y / 0.8, seed + 426, 2);
        out[0] = Math.max(0.03 * S, out[0]);
        return out;
      }
      /* pod vodou lavice v hloubce 2–3,5 m s písečnými loužemi, za ní sráz do hlubiny */
      const d = -S,
        lav = 26 + 12 * fbm(x / 26, y / 26, seed + 412, 2);
      out[0] = -(
        0.62 * Math.min(d, 3.4) +
        0.045 * Math.max(0, Math.min(d, lav) - 3.4) +
        0.36 * Math.max(0, d - lav) +
        Math.min(0.5, d * 0.12) * (0.5 + fbm(x / 4.2, y / 4.2, seed + 413, 3))
      );
      const pis = sm(4, 8, d) * sm(-0.12, 0.12, fbm(x / 7, y / 7, seed + 414, 2)) * (r < 300 ? 1 : 0);
      out[1] = 1 - pis;
      out[2] = pis;
      return out;
    }
    const u = skala(x, y);
    out[4] = sm(9, 25, S);
    if (S >= 0) {
      const W = SP * (1 + 0.35 * fbm(x / 90, y / 90, seed + 415, 2)),
        /* pláž: strmější čelo u vody, potom skoro rovina a násep porostlý trávou */
        pl =
          ST * Math.min(S, 15) +
          0.013 * Math.max(0, Math.min(S, W) - 15) +
          DU * sm(W, W + 20, S) * (0.75 + 0.6 * fbm(x / 17, y / 17, seed + 416, 2)) +
          0.004 * Math.max(0, S - W) +
          0.12 * fbm(x / 5.5, y / 5.5, seed + 417, 2) * sm(2, 14, S);
      let z = pl;
      if (u > 0) {
        const H = vyskaSkal(x, y, S),
          sr = 3 + 0.42 * H,
          /* rozpukané bloky jen u stěny: do 25. 12. 2026 pokračovaly do vnitrozemí a zvedaly dlažbu měst u členitého břehu do svislých stěn */
          st = sm(0.4, 4, S) * (1 - sm(1.3 * sr, 3 * sr + 25, S));
        out[4] = sm(0.8 * sr, 1.4 * sr + 3, S);
        const sk =
          H * (0.42 * sm(0, 0.35 * sr, S) + 0.58 * sm(0.25 * sr, sr, S)) +
          0.03 * Math.min(S, 300) +
          0.008 * Math.max(0, S - 300) +
          (st > 0
            ? st *
              ((0.2 + 0.03 * H) * fbm(x / 5.2, y / 5.2, seed + 418, 3) +
                0.24 * H * bl(x, y, 23, 16, seed + 432, dil) +
                (0.5 + 0.085 * H) * bl(x, y, 5.2, 4.3, seed + 427, dil) +
                0.35 * bl(x, y, 1.7, 1.4, seed + 428, dil))
            : 0);
        z = mix(pl, Math.max(pl, sk), u);
      }
      if (o.utes) {
        /* přistání na hraně vysokého útesu: stěna až k vodě, nahoře náhorní rovina */
        const w = 1 - sm(500, 1500, Math.hypot(x, y)),
          H = o.utes * (1 + 0.1 * fbm(x / 160, y / 160, seed + 419, 2)),
          sr = 26 + 0.16 * H;
        out[4] += (sm(0.72 * sr, 0.95 * sr, S) - out[4]) * w;
        const sk =
          H * (0.12 * sm(0, 0.3 * sr, S) + 0.83 * sm(0.18 * sr, 0.7 * sr, S) + 0.05 * sm(0.6 * sr, 0.92 * sr, S)) +
          (0.9 * fbm(x / 11, y / 11, seed + 420, 3) +
            0.05 * H * bl(x, y, 26, 19, seed + 433, dil) * (1 - 0.97 * sm(0.55 * sr, 0.86 * sr, S)) +
            0.03 * H * bl(x, y, 9, 7, seed + 429, dil) * (1 - 0.97 * sm(0.6 * sr, 0.88 * sr, S)) +
            0.8 * bl(x, y, 2.7, 2.2, seed + 430, dil) * (1 - 0.96 * sm(0.7 * sr, 0.95 * sr, S))) *
            sm(1, 10, S);
        z = mix(z, sk, w);
      }
      out[0] = Math.max(0.0005 * S, z);
      out[1] = o.utes ? Math.max(u, 1 - sm(500, 1500, Math.hypot(x, y))) : u * (1 - sm(55, 130, S));
      out[2] = (1 - u) * (1 - sm(W - 3, W + 9, S)) * (o.utes ? 0 : 1);
      return out;
    }
    const d = -S,
      pis = jez
        ? 0.09 * Math.min(d, 18) + 0.05 * Math.max(0, d - 18)
        : 0.055 * Math.min(d, 13) + 0.027 * Math.max(0, Math.min(d, 120) - 13) + 0.021 * Math.max(0, d - 120),
      kam = 0.4 * Math.min(d, 11) + 0.035 * Math.max(0, d - 11),
      vlna = Math.min(1, d / 9) * (0.42 * fbm(x / 38, y / 38, seed + 421, 2) + 0.12 * fbm(x / 8, y / 8, seed + 422, 2));
    out[0] = -Math.max(0.02 * Math.min(d, 20), mix(pis, kam, u) + vlna);
    const us = u * (1 - sm(18, 60, d) * 0.6);
    out[1] = us;
    out[2] = 1 - us;
    return out;
  };
  return {
    s,
    tvar,
    M,
    voda: VODY[o.voda || M.voda],
    clen,
    plaz: !!o.plaz,
    ostrov: !!o.ostrov,
    led: !!o.led,
    lava: !!o.lava,
    jezero: jez,
    utes: o.utes || 0,
    smer: [ix, iy],
    /* k dopředné zátoce: konec pláže a výška mysů na obě strany (stromy, kameny, zkoušky) */
    zatoka: pin ? { L: LZ, H: HZ, W: WZ, SP, t: [tx, ty] } : null,
    skala,
  };
}
