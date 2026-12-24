// Soustava 200 – P16 Kulička na Václaváku: kostka cukru (F-ATO-04) a dotek zblízka (F-ATO-05), 3.2. Noční Země je ze skutečné
// mapy světel (NASA Black Marble, tools/ilustrace/zeme_noc.py), jiskry nad ní jsou lidé podle velikosti sídel (Natural Earth,
// src/data/lide_svet.json); slétnou se do kostky, kterou vykreslil Cycles (predmety.py). Celé
// lidstvo bez prázdna: asi 5·10¹¹ kg v asi 2 cm³ (hustota jader 2,3·10¹⁷ kg/m³, OpenStax; lidstvo podle OSN 2024 a Walpole
// a kol. 2012), hrana 1,26 cm. Neutronová hvězda: kreslená, magnetické pole jako pole dipólu. Dotek: atomy kůže a skla jako
// oblaka elektronů; když se přiblíží, odpuzují se (elektrická síla a Pauliho princip, Dyson a Lenard 1967) a mezi nimi
// zůstane mezera. Schéma, ne obraz skutečných atomů (štítek „ilustrace“).
import { TAU, rng, hl, sat, mix, dobeh } from './bunka_kresba.js';
import { obr, prednacti, kryj } from './obrazky.js';
import D from '../../data/ilustrace.json';
import LIDE from '../../data/lide_svet.json';

/* konvexní obal bodů (Andrewův algoritmus) */
function konvex(b) {
  const p = [...b].sort((u, v) => u[0] - v[0] || u[1] - v[1]),
    kr = (o, u, v) => (u[0] - o[0]) * (v[1] - o[1]) - (u[1] - o[1]) * (v[0] - o[0]),
    pul = (q) => {
      const o = [];
      for (const x of q) {
        while (o.length > 1 && kr(o[o.length - 2], o[o.length - 1], x) <= 0) o.pop();
        o.push(x);
      }
      return o.slice(0, -1);
    };
  return [...pul(p), ...pul(p.reverse())];
}

export function createCukr(K) {
  const g = K.g;
  const st = { f: '1', tl: 0, tk: 0, tn: 0, tv: 0 };
  const r = rng(2024),
    B0 = [];
  /* natočené jako obraz p16_zeme (střed 46° v. d., 24° s. š., zeme_noc.py STRED) */
  const F0 = (24 * Math.PI) / 180;
  for (let i = 0; i < LIDE.length; i += 2) {
    const lo = (LIDE[i] / 10 - 46) * (Math.PI / 180),
      la = (LIDE[i + 1] / 10) * (Math.PI / 180),
      z = Math.cos(la) * Math.cos(lo),
      y = Math.sin(la);
    B0.push([
      Math.cos(la) * Math.sin(lo),
      y * Math.cos(F0) - z * Math.sin(F0),
      y * Math.sin(F0) + z * Math.cos(F0),
      r(),
      r(),
      r(),
      r(),
    ]);
  }
  /* praskliny břidlice pod kostkou: lomené čáry od středu v centimetrech na desce, občas se rozvětví */
  const PRASK = (() => {
    const v = [],
      cara = (x, y, f, n, w, z) => {
        const o = { z, b: [[x, y, w]] };
        for (let i = 0; i < n; i++) {
          f += (r() - 0.5) * 0.95;
          const l = 0.14 + r() * 0.3;
          ((x += Math.cos(f) * l), (y += Math.sin(f) * l));
          o.b.push([x, y, w * (1 - (i + 1) / n) ** 0.8]);
          if (w > 0.03 && i > 1 && r() < 0.34) cara(x, y, f + (r() < 0.5 ? -0.8 : 0.8), 4, w * 0.5, z + (i + 1) / n);
        }
        v.push(o);
      };
    for (let k = 0; k < 13; k++) {
      const f = (k / 13) * TAU + r() * 0.35;
      cara(Math.cos(f) * 0.5, Math.sin(f) * 0.5, f, 11 + Math.floor(r() * 5), 0.05 + 0.03 * r(), r() * 0.25);
    }
    return v;
  })();
  const vysku = () => K.H > K.W * 1.1,
    V = (jm) => (vysku() ? jm + '_v' : jm),
    jev = () => ({ y: K.H * 0.09, h: K.H * 0.82 });
  prednacti('p16_zeme', V('p16_cukr'));
  function promitni() {
    const im = obr(V('p16_cukr')),
      d = D[V('p16_cukr')],
      { y, h } = jev();
    if (!im || !d) return null;
    const P = kryj(g, im, 0, y, K.W, h);
    return (X, Y, Z) => {
      const q = d.m.map((a) => a[0] * X + a[1] * Y + a[2] * Z + a[3]);
      return [P.x((q[0] / q[3] + 1) / 2), P.y((1 - q[1] / q[3]) / 2)];
    };
  }
  function zeme(now, a, sber) {
    const { y, h } = jev(),
      cx = K.W / 2,
      cy = y + h * 0.45,
      R = Math.min(h * 0.4, K.W * 0.43) * (1 + 0.05 * hl(sat((now - st.tl) / 14000))),
      kx = cx,
      ky = y + h * (vysku() ? 0.5 : 0.47),
      im = obr('p16_zeme');
    const p = 1 - hl(sat(sber * 2.2));
    if (p > 0 && im) {
      const q = R / 0.4464;
      g.globalAlpha = a * p;
      g.drawImage(im, cx - q / 2, cy - q / 2, q, q);
    }
    g.globalCompositeOperation = 'lighter';
    const v = Math.max(1.2, R / 170);
    for (let i = 0; i < B0.length; i++) {
      const [x, Y, z, q1, q2, q3, q4] = B0[i],
        zd = 0.5 + q4 * 0.5;
      /* sběr do kostky: každý bod vyrazí jindy a letí spirálou */
      const u = hl(sat((sber - q1 * 0.45) / 0.55));
      if (u >= 1) continue;
      const vid = z > 0.02 ? 1 : 0;
      if (u <= 0 && !vid) continue;
      const x0 = cx + x * R,
        y0 = cy - Y * R,
        f = Math.atan2(y0 - ky, x0 - kx) + u * (2.4 + q2 * 2.2),
        d = Math.hypot(x0 - kx, y0 - ky) * (1 - u) + 2;
      const px = kx + Math.cos(f) * d,
        py = ky + Math.sin(f) * d * mix(1, 0.75, u);
      /* v klidu jen občas zajiskří nad skutečnými světly, při sběru svítí všechny */
      const jis = Math.max(0, Math.sin(now / 700 + q3 * 60)) ** 6;
      g.globalAlpha = a * zd * (u > 0 ? 1 : jis * 0.9 * sat(z * 3));
      g.fillStyle = q3 < 0.75 ? '#ffd58c' : '#fff4dc';
      const s = v * (1 + q2 * 0.8) * (1 - u * 0.4);
      g.fillRect(px, py, s, s);
    }
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
  }
  function kostka(now, a, t) {
    const P = promitni();
    if (!P) return;
    if (a < 1) {
      g.globalAlpha = 1 - a;
      g.fillStyle = '#04060c';
      g.fillRect(0, 0, K.W, K.H);
      g.globalAlpha = 1;
    }
    const [sx, sy] = P(0, 0, 0.63),
      zab = Math.exp(-Math.pow((t - 0.35) / 0.5, 2));
    if (zab > 0.02) K.zar(sx, sy, K.m() * 0.55, 'rgba(255, 226, 170, 0.95)', zab * 0.85);
    /* hrana 1,26 cm */
    const b = hl(sat((t - 1.5) / 0.8));
    if (b > 0 && st.f === '1') {
      const co = Math.cos(0.62),
        si = Math.sin(0.62),
        q = (x, y, z) => P(x * co - y * si, x * si + y * co, z),
        [ax, ay] = q(-0.63, -0.7, -0.02),
        [bx, by] = q(0.63, -0.7, -0.02);
      g.globalAlpha = b;
      g.strokeStyle = 'rgba(255, 243, 216, 0.95)';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(ax, ay + 10);
      g.lineTo(bx, by + 10);
      for (const [x, y] of [
        [ax, ay],
        [bx, by],
      ]) {
        g.moveTo(x, y + 4);
        g.lineTo(x, y + 16);
      }
      g.stroke();
      K.titul('1,3 cm', (ax + bx) / 2, (ay + by) / 2 + 32, 20, '#ffe9bd', 'center');
      const [tx, ty] = P(0, 0, 1.5);
      K.titul('celé lidstvo bez prázdna', tx, ty - (vysku() ? 34 : 20), vysku() ? 22 : 31, '#fff3d8', 'center');
      g.globalAlpha = 1;
    }
    /* váha celého lidstva: deska praská */
    if (st.f === 'vaha') {
      const u = (now - st.tv) / 1000,
        otr = u < 0.5 ? Math.sin(u * 70) * 3 * (0.5 - u) : 0;
      g.save();
      g.translate(otr, 0);
      /* kreslit jen mimo obrys kostky (osm rohů, konvexní obal) */
      const co = Math.cos(0.62),
        si = Math.sin(0.62),
        rohy = [];
      for (const x of [-0.66, 0.66])
        for (const y of [-0.66, 0.66]) for (const z of [0, 1.29]) rohy.push(P(x * co - y * si, x * si + y * co, z));
      const obal = konvex(rohy);
      g.beginPath();
      g.rect(0, 0, K.W, K.H);
      obal.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.closePath();
      g.clip('evenodd');
      for (const o of PRASK) {
        const n = sat((u - 0.12 - o.z * 0.55) / 0.75) * (o.b.length - 1);
        if (n <= 0) continue;
        const L = [],
          Q = [];
        for (let i = 0; i <= Math.ceil(n); i++) {
          const v = i <= n ? 1 : n - i + 1,
            q0 = o.b[Math.max(0, i - 1)],
            q1 = o.b[i],
            x = mix(q0[0], q1[0], v),
            y = mix(q0[1], q1[1], v),
            w = i >= n ? 0 : q1[2] / 2,
            n0 = o.b[Math.min(o.b.length - 1, i + 1)],
            f = Math.atan2(n0[1] - q0[1], n0[0] - q0[0]) + Math.PI / 2;
          L.push(P(x + Math.cos(f) * w, y + Math.sin(f) * w, 0));
          Q.push(P(x - Math.cos(f) * w, y - Math.sin(f) * w, 0));
        }
        g.fillStyle = '#030304';
        g.beginPath();
        L.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        for (let i = Q.length - 1; i >= 0; i--) g.lineTo(Q[i][0], Q[i][1]);
        g.closePath();
        g.fill();
        /* hrana, na kterou dopadá světlo */
        g.strokeStyle = 'rgba(255, 232, 200, 0.62)';
        g.lineWidth = 1.1;
        g.beginPath();
        Q.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.stroke();
      }
      g.restore();
      const [tx, ty] = P(0, 0, 1.5);
      g.globalAlpha = hl(sat((u - 0.6) / 0.6));
      K.titul('500 000 000 000 kg', tx, ty - (vysku() ? 34 : 20), vysku() ? 27 : 38, '#ffe9bd', 'center');
      g.globalAlpha = 1;
    }
  }
  /* neutronová hvězda: žhavá koule, siločáry dipólu a dva svazky, které otáčením mávají jako maják */
  function neutron(now, a) {
    const { y, h } = jev(),
      cx = K.W / 2,
      cy = y + h * 0.45,
      R = Math.min(h, K.W) * 0.15,
      t = now / 1000;
    g.globalAlpha = a;
    g.fillStyle = '#02040b';
    g.fillRect(0, 0, K.W, K.H);
    K.hvezdy(1967, 420, a * 0.9);
    g.save();
    g.beginPath();
    g.rect(0, y, K.W, h);
    g.clip();
    g.translate(cx, cy);
    g.rotate(-0.38);
    g.globalCompositeOperation = 'lighter';
    /* osa pole je skloněná k ose otáčení: v obraze se kývá */
    const fz = t * 1.7,
      nakl = 0.52 * Math.sin(fz),
      hl2 = 0.35 + 0.65 * Math.pow(Math.abs(Math.cos(fz)), 3);
    g.rotate(nakl);
    for (const s of [-1, 1]) {
      const L = Math.max(K.W, h) * 0.8,
        gr = g.createLinearGradient(0, 0, 0, -s * L);
      gr.addColorStop(0, `rgba(150, 196, 255, ${0.75 * hl2})`);
      gr.addColorStop(0.25, `rgba(110, 160, 255, ${0.28 * hl2})`);
      gr.addColorStop(1, 'rgba(90, 140, 255, 0)');
      g.globalAlpha = a;
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(-R * 0.1, -s * R * 0.8);
      g.lineTo(-L * 0.1, -s * L);
      g.lineTo(L * 0.1, -s * L);
      g.lineTo(R * 0.1, -s * R * 0.8);
      g.closePath();
      g.fill();
    }
    g.lineWidth = 1.1;
    for (let k = 0; k < 7; k++) {
      const q = 1.5 + k * 0.62;
      for (const s of [-1, 1]) {
        g.globalAlpha = a * (0.5 - k * 0.055) * (0.8 + 0.2 * Math.sin(t * 2 - k));
        g.strokeStyle = '#7fb0ff';
        g.beginPath();
        let prvni = true;
        for (let i = 0; i <= 60; i++) {
          /* siločára dipólu: r = L·sin²θ */
          const th = (i / 60) * Math.PI,
            rr = R * q * Math.sin(th) ** 2;
          if (rr < R * 0.98) continue;
          const X = s * rr * Math.sin(th),
            Y = -rr * Math.cos(th);
          prvni ? g.moveTo(X, Y) : g.lineTo(X, Y);
          prvni = false;
        }
        g.stroke();
      }
    }
    g.globalAlpha = a;
    K.zar(0, 0, R * 3.4, 'rgba(120, 170, 255, 0.55)', a);
    K.zar(0, 0, R * 1.7, 'rgba(190, 216, 255, 0.95)', a);
    g.globalCompositeOperation = 'source-over';
    const gr = g.createRadialGradient(-R * 0.25, -R * 0.3, R * 0.05, 0, 0, R);
    gr.addColorStop(0, '#ffffff');
    gr.addColorStop(0.55, '#d8e6ff');
    gr.addColorStop(0.9, '#8fb6ff');
    gr.addColorStop(1, '#5b86e8');
    g.globalAlpha = a;
    K.kruh(0, 0, R, gr);
    g.globalAlpha = a;
    for (const s of [-1, 1]) K.zar(0, -s * R * 0.82, R * 0.5, 'rgba(255, 255, 255, 1)', a * hl2);
    g.restore();
    g.globalAlpha = a;
    K.stitek('neutronová hvězda', cx + R * 0.72, cy + R * 0.66, cx + R * (vysku() ? 1.1 : 2.1), cy + R * 1.75, a, 16);
    g.globalAlpha = a;
    K.text(
      'hmota hustá jako jádra atomů',
      cx + R * (vysku() ? 1.1 : 2.1) + 10,
      cy + R * 1.75 + 24,
      13.5,
      '#dfe8ff',
      'left',
      500
    );
    g.globalAlpha = 1;
  }
  return {
    faze(f, rychle) {
      const now = performance.now(),
        t = rychle ? now - 12000 : now;
      if (f === 'lide') st.tl = t;
      if (f === '1') ((st.tk = t), st.f !== 'lide' && (st.tl = now - 12000));
      if (f === 'vaha') ((st.tv = t), st.tk || (st.tk = now - 12000));
      if (f === 'neutron') st.tn = t;
      st.f = f;
    },
    stav: () => ({ faze: st.f }),
    draw() {
      const now = performance.now(),
        { y, h } = jev();
      g.fillStyle = '#04060c';
      g.fillRect(0, 0, K.W, K.H);
      if (st.f === 'neutron') {
        const u = hl(sat((now - st.tn) / 1600));
        if (u < 1) kostka(now, 1, 20);
        neutron(now, u);
        return;
      }
      if (st.f === 'lide') {
        const t = (now - st.tl) / 1000;
        K.hvezdy(8, 160, 0.5);
        zeme(now, hl(sat(t / 1.4)), 0);
        g.globalAlpha = hl(sat((t - 1.6) / 0.9));
        K.titul(
          'víc než 8 miliard lidí',
          K.W / 2,
          y + h * 0.45 + Math.min(h * 0.4, K.W * 0.43) * 1.05 + (vysku() ? 40 : 30),
          vysku() ? 21 : 29,
          '#ffe9bd',
          'center'
        );
        g.globalAlpha = 1;
        return;
      }
      const t = (now - st.tk) / 1000,
        sb = sat(t / 3.2),
        k = hl(sat((t - 1.7) / 1.4));
      if (k > 0) kostka(now, k, t - 2.6);
      if (sb < 1) zeme(now, 1 - sat((t - 2.9) / 0.3), sb);
    },
  };
}

export function createDotek(K) {
  const g = K.g;
  /* d = o kolik je kůže přitlačená (0 = volně, 1 = nejblíž, kam ji oblaka pustí) */
  const st = { f: '1', d: 0, cil: 0, tah: null, v: 0, auto: null, sily: 0, at: null, klic: '' };
  const dob = dobeh();
  /* oblak jednoho atomu jako předkreslený obrázek: [barva okraje, barva středu, poměrná velikost] */
  const DRUH = {
      C: ['255, 150, 120', '255, 214, 190', 1],
      H: ['255, 206, 186', '255, 244, 236', 0.72],
      N: ['214, 130, 190', '250, 206, 240', 0.94],
      O: ['255, 110, 96', '255, 200, 180', 0.92],
      Si: ['70, 160, 190', '190, 240, 250', 1.12],
      Os: ['96, 190, 255', '214, 240, 255', 0.88],
    },
    SPR = {};
  for (const k in DRUH) {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const q = c.getContext('2d'),
      gr = q.createRadialGradient(64, 64, 0, 64, 64, 64),
      [b, s] = DRUH[k];
    gr.addColorStop(0, `rgba(${s}, 0.95)`);
    gr.addColorStop(0.07, `rgba(${s}, 0.62)`);
    gr.addColorStop(0.22, `rgba(${b}, 0.42)`);
    gr.addColorStop(0.62, `rgba(${b}, 0.17)`);
    gr.addColorStop(1, `rgba(${b}, 0)`);
    q.fillStyle = gr;
    q.fillRect(0, 0, 128, 128);
    SPR[k] = c;
  }
  const geo = () => {
    const T = K.H * 0.09,
      B = K.H * 0.91,
      cy = (T + B) / 2,
      h = B - T,
      ra = Math.min(K.W, h) * 0.062 /* poloměr oblaku jednoho atomu */,
      xs = K.W * 0.6 /* povrch skla */,
      mez0 = ra * 5.4,
      mezMin = ra * 1.15;
    return { T, B, cy, h, ra, xs, mez0, mezMin };
  };
  /* rozmístění: kůže nepravidelné řetězce uhlíku, vodíku, dusíku a kyslíku, na povrchu vodíky; sklo síť křemíku a kyslíku */
  function priprav() {
    const { T, B, ra, xs } = geo(),
      kl = `${K.W}x${K.H}`;
    if (st.klic === kl) return;
    st.klic = kl;
    const r = rng(1967),
      o = [],
      dy = ra * 1.32,
      dx = ra * 1.16;
    let i = 0;
    for (let y = T - dy; y < B + dy; y += dy, i++) {
      const vlna = Math.sin(y * 0.011 + 0.6) * ra * 0.9 + Math.sin(y * 0.031) * ra * 0.35;
      for (let j = 0; j * dx < xs + ra * 3; j++) {
        const u = r(),
          d = j === 0 ? 'H' : u < 0.36 ? 'C' : u < 0.78 ? 'H' : u < 0.88 ? 'N' : 'O';
        o.push({
          s: 0,
          d,
          x: -j * dx - (i % 2 ? dx / 2 : 0) + vlna * Math.exp(-j / 5) + (r() - 0.5) * ra * 0.5,
          y: y + (r() - 0.5) * ra * 0.5,
          j,
          f: r() * TAU,
          z: 0.55 + 0.45 * r(),
        });
      }
      for (let j = 0; j * dx < K.W - xs + ra * 3; j++) {
        const u = r();
        o.push({
          s: 1,
          d: (i + j) % 3 ? 'Os' : 'Si',
          x: j * dx + (i % 2 ? dx / 2 : 0) + (r() - 0.5) * ra * 0.36,
          y: y + (r() - 0.5) * ra * 0.36,
          j,
          f: u * TAU,
          z: 0.55 + 0.45 * r(),
        });
      }
    }
    st.at = o;
  }
  return {
    faze(f, rychle) {
      st.f = f;
      if (f === 'odpor') st.auto = { t0: performance.now() - (rychle ? 9000 : 0) };
      if (f === '1') ((st.d = st.cil = 0), (st.auto = null));
    },
    volna: () => st.f === '1' || st.f === 'odpor',
    stav: () => ({ faze: st.f, d: +st.d.toFixed(3), sily: st.sily }),
    klik(e) {
      if (st.f !== '1' && st.f !== 'odpor') return false;
      st.auto = null;
      st.tah = { x0: e.clientX, d0: st.cil };
      const { mez0, mezMin } = geo(),
        L = mez0 - mezMin;
      const pohyb = (q) => st.tah && (st.cil = sat(st.tah.d0 + (q.clientX - st.tah.x0) / L));
      const konec = () => {
        window.removeEventListener('pointermove', pohyb);
        window.removeEventListener('pointerup', konec);
        st.tah = null;
        st.cil = Math.min(st.cil, 0.82); /* pustí: oblaka kůži trochu odtlačí zpátky */
      };
      window.addEventListener('pointermove', pohyb);
      window.addEventListener('pointerup', konec);
      return true;
    },
    draw() {
      priprav();
      const { T, B, cy, h, ra, xs, mez0, mezMin } = geo(),
        now = performance.now(),
        t = now / 1000;
      if (st.auto) {
        /* samo: kůže se přiblíží, oblaka se zhustí a odtlačí ji zpátky na mezeru */
        const u = (now - st.auto.t0) / 1000;
        st.cil = u < 1.8 ? hl(sat(u / 1.8)) : 1 - 0.18 * hl(sat((u - 1.8) / 1.2));
      }
      dob.krok(t);
      st.d += (st.cil - st.d) * dob.podil(0.22);
      const mez = mix(mez0, mezMin, st.d),
        xk = xs - mez /* povrch kůže */,
        xm = (xk + xs) / 2,
        tlak = sat((st.d - 0.45) / 0.55);
      st.sily = +tlak.toFixed(2);
      const bg = g.createLinearGradient(0, 0, K.W, 0);
      bg.addColorStop(0, '#1a0a0c');
      bg.addColorStop(sat(xk / K.W), '#0c0709');
      bg.addColorStop(sat(xs / K.W), '#040a12');
      bg.addColorStop(1, '#06141f');
      g.fillStyle = bg;
      g.fillRect(0, 0, K.W, K.H);
      g.save();
      g.beginPath();
      g.rect(0, T, K.W, h);
      g.clip();
      g.globalCompositeOperation = 'lighter';
      for (const a of st.at) {
        const kmit = ra * 0.07,
          /* u mezery se oblaka při tlaku zplošťují a řady se k sobě stlačí */
          bl = Math.exp(-a.j / 2.2),
          sm = a.s ? 1 : -1,
          x = (a.s ? xs : xk) + a.x + sm * tlak * bl * ra * 0.28 + Math.sin(t * 3.1 + a.f) * kmit,
          y = a.y + Math.cos(t * 2.7 + a.f * 1.7) * kmit;
        if (x < -ra * 2 || x > K.W + ra * 2) continue;
        const R = ra * 1.72 * DRUH[a.d][2],
          zp = 1 - 0.34 * tlak * bl;
        g.globalAlpha = Math.min(1, a.z * (0.62 + 0.38 * Math.exp(-a.j / 6)) * (1 + 0.5 * tlak * bl));
        g.drawImage(SPR[a.d], x - R * zp, y - R / Math.sqrt(zp), 2 * R * zp, (2 * R) / Math.sqrt(zp));
      }
      /* napětí v mezeře: světlo se zhustí tam, kde se oblaka odpuzují */
      if (tlak > 0.02) {
        for (const [w, c, k] of [
          [ra * 1.5, 'rgba(255, 214, 130, 0.10)', 0.5],
          [ra * 0.5, 'rgba(255, 226, 160, 0.22)', 0.8],
          [1.6, 'rgba(255, 246, 220, 0.9)', 1],
        ]) {
          g.globalAlpha = tlak;
          g.strokeStyle = c;
          g.lineWidth = w;
          g.beginPath();
          for (let y = T - 4; y <= B + 4; y += 6) {
            const x =
              xm +
              Math.sin(y * 0.011 + 0.6) * ra * 0.42 +
              Math.sin(y * 0.06 + t * 5) * 2.2 * k +
              Math.sin(y * 0.023 - t * 3.3) * 2.6 * k;
            y < T ? g.moveTo(x, y) : g.lineTo(x, y);
          }
          g.stroke();
        }
      }
      g.restore();
      g.globalAlpha = 1;
      const ty = T + (K.W > 760 ? 34 : 64);
      K.textPill('tvoje kůže', K.W * 0.17, ty, 16, '#ffe2d6', 'center', 700);
      K.textPill('sklo', Math.min(K.W - 50, xs + (K.W - xs) / 2), ty, 16, '#dcefff', 'center', 700);
      if (tlak < 0.3)
        K.stitek(
          'oblak elektronů kolem jádra',
          xk - ra * 0.2,
          cy - ra * 1.1,
          xk - ra * 2.6,
          cy - ra * 3.4,
          1 - tlak * 3.3,
          14.5
        );
      if (tlak > 0.05) {
        /* odpuzování: šipky od mezery do obou stran, tepou */
        const p = (t * 1.3) % 1;
        for (const y of [cy - ra * 2.2, cy + ra * 2.2])
          for (const sm of [-1, 1])
            for (let k = 0; k < 3; k++) {
              const u = (k + p) / 3,
                x = xm + sm * ra * (1.3 + u * 3.4);
              g.globalAlpha = tlak * Math.sin(u * Math.PI);
              g.strokeStyle = '#ffe9bd';
              g.lineWidth = 3;
              g.lineCap = g.lineJoin = 'round';
              g.beginPath();
              g.moveTo(x - sm * 6, y - 10);
              g.lineTo(x + sm * 4, y);
              g.lineTo(x - sm * 6, y + 10);
              g.stroke();
            }
        g.globalAlpha = tlak;
        K.textPill('odpuzují se', xm, cy, 16, '#fff2c8', 'center', 700);
        g.globalAlpha = 1;
        if (st.d > 0.75) K.textPill('mezera zůstane', xm, B - (K.W > 760 ? 104 : 138), 14.5, '#fff8e8', 'center', 600);
      }
      if (st.f === '1' && st.d < 0.05 && !st.tah)
        K.textPill(
          'táhni kůži doprava ke sklu',
          K.W * (K.W > 760 ? 0.24 : 0.4),
          B - (K.W > 760 ? 104 : 138),
          15,
          '#fff2d0',
          'center',
          600
        );
    },
  };
}
