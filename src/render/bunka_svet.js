// Soustava 200 – mladá Země a Měsíc (F-ZEM-02) a strom života (F-SER-08) v příběhu P15 (3.1), 2D ilustrace.
// Mladá Země: Země bez života s oceány a krystalem zirkonu (4,4 miliardy let, Wilde a kol. 2001), rozžhavený povrch,
// srážka s tělesem velikosti Marsu a obrovský Měsíc nad obzorem (Canup a Asphaug 2001). Strom života je kruhový:
// LUCA uprostřed, všechny dnešní větvičky končí na jedné kružnici – žádná není výš ani delší (bakterie, archea a z archeí
// buňky s jádrem, Eme a kol. 2023). Strom jde otáčet tahem a ťuknutím na konec větvičky se ukáže, co to je.
import { TAU, rng, hl, sat, mix } from './bunka_kresba.js';

export function createPocatek(K) {
  const g = K.g;
  function planeta(x, y, r, t, zhava = 0) {
    const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.08, x, y, r);
    gr.addColorStop(0, zhava ? '#ffb26a' : '#4f7396');
    gr.addColorStop(0.6, zhava ? '#c4421c' : '#22405e');
    gr.addColorStop(1, zhava ? '#4a0f08' : '#0a1626');
    K.kruh(x, y, r, gr);
    g.save();
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.clip();
    const rr = rng(4404);
    for (let i = 0; i < (zhava ? 0 : 7); i++) {
      const a = rr() * TAU,
        d = rr() * r * 0.8;
      K.elipsa(
        x + Math.cos(a) * d,
        y + Math.sin(a) * d,
        r * (0.04 + rr() * 0.06),
        r * (0.02 + rr() * 0.04),
        rr() * 3,
        'rgba(110, 84, 60, 0.9)'
      );
    }
    for (let i = 0; i < (zhava ? 0 : 9); i++) {
      const a = rr() * TAU,
        d = rr() * r * 0.85,
        f = 0.6 + 0.4 * Math.sin(t * 2 + i);
      K.zar(x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.06, 'rgba(255, 140, 60, 0.9)', f);
    }
    if (zhava) {
      g.strokeStyle = 'rgba(255, 220, 120, 0.5)';
      g.lineWidth = 1.5;
      for (let i = 0; i < 18; i++) {
        const a = rr() * TAU,
          d = rr() * r;
        g.beginPath();
        g.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
        g.lineTo(x + Math.cos(a + 0.5) * d * 0.8, y + Math.sin(a + 0.5) * d * 0.8);
        g.stroke();
      }
    }
    /* noční strana */
    const st = g.createLinearGradient(x - r, y - r, x + r, y + r);
    st.addColorStop(0.35, 'rgba(0,0,0,0)');
    st.addColorStop(1, 'rgba(0,0,0,0.78)');
    g.fillStyle = st;
    g.fillRect(x - r, y - r, r * 2, r * 2);
    g.restore();
    K.zar(x, y, r * 1.18, zhava ? 'rgba(255, 120, 60, 0.35)' : 'rgba(200, 160, 120, 0.28)');
  }
  function mesic(x, y, r, a = 1) {
    g.globalAlpha = a;
    K.koule(x, y, r, '#d8d4cc', '#5c5a58', a);
    const rr = rng(451);
    g.save();
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.clip();
    for (let i = 0; i < 14; i++) {
      const aa = rr() * TAU,
        d = rr() * r * 0.85;
      K.elipsa(
        x + Math.cos(aa) * d,
        y + Math.sin(aa) * d,
        r * (0.04 + rr() * 0.08),
        r * (0.04 + rr() * 0.07),
        0,
        'rgba(70, 66, 64, 0.35)'
      );
    }
    const st = g.createLinearGradient(x - r, y, x + r, y);
    st.addColorStop(0.45, 'rgba(0,0,0,0)');
    st.addColorStop(1, 'rgba(0,0,0,0.8)');
    g.fillStyle = st;
    g.fillRect(x - r, y - r, r * 2, r * 2);
    g.restore();
    g.globalAlpha = 1;
  }
  function zirkon(x, y, s) {
    /* čtverečný hranol s jehlany na koncích a pásky růstu */
    const p = [
      [0, -60],
      [16, -40],
      [16, 40],
      [0, 60],
      [-16, 40],
      [-16, -40],
    ].map(([a, b]) => [x + a * s, y + b * s]);
    g.beginPath();
    p.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b)));
    g.closePath();
    const gr = g.createLinearGradient(x - 16 * s, y, x + 16 * s, y);
    gr.addColorStop(0, '#8a4e38');
    gr.addColorStop(0.5, '#e0a07a');
    gr.addColorStop(1, '#7a4030');
    g.fillStyle = gr;
    g.fill();
    g.strokeStyle = 'rgba(255, 220, 190, 0.6)';
    g.lineWidth = 1;
    for (let i = 1; i < 5; i++) {
      g.beginPath();
      g.moveTo(x - 16 * s * (1 - i * 0.12), y - 40 * s * (1 - i * 0.12));
      g.lineTo(x + 16 * s * (1 - i * 0.12), y - 40 * s * (1 - i * 0.12));
      g.lineTo(x + 16 * s * (1 - i * 0.12), y + 40 * s * (1 - i * 0.12));
      g.lineTo(x - 16 * s * (1 - i * 0.12), y + 40 * s * (1 - i * 0.12));
      g.closePath();
      g.stroke();
    }
  }
  let lavaC = null,
    lavaK = '';
  function lavaKura(W, H, yh) {
    const hh = Math.max(1, H - yh),
      key = W + 'x' + H;
    if (lavaC && lavaK === key) return lavaC;
    lavaK = key;
    const k = Math.min(window.devicePixelRatio || 1, 1.25);
    lavaC = lavaC || document.createElement('canvas');
    lavaC.width = Math.round(W * k);
    lavaC.height = Math.round(hh * k);
    const c = lavaC.getContext('2d');
    c.setTransform(k, 0, 0, k, 0, 0);
    const sp = c.createLinearGradient(0, 0, 0, hh);
    sp.addColorStop(0, '#2a0c06');
    sp.addColorStop(1, '#160805');
    c.fillStyle = sp;
    c.fillRect(0, 0, W, hh);
    /* body sítě rovnoměrně v rovině země (x, z), promítnuté: z = 1 je dolní okraj obrazu, daleko obzor */
    const rr = rng(4502),
      NX = 38,
      NZ = 26,
      dx = 0.85,
      dz = 0.52,
      P = [];
    for (let j = 0; j < NZ; j++)
      for (let i = 0; i < NX; i++)
        P.push([(i - NX / 2 + (rr() - 0.5) * 0.95) * dx, 0.92 + (j + (rr() - 0.5) * 0.9) * dz]);
    const pr = (p) => [W / 2 + (p[0] / p[1]) * W * 0.5, hh / p[1]];
    const cara = (a, b, sirka, barva, s) => {
      const A = pr(a),
        B = pr(b),
        z = (a[1] + b[1]) / 2;
      if ((A[0] < -40 && B[0] < -40) || (A[0] > W + 40 && B[0] > W + 40)) return;
      const m = [(a[0] + b[0]) / 2 + (s[1] - 0.5) * 0.42, z + (s[2] - 0.5) * 0.26],
        M = pr(m);
      c.lineWidth = Math.max(0.6, (sirka * (0.45 + s[0])) / z);
      c.strokeStyle = barva(z, s[0]);
      c.beginPath();
      c.moveTo(A[0], A[1]);
      c.quadraticCurveTo(M[0], M[1], B[0], B[1]);
      c.stroke();
    };
    const hrany = [];
    for (let j = 0; j < NZ; j++)
      for (let i = 0; i < NX; i++) {
        const q = j * NX + i;
        if (i + 1 < NX && rr() < 0.84) hrany.push([q, q + 1, rr() ** 1.6, rr(), rr()]);
        if (j + 1 < NZ && rr() < 0.84) hrany.push([q, q + NX, rr() ** 1.6, rr(), rr()]);
        if (i + 1 < NX && j + 1 < NZ && rr() < 0.22)
          hrany.push([...(rr() < 0.5 ? [q, q + NX + 1] : [q + 1, q + NX]), rr() ** 1.6, rr(), rr()]);
      }
    c.lineCap = 'round';
    /* každá prasklina žhne jinak: široká záře a úzké jádro, většina slabších, pár jasných */
    for (const [a, b, ...s] of hrany)
      cara(P[a], P[b], 14, (z, j) => `rgba(255, 90, 30, ${((0.08 + 0.26 * j) / Math.sqrt(z)).toFixed(3)})`, s);
    for (const [a, b, ...s] of hrany)
      cara(
        P[a],
        P[b],
        3.2,
        (z, j) =>
          `rgba(255, ${(130 + 90 * j + 40 / z) | 0}, 60, ${Math.min(0.95, (0.2 + 0.75 * j) * (0.45 + 0.6 / z)).toFixed(3)})`,
        s
      );
    /* opar u obzoru */
    const op = c.createLinearGradient(0, 0, 0, hh * 0.35);
    op.addColorStop(0, 'rgba(80, 22, 10, 0.85)');
    op.addColorStop(1, 'rgba(80, 22, 10, 0)');
    c.fillStyle = op;
    c.fillRect(0, 0, W, hh * 0.35);
    return lavaC;
  }
  const st = { faze: 'zeme' };
  return {
    faze(f) {
      st.faze = f;
    },
    stav: () => ({ faze: st.faze }),
    draw(t, f, tf) {
      const W = K.W,
        H = K.H,
        mid = (K.horni() + K.dolni()) / 2,
        m = K.m();
      if (f === 'lava') {
        const ob = g.createLinearGradient(0, 0, 0, H);
        ob.addColorStop(0, '#12060a');
        ob.addColorStop(0.5, '#3a1008');
        ob.addColorStop(1, '#1a0704');
        g.fillStyle = ob;
        g.fillRect(0, 0, W, H);
        K.hvezdy(45, 60, 0.5);
        const yh = H * 0.5,
          rr = rng(4500);
        g.fillStyle = '#1c0d08';
        g.fillRect(0, yh, W, H - yh);
        /* praskliny kůry žhnou: síť desek v perspektivě, nakreslená jednou, živá jen záře */
        g.drawImage(lavaKura(W, H, yh), 0, yh, W, H - yh);
        for (let i = 0; i < 14; i++) {
          const x = rr() * W,
            y = yh + Math.pow(rr(), 1.6) * (H - yh),
            v = 0.5 + 0.5 * Math.sin(t * (1.3 + rr()) + i * 2.1);
          K.zar(x, y, 18 + (y - yh) * 0.25, 'rgba(255, 150, 60, 0.5)', v * 0.8);
        }
        K.zar(W * 0.5, yh, W * 0.6, 'rgba(255, 110, 40, 0.35)');
        return;
      }
      if (f === 'mesic') {
        const ob = g.createLinearGradient(0, 0, 0, H);
        ob.addColorStop(0, '#05060c');
        ob.addColorStop(0.7, '#2a0d0a');
        ob.addColorStop(1, '#3d1206');
        g.fillStyle = ob;
        g.fillRect(0, 0, W, H);
        K.hvezdy(4510, 120);
        const yh = H * 0.7;
        mesic(W * 0.64, yh - m * 0.12, m * 0.27, sat(tf / 1.2));
        g.fillStyle = '#140705';
        g.beginPath();
        g.moveTo(0, yh);
        for (let x = 0; x <= W; x += 20) g.lineTo(x, yh + Math.sin(x * 0.013) * 6 + Math.sin(x * 0.041) * 3);
        g.lineTo(W, H);
        g.lineTo(0, H);
        g.closePath();
        g.fill();
        K.zar(W * 0.3, yh + 10, W * 0.4, 'rgba(255, 100, 40, 0.3)');
        return;
      }
      K.pozadi('#020409', '#03060c');
      K.hvezdy(4404, 140);
      if (f === 'srazka') {
        const u = sat(tf / 2.4),
          xe = W * 0.45,
          ye = mid,
          r = m * 0.2,
          xt = mix(W * 0.92, xe + r * 0.95, hl(u)),
          yt = mix(mid - m * 0.34, ye - r * 0.62, hl(u));
        planeta(xe, ye, r, t, 1);
        if (tf < 2.4) K.koule(xt, yt, r * 0.53, '#b0a090', '#4a3c30');
        else {
          const v = sat((tf - 2.4) / 3.5),
            rr = rng(31);
          K.zar(xe + r * 0.8, ye - r * 0.55, r * (0.6 + 1.6 * v), 'rgba(255, 230, 180, 0.95)', 1 - v * 0.7);
          for (let i = 0; i < 160; i++) {
            const a = -0.4 + rr() * 1.6 + v * 1.5 * rr(),
              d = r * (1.05 + v * (0.6 + rr() * 1.4));
            K.kruh(
              xe + Math.cos(a - 1.2) * d,
              ye + Math.sin(a - 1.2) * d * 0.7,
              1.4 + rr() * 2.4,
              `rgba(255, ${(150 + rr() * 90) | 0}, 90, ${0.8 - v * 0.4})`
            );
          }
        }
        return;
      }
      if (f === 'oceany') {
        planeta(W * 0.36, mid, m * 0.28, t);
        mesic(W * 0.36 + m * 0.36, mid - m * 0.3, m * 0.07); /* Měsíc mimo okénko se zirkonem */
        const a = sat(tf / 0.8);
        g.globalAlpha = a;
        g.fillStyle = 'rgba(6, 10, 20, 0.75)';
        g.beginPath();
        g.roundRect(W * 0.66, mid - m * 0.24, Math.min(260, W * 0.28), m * 0.48, 16);
        g.fill();
        zirkon(W * 0.66 + Math.min(130, W * 0.14), mid - m * 0.03, m / 800);
        K.text('zirkon z Austrálie', W * 0.66 + Math.min(130, W * 0.14), mid + m * 0.13, 15, '#fff3e6', 'center', 600);
        K.text('4,4 miliardy let', W * 0.66 + Math.min(130, W * 0.14), mid + m * 0.18, 14, '#ffd9b0', 'center', 600);
        g.globalAlpha = 1;
        return;
      }
      /* zeme: Země bez života a blízký Měsíc */
      planeta(W * 0.44, mid, m * 0.25, t);
      mesic(W * 0.44 + m * 0.55, mid - m * 0.2, m * 0.08);
    },
  };
}

/* ---------- strom života ---------- */
const SKUP = [
  /* [jméno skupiny, doména, počet větviček, pojmenované konce] */
  ['bakterie', 'b', 13, ['bakterie']],
  ['sinice', 'b', 4, ['sinice']],
  ['další bakterie', 'b', 11, []],
  ['archea', 'a', 10, []],
  ['archea Asgard', 'a', 3, []],
  ['rostliny', 'e', 5, ['smrk']],
  ['houby', 'e', 4, []],
  ['živočichové', 'e', 6, ['kos', 'ty']],
  ['další buňky s jádrem', 'e', 6, []],
];
const JMENA = { bakterie: 'bakterie ze střeva', sinice: 'sinice', smrk: 'smrk', kos: 'kos', ty: 'ty' };

export function createStrom(K) {
  const g = K.g;
  /* topologie skupin: bakterie | archea s buňkami s jádrem uvnitř (Eme a kol. 2023, Hug a kol. 2016) */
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
  const poradi = [];
  (function pruchod(n) {
    if (Array.isArray(n)) n.forEach(pruchod);
    else poradi.push(n);
  })(TOPO);
  const konce = [],
    rozsah = {};
  for (const gi of poradi) {
    const [sk, dom, n, jm] = SKUP[gi];
    rozsah[gi] = [konce.length, konce.length + n];
    for (let i = 0; i < n; i++) konce.push({ sk, dom, jm: jm[i] || '' });
  }
  const N = konce.length;
  konce.forEach((k, i) => (k.a = (i + 0.5) * (TAU / N)));
  const vetve = []; /* t: 'k' kmen (úhel a, poloměr r0 → r1 jako podíl R), 'o' oblouk (a1 → a2 na poloměru r) */
  function skupina(od, do_, r0) {
    if (do_ - od === 1) {
      vetve.push({ t: 'k', a: konce[od].a, r0, r1: 1, dom: konce[od].dom });
      return konce[od].a;
    }
    const r = Math.min(0.93, r0 + 0.07),
      mid = od + ((do_ - od) >> 1);
    const a1 = skupina(od, mid, r),
      a2 = skupina(mid, do_, r);
    vetve.push({ t: 'o', a1, a2, r, dom: konce[od].dom });
    const a = (a1 + a2) / 2;
    vetve.push({ t: 'k', a, r0, r1: r, dom: konce[od].dom });
    return a;
  }
  function uzel(n, r0) {
    if (!Array.isArray(n)) return skupina(rozsah[n][0], rozsah[n][1], r0);
    const r = r0 + 0.1,
      a1 = uzel(n[0], r),
      a2 = uzel(n[1], r),
      a = (a1 + a2) / 2;
    vetve.push({ t: 'o', a1, a2, r, dom: '' });
    vetve.push({ t: 'k', a, r0, r1: r, dom: '' });
    return a;
  }
  uzel(TOPO, 0);
  const st = { faze: '1', rot: -0.35, vybrany: '', tah: null, tf0: 0, stitky: [] };
  const ind = (jm) => konce.findIndex((k) => k.jm === jm);
  const stredSkupin = (gi0, gi1) => (konce[rozsah[gi0][0]].a + konce[rozsah[gi1][1] - 1].a) / 2;
  const geom = () => {
    const cx = K.W / 2,
      cy = (K.horni() + K.dolni()) / 2,
      R = Math.min(K.W * 0.34, (K.dolni() - K.horni()) * 0.4);
    return { cx, cy, R };
  };
  const bod = (a, r) => {
    const { cx, cy, R } = geom();
    return [cx + Math.cos(a + st.rot) * r * R, cy + Math.sin(a + st.rot) * r * R];
  };
  const BARVA = {
    b: 'rgba(140, 220, 160, 0.8)',
    a: 'rgba(190, 170, 240, 0.85)',
    e: 'rgba(255, 200, 150, 0.85)',
    '': 'rgba(220, 245, 232, 0.8)',
  };
  function kresliVetve(do_) {
    const { cx, cy, R } = geom();
    g.lineCap = 'round';
    g.lineWidth = 1.6;
    for (const v of vetve) {
      g.strokeStyle = BARVA[v.dom];
      if (v.t === 'o') {
        if (v.r > do_) continue;
        g.beginPath();
        g.arc(cx, cy, v.r * R, Math.min(v.a1, v.a2) + st.rot, Math.max(v.a1, v.a2) + st.rot);
        g.stroke();
        continue;
      }
      if (v.r0 > do_) continue;
      const [x0, y0] = bod(v.a, v.r0),
        [x1, y1] = bod(v.a, Math.min(v.r1, do_));
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
      g.stroke();
    }
  }
  function popisekKonce(jm, a = 1, barva = '#fff8e8') {
    const i = ind(jm);
    if (i < 0) return;
    const k = konce[i],
      [x, y] = bod(k.a, 1),
      { cx, cy } = geom();
    let [tx, ty] = bod(k.a, 1.14);
    const vpravo = tx >= cx;
    /* sousední konce (ty a kos) mají jména pod sebou, ne přes sebe */
    for (let n = 0; n < 6 && st.stitky.some((p) => Math.abs(p[1] - ty) < 19 && Math.abs(p[0] - tx) < 80); n++)
      ty += ty >= cy ? 19 : -19;
    st.stitky.push([tx, ty]);
    K.zar(x, y, 16, 'rgba(255, 250, 220, 0.9)', a);
    g.globalAlpha = a;
    K.text(JMENA[jm] || jm, tx + (vpravo ? 4 : -4), ty, 16, barva, vpravo ? 'left' : 'right', 700);
    g.globalAlpha = 1;
  }
  return {
    faze(f) {
      st.faze = f;
      st.tf0 = performance.now();
    },
    volna: () => true,
    stav: () => ({ faze: st.faze, rot: st.rot, vybrany: st.vybrany, konce: N }),
    klik(e) {
      st.tah = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, rot0: st.rot };
      const pohyb = (q) => {
        if (!st.tah) return;
        const { cx, cy } = geom(),
          a0 = Math.atan2(st.tah.y0 - cy, st.tah.x0 - cx),
          a1 = Math.atan2(q.clientY - cy, q.clientX - cx);
        st.rot = st.tah.rot0 + (a1 - a0);
      };
      const konec = (q) => {
        window.removeEventListener('pointermove', pohyb);
        window.removeEventListener('pointerup', konec);
        if (st.tah && Math.hypot(q.clientX - st.tah.x0, q.clientY - st.tah.y0) < 8) {
          /* ťuknutí: nejbližší konec větvičky */
          let nej = -1,
            d = 30;
          konce.forEach((k, i) => {
            const [x, y] = bod(k.a, 1),
              dd = Math.hypot(x - q.clientX, y - q.clientY);
            if (dd < d) ((d = dd), (nej = i));
          });
          st.vybrany = nej >= 0 ? konce[nej].jm || konce[nej].sk : '';
        }
        st.tah = null;
      };
      window.addEventListener('pointermove', pohyb);
      window.addEventListener('pointerup', konec);
      return true;
    },
    draw(t, f, tf) {
      K.pozadi('#050a14', '#071220');
      st.stitky = [];
      const { cx, cy, R } = geom(),
        rust = f === '1' ? hl(sat(tf / 2.6)) : 1;
      K.zar(cx, cy, R * 1.3, 'rgba(120, 200, 170, 0.08)');
      /* kružnice dneška: na ní končí všechny větvičky */
      g.strokeStyle = 'rgba(220, 255, 236, 0.18)';
      g.lineWidth = 1;
      g.setLineDash([3, 6]);
      g.beginPath();
      g.arc(cx, cy, R, 0, TAU);
      g.stroke();
      g.setLineDash([]);
      kresliVetve(rust * 1.0001);
      K.koule(cx, cy, 8, '#e8fff2', '#7fcfae');
      K.text('LUCA', cx, cy + 18, 13, '#e8fff2', 'center', 700);
      if (rust < 1) return;
      /* jména domén vně kružnice */
      const dom = (a, txt, barva) => {
        const [x, y] = bod(a, 1.32);
        K.text(txt, x, y, 15, barva, 'center', 700);
      };
      dom(stredSkupin(0, 2), 'bakterie', '#b8f0c8');
      dom(stredSkupin(3, 4), 'archea', '#d8ccff');
      dom(stredSkupin(5, 7), 'buňky s jádrem', '#ffd8b8');
      const po = (ph) => ['ty', 'smrk', 'sinice', 'kos'].indexOf(ph);
      const fi = po(f);
      if (fi >= 0 || f === 'bakterie') popisekKonce('ty', 1);
      if (fi >= 1 || f === 'bakterie') (popisekKonce('smrk', 1), popisekKonce('bakterie', 1));
      if (fi >= 2) {
        /* chloroplasty: tenká nit od sinic do rostlin */
        const [x0, y0] = bod(konce[ind('sinice')].a, 0.92),
          [x1, y1] = bod(konce[ind('smrk')].a, 0.92),
          u = hl(sat((performance.now() - st.tf0) / 1800));
        K.nit(
          K.bezier(
            [x0, y0],
            [cx + (x0 - cx) * 0.2, cy + (y0 - cy) * 0.2],
            [cx + (x1 - cx) * 0.2, cy + (y1 - cy) * 0.2],
            [x1, y1],
            40,
            f === 'sinice' ? u : 1
          ),
          0.8,
          0.6
        );
        popisekKonce('sinice', 1, '#c8f5d0');
      }
      if (fi >= 3) popisekKonce('kos', 1);
      if (st.vybrany) {
        const i = konce.findIndex((k) => (k.jm || k.sk) === st.vybrany);
        if (i >= 0) {
          const [x, y] = bod(konce[i].a, 1);
          K.zar(x, y, 18, 'rgba(255, 240, 200, 0.9)');
          K.text(JMENA[st.vybrany] || st.vybrany, x, y - 22, 15, '#fff8e8', 'center', 700);
        }
      }
    },
  };
}
