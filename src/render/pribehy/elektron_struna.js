// Soustava 200 – P17 Elektron není kulička: struna (F-ATO-09, 3.2). Kytara je vykreslená předem v Cycles bez struny A, tu kreslí
// aplikace mezi pražcem a kobylkou. Stojatá vlna na struně délky L: sin(nπx/L), kmitočet n · 110 Hz (kmit je zpomalený a zvětšený).
// Atom: elektron v kulovém stavu ns má podél poloměru vlnu u(r) = r·R(r) s n oblouky, pevný konec má v jádře a do dálky dozní;
// oblak kolem jádra je její druhá mocnina. Hladiny vodíku −13,6/n² jsou ve skutečném poměru, oblaky ve stejném měřítku.
import { dio } from './dio.js';
import { TAU, hl, sat, mix } from './bunka_kresba.js';
import { obr, prednacti, kryj } from './obrazky.js';
import { kresliOblak } from './oblak.js';
import { jadro } from './elektron_zeptej.js';
import { MODRA, kresliHladiny, kulicka, vyska } from './elektron_hladiny.js';
import I from '../../data/ilustrace.json';

const ZLATA = [255, 214, 150],
  TONY = ['110 Hz', '220 Hz', '330 Hz'],
  JAK = ['vcelku', 'na dvě poloviny', 'na tři třetiny'],
  KMIT = 1.15 /* kmitů za sekundu u nejnižšího tónu na obrazovce */,
  RMAX = [0, 6.5, 15, 27]; /* kam sahá vlna v atomu, v poloměrech a₀ */
/* vlna podél poloměru u(r) = r·R_n0(r), nejvyšší výchylka 1 */
const RAD = [
    null,
    (r) => r * Math.exp(-r),
    (r) => r * (1 - r / 2) * Math.exp(-r / 2),
    (r) => r * (1 - (2 * r) / 3 + (2 * r * r) / 27) * Math.exp(-r / 3),
  ],
  RADM = RAD.map((f) => {
    let m = 0;
    if (f) for (let r = 0; r < 30; r += 0.05) m = Math.max(m, Math.abs(f(r)));
    return m;
  }),
  STAV = [0, 1, '2s', '3s'];
export const vlnaAtomu = (n, r) => RAD[n](r) / RADM[n];

export function createStruna(K) {
  const D = dio(K),
    g = K.g;
  const st = { f: '', n: 1, t0: -1e9, brnk: 0, tuk: null, tukn: 0, zvuk: null, od: 0, z: 'kytara', posl: 0 };
  const V = (jm) => (D.tel ? jm + '_v' : jm);
  prednacti(V('p17_struna'));
  const zahraj = (n, now = performance.now()) => {
    st.n = n;
    st.t0 = now;
    if (st.zvuk) st.zvuk(n);
  };
  return {
    volna: () => st.f === 'hra',
    klik() {
      if (st.f !== 'hra') return true;
      st.brnk++;
      zahraj(((st.brnk - 1) % 3) + 1);
      if (st.tuk) st.tuk(++st.tukn, st.n);
      return true;
    },
    naTap: (f) => ((st.tuk = f), (st.tukn = 0)),
    naZvuk: (f) => (st.zvuk = f),
    dohraj: () => zahraj(1),
    stav: () => ({ faze: st.f, n: st.n, brnknuti: st.brnk }),
    stitek: (f) =>
      f === '1' || f === 'hra' || f === 'tri' || f === 'pul'
        ? 'ilustrace, kmit je zpomalený a zvětšený'
        : 'ilustrace podle výpočtu, jádro zvětšené',
    faze(f, rychle) {
      st.f = f;
      if (f === '1') ((st.brnk = 0), (st.t0 = -1e9));
      if (f === 'hra') st.brnk = 0;
      if (rychle && f === 'hra') ((st.n = 1), (st.t0 = performance.now() - 300));
    },
    draw(t, f, tf) {
      const now = performance.now();
      g.fillStyle = '#05060a';
      g.fillRect(0, 0, D.W, D.H);
      const kyt =
        f === '1' || f === 'hra'
          ? 1
          : f === 'tri'
            ? 1 - 0.93 * hl(sat(tf / 1.2))
            : f === 'pul'
              ? 0.07
              : f === 'atom'
                ? 0.07 * (1 - hl(sat(tf / 0.8)))
                : 0;
      const S = kytara(kyt, f === '1' ? tf : 9);
      if (f === '1' || f === 'hra') naKytare(t, f, tf, now, S);
      else if (f === 'tri' || f === 'pul') tri(t, f, tf, S);
      else atomy(t, f, tf);
      D.vineta(0.32);
    },
  };

  /* kytara; vrací konce struny [pražec, kobylka] na obrazovce */
  function kytara(a, tf) {
    const jm = V('p17_struna'),
      im = obr(jm),
      d = I[jm],
      y0 = D.H * 0.09,
      vh = D.H * 0.82;
    if (!im || !d) return null;
    g.globalAlpha = a;
    const P = kryj(g, im, 0, y0, D.W, vh, 0.5, D.tel ? 0.49 : 0.45, 1.0 + 0.035 * hl(sat(tf / 7)));
    g.globalAlpha = 1;
    return [
      [P.x(d.prazec[0]), P.y(d.prazec[1])],
      [P.x(d.kobylka[0]), P.y(d.kobylka[1])],
    ];
  }
  /* rozkmitaná struna: měkká stopa celého kmitu a nad ní struna v tomto okamžiku; vych(s) = tvar 0–1, dela(s, w) = bod na obrazovce */
  function kmitej(vych, bod, faz, A, b, sila = 1, a = 1, N = 120) {
    const c = b.join(','),
      cesta = (k) => {
        g.beginPath();
        for (let i = 0; i <= N; i++) {
          const s = i / N,
            [x, y] = bod(s, vych(s) * A * k);
          i ? g.lineTo(x, y) : g.moveTo(x, y);
        }
      };
    g.save();
    g.lineCap = g.lineJoin = 'round';
    g.globalCompositeOperation = 'lighter';
    if (A > 0.6) {
      g.lineWidth = 1.6 * sila;
      for (let k = 0; k < 15; k++) {
        const u = Math.cos((k / 14) * Math.PI); /* u krajní polohy je struna nejdéle */
        g.strokeStyle = `rgba(${c},${(0.13 * a).toFixed(3)})`;
        cesta(u);
        g.stroke();
      }
    }
    cesta(Math.cos(faz));
    for (const [w, al] of [
      [11, 0.12],
      [5, 0.28],
      [2.4, 1],
    ]) {
      g.lineWidth = w * sila;
      g.strokeStyle = `rgba(${c},${(al * a).toFixed(3)})`;
      g.stroke();
    }
    g.restore();
  }
  function usecka([ax, ay], [bx, by]) {
    const dx = bx - ax,
      dy = by - ay,
      n = Math.hypot(dx, dy) || 1;
    return (s, w) => [ax + dx * s + (dy / n) * w, ay + dy * s - (dx / n) * w];
  }
  function naKytare(t, f, tf, now, S) {
    if (!S) return;
    const bod = usecka(...S),
      s = (now - st.t0) / 1000,
      n = st.n,
      A =
        (D.tel ? D.W * 0.17 : D.H * 0.105) * Math.exp(-s * 0.42) * sat(s * 30) * (n === 1 ? 1 : n === 2 ? 0.86 : 0.74);
    kmitej((u) => Math.sin(n * Math.PI * u), bod, s * TAU * KMIT * n, A, ZLATA, D.tel ? 0.9 : 1.15);
    /* pevné konce */
    const z = f === '1' ? hl(sat((tf - 2.2) / 0.8)) : 1;
    for (const p of S) D.svit(p[0], p[1], 15, '255,226,170', 0.7 * z * (0.8 + 0.2 * Math.sin(t * 3)));
    if (f === '1') {
      const vel = D.tel ? 14 : 16;
      if (D.tel) {
        D.stitek('pevný konec', S[0][0], S[0][1], S[0][0] + 44, S[0][1] + 30, z, vel);
        D.stitek('pevný konec', S[1][0], S[1][1], S[1][0] + 44, S[1][1] - 34, z, vel);
      } else {
        D.stitek('pevný konec', S[0][0], S[0][1], S[0][0] + 46, S[0][1] - 66, z, vel);
        D.stitek('pevný konec', S[1][0], S[1][1], S[1][0] - 60, S[1][1] - 74, z, vel);
      }
      return;
    }
    if (!st.brnk && s > 60) {
      const [x, y] = bod(0.5, 0);
      D.popis(
        'klepni na strunu',
        x + (D.tel ? 0 : 0),
        D.tel ? y - 90 : y + 86,
        D.tel ? 14 : 16,
        hl(sat((tf - 0.4) / 0.6)) * (0.8 + 0.2 * Math.sin(t * 3))
      );
      return;
    }
    /* uzly a název kmitu */
    const a = sat(s * 4) * sat((6.5 - s) / 1.5);
    for (let i = 1; i < n; i++) {
      const [x, y] = bod(i / n, 0);
      D.svit(x, y, 13, '255,240,210', 0.9 * a);
    }
    const [x, y] = D.tel ? [D.W / 2, D.H * 0.84] : [D.W / 2, D.H * 0.815];
    D.popis(`kmitá ${JAK[n - 1]}`, x, y, D.tel ? 16 : 19, a);
  }

  /* ---------- tři kmity pod sebou a jeden nemožný ---------- */
  function radky(f, tf) {
    const T = D.H * 0.09,
      v = D.H * 0.82,
      p = f === 'pul' ? hl(sat(tf / 0.9)) : 0,
      x0 = D.tel ? D.W * 0.1 : D.W * 0.27,
      x1 = D.tel ? D.W * 0.9 : D.W * 0.76,
      /* na telefonu níž, ať „110 Hz“ nepíše přes štítek „ilustrace“ */
      Y = D.tel
        ? [mix(0.24, 0.205, p), mix(0.51, 0.405, p), mix(0.78, 0.605, p), 0.835]
        : [mix(0.24, 0.16, p), mix(0.51, 0.37, p), mix(0.78, 0.58, p), 0.82];
    return { x0, x1, Y: Y.map((u) => T + v * u), A: v * mix(0.085, 0.062, p) * (D.tel ? 0.82 : 1), p };
  }
  function sloupek(x, y, v, a) {
    const q = g.createLinearGradient(x - 5, 0, x + 5, 0);
    q.addColorStop(0, '#6b4a22');
    q.addColorStop(0.4, '#e6bd77');
    q.addColorStop(1, '#5a3c1a');
    g.globalAlpha = a;
    g.fillStyle = q;
    g.beginPath();
    g.roundRect(x - 4.5, y - v / 2, 9, v, 3);
    g.fill();
    g.globalAlpha = 1;
  }
  function tri(t, f, tf, S) {
    const G = radky(f, tf),
      u = f === 'tri' ? hl(sat(tf / 1.3)) : 1,
      vel = D.tel ? 14 : 18;
    for (let i = 0; i < 3; i++) {
      const n = i + 1,
        A = [G.x0, G.Y[i]],
        B = [G.x1, G.Y[i]],
        P = S ? S.map((q, j) => [0, 1].map((k) => mix(q[k], [A, B][j][k], u))) : [A, B],
        z = i ? sat(u * 1.6) : 1,
        kr = f === 'pul' ? mix(1, 0.42, G.p) : 1;
      if (z <= 0) continue;
      for (const q of P) sloupek(q[0], q[1], G.A * 2.3, u * kr);
      kmitej(
        (s) => Math.sin(n * Math.PI * s),
        usecka(...P),
        t * TAU * KMIT * n * 0.62,
        G.A * (0.55 + 0.45 * u),
        ZLATA,
        1,
        z * kr
      );
      for (let k = 1; k < n; k++)
        D.svit(mix(P[0][0], P[1][0], k / n), mix(P[0][1], P[1][1], k / n), 11, '255,240,210', 0.8 * u * kr);
      const a = hl(sat((tf - 0.9 - i * 0.55) / 0.6)) * kr * (f === 'pul' ? 1 : 1),
        aa = f === 'pul' ? kr : a;
      if (D.tel) {
        D.napis(JAK[i], G.x0, G.Y[i] - G.A * 1.5 - 12, vel, { a: aa });
        D.napis(TONY[i], G.x1, G.Y[i] - G.A * 1.5 - 12, vel, { a: aa * 0.8, zar: 'right' });
      } else {
        D.napis(JAK[i], G.x0 - 26, G.Y[i], vel, { a: aa, zar: 'right' });
        D.napis(TONY[i], G.x1 + 26, G.Y[i], vel, { a: aa * 0.8 });
      }
    }
    if (f === 'pul') nemozna(t, tf, G, vel);
  }
  /* dva a půl oblouku: na pravém konci vychází výchylka, kde musí být klid; vlna se o pevný konec rozbije */
  function nemozna(t, tf, G, vel) {
    const s = tf - 0.9;
    if (s <= 0) return;
    const c = (s % 4.2) / 4.2,
      zit = sat(c / 0.08) * (1 - hl(sat((c - 0.3) / 0.34))) /* 1 = vlna ještě drží tvar */,
      y = G.Y[3],
      bod = usecka([G.x0, y], [G.x1, y]),
      chv = sat((c - 0.26) / 0.1) * zit,
      a = hl(sat(s / 0.5));
    sloupek(G.x0, y, G.A * 2.3, a);
    sloupek(G.x1, y, G.A * 2.3, a);
    const faz = t * TAU * KMIT * 2.5 * 0.62,
      zlom = 0.975;
    kmitej(
      (q) =>
        (Math.sin(2.5 * Math.PI * q) * (q > zlom ? (1 - q) / (1 - zlom) : 1) +
          chv * 0.5 * Math.sin(q * 71 + t * 43) * Math.sin(Math.PI * q)) *
        zit,
      bod,
      faz,
      G.A,
      [255, mix(150, 214, 1 - zit), mix(120, 150, 1 - zit)],
      1,
      a,
      160
    );
    const naraz = zit * a * (0.6 + 0.4 * Math.abs(Math.cos(faz)));
    D.svit(G.x1, y, 46, '255,86,56', 0.8 * naraz);
    g.globalAlpha = 0.85 * a * zit;
    g.strokeStyle = '#ff8a6c';
    g.lineWidth = 2.4;
    const r = 8,
      kx = G.x1 + (D.tel ? 0 : 24),
      ky = y - (D.tel ? G.A * 1.4 + 6 : 0);
    g.beginPath();
    g.moveTo(kx - r, ky - r);
    g.lineTo(kx + r, ky + r);
    g.moveTo(kx + r, ky - r);
    g.lineTo(kx - r, ky + r);
    g.stroke();
    g.globalAlpha = 1;
    if (D.tel) D.napis('na dvě a půl: nevejde se', G.x0, y - G.A * 1.5 - 12, vel, { a, barva: '#ffc9b8' });
    else D.napis('na dvě a půl', G.x0 - 26, y, vel, { a, zar: 'right', barva: '#ffc9b8' });
  }

  /* ---------- z vln slupky kolem jádra a hladiny ---------- */
  function rozloz(p) {
    /* středy tří atomů a měřítko (bodů na a₀): p = 0 přes celý obraz, 1 = místo pro hladiny */
    const T = D.H * 0.09,
      v = D.H * 0.82;
    if (D.tel) {
      const k0 = Math.min(D.W / 57, v / 92),
        k1 = D.W / 92;
      return [
        [mix(D.W * 0.5, D.W * 0.12, p), mix(T + v * 0.075, T + v * 0.2, p)],
        [mix(D.W * 0.5, D.W * 0.31, p), mix(T + v * 0.27, T + v * 0.2, p)],
        [mix(D.W * 0.5, D.W * 0.69, p), mix(T + v * 0.68, T + v * 0.2, p)],
      ].map((q) => [...q, mix(k0, k1, p)]);
    }
    const k0 = Math.min((D.W * 0.92) / 86, v / 50),
      k1 = Math.min((D.W * 0.53) / 86, v / 50),
      k = mix(k0, k1, p),
      x0 = mix((D.W - k0 * 84) / 2, D.W * 0.05, p),
      y = T + v * mix(0.5, 0.47, p);
    return [
      [x0 + k * 4, y, k],
      [x0 + k * 21, y, k],
      [x0 + k * 59, y, k],
    ];
  }
  function atomy(t, f, tf) {
    const p = f === 'atom' ? 0 : f === 'hladiny' ? hl(sat(tf / 1.4)) : 1,
      A = rozloz(p),
      G = radky('pul', 9),
      u = f === 'atom' ? hl(sat((tf - 0.15) / 1.9)) : 1,
      obl = f === 'atom' ? hl(sat((tf - 1.7) / 1.8)) : 1,
      barva = ZLATA.map((c, i) => mix(c, MODRA[i], u)),
      vln = f === 'atom' ? 1 : mix(1, 0.4, p);
    A.forEach(([x, y, k], i) => {
      const n = i + 1,
        faz = t * TAU * KMIT * 0.55,
        rm = RMAX[n];
      kresliOblak(g, 'modry', x, y, k, t, 0.95 * obl, 1, STAV[n]);
      const odk = usecka([G.x0, G.Y[i]], [G.x1, G.Y[i]]),
        vys = mix(G.A, Math.max(9, Math.min(k * (n === 1 ? 2.6 : 3.4), D.H * 0.07)), u);
      kmitej(
        (s) => mix(Math.sin(n * Math.PI * s), vlnaAtomu(n, s * rm), u),
        (s, w) => {
          const [ax, ay] = odk(s, w);
          return [mix(ax, x + s * rm * k, u), mix(ay, y - w, u)];
        },
        faz,
        vys,
        barva.map(Math.round),
        mix(1, 0.85, u),
        vln
      );
      jadro(D, x, y, D.tel ? 2.6 : 3.4, u, t);
      const c = hl(sat((tf - 2.6 - i * 0.35) / 0.6)),
        a = f === 'atom' ? c : 1,
        r = [0, 3.6, 10.5, 23][n] * k;
      if (f !== 'atom') D.titul(String(n), x, y + r + (D.tel ? 14 : 20), D.tel ? 19 : 26, { a: a * p, zar: 'center' });
      else if (D.tel) D.napis(['1 oblouk', '2 oblouky', '3 oblouky'][i], 16, y, 14, { a: a * 0.9 });
      else
        D.napis(['1 oblouk', '2 oblouky', '3 oblouky'][i], x, Math.min(y + r + 16, D.H * 0.885), 16, {
          a: a * 0.9,
          zar: 'center',
        });
    });
    if (f !== 'atom') hladiny(t, f, tf);
  }
  function hladiny(t, f, tf) {
    const T = D.H * 0.09,
      v = D.H * 0.82,
      x0 = D.tel ? D.W * 0.2 : D.W * 0.685,
      x1 = D.tel ? D.W * 0.82 : D.W * 0.89,
      yd = T + v * (D.tel ? 0.9 : 0.86),
      yh = T + v * (D.tel ? 0.44 : 0.12),
      M = { x0, x1, yd, yh },
      Y = (n) => vyska(M, n),
      uv = (d, dl = 0.7) => (f === 'hladiny' ? hl(sat((tf - d) / dl)) : 1);
    kresliHladiny(D, g, M, (n) => uv(n <= 3 ? 1.5 + n * 0.55 : 3.6, 0.6), uv(1.2));
    const nic = f === 'nic' ? hl(sat((tf - 0.2) / 0.7)) : f === 'dno' ? 1 : 0,
      vel = D.tel ? 13 : 15,
      cx = (x0 + x1) / 2;
    if (nic > 0) {
      D.napis('nic', cx, (Y(1) + Y(2)) / 2, vel * 1.15, { a: nic * 0.85, zar: 'center' });
      const pod = f === 'nic' ? hl(sat((tf - 1.9) / 0.7)) : 1;
      D.napis('nic', cx, Math.min(yd + (D.tel ? 22 : 30), T + v - 12), vel * 1.15, { a: pod * 0.85, zar: 'center' });
    }
    if (f === 'dno') {
      /* elektron leží na nejnižší hladině; zkusí spadnout, ale není kam */
      const c = ((tf - 0.5) % 2.6) / 2.6,
        sk = tf > 0.5 && c < 0.45 ? Math.abs(Math.sin((c / 0.45) * TAU)) * (1 - c / 0.45) * 15 : 0,
        a = hl(sat(tf / 0.5)),
        y = Y(1) - 8 - sk;
      kulicka(D, cx, y, a);
    }
  }
}
