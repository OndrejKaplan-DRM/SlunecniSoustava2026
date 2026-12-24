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
  PTAK = 4.4 /* „kromě ptáků“ */,
  TLAPKY = 0.887; /* kde ve výřezu savce jsou tlapky */
let konec = 7.4; /* kde skončila první věta: druhá na ni navazuje bez švu */

/* vrstva v hloubce d zvětšená zv×: obzor stojí na místě, nebo místo obrazu kotva = [u, v, x, y] leží v bodě x, y;
   vrací převod z podílů obrazu na plátno */
function ramec(D, d, zv, kotva) {
  const { W, H } = D,
    p = D.tel ? DP.v : DP.s,
    r = D.tel ? 9 / 16 : 16 / 9,
    w1 = Math.max(W * 1.1, (H + 24) * r),
    h1 = w1 / r,
    w = w1 * zv,
    h = w / r,
    x0 = (kotva ? kotva[2] - kotva[0] * w : W / 2 - w / 2) + D.px(d),
    y0 = (kotva ? kotva[3] - kotva[1] * h : (H - h1) / 2 + p.obzor * (h1 - h)) + D.py(d);
  return { p, w, h, w1, x: (u) => x0 + u * w, y: (v) => y0 + v * h };
}
/* popředí drží na místě savce: tlapkami stojí kousek nad dolním pruhem kina */
function popredi(D, zv) {
  const p = D.tel ? DP.v : DP.s,
    [u0, v0, u1, v1] = p.savec.vyrez,
    u = (u0 + u1) / 2,
    w1 = Math.max(D.W * 1.1, (D.H + 24) * (D.tel ? 9 / 16 : 16 / 9));
  return ramec(D, 0.62, zv, [u, mix(v0, v1, TLAPKY), D.W / 2 + (u - 0.5) * w1, D.tel ? D.B + D.H * 0.02 : D.H * 0.86]);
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

/* planetka: oslnivá hlava a ohon, který se zužuje do ztracena; krajina před ní potemní jako oku, které přivře */
function planetka(D, t, N) {
  const u = sat((t - 1.12) / (DOPAD - 1.12));
  if (u <= 0 || t >= DOPAD) return;
  const { W, H, g } = D,
    e = u ** 1.6,
    x0 = W * 1.06,
    y0 = -H * 0.12,
    x1 = N.x(D.tel ? 0.26 : 0.31),
    y1 = N.y(N.p.hreben),
    x = mix(x0, x1, e),
    y = mix(y0, y1, e),
    L = Math.hypot(x0 - x1, y0 - y1),
    ux = (x0 - x1) / L,
    uy = (y0 - y1) / L,
    k = Math.min(H, W * 1.15) / 720;
  g.globalAlpha = 0.5 * u * u;
  g.fillStyle = '#170a1a';
  g.fillRect(0, 0, W, H);
  g.globalAlpha = 1;
  D.svit(x, y, H * 0.75, '255,196,140', 0.16 + 0.2 * u);
  g.globalCompositeOperation = 'lighter';
  for (const [s, a, d, c] of [
    [34, 0.2, 0.62, '255,120,60'],
    [17, 0.42, 0.5, '255,176,96'],
    [7.5, 0.95, 0.36, '255,240,214'],
  ]) {
    const l = L * d * (0.3 + 0.7 * u),
      q = (s * k * (0.45 + 0.75 * u)) / 2,
      gr = g.createLinearGradient(x, y, x + ux * l, y + uy * l);
    for (const [m, n] of [
      [0, 1],
      [0.12, 0.74],
      [0.35, 0.34],
      [0.7, 0.08],
      [1, 0],
    ])
      gr.addColorStop(m, `rgba(${c},${a * n})`);
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(x + uy * q, y - ux * q);
    g.quadraticCurveTo(x - ux * q * 2.2, y - uy * q * 2.2, x - uy * q, y + ux * q);
    g.lineTo(x + ux * l, y + uy * l);
    g.fill();
  }
  g.globalCompositeOperation = 'source-over';
  D.svit(x, y, H * (0.05 + 0.09 * u), '255,206,150', 0.6);
  D.svit(x, y, (14 + 17 * u) * k, '255,255,250', 1);
}

/* ranní opar v údolí: tmavá zvířata proti němu vystoupí, bez obkreslování */
function opar(D, N, barva, a) {
  if (a <= 0.004) return;
  const { W, g } = D,
    y0 = N.y(N.p.obzor - 0.005),
    y1 = N.y(N.p.obzor + 0.15),
    gr = g.createLinearGradient(0, y0, 0, y1);
  for (const [m, n] of [
    [0, 0],
    [0.3, 0.55],
    [0.62, 1],
    [0.82, 0.6],
    [1, 0],
  ])
    gr.addColorStop(m, `rgba(${barva},${a * n})`);
  g.fillStyle = gr;
  g.fillRect(0, y0, W, y1 - y0);
}

/* údolí, nebe a kostra v čase T od začátku první věty; o.usvit = svítání, o.blize = přiblížení k savci; vrátí rámce vrstev */
function udoli(D, T, o = {}) {
  const { W, H, g } = D,
    tma = hl(sat((T - TMA) / 1.5)),
    kost = hl(sat((T - TMA - 0.35) / 1.5)),
    jizda = hl(sat((T - 2.6) / 10)),
    N = ramec(D, 0.1, 1.01 + 0.02 * jizda),
    K = ramec(D, 0.3, 1.01 + 0.05 * jizda + 0.025 * (o.blize || 0)),
    F = popredi(D, 1.01 + 0.1 * jizda + 0.26 * (o.blize || 0)),
    w = T - DOPAD;
  if (w > 0) {
    kus(D, 'nebe_ohen', N);
    D.svit(
      N.x(D.tel ? 0.26 : 0.31),
      N.y(N.p.hreben),
      H * (0.5 + 0.5 * sat(w)),
      '255,170,84',
      0.85 * Math.exp(-w * 0.55) + 0.12
    );
  }
  if (w < 0.2) kus(D, 'nebe_klid', N, null, 1 - sat(w / 0.2));
  /* živí v ranním oparu, ve správném poměru velikostí; po záblesku je pohltí tma */
  const zije = 1 - hl(sat((T - TMA) / 1.3));
  if (zije > 0) {
    opar(D, N, w > 0 ? '226,104,48' : '214,176,188', zije * (w > 0 ? 0.5 : 0.62));
    for (const [jm, u, v, vel, zrc, jde] of [
      ['tricer', D.tel ? 0.75 : 0.735, 0.133, D.tel ? 0.1 : 0.118, 1, -5],
      ['trex', D.tel ? 0.37 : 0.5, 0.142, D.tel ? 0.108 : 0.128, 0, 7],
    ])
      D.sil(jm, N.x(u) + Math.min(T, DOPAD) * jde, N.y(N.p.obzor + v), Math.min(H, W * 1.15) * vel, {
        b1: w > 0 ? '#160709' : '#221723',
        b2: w > 0 ? '#0a0304' : '#120b14',
        lem: [w > 0 ? '#ff9a50' : '#d9a894', zrc ? 1 : -1, 1.2, w > 0 ? 0.7 : 0.35],
        zrc: !!zrc,
        a: zije,
      });
    opar(D, { ...N, y: (v) => N.y(v + 0.075) }, w > 0 ? '150,56,26' : '150,120,140', zije * 0.2);
  }
  if (w <= 0) planetka(D, T, N);
  dest(D, w, sat((w - 0.45) / 0.8) * (1 - 0.86 * hl(sat((w - 2.4) / 2.6))));
  if (tma > 0) {
    g.globalAlpha = tma * (0.7 + 0.025 * Math.sin(T * 1.3) + 0.015 * Math.sin(T * 3.7));
    g.fillStyle = '#050204';
    g.fillRect(0, 0, W, H);
    g.globalAlpha = 1;
  }
  if (o.usvit) kus(D, 'nebe_klid', N, null, 0.46 * o.usvit);
  kus(D, 'kostra', K, null, kost);
  return { N, K, F, kost };
}
/* naše nit: běží po zemi, potom po ohořelém kmeni a skrz savce, který na něm sedí */
function nit(D, T, F, o = {}) {
  const { W, H } = D,
    [, v0, , v1] = F.p.savec.vyrez,
    y = F.y(mix(v0, v1, TLAPKY)) - H * 0.016,
    B = [];
  for (let x = -20; x <= W + 20; x += 24)
    B.push([x, y + Math.sin(x * 0.0062 + 1) * H * 0.006 + Math.sin(x * 0.017) * 2.5]);
  D.nit(B, -T, { do_: hl(sat((T - 0.2) / 1.5)), sila: 0.95 + 0.35 * (o.usvit || 0) });
}
/* ohořelý kmen v popředí a dýchající žár v jeho prasklinách */
function kmen(D, T, { F, kost }) {
  kus(D, 'kmen', F, F.p.kmen, kost);
  kus(D, 'zar', F, F.p.zar, kost * (0.35 + 0.22 * Math.sin(T * 1.7) + 0.12 * Math.sin(T * 4.1 + 1)), 'lighter');
}
function popel(D, T, a) {
  D.smeti(41, 60, T, {
    barva: '168,160,164',
    op: 'source-over',
    a: 0.3 * a,
    r0: 0.7,
    r1: 2.6,
    vx: -13,
    vy: 24,
    kyv: 16,
  });
  D.smeti(17, 26, T, { barva: '255,150,70', a: 0.8 * a, r0: 0.6, r1: 1.9, vx: 9, vy: -26, kyv: 22, y0: D.H * 0.3 });
}
/* pták na ocase T. rexe; ptáci mají vlastní nit, od naší se oddělila dávno, proto přilétá shora a naší se nedotkne */
function ptak(D, T, { K, kost }) {
  const e = hl(sat((T - PTAK) / 0.6)) * kost;
  if (e <= 0) return;
  const { W, g } = D,
    [u0, v0, u1, v1] = K.p.ptak,
    x = K.x((u0 + u1) / 2),
    v = (v1 - v0) * K.h,
    y = K.y(v1) - v * 0.24,
    /* na telefonu shora zprava, aby nešla přes název zastávky */
    P = D.krivka(
      [
        ...(D.tel
          ? [
              [W * 0.78, D.T - 70],
              [W * 0.63, mix(D.T, y, 0.42)],
              [x - v * 0.75, y - v * 0.75],
            ]
          : [
              [x - v * 4.6, D.T - 70],
              [x - v * 3.3, D.T + v * 0.3],
              [x - v * 1.3, y - v * 0.55],
            ]),
        [x, y],
        [x + v * 1.5, y - v * 0.35],
        [W + 40, y - v * 1.5],
      ],
      16
    );
  D.nit(P, -T, { do_: hl(sat((T - PTAK + 0.3) / 1.3)), sila: 0.5, a: 0.85, rych: 110, barva: '255,206,140' });
  D.svit(x, y - v * 0.3, v * 1.4, '255,214,160', 0.26 * e);
  const im = obr('p15_ptak' + (D.tel ? '_v' : ''));
  if (im) {
    /* skorec se na místě pohupuje v kolenou */
    const s = 1 - 0.06 * Math.max(0, Math.sin(T * 5.2)) * sat(Math.sin(T * 0.9) * 3);
    g.save();
    g.globalAlpha = e;
    g.translate(K.x(u0), K.y(v1));
    g.scale(1, s);
    g.drawImage(im, 0, -v, (u1 - u0) * K.w, v);
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.55 * e;
    g.drawImage(im, 0, -v, (u1 - u0) * K.w, v);
    g.restore();
  }
  D.napis('ptáci', x, K.y(v0) - (D.tel ? 8 : 10), D.tel ? 14 : 17, { zar: 'center', a: sat((T - PTAK - 0.5) / 0.6) });
}

/* název zastávky: na světlém nebi stačí levý okraj plynule ztmavit, tmavý obláček pod písmem by byl vidět */
function nazev(D, t, a) {
  const { W, H, g } = D;
  if (a > 0) {
    const gr = g.createLinearGradient(0, 0, W * (D.tel ? 1 : 0.5), 0);
    for (const [m, n] of [
      [0, 1],
      [0.35, 0.72],
      [0.7, 0.24],
      [1, 0],
    ])
      gr.addColorStop(m, `rgba(24,12,30,${0.5 * n * a * hl(sat(t / 0.7))})`);
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
  }
  D.zastavka('30. prosince', 'Dopad planetky', t, 0.75 * (1 - a));
}

export function krizeDopad(D, t) {
  konec = Math.max(5.6, t);
  const { W, H, g } = D,
    q = udoli(D, t);
  ptak(D, t, q);
  kmen(D, t, q);
  nit(D, t, q.F);
  popel(D, t, sat((t - DOPAD - 0.6) / 1.5));
  if (t > DOPAD) {
    g.globalAlpha = Math.min(1, (t - DOPAD) / 0.05) * Math.exp(-(t - DOPAD) * 3);
    g.fillStyle = '#fff3df';
    g.fillRect(0, 0, W, H);
    g.globalAlpha = 1;
  }
  D.vineta(0.42);
  nazev(D, t, 1 - sat((t - DOPAD) / 0.6));
}

/* druhá věta: „Tvůj předek, malý savec, přežije i tohle.“ */
export function krizeSavec(D, t) {
  const T = konec + t,
    g = D.g,
    zivot = hl(sat((t - 2.0) / 1.6)),
    q = udoli(D, T, { usvit: zivot, blize: hl(sat(t / 4.2)) }),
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
    zdvih =
      hl(sat((t - 1.45) / 0.8)) * (0.88 + 0.08 * Math.sin(t * 1.1)) +
      0.05 * Math.sin(t * 17) * sat(Math.sin(t * 1.3 - 0.6) * 3),
    snimek = (a) => {
      if (!im || !d || a <= 0) return;
      const [sx, sy, sw, sh, dx, dy] = d.r[Math.max(0, Math.min(n - 1, Math.round(zdvih * (n - 1))))],
        k = s / d.W;
      g.save();
      g.globalAlpha = a;
      g.translate(x, y1 + (1 - e) * v * 0.9);
      g.scale(1, 1 + 0.008 * Math.sin(t * 6.5));
      g.drawImage(im, sx, sy, sw, sh, dx * k, dy * k - v, sw * k, sh * k);
      if (zivot > 0) {
        /* svítání dopadne i na jeho kožíšek */
        g.globalCompositeOperation = 'lighter';
        g.globalAlpha = a * 0.55 * zivot;
        g.drawImage(im, sx, sy, sw, sh, dx * k, dy * k - v, sw * k, sh * k);
      }
      g.restore();
    };
  ptak(D, T, q);
  D.svit(x + s * 0.5, y1 - v * 0.42, v * 1.25, '156,242,200', (0.2 + 0.2 * zivot) * e);
  /* leze zpoza kmene; nahoře už stojí tlapkami před ním a nit prochází za ním */
  if (t < 1.75) snimek(sat((t - 0.35) / 0.2));
  kmen(D, T, q);
  nit(D, T, F, { usvit: zivot });
  snimek(sat((t - 1.35) / 0.35));
  popel(D, T, 1 - 0.5 * zivot);
  D.napis('tvůj předek', x + s * 1.03, F.y(mix(vyrez[1], vyrez[3], 0.6)), D.tel ? 15 : 18, { a: sat((t - 1.5) / 0.6) });
  D.vineta(0.42 - 0.12 * zivot);
  nazev(D, 99, 0);
}
