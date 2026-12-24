// Soustava 200 – P02 Slunce o půlnoci (3.2): cesta neutrina Zemí (F-NEU-02) a Slunce v neutrinech (F-NEU-03).
// Řez Zemí poledníkem 15° v. d. (vlastní model, vrstvy ve skutečných poloměrech, PREM 1981): o půlnoci v něm leží pozorovatel,
// střed Země i Slunce. Neutrino vletí v Tichém oceánu, projde pláštěm, vnějším jádrem a znovu pláštěm. Dvě tmavá místa u dna
// pláště jsou skutečné rozlehlé oblasti (Garnero a McNamara 2008). Slunce: snímek sondy NASA/SDO, 23. 12. 2026.
import { dio } from './dio.js';
import { obr } from './obrazky.js';
import { srazkaPas, PAS_POMER, PAS_ZEME } from './srazka_pas.js';
import { planeta } from './cesta_spol.js';
import ILU from '../../data/ilustrace.json';
import { hl, sat, mix, rng, TAU } from './bunka_kresba.js';

const J = ILU.p02_rez,
  R_SL = 0.4004; /* poloměr Slunce na snímku SDO (podíl šířky) */
/* body cesty na desce podle podílu dráhy: −1,4 (ještě ve vesmíru) až 1 (ty) */
const CESTA = [
  [-1.4, J['c-140']],
  [-0.7, J['c-70']],
  [-0.3, J['c-30']],
  [0, J.c0],
  [0.165, J.c16],
  [0.3307, J.c33],
  [0.5, J.c50],
  [0.6693, J.c67],
  [0.835, J.c84],
  [1, J.c100],
  [1.12, J.c112],
];
const naCeste = (u) => {
  let i = 1;
  while (i < CESTA.length - 1 && CESTA[i][0] < u) i++;
  const [a, A] = CESTA[i - 1],
    [b, B] = CESTA[i],
    k = (u - a) / (b - a);
  return [mix(A[0], B[0], k), mix(A[1], B[1], k)];
};

export function createZemeRez(K) {
  const D = dio(K);
  let q = null; /* převod bodu desky na plátno v tomto snímku */
  const vesmir = (t, teplo = 0.5) => {
    D.vrstva('p02vesmir', 0.05, (x, w, h) => {
      D.spad(x, [
        [0, '#050a19'],
        [0.6, '#03060f'],
        [1, '#02030a'],
      ]);
      const r = rng(41);
      for (let i = 0; i < 520; i++) {
        const v = r() ** 6;
        x.globalAlpha = 0.18 + 0.7 * r() * (0.35 + v);
        x.fillStyle = ['#ffffff', '#dbe8ff', '#ffe9cf'][(r() * 3) | 0];
        x.beginPath();
        x.arc(r() * w * 1.1 - w * 0.05, r() * h, 0.5 + 1.3 * v, 0, TAU);
        x.fill();
      }
      x.globalAlpha = 1;
    });
    if (teplo > 0) D.svit(D.W * 0.86, D.H * 1.02, D.W * 0.5, '255,190,110', 0.34 * teplo);
  };
  /* Země v řezu; z = zvětšení kolem bodu desky f, který stojí na místě s obrazu */
  function zeme(t, z, f, s, a = 1) {
    const im = obr('p02_rez'),
      v = (D.tel ? Math.min(D.W * 1.16, D.H * 0.62) : D.H * 0.87) * z,
      x0 = s[0] - f[0] * v,
      y0 = s[1] - f[1] * v;
    q = { x: (u) => x0 + u * v, y: (w) => y0 + w * v, m: v };
    if (!im) return q;
    const g = D.g;
    D.svit(q.x(J.stred[0] - 0.02), q.y(J.stred[1] - 0.02), v * 0.58, '96,150,255', 0.17 * a);
    g.globalAlpha = a;
    g.drawImage(im, x0, y0, v, v);
    g.globalAlpha = 1;
    D.svit(q.x(J.stred[0]), q.y(J.stred[1]), v * (0.21 + 0.006 * Math.sin(t * 1.3)), '255,150,60', 0.16 * a);
    return q;
  }
  const stred = () => (D.tel ? [D.W * 0.47, D.H * 0.43] : [D.W * 0.5, D.H * 0.51]);
  const usek = (a, b, n = 18) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const [u, v] = naCeste(mix(a, b, i / n));
      return [q.x(u), q.y(v)];
    });
  /* rovnoběžné stopy neutrin ze Slunce; pruh = šířka svazku na desce */
  function svazek(t, n, a, barvy) {
    const g = D.g,
      r = rng(5),
      [x0, y0] = naCeste(-1.4),
      [x1, y1] = naCeste(1.12),
      dl = Math.hypot(x1 - x0, y1 - y0),
      [kx, ky] = [-(y1 - y0) / dl, (x1 - x0) / dl];
    g.globalCompositeOperation = 'lighter';
    g.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const o = (r() - 0.5) * 1.5,
        u = (r() + t * (0.1 + 0.06 * r())) % 1,
        d = 0.05 + 0.05 * r(),
        j = a * (0.25 + 0.75 * r()) * sat(u / 0.1) * sat((1 - u) / 0.1),
        A = [q.x(mix(x0, x1, u) + kx * o), q.y(mix(y0, y1, u) + ky * o)],
        B = [q.x(mix(x0, x1, u + d) + kx * o), q.y(mix(y0, y1, u + d) + ky * o)],
        c = barvy ? barvy(i, u + d) : '150,205,255',
        gr = g.createLinearGradient(A[0], A[1], B[0], B[1]);
      gr.addColorStop(0, `rgba(${c},0)`);
      gr.addColorStop(1, `rgba(${c},${(0.75 * j).toFixed(3)})`);
      g.strokeStyle = gr;
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(A[0], A[1]);
      g.lineTo(B[0], B[1]);
      g.stroke();
      D.svit(B[0], B[1], 5, c, 0.9 * j);
    }
    g.globalCompositeOperation = 'source-over';
  }
  function drahaNeutrina(t, od, po, a = 1) {
    if (po <= od) return;
    D.nit(usek(od, po, 26), t, { a, barva: '150,208,255', sila: 1.05, rych: 260 });
    const [u, v] = naCeste(po);
    D.svit(q.x(u), q.y(v), 26, '220,240,255', a);
  }
  const ja = (t, a) => {
    const x = q.x(J.ty[0]),
      y = q.y(J.ty[1]);
    D.svit(x, y, 22 + 5 * Math.sin(t * 3), '255,232,170', 0.95 * a);
    D.K.kruh(x, y, 4.2, `rgba(255,250,232,${a})`);
  };
  /* tmavá místa u dna pláště: obrys rozsvítí maska vytažená z desky */
  function mista(t, a) {
    const im = obr('p02_rez_mista'),
      g = D.g;
    if (!im || a <= 0) return;
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = a * (0.72 + 0.28 * Math.sin(t * 2.4));
    g.drawImage(im, q.x(0), q.y(0), q.m, q.m);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  }
  const popMista = (a, v) => {
    const s = D.tel ? 14 : 18;
    D.stitek(
      'pod Afrikou',
      q.x(J.afrika[0]),
      q.y(J.afrika[1]),
      q.x(J.afrika[0]) + (D.tel ? 40 : 190),
      q.y(J.afrika[1]) - (D.tel ? 96 : 60),
      a,
      s
    );
    D.stitek(
      'pod Tichým oceánem',
      q.x(J.pacifik[0]),
      q.y(J.pacifik[1]),
      q.x(J.pacifik[0]) - (D.tel ? 30 : 210),
      q.y(J.pacifik[1]) + (D.tel ? 110 : 40),
      a - 0.3 * v,
      s
    );
  };
  /* Slunce: snímek SDO, který zprůhlední a nechá svítit jen střed */
  function slunce(t, x, y, R, foto, jadro, r) {
    const im = obr('p02_slunce'),
      g = D.g,
      v = R / R_SL;
    if (im && foto > 0) {
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = foto;
      g.drawImage(im, x - v / 2, y - v / 2, v, v);
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over';
    }
    if (jadro <= 0) return;
    g.strokeStyle = `rgba(255,206,130,${0.34 * jadro})`;
    g.lineWidth = 1.2;
    g.setLineDash([3, 7]);
    g.beginPath();
    g.arc(x, y, R, 0, TAU);
    g.stroke();
    g.setLineDash([]);
    const d = 1 + 0.02 * Math.sin(t * 2.1);
    D.svit(x, y, R * r * 3.4 * d, '92,160,255', 0.75 * jadro);
    D.svit(x, y, R * r * 1.7 * d, '190,226,255', jadro);
    D.svit(x, y, R * r * 0.8 * d, '255,255,255', jadro);
  }
  /* neutrina letící ze středu Slunce všemi směry; sila 0 = slabá (mnoho drobných), 1 = jen silná */
  function zeStredu(t, x, y, R, n, sila, a) {
    const r = rng(23),
      g = D.g,
      M = Math.hypot(D.W, D.H) * 0.6;
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const f = r() * TAU,
        s0 = r() ** 0.5 * R * (sila ? 0.04 : 0.17),
        u = (r() + t * (0.13 + 0.05 * r())) % 1,
        d = s0 + u * M,
        X = x + Math.cos(f) * d,
        Y = y + Math.sin(f) * d,
        j = a * sat(u / 0.05) * (1 - u) ** 0.6 * (0.4 + 0.6 * r());
      if (sila) {
        g.strokeStyle = `rgba(150,210,255,${0.5 * j})`;
        g.lineWidth = 2.4;
        g.beginPath();
        g.moveTo(X - Math.cos(f) * 46, Y - Math.sin(f) * 46);
        g.lineTo(X, Y);
        g.stroke();
        D.svit(X, Y, 17, '226,244,255', j);
      } else D.svit(X, Y, 5.4, '122,168,230', 0.62 * j);
    }
    g.globalCompositeOperation = 'source-over';
  }
  return {
    draw(t, f, tf) {
      const s = stred(),
        st = J.stred,
        g = D.g;
      if (f === 'srazka') {
        /* pohyb ze simulace; potom Měsíc složený z trosek a za ním Země, která ještě žhne */
        const u = hl(sat((tf - 3.1) / 1.2)),
          v = Math.min(D.W * (D.tel ? 1.75 : 0.98), (D.B - D.T) * 2.02),
          x0 = D.W / 2 - v * (D.tel ? mix(0.47, 0.53, sat(tf / 4)) : 0.5),
          y0 = (D.T + D.B) / 2 - (v / PAS_POMER) * 0.52;
        g.globalAlpha = 1;
        g.fillStyle = '#05040a';
        g.fillRect(0, 0, D.W, D.H);
        vesmir(t, 0.6);
        if (u < 1) srazkaPas(D, (tf - 0.7) * 1.5, x0, y0, v, 1 - u);
        if (u > 0) {
          const [kx, ky, kr] = PAS_ZEME.do,
            X = x0 + kx * v,
            Y = y0 + (ky * v) / PAS_POMER,
            r = Math.min((D.B - D.T) * 0.31, D.W * 0.36) * (1 + 0.006 * tf);
          D.svit(X, Y, kr * v * 2.6, '255,120,50', 0.6 * u);
          planeta(D, 'p15_lava', X, Y, kr * v * mix(1.18, 1, u), u, t * 0.03);
          D.svit(D.W * (D.tel ? 0.42 : 0.36), (D.T + D.B) / 2 + D.H * 0.03, r * 1.5, '255,214,190', 0.16 * u);
          planeta(D, 'p15_mesic', D.W * (D.tel ? 0.42 : 0.36), (D.T + D.B) / 2 + D.H * 0.03, r, u, 0.1);
          g.globalAlpha = 1;
        }
        D.popis(
          u > 0.5 ? 'z trosek se složil Měsíc' : 'srážka mladé Země s cizí planetou',
          D.W / 2,
          D.B + 4,
          D.tel ? 13.5 : 17,
          hl(sat(tf - 0.6))
        );
        return D.vineta(0.4);
      }
      if (f === 'pohled' || f === 'spojeni' || f === 'silna') {
        /* od Země po paprsku ke Slunci */
        const u = f === 'pohled' ? hl(sat(tf / 2.7)) : 1,
          X = mix(D.W * 1.06, D.W * 0.5, u),
          Y = mix(D.H * 1.16, D.H * 0.49, u),
          R = mix(0.05, D.tel ? 0.46 : 0.36, u ** 1.7) * Math.min(D.W, D.H),
          pr = f === 'pohled' ? hl(sat((tf - 2.9) / 1.5)) : 1,
          si = f === 'silna' ? hl(sat((tf - 0.3) / 1.8)) : 0;
        vesmir(t, 0.5 * (1 - u));
        if (u < 1) zeme(t, mix(1, 0.05, u ** 0.6), st, [mix(s[0], D.W * 0.13, u), mix(s[1], D.H * 0.2, u)], 1 - u ** 3);
        if (f !== 'pohled')
          zeStredu(t, X, Y, R, D.tel ? 240 : 420, 0, (f === 'spojeni' ? hl(sat(tf / 1.4)) : 1) * mix(1, 0.2, si));
        slunce(t, X, Y, R, mix(1, 0.13, pr), pr, mix(0.2, 0.075, si));
        if (si > 0) zeStredu(t, X, Y, R, 9, 1, si);
        D.vineta(0.35);
        const v = D.tel ? 14.5 : 18,
          k = R * 0.72;
        if (f === 'pohled') {
          D.popis(
            'snímek sondy SDO, dnešní světlo',
            X,
            Y + R * 1.22,
            D.tel ? 12.5 : 15,
            hl(sat((tf - 1.6) / 0.6)) * (1 - pr)
          );
          D.stitek('odtud letí neutrina', X, Y, X + k * (D.tel ? 0.7 : 1.7), Y - k * 1.1, sat((tf - 4) / 0.7), v);
        }
        if (f === 'spojeni') {
          D.zastavka('v samém středu', 'Tady se spojují jádra', tf);
          D.popis('většina má málo energie', X, D.B + 2, v, hl(sat((tf - 4.4) / 0.7)));
        }
        if (f === 'silna') {
          D.titul('1 z 12 000', D.tel ? D.W / 2 : D.W * 0.8, D.tel ? D.T + 78 : D.H * 0.4, D.tel ? 32 : 50, {
            zar: 'center',
            a: hl(sat((tf - 2.3) / 0.7)),
          });
          D.napis('silné neutrino', D.tel ? D.W / 2 : D.W * 0.8, D.tel ? D.T + 108 : D.H * 0.4 + 42, D.tel ? 14 : 17, {
            zar: 'center',
            barva: '#cfe4ff',
            a: hl(sat((tf - 2.7) / 0.7)),
          });
        }
        return;
      }
      /* Země v řezu */
      const od = f === 'pruhledna' ? hl(sat((tf - 0.2) / 3.4)) : 1,
        z = mix(3.6, f === 'mista' || f === 'mista2' ? 1 + 0.05 * hl(sat(tf / 2.5)) : 1, od ** 0.8),
        fk = [mix(J.ty[0], st[0], od), mix(J.ty[1] + 0.03, st[1], od)];
      vesmir(t, 0.6 * od);
      zeme(t, z, fk, [mix(D.W / 2, s[0], od), mix(D.H * 0.5, s[1], od)], sat(tf / 0.5 + (f === 'pruhledna' ? 0 : 1)));
      const v = D.tel ? 14 : 18;
      if (f === 'pruhledna') {
        ja(t, hl(sat(tf / 0.6)));
        D.stitek('ty', q.x(J.ty[0]), q.y(J.ty[1]), q.x(J.ty[0]) + 46, q.y(J.ty[1]) - 6, sat((tf - 2.6) / 0.6), v);
      }
      if (f === 'cesta') {
        svazek(t, D.tel ? 40 : 74, hl(sat(tf / 1.4)) * 0.75);
        const po = tf < 4.9 ? mix(-1.4, 0, hl(sat((tf - 0.4) / 2.6))) : mix(0, 1, sat((tf - 4.9) / 5.5));
        drahaNeutrina(t, -1.4, po);
        ja(t, 1);
        const L = [
          ['Tichý oceán', 'c0', 2.6, 1, 0.1],
          ['kamenný plášť', 'c16', 5.6, 1, 0.02],
          ['tekuté železo', 'c50', 7.0, 1, -0.12],
          ['znovu plášť', 'c84', 9.0, 1, -0.05],
          ['ty', 'ty', 10.3, -1, 0.01],
        ];
        for (const [tx, b, kdy, sm, dy] of L) {
          const [a, c] = J[b],
            dx = D.tel ? (sm > 0 ? 30 : 60) : tx === 'ty' ? 70 : 170;
          D.stitek(
            tx,
            q.x(a),
            q.y(c),
            D.tel && sm > 0 ? Math.min(D.W - 120, q.x(a) + dx) : q.x(a) + sm * dx,
            q.y(c) + dy * q.m * (D.tel ? 0.7 : 1),
            sat((tf - kdy) / 0.6),
            v
          );
        }
        D.napis('od Slunce', q.x(J['c-30'][0]) + (D.tel ? -78 : 22), Math.min(D.B + 10, q.y(J['c-30'][1]) + 34), v, {
          a: hl(sat((tf - 0.9) / 0.6)) * (1 - 0.6 * sat((tf - 5) / 1)),
          barva: '#ffe1ac',
        });
      }
      if (f === 'cas') {
        svazek(t, D.tel ? 40 : 74, 0.55);
        /* skutečná rychlost: celá cesta blikne najednou */
        const c = (tf % 1.5) / 1.5;
        drahaNeutrina(t, -1.4, 1, 0.42 + 0.58 * Math.exp(-c * 5));
        ja(t, 1);
        const x = D.tel ? D.W * 0.5 : D.W * 0.055,
          y = D.tel ? D.H * 0.735 : D.H * 0.4,
          zar = D.tel ? 'center' : 'left',
          V = D.tel ? 30 : Math.min(44, D.W * 0.032),
          a1 = hl(sat((tf - 0.3) / 0.7)),
          a2 = hl(sat((tf - 3.6) / 0.7));
        D.napis('CESTA SKRZ ZEMI', x, y - V * 0.86, D.tel ? 11 : 13, { zar, a: a1, prost: 1.6, barva: '#b6f5d6' });
        D.titul('11 000 km', x, y, V, { zar, a: a1 });
        D.napis('NEUTRINU TRVÁ', x, y + V * 1.24, D.tel ? 11 : 13, { zar, a: a2, prost: 1.6, barva: '#b6f5d6' });
        D.titul('0,038 vteřiny', x, y + V * 2.1, V, { zar, a: a2 });
      }
      if (f === 'mista') {
        drahaNeutrina(t, -1.4, 1, 0.42 * (1 - hl(sat(tf / 1.4))));
        mista(t, hl(sat((tf - 0.5) / 1)));
        popMista(sat((tf - 1.3) / 0.7), 0);
      }
      if (f === 'premena') {
        /* po cestě Zemí se část neutrin změní zpátky na elektronová (modrá) */
        svazek(t, D.tel ? 70 : 130, 1, (i, u) => {
          const k = (i * 0.618) % 1,
            vstup = 0.55,
            dr = ['142,232,150', '255,176,96'][i % 2];
          if (k < 0.32) return '120,190,255';
          return k < 0.32 + 0.12 * sat((u - vstup) / 0.35) ? '190,226,255' : dr;
        });
        ja(t, 1);
        const y = D.tel ? D.H * 0.72 : D.H * 0.36,
          x = D.tel ? D.W * 0.5 : D.W * 0.045,
          zar = D.tel ? 'center' : 'left';
        D.napis('modrá: elektronová neutrina', x, y, v, { zar, a: hl(sat((tf - 1) / 0.7)), barva: '#a9d4ff' });
        D.napis('zelená a oranžová: ostatní', x, y + v * 1.6, v, {
          zar,
          a: hl(sat((tf - 1.6) / 0.7)),
          barva: '#ffd2a2',
        });
        D.popis('modrých je za Zemí o trochu víc', D.W / 2, D.B + 4, D.tel ? 13.5 : 16.5, hl(sat((tf - 3.4) / 0.7)));
      }
      if (f === 'mista2') {
        mista(t, hl(sat((tf - 0.3) / 1)));
        popMista(sat((tf - 0.8) / 0.7) * (1 - sat((tf - 3.2) / 0.6)), 0);
        /* obrys cizí planety velké asi jako Mars, která do Země kdysi narazila */
        const u = hl(sat((tf - 3.4) / 1.4)),
          r = q.m * 0.206,
          X = D.tel ? D.W - r - 16 : Math.min(D.W - r - 60, q.x(J.stred[0]) + q.m * 0.8),
          Y = D.tel ? D.H * 0.695 : q.y(J.stred[1]) - q.m * 0.16;
        if (u > 0) {
          const gr = g.createRadialGradient(X - r * 0.3, Y - r * 0.35, r * 0.1, X, Y, r);
          gr.addColorStop(0, `rgba(214,120,72,${0.62 * u})`);
          gr.addColorStop(0.75, `rgba(120,48,30,${0.5 * u})`);
          gr.addColorStop(1, `rgba(60,20,16,${0.32 * u})`);
          g.fillStyle = gr;
          g.beginPath();
          g.arc(X, Y, r, 0, TAU);
          g.fill();
          g.strokeStyle = `rgba(255,206,170,${0.7 * u})`;
          g.lineWidth = 1.4;
          g.setLineDash([4, 7]);
          g.stroke();
          g.setLineDash([]);
          for (const [b, f0] of [
            [J.afrika, D.tel ? -1.45 : 0.1],
            [J.pacifik, D.tel ? -0.35 : 0.75],
          ])
            D.nit(
              D.krivka(
                [
                  [X - r * Math.cos(f0) * 1.02, Y + r * Math.sin(f0) * 1.02],
                  [mix(X, q.x(b[0]), D.tel ? 0.62 : 0.5), mix(Y, q.y(b[1]), D.tel ? 0.62 : 0.5) + (D.tel ? 0 : 24)],
                  [q.x(b[0]), q.y(b[1])],
                ],
                14
              ),
              t,
              { a: 0.6 * u, do_: hl(sat((tf - 4) / 1.2)), barva: '255,170,120', sila: 0.7 }
            );
          D.napis('cizí planeta', X, Y + r + 22, v, { zar: 'center', a: u });
          D.napis('velká asi jako Mars', X, Y + r + 22 + v * 1.4, D.tel ? 12 : 14.5, {
            zar: 'center',
            a: u,
            barva: '#ffd9bd',
          });
        }
      }
      D.vineta(0.32);
    },
    stitek: (f, tf) => (f === 'pohled' && tf < 3 ? 'skutečný snímek' : 'ilustrace'),
  };
}
