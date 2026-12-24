// Soustava 200 – P15 (3.2): konec křídy, „Třicátého prosince dopadne planetka“ (akce rod:krize_dopad, rod:krize_savec).
// Klidné svítání → záblesk → totéž údolí pod hořícím nebem → tma a z ní kostra T. rexe nad Triceratopsem → pták, který na ní sedí →
// malý savec, který vyleze zpoza ohořelého kmene. Kostry jsou sken Smithsonian (CC0), nebe skutečné fotografie, zbytek vykreslil
// Cycles stejnou kamerou (tools/ilustrace/konec_kridy.py), místa výřezů drží data/dopad.json. Časy sedí na slova průvodkyně.
import DP from '../../data/dopad.json';
import DI from '../../data/ilustrace.json';
import { obr } from './obrazky.js';
import { rng, hl, sat, mix } from './bunka_kresba.js';

const DOPAD = 2.1 /* doznívá slovo „planetka“ */,
  TMA = 2.85 /* „vymřou všichni dinosauři“ */,
  PTAK = 4.4; /* „kromě ptáků“ */
let konec = 7.4; /* kde skončila první věta: druhá na ni navazuje bez švu */

/* vrstva v hloubce d zvětšená zv×: obzor stojí na místě; vrací převod z podílů obrazu na plátno */
function ramec(D, d, zv) {
  const { W, H } = D,
    p = D.tel ? DP.v : DP.s,
    r = D.tel ? 9 / 16 : 16 / 9,
    w1 = Math.max(W * 1.1, (H + 24) * r),
    h1 = w1 / r,
    w = w1 * zv,
    h = w / r,
    x0 = W / 2 - w / 2 + D.px(d),
    y0 = (H - h1) / 2 + p.obzor * (h1 - h) + D.py(d);
  return { p, w, h, x: (u) => x0 + u * w, y: (v) => y0 + v * h };
}
/* obraz p15_<jm> do výřezu v rámci F */
function kus(D, jm, F, v, a = 1, op) {
  const im = obr('p15_' + jm + (D.tel ? '_v' : ''));
  if (!im || a <= 0.003) return;
  const g = D.g,
    [u0, v0, u1, v1] = v || [0, 0, 1, 1];
  g.globalAlpha = Math.min(1, a);
  if (op) g.globalCompositeOperation = op;
  g.drawImage(im, F.x(u0), F.y(v0), (u1 - u0) * F.w, (v1 - v0) * F.h);
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = 1;
}

/* žhavé úlomky, které se po dopadu vracejí na celou Zemi: padají z výšky a k obzoru se sbíhají */
function dest(D, w, a) {
  if (a <= 0.01) return;
  const { W, H, g } = D,
    r = rng(66),
    dno = H * 0.6;
  g.globalCompositeOperation = 'lighter';
  g.lineCap = 'round';
  for (let i = 0; i < 90; i++) {
    const z = 0.25 + 0.75 * r() ** 2 /* blízkost */,
      p = (w * (0.16 + 0.3 * z) + r()) % 1,
      x = W * (r() * 1.3 - 0.15),
      sk = ((x - W * 0.3) / W) * 0.55,
      y1 = -H * 0.06 + p * dno * (0.82 + 0.18 * z),
      l = H * (0.03 + 0.12 * z) * (0.4 + p),
      b = a * Math.sin(Math.PI * p) * (0.25 + 0.75 * z) * (0.6 + 0.4 * Math.sin(w * 21 + i * 2.3));
    for (const [k, s, q, c] of [
      [1, 2.6, 0.22, '#ff7a30'],
      [0.45, 1.5, 0.85, '#ffd9a0'],
    ]) {
      g.globalAlpha = Math.max(0, b * q);
      g.strokeStyle = c;
      g.lineWidth = s * z * D.s + 0.4;
      g.beginPath();
      g.moveTo(x + sk * (y1 - l * k), y1 - l * k);
      g.lineTo(x + sk * y1, y1);
      g.stroke();
    }
  }
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
}

/* planetka: žhavý bod s ohonem, který zapadne za hory */
function planetka(D, t, N) {
  const u = sat((t - 1.12) / (DOPAD - 1.12));
  if (u <= 0 || t >= DOPAD) return;
  const { W, H, g } = D,
    e = u ** 1.7,
    x0 = W * 1.04,
    y0 = -H * 0.04,
    x1 = N.x(D.tel ? 0.26 : 0.31),
    y1 = N.y(DP[D.tel ? 'v' : 's'].hreben),
    x = mix(x0, x1, e),
    y = mix(y0, y1, e),
    L = Math.hypot(x0 - x1, y0 - y1),
    ux = (x0 - x1) / L,
    uy = (y0 - y1) / L;
  g.globalCompositeOperation = 'lighter';
  g.lineCap = 'round';
  for (const [s, a, d] of [
    [30, 0.14, 0.5],
    [12, 0.34, 0.4],
    [4.5, 0.95, 0.26],
  ]) {
    const l = L * d * (0.25 + 0.75 * u),
      gr = g.createLinearGradient(x, y, x + ux * l, y + uy * l);
    gr.addColorStop(0, `rgba(255,244,220,${a})`);
    gr.addColorStop(0.35, `rgba(255,190,110,${a * 0.6})`);
    gr.addColorStop(1, 'rgba(255,110,40,0)');
    g.strokeStyle = gr;
    g.lineWidth = s * D.s;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + ux * l, y + uy * l);
    g.stroke();
  }
  g.globalCompositeOperation = 'source-over';
  D.svit(x, y, H * (0.12 + 0.34 * u * u), '255,214,160', 0.45 + 0.4 * u);
  D.svit(x, y, 24 * D.s, '255,255,248', 1);
}

/* údolí, nebe, kostra a popředí v čase T od začátku první věty; nakreslí i nit a vrátí rámce vrstev */
function udoli(D, T, o = {}) {
  const { W, H, g } = D,
    tma = hl(sat((T - TMA) / 1.5)),
    kost = hl(sat((T - TMA - 0.35) / 1.5)),
    jizda = hl(sat((T - 2.6) / 10)),
    N = ramec(D, 0.1, 1.01 + 0.02 * jizda),
    K = ramec(D, 0.3, 1.01 + 0.055 * jizda),
    F = ramec(D, 0.62, 1.01 + 0.12 * jizda),
    w = T - DOPAD;
  if (w > 0) {
    kus(D, 'nebe_ohen', N);
    D.svit(N.x(D.tel ? 0.26 : 0.31), N.y(N.p.hreben), H * (0.5 + 0.5 * sat(w)), '255,170,84', 0.85 * Math.exp(-w * 0.55) + 0.12);
  }
  if (w < 0.2) kus(D, 'nebe_klid', N, null, 1 - sat(w / 0.2));
  if (w <= 0) planetka(D, T, N);
  /* živí na pláni, ve správném poměru velikostí; po záblesku je pohltí tma */
  const zije = 1 - hl(sat((T - TMA) / 1.3));
  if (zije > 0)
    for (const [jm, u, v, vel, zrc, jde] of [
      ['tricer', D.tel ? 0.72 : 0.71, 0.832, 0.082, 1, -5],
      ['trex', D.tel ? 0.42 : 0.53, 0.842, 0.1, 0, 7],
    ])
      D.sil(jm, N.x(u) + Math.min(T, DOPAD) * jde, N.y(v), Math.min(H, W * 1.15) * vel, {
        b1: w > 0 ? '#12060a' : '#2b2030',
        b2: w > 0 ? '#060203' : '#18131f',
        lem: [w > 0 ? '#ff9a50' : '#f6cda8', zrc ? 1.2 : -1.2, 1.4, 1.1],
        zrc: !!zrc,
        a: zije,
      });
  dest(D, w, sat((w - 0.45) / 0.8) * (1 - 0.86 * hl(sat((w - 2.4) / 2.6))));
  if (tma > 0) {
    g.globalAlpha = tma * (0.7 + 0.025 * Math.sin(T * 1.3) + 0.015 * Math.sin(T * 3.7));
    g.fillStyle = '#050204';
    g.fillRect(0, 0, W, H);
    g.globalAlpha = 1;
  }
  if (o.usvit) kus(D, 'nebe_klid', N, null, 0.3 * o.usvit);
  kus(D, 'kostra', K, null, kost);
  /* nit běží po zemi mezi kostrou a kmenem */
  const B = [],
    ny = K.y(D.tel ? 0.765 : 0.788);
  for (let x = -20; x <= W + 20; x += 24) B.push([x, ny + Math.sin(x * 0.0062 + 1) * H * 0.008 + Math.sin(x * 0.017) * 3]);
  D.nit(B, -T, { do_: hl(sat((T - 0.2) / 1.5)), sila: 0.95 + 0.35 * (o.usvit || 0) });
  return { N, K, F, kost, ny };
}
/* ohořelý kmen v popředí a dýchající žár v jeho prasklinách */
function kmen(D, T, { F, kost }) {
  kus(D, 'kmen', F, F.p.kmen, kost);
  kus(D, 'zar', F, F.p.zar, kost * (0.35 + 0.22 * Math.sin(T * 1.7) + 0.12 * Math.sin(T * 4.1 + 1)), 'lighter');
}
function popel(D, T, a) {
  D.smeti(41, 60, T, { barva: '168,160,164', op: 'source-over', a: 0.3 * a, r0: 0.7, r1: 2.6, vx: -13, vy: 24, kyv: 16 });
  D.smeti(17, 26, T, { barva: '255,150,70', a: 0.8 * a, r0: 0.6, r1: 1.9, vx: 9, vy: -26, kyv: 22, y0: D.H * 0.3 });
}
/* pták na ocase T. rexe a jeho vlastní větvička světla */
function ptak(D, T, { K, kost, ny }) {
  const e = hl(sat((T - PTAK) / 0.6)) * kost;
  if (e <= 0) return;
  const { W, H, g } = D,
    [u0, v0, u1, v1] = K.p.ptak,
    x = K.x((u0 + u1) / 2),
    y = K.y(v1) - 0.02 * H,
    v = (v1 - v0) * K.h,
    P = D.krivka(
      [
        [K.x(D.tel ? 0.3 : 0.44), ny],
        [K.x(D.tel ? 0.4 : 0.53), ny - H * 0.035],
        [K.x(D.tel ? 0.5 : 0.625), K.y(D.tel ? 0.47 : 0.5)],
        [x - v * 0.5, y],
        [x + v * 1.4, y - v * 0.25],
        [W + 30, y - v * 0.7],
      ],
      16
    );
  D.nit(P, -T, { do_: hl(sat((T - PTAK + 0.25) / 1.3)), sila: 0.5, a: 0.85, rych: 110 });
  D.svit(x, y - v * 0.4, v * 1.5, '170,255,220', 0.3 * e);
  const im = obr('p15_ptak' + (D.tel ? '_v' : ''));
  if (im) {
    /* skorec se na místě pohupuje v kolenou */
    const s = 1 - 0.06 * Math.max(0, Math.sin(T * 5.2)) * sat(Math.sin(T * 0.9) * 3);
    g.save();
    g.globalAlpha = e;
    g.translate(K.x(u0), K.y(v1));
    g.scale(1, s);
    g.drawImage(im, 0, -v, (u1 - u0) * K.w, v);
    g.restore();
  }
  D.napis('ptáci', x, K.y(v0) - (D.tel ? 10 : 14), D.tel ? 14 : 17, { zar: 'center', a: sat((T - PTAK - 0.5) / 0.6) });
}

export function krizeDopad(D, t) {
  konec = Math.max(5.6, t);
  const { W, H, g } = D,
    q = udoli(D, t);
  ptak(D, t, q);
  kmen(D, t, q);
  popel(D, t, sat((t - DOPAD - 0.6) / 1.5));
  if (t > DOPAD) {
    g.globalAlpha = Math.min(1, (t - DOPAD) / 0.05) * Math.exp(-(t - DOPAD) * 3);
    g.fillStyle = '#fff3df';
    g.fillRect(0, 0, W, H);
    g.globalAlpha = 1;
  }
  D.vineta(0.42);
  D.zastavka('30. prosince', 'Dopad planetky', t);
}

/* druhá věta: „Tvůj předek, malý savec, přežije i tohle.“ */
export function krizeSavec(D, t) {
  const T = konec + t,
    g = D.g,
    zivot = hl(sat((t - 2.0) / 1.6)),
    q = udoli(D, T, { usvit: zivot }),
    { F } = q,
    jm = 'p15_tvor' + (D.tel ? '_v' : ''),
    im = obr(jm),
    d = DI[jm],
    { vyrez, n } = F.p.savec,
    e = hl(sat((t - 0.35) / 0.95)),
    x = F.x(vyrez[0]),
    y1 = F.y(vyrez[3]),
    s = (vyrez[2] - vyrez[0]) * F.w,
    v = (vyrez[3] - vyrez[1]) * F.h,
    zdvih = hl(sat((t - 1.45) / 0.8)) * (0.88 + 0.08 * Math.sin(t * 1.1)) + 0.05 * Math.sin(t * 17) * sat(Math.sin(t * 1.3 - 0.6) * 3),
    snimek = (a) => {
      if (!im || !d || a <= 0) return;
      const [sx, sy, sw, sh, dx, dy] = d.r[Math.max(0, Math.min(n - 1, Math.round(zdvih * (n - 1))))],
        k = s / d.W;
      g.save();
      g.globalAlpha = a;
      g.translate(x, y1 + (1 - e) * v * 0.9);
      g.scale(1, 1 + 0.008 * Math.sin(t * 6.5));
      g.drawImage(im, sx, sy, sw, sh, dx * k, dy * k - v, sw * k, sh * k);
      g.restore();
    };
  ptak(D, T, q);
  D.svit(x + s * 0.5, y1 - v * 0.42, v * 1.25, '156,242,200', (0.2 + 0.2 * zivot) * e);
  /* leze zpoza kmene; nahoře už stojí tlapkami před ním */
  if (t < 1.75) snimek(sat((t - 0.35) / 0.2));
  kmen(D, T, q);
  snimek(sat((t - 1.35) / 0.35));
  popel(D, T, 1 - 0.5 * zivot);
  D.napis('tvůj předek', x + s * 0.46, F.y(vyrez[1]) - (D.tel ? 6 : 10), D.tel ? 15 : 18, { zar: 'center', a: sat((t - 1.5) / 0.6) });
  D.vineta(0.42 - 0.12 * zivot);
  D.zastavka('30. prosince', 'Dopad planetky', 99);
}
