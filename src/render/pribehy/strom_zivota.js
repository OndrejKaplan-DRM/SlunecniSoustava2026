// Soustava 200 – P15 Buňka, která nikdy neumřela (3.2): strom života (F-SER-08), akce strom:*. Kruhový: LUCA uprostřed, všechny
// dnešní větvičky končí na jedné kružnici – žádná není výš ani delší (bakterie, archea a z archeí buňky s jádrem, Eme a kol. 2023,
// Hug a kol. 2016). Strom jde otáčet tahem, ťuknutí na konec větvičky ukáže, co to je, a rozsvítí jeho cestu k LUCA. Ilustrace.
import { dio } from './dio.js';
import { TAU, hl, sat, mix, vesmir, bunkicka, krouzek } from './cesta_spol.js';

/* [jméno skupiny, doména, počet větviček, konce se jménem] */
const SKUP = [
  ['bakterie', 'b', 13, ['bakterie']],
  ['sinice', 'b', 4, ['sinice']],
  ['další bakterie', 'b', 11, []],
  ['archea', 'a', 10, []],
  ['archea Asgard', 'a', 3, []],
  ['rostliny', 'e', 6, ['smrk', 'dub', 'kapradina', 'preslicka']],
  ['houby', 'e', 4, ['muchomurka', 'hrib']],
  ['živočichové', 'e', 6, ['kos', 'ty', 'jezovka', 'plz']],
  ['další buňky s jádrem', 'e', 6, []],
];
/* jméno konce → [popisek, silueta] */
const JM = {
  bakterie: ['bakterie ze střeva', ''],
  sinice: ['sinice', ''],
  smrk: ['smrk', 'smrk'],
  dub: ['dub', 'dub'],
  kapradina: ['kapradina', 'kaprad'],
  preslicka: ['přeslička', 'preslicka'],
  muchomurka: ['muchomůrka', 'houba'],
  hrib: ['hřib', 'houba'],
  kos: ['kos', 'kos'],
  ty: ['ty', 'zena'],
  jezovka: ['ježovka', 'jezek'],
  plz: ['plž', 'plz'],
};
const BARVA = { b: '120,232,160', a: '184,160,255', e: '255,190,128', '': '214,255,236' };
/* topologie skupin: bakterie | archea s buňkami s jádrem uvnitř */
const TOPO = [
  [[0, 1], 2],
  [
    3,
    [
      4,
      [
        [5, 8],
        [6, 7],
      ],
    ],
  ],
];

function postav() {
  const konce = [],
    rozsah = {},
    U = []; /* uzly {a, r, rod, dom} */
  (function pruchod(n) {
    if (Array.isArray(n)) return n.forEach(pruchod);
    const [sk, dom, p, jm] = SKUP[n];
    rozsah[n] = [konce.length, konce.length + p];
    for (let i = 0; i < p; i++) konce.push({ sk, dom, jm: '' });
    /* pojmenované konce rozložit po skupině, aby se popisky netlačily */
    jm.forEach((j, i) => (konce[rozsah[n][0] + Math.floor(((i + 0.5) * p) / jm.length)].jm = j));
  })(TOPO);
  konce.forEach((k, i) => (k.a = (i + 0.5) * (TAU / konce.length)));
  const uzel = (a, r, dom, deti) => {
    const i = U.push({ a, r, dom, rod: -1 }) - 1;
    for (const d of deti) U[d].rod = i;
    return i;
  };
  const skupina = (od, do_, r) => {
    if (do_ - od === 1) return (konce[od].u = uzel(konce[od].a, 1, konce[od].dom, []));
    const m = od + ((do_ - od) >> 1),
      r1 = r + (1 - r) * (0.17 + 0.09 * ((od * 7) % 5) * 0.4),
      A = skupina(od, m, r1),
      B = skupina(m, do_, r1);
    return uzel((U[A].a + U[B].a) / 2, r, konce[od].dom, [A, B]);
  };
  const vetev = (n, r) => {
    if (!Array.isArray(n)) return skupina(...rozsah[n], r + 0.05);
    const A = vetev(n[0], r + 0.105),
      B = vetev(n[1], r + 0.105);
    return uzel((U[A].a + U[B].a) / 2, r, U[A].dom === U[B].dom ? U[A].dom : '', [A, B]);
  };
  const koren = vetev(TOPO, 0.12);
  U[koren].rod = U.push({ a: U[koren].a, r: 0, dom: '', rod: -1 }) - 1;
  const stred = (g0, g1) => (konce[rozsah[g0][0]].a + konce[rozsah[g1][1] - 1].a) / 2;
  return { konce, U, stred };
}

export function createStrom(K) {
  const D = dio(K),
    g = K.g,
    { konce, U, stred } = postav(),
    st = { faze: '1', rot: -0.35, vybrany: '', tVyb: 0, tah: null, tf0: 0, tNabeh: {} };
  const ind = (jm) => konce.findIndex((k) => k.jm === jm);
  const geom = () => {
    /* kalendář je tu schovaný, strom smí až k pruhu kina */
    const T = K.H * 0.09 + 6,
      B = K.dolni() + K.H * 0.01;
    return {
      cx: K.W / 2,
      cy: (T + B) / 2 + (D.tel ? 0 : K.H * 0.022),
      R: Math.min(K.W * (D.tel ? 0.33 : 0.31), (B - T) * 0.42),
    };
  };
  /* hrana od rodiče k uzlu v polárních souřadnicích: nejdřív se rozejde, pak míří ven */
  const hrana = (i, n = 14, do_ = 9) => {
    const u = U[i],
      p = U[u.rod],
      o = [];
    for (let k = 0; k <= n; k++) {
      const s = k / n,
        r = mix(p.r, u.r, s);
      if (r > do_) break;
      o.push([mix(p.a, u.a, hl(sat(s * 1.45))), r]);
    }
    return o;
  };
  /* cesta od LUCA ke konci větvičky v bodech plátna */
  const cesta = (i, do_ = 1) => {
    const R = [];
    for (let u = konce[i].u; U[u].rod >= 0; u = U[u].rod) R.unshift(u);
    const { cx, cy, R: r0 } = geom(),
      o = [];
    for (const u of R)
      for (const [a, r] of hrana(u, 12, do_))
        o.push([cx + Math.cos(a + st.rot) * r * r0, cy + Math.sin(a + st.rot) * r * r0]);
    return o;
  };
  const bod = (a, r) => {
    const { cx, cy, R } = geom();
    return [cx + Math.cos(a + st.rot) * r * R, cy + Math.sin(a + st.rot) * r * R];
  };
  /* celý strom jednou do skrytého plátna, otáčí se jako celek */
  function koruna(do_) {
    const { cx, cy, R } = geom(),
      V = R * 2.3,
      kr = (x) => {
        x.translate(V / 2, V / 2);
        x.lineCap = x.lineJoin = 'round';
        const P = U.map((u, i) =>
          u.rod < 0 ? null : hrana(i, 14, do_).map(([a, r]) => [Math.cos(a) * r * R, Math.sin(a) * r * R])
        );
        for (const [sir, al] of [
          [7, 0.07],
          [3.4, 0.16],
          [1, 0.92],
        ])
          U.forEach((u, i) => {
            const B = P[i];
            if (!B || B.length < 2) return;
            const w = mix(3.4, 1.15, Math.min(1, u.r * 1.15)) * (R / 230);
            x.strokeStyle = `rgba(${BARVA[u.dom]},${al})`;
            x.lineWidth = sir === 1 ? w : w * sir * 0.75;
            x.beginPath();
            B.forEach(([a, b], k) => (k ? x.lineTo(a, b) : x.moveTo(a, b)));
            x.stroke();
          });
        if (do_ < 1) return;
        for (const k of konce) {
          const X = Math.cos(k.a) * R,
            Y = Math.sin(k.a) * R;
          x.fillStyle = `rgba(${BARVA[k.dom]},0.28)`;
          x.beginPath();
          x.arc(X, Y, R * 0.021, 0, TAU);
          x.fill();
          x.fillStyle = `rgb(${BARVA[k.dom]})`;
          x.beginPath();
          x.arc(X, Y, R * 0.0095, 0, TAU);
          x.fill();
        }
      };
    g.save();
    g.translate(cx, cy);
    g.rotate(st.rot);
    if (do_ < 1) {
      g.translate(-V / 2, -V / 2);
      kr(g);
    } else g.drawImage(D.plat('strom', V, V, kr), -V / 2, -V / 2, V, V);
    g.restore();
  }
  /* konec větvičky: rozsvícená cesta k LUCA a kroužek se siluetou */
  function konec(jm, now, hlavni, stitky) {
    const i = ind(jm);
    if (i < 0) return;
    const t0 = (st.tNabeh[jm] = st.tNabeh[jm] || now),
      u = hl(sat((now - t0) / 1500)),
      { cx, R } = geom(),
      a = hl(sat((now - t0 - 900) / 700)),
      k = konce[i];
    D.nit(cesta(i, u), now / 1000, {
      a: hlavni ? 1 : 0.75,
      sila: (hlavni ? 1.05 : 0.72) * Math.min(1, R / 240),
      pulz: a,
      barva: hlavni ? '156,242,200' : BARVA[k.dom],
    });
    if (a <= 0) return;
    const r = R * (D.tel ? 0.13 : 0.105) * (hlavni ? 1.15 : 1);
    /* sousední kroužky se rozestoupí po obvodu */
    let da = 0;
    for (let n = 0; n < 24; n++) {
      da = 0.05 * Math.ceil(n / 2) * (n % 2 ? 1 : -1);
      const [x, y] = bod(k.a + da, 1.17);
      if (!stitky.some((p) => Math.hypot(p[0] - x, p[1] - y) < p[2] + r + (D.tel ? 16 : 9))) break;
    }
    const [x, y] = bod(k.a + da, 1.17),
      [bx, by] = bod(k.a, 1.0);
    stitky.push([x, y, r, k.a]);
    g.globalAlpha = a * 0.8;
    g.strokeStyle = 'rgba(235,255,246,0.8)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(bx, by);
    g.lineTo(x, y);
    g.stroke();
    g.globalAlpha = 1;
    const o = { zar: BARVA[k.dom], kraj: `rgba(${BARVA[k.dom]},0.95)` };
    if (jm === 'ty')
      o.kresli = (X, Y, Q, al) => D.loutka('zena', X, Y + Q * 0.78, Q * 1.62, 0, { b: '#eafff4', a: al });
    if (jm === 'bakterie') o.kresli = (X, Y, Q, al) => D.kus('p15_bakterie', X, Y, Q * 1.65, al, -0.35);
    if (jm === 'sinice')
      o.kresli = (X, Y, Q, al) => {
        for (let q = 0; q < 6; q++)
          bunkicka(
            D,
            X + (q - 2.5) * Q * 0.26,
            Y + Math.sin(q * 0.9) * Q * 0.16,
            Q * 0.17,
            ['190,255,200', '40,130,70', ''],
            al
          );
      };
    krouzek(D, JM[jm][1], x, y, r, a, o);
    /* sinice stojí dole hned vedle nápisu „bakterie“: její popisek patří na druhou stranu kroužku */
    const vp = x >= cx && !(jm === 'sinice' && x < cx + R * 0.6),
      vl = D.tel ? 14 : 18;
    D.napis(JM[jm][0], D.tel ? x : x + (vp ? r + 9 : -r - 9), D.tel ? y + (y > K.H / 2 ? r + 12 : -r - 12) : y, vl, {
      zar: D.tel ? 'center' : vp ? 'left' : 'right',
      a,
    });
  }
  return {
    faze(f) {
      st.faze = f;
      st.tf0 = performance.now();
      if (f === '1') ((st.tNabeh = {}), (st.vybrany = ''));
    },
    volna: () => true,
    stav: () => ({ faze: st.faze, rot: st.rot, vybrany: st.vybrany, konce: konce.length }),
    klik(e) {
      st.tah = { x0: e.clientX, y0: e.clientY, rot0: st.rot };
      const pohyb = (q) => {
        if (!st.tah) return;
        const { cx, cy } = geom();
        st.rot = st.tah.rot0 + Math.atan2(q.clientY - cy, q.clientX - cx) - Math.atan2(st.tah.y0 - cy, st.tah.x0 - cx);
      };
      const konec_ = (q) => {
        window.removeEventListener('pointermove', pohyb);
        window.removeEventListener('pointerup', konec_);
        if (st.tah && Math.hypot(q.clientX - st.tah.x0, q.clientY - st.tah.y0) < 8) {
          /* ťuknutí: nejbližší konec větvičky nebo jeho kroužek */
          let nej = -1,
            d = 34;
          konce.forEach((k, i) => {
            for (const r of [1, 1.17]) {
              const [x, y] = bod(k.a, r),
                dd = Math.hypot(x - q.clientX, y - q.clientY) - (r > 1 && k.jm ? 14 : 0);
              if (dd < d) ((d = dd), (nej = i));
            }
          });
          st.vybrany = nej >= 0 ? konce[nej].jm || konce[nej].sk : '';
          st.vybIx = nej;
          st.tVyb = performance.now();
        }
        st.tah = null;
      };
      window.addEventListener('pointermove', pohyb);
      window.addEventListener('pointerup', konec_);
      return true;
    },
    draw(t, f, tf) {
      const now = performance.now(),
        { cx, cy, R } = geom(),
        rust = f === '1' ? hl(sat(tf / 3)) : 1,
        hot = f === '1' ? sat((tf - 2.8) / 0.8) : 1;
      vesmir(D, t, 60, ['#0a2230', '#06131d', '#02060b']);
      D.svit(cx, cy, R * 1.9, '70,190,150', 0.13);
      D.svit(cx, cy, R * 0.7, '150,255,214', 0.16 + 0.04 * Math.sin(t * 1.7));
      /* kružnice dneška: na ní končí všechny větvičky */
      g.strokeStyle = `rgba(214,255,236,${0.34 * hot})`;
      g.lineWidth = 1.2;
      g.setLineDash([2, 7]);
      g.beginPath();
      g.arc(cx, cy, R, 0, TAU);
      g.stroke();
      g.setLineDash([]);
      koruna(rust * 1.0001);
      bunkicka(D, cx, cy, R * 0.062, ['190,255,224', '60,150,120', ''], 1);
      D.napis('LUCA', cx, cy + R * 0.105, D.tel ? 12 : 14.5, { zar: 'center', a: 1 });
      if (hot <= 0) return D.vineta(0.35);
      /* jména tří velkých větví vně kružnice */
      const dom = (a, txt, b) => {
        /* na šířku vedle stromu, na telefonu nad ním a pod ním; nikdy pod pruh kina ani přes kroužek */
        const f_ = a + st.rot,
          x = cx + Math.cos(f_) * R * (D.tel ? 1.3 : 1.95),
          y = Math.max(K.H * 0.09 + 22, Math.min(K.dolni() - 2, cy + Math.sin(f_) * R * (D.tel ? 1.86 : 1.17)));
        D.titul(txt, x, y, D.tel ? 18 : 25, { zar: 'center', a: hot, barva: `rgb(${b})` });
      };
      const vyb = st.vybIx >= 0 && st.vybrany ? konce[st.vybIx] : null;
      dom(stred(0, 2), 'bakterie', '176,248,198');
      dom(stred(3, 4), 'archea', '216,202,255');
      dom(stred(5, 7), 'buňky s jádrem', '255,214,176');
      const po = ['ty', 'smrk', 'sinice', 'kos'].indexOf(f),
        B = f === 'bakterie',
        S = [];
      if (po >= 2) {
        /* chloroplasty: nit od sinic do jehličí smrku */
        const u = f === 'sinice' ? hl(sat((now - st.tf0 - 700) / 2200)) : 1,
          [x0, y0] = bod(konce[ind('sinice')].a, 0.97),
          [x1, y1] = bod(konce[ind('smrk')].a, 0.97),
          q = (x, y, k) => [cx + (x - cx) * k, cy + (y - cy) * k];
        D.nit(K.bezier([x0, y0], q(x0, y0, 0.25), q(x1, y1, 0.25), [x1, y1], 44), t, {
          do_: u,
          sila: 0.8,
          barva: '140,240,150',
          rych: 100,
        });
      }
      if (po >= 0 || B) konec('ty', now, true, S);
      if (po >= 1 || B) (konec('smrk', now, false, S), konec('bakterie', now, false, S));
      if (po >= 2) konec('sinice', now, false, S);
      if (po >= 3) konec('kos', now, false, S);
      if (vyb) {
        if (vyb.jm) {
          if (!S.some((p) => p[3] === vyb.a))
            ((st.tNabeh[vyb.jm] = Math.max(st.tNabeh[vyb.jm] || 0, st.tVyb)), konec(vyb.jm, now, false, S));
        } else {
          const u = hl(sat((now - st.tVyb) / 900)),
            [x, y] = bod(vyb.a, 1.12);
          D.nit(cesta(st.vybIx, u), t, { a: 0.75, sila: 0.7, barva: BARVA[vyb.dom] });
          D.napis(vyb.sk, x, y, D.tel ? 14 : 17, { zar: x > cx ? 'left' : 'right', a: u });
        }
      }
      D.vineta(0.35);
      if (f === '1' && tf > 3) {
        const [x, y] = [cx, cy - R - 14];
        D.napis('dnešek', x, y, D.tel ? 12 : 14, {
          zar: 'center',
          a: sat((tf - 3) / 0.8) * 0.85,
          barva: '#cfeee0',
          prost: 2,
        });
      }
    },
  };
}
