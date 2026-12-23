// Soustava 200 – P02 Slunce o půlnoci (3.2): koule SNO v Kanadě a tři druhy neutrin (F-NEU-06). Akrylová koule 12 m s tisícem
// tun těžké vody v kleci s čidly (vlastní model podle Boger a kol. 2000). Podíl elektronových 0,317 změřil SNO (2013), zbytek je
// napůl mionových a tauonových (zjednodušení, přesně se zatím měří). Změna druhu se kreslí uvnitř Slunce: u silných neutrin
// z bóru 8 se opravdu odehraje cestou z jádra k povrchu.
import { dio } from './dio.js';
import { DRUHY } from './neu_deska.js';
import ILU from '../../data/ilustrace.json';
import { hl, sat, mix, rng, TAU } from './bunka_kresba.js';

const PODIL = [0.317, 0.3415, 0.3415],
  JM = ['elektronové', 'mionové', 'tauonové'],
  RS = 0.4004; /* poloměr Slunce v obrazu p02_slunce */
const michej = (a, b, u) => {
  const A = a.split(',').map(Number),
    B = b.split(',').map(Number);
  return A.map((x, i) => Math.round(mix(x, B[i], u))).join(',');
};

export function createKoule(K) {
  const D = dio(K),
    J = ILU.p02_koule,
    st = { n: 0, t0: 0 };
  /* Slunce o poloměru r se středem (x, y); a = jas */
  const slunce = (x, y, r, a = 1) => {
    if (a <= 0) return;
    const v = r / RS;
    D.g.globalCompositeOperation = 'lighter';
    D.obraz('p02_slunce', x - v / 2, y - v / 2, v, v, Math.min(1, a));
    D.g.globalCompositeOperation = 'source-over';
  };
  const r0 = rng(31),
    P = Array.from({ length: 150 }, (_, i) => [r0(), r0(), 0.7 + 0.6 * r0(), i % 3, r0()]);
  /* proud neutrin přes obdélník zleva zdola doprava nahoru; vidi(druh, x, y) = zableskne se */
  function proud(t, x0, y0, w, h, n, a, vidi, vel = 1) {
    const g = D.g;
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const [f, p, v, k] = P[i],
        u = (f + t * 0.085 * v) % 1,
        x = x0 + (u * 1.3 - 0.15) * w,
        y = y0 + h * (1.12 * p + 0.14 - 0.3 * u),
        j = vidi(k, x, y, i),
        b = DRUHY[k];
      g.strokeStyle = `rgba(${b},${0.34 * a})`;
      g.lineWidth = 1.3 * vel;
      g.beginPath();
      g.moveTo(x - 26 * vel, y + 6 * vel);
      g.lineTo(x, y);
      g.stroke();
      D.svit(x, y, 7 * vel, b, a * 0.8);
      if (j > 0) {
        D.svit(x, y, 30 * vel, b, a * j);
        D.svit(x, y, 9 * vel, '255,255,255', a * j);
      }
    }
    g.globalCompositeOperation = 'source-over';
  }
  /* obraz do poloviny plochy (vlevo nebo vpravo, na telefonu nahoře a dole) */
  function pulka(jm, k, a, kolem) {
    const g = D.g,
      [x, y, w, h] = D.tel ? [0, k ? D.H / 2 : 0, D.W, D.H / 2] : [k ? D.W / 2 : 0, 0, D.W / 2, D.H],
      H = Math.max(h, (w * 9) / 16) * 1.06,
      M = (H * 16) / 9;
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    D.obraz(jm, x + w / 2 - M / 2 + D.px(0.15), y + h / 2 - H / 2 + D.py(0.15), M, H, a);
    kolem(x, y, w, h);
    g.restore();
  }
  /* obraz koule; na telefonu menší, aby se vešla na šířku, nahoře a dole do ztracena */
  function plat(z, a) {
    if (!D.tel) return D.deska('p02_koule', 0.18, 0.5, 0.52, z, a);
    const g = D.g,
      H = D.H * z,
      M = (H * 16) / 9,
      x0 = D.W / 2 - M / 2,
      y0 = D.T + (D.B - D.T) * 0.46 - H * 0.52;
    D.obraz('p02_koule', x0, y0, M, H, a);
    for (const [y, k] of [
      [y0, 1],
      [y0 + H, -1],
    ]) {
      const gr = g.createLinearGradient(0, y, 0, y + k * H * 0.2);
      gr.addColorStop(0, 'rgba(2,4,10,1)');
      gr.addColorStop(1, 'rgba(2,4,10,0)');
      g.fillStyle = gr;
      g.fillRect(0, k > 0 ? y - 1 : y - H * 0.2, D.W, H * 0.2 + 1);
    }
    return { x: (u) => x0 + u * M, y: (w) => y0 + w * H, m: M };
  }
  /* tenká akrylová stěna koule: ve vodě skoro neviditelná, ukáže ji lem */
  const okraj = (x, y, r, a) => {
    const g = D.g,
      gr = g.createRadialGradient(x, y, r * 0.86, x, y, r);
    gr.addColorStop(0, 'rgba(150,214,255,0)');
    gr.addColorStop(1, `rgba(170,224,255,${0.3 * a})`);
    g.fillStyle = gr;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
    g.strokeStyle = `rgba(206,238,255,${0.5 * a})`;
    g.lineWidth = 1.4;
    g.stroke();
  };
  const predel = (a) => {
    const g = D.g;
    g.strokeStyle = `rgba(255,236,200,${0.5 * a})`;
    g.lineWidth = 1.5;
    g.beginPath();
    if (D.tel) (g.moveTo(0, D.H / 2), g.lineTo(D.W, D.H / 2));
    else (g.moveTo(D.W / 2, 0), g.lineTo(D.W / 2, D.H));
    g.stroke();
  };
  return {
    /* d0 až d3 = kolik druhů je zapnutých */
    faze(f, rychle) {
      const m = /^d(\d)$/.exec(f);
      if (m) ((st.n = +m[1]), (st.t0 = performance.now() - (rychle ? 9999 : 0)));
    },
    stav: () => ({ n: st.n }),
    draw(t, f, tf) {
      const g = D.g,
        v = D.tel ? 14 : 18;
      g.fillStyle = '#02040a';
      g.fillRect(0, 0, D.W, D.H);
      if (f === 'tri') {
        /* tři druhy; Slunce posílá jen první z nich */
        D.deska('p02_koule', 0.18, 0.5, 0.52, 1.1, 0.14);
        const u = hl(sat((tf - 2.7) / 1)),
          R = D.tel ? D.W * 0.95 : D.W * 0.6,
          Y = (D.tel ? D.H * 0.7 : D.H * 0.69) + R + (1 - u) * D.H * 0.4;
        if (u > 0) slunce(D.W / 2, Y, R, u);
        const poz = (i) => (D.tel ? [D.W * (0.2 + 0.3 * i), D.H * 0.36] : [D.W * (0.24 + 0.26 * i), D.H * 0.4]),
          r = D.tel ? 40 : Math.min(74, D.W * 0.055);
        const [bx, by] = poz(0);
        for (let i = 0; i < 46 && u > 0; i++) {
          const [f0, p, w] = P[i],
            k = (f0 + t * 0.3 * w) % 1,
            xs = D.W / 2 + (p - 0.5) * D.W * 0.16,
            ys = Y - R + 30,
            x = mix(xs, bx + (p - 0.5) * r * 1.2, k),
            y = mix(ys, by, k);
          D.svit(x, y, 8, DRUHY[0], u * sat(k / 0.1) * sat((1 - k) / 0.15));
        }
        DRUHY.forEach((b, i) => {
          const a = hl(sat((tf - 0.25 - i * 0.45) / 0.6)),
            j = i ? mix(1, 0.3, u) : 1,
            [x, y] = poz(i),
            q = r * (1 + 0.05 * Math.sin(t * 2.2 + i * 2));
          D.svit(x, y, q * 2.1, b, a * j * 0.9);
          D.svit(x, y, q * 0.95, b, a * j);
          D.svit(x, y, q * 0.55, '255,255,255', a * j);
          D.titul(JM[i], x, y + r * 1.7, D.tel ? 17 : 27, { zar: 'center', a: a * mix(1, j, 0.7) });
        });
        return D.vineta(0.3);
      }
      if (f === 'srovnani' || f === 'nobel') {
        const nob = f === 'nobel',
          a2 = nob ? 1 : hl(sat((tf - 3.6) / 0.8)),
          jas = nob ? mix(1, 0.32, hl(sat((tf - 0.2) / 1))) : 1;
        ['p02_nadrz_t', 'p02_koule'].forEach((jm, k) => {
          const a = k ? mix(0.3, 1, a2) : nob ? 1 : mix(1, 0.75, a2);
          pulka(nob && !k ? 'p02_nadrz' : jm, k, a * jas, (x, y, w, h) => {
            if (nob) return;
            /* nádrž v Japonsku: elektronová naplno, ostatní asi šestkrát méně (pružný rozptyl na elektronech) */
            const cx = x + w / 2,
              cy = y + h / 2,
              rr = Math.min(w, h) * (k ? 0.3 : 0.62);
            const yy = D.tel ? (k ? D.B - 34 : h - 46) : D.B - 40,
              hp = yy - (D.tel ? 44 : 60) - y;
            proud(
              t,
              x,
              y,
              w,
              hp,
              66,
              a,
              (dr, px, py, i) => {
                if (Math.hypot(px - cx, py - cy) > rr) return 0;
                return k || dr === 0 ? 1 : i % 18 < 3 ? 0.8 : 0;
              },
              D.tel ? 0.8 : 1
            );
            /* co detektor vidí: velikost světla = citlivost */
            const od = Math.min(w * 0.26, 130);
            DRUHY.forEach((b, i) => {
              const c = k || !i ? 1 : 1 / 6,
                q = (D.tel ? 17 : 27) * Math.sqrt(c);
              D.svit(cx + (i - 1) * od, yy, q * 2, b, a);
              D.svit(cx + (i - 1) * od, yy, q * 0.8, '255,255,255', a);
              D.napis(JM[i], cx + (i - 1) * od, yy + (D.tel ? 26 : 40), D.tel ? 11.5 : 14, {
                zar: 'center',
                a: a * (c < 1 ? 0.65 : 1),
              });
            });
            D.titul(k ? 'Kanada' : 'Japonsko', cx, D.tel ? y + (k ? 40 : D.T + 30) : D.T + 44, D.tel ? 24 : 36, {
              zar: 'center',
              a,
            });
          });
        });
        predel(nob ? jas : 1);
        D.vineta(0.4);
        if (nob) {
          const a = hl(sat((tf - 0.35) / 0.7)) * (1 - sat((tf - 2.5) / 0.5)),
            b = hl(sat((tf - 3) / 0.8));
          D.titul('2002', D.W / 2, D.H * 0.46, D.tel ? 74 : Math.min(150, D.W * 0.12), { zar: 'center', a });
          D.svit(D.W / 2, D.H * (D.tel ? 0.5 : 0.27), D.W * 0.28, '255,190,80', 0.3 * b);
          D.titul(
            'Nobelova cena 2015',
            D.W / 2,
            D.tel ? D.H * 0.5 : D.H * 0.29,
            D.tel ? 29 : Math.min(58, D.W * 0.045),
            { zar: 'center', a: b, barva: '#ffd98a' }
          );
          [
            ['Takaaki Kajita', 'japonská nádrž Super-Kamiokande'],
            ['Arthur B. McDonald', 'kanadská koule SNO'],
          ].forEach(([jm, co], k) => {
            const c = hl(sat((tf - 5.2 - k * 1.5) / 0.8)),
              x = D.tel ? D.W / 2 : D.W * (k ? 0.75 : 0.25),
              y = D.tel ? D.H * (k ? 0.73 : 0.27) : D.H * 0.56;
            D.titul(jm, x, y, D.tel ? 24 : 34, { zar: 'center', a: c });
            D.napis(co, x, y + (D.tel ? 26 : 38), D.tel ? 13 : 16.5, { zar: 'center', a: c, barva: '#cfe4ff' });
          });
        }
        return;
      }
      if (f === 'zmena') {
        /* z jádra vyletí samá elektronová; než opustí Slunce, dvě třetiny změní druh */
        const C = D.tel ? [D.W * 0.5, D.T + D.H * 0.14] : [D.W * 0.23, D.H * 0.5],
          R = D.tel ? D.W * 0.44 : D.H * 0.37,
          L = D.tel ? D.H * 0.72 : D.W * 0.85,
          s = D.tel ? [0, 1] : [1, 0],
          a = hl(sat(tf / 0.8));
        D.vrstva('p02hvezdy', 0.05, (x) => {
          const r = rng(8);
          for (let i = 0; i < 170; i++) {
            x.globalAlpha = 0.5 * r() ** 2;
            x.fillStyle = '#dfe9ff';
            x.fillRect(r() * D.W, r() * D.H, 1.4, 1.4);
          }
          x.globalAlpha = 1;
        });
        slunce(C[0], C[1], R, 0.5 * a);
        D.svit(C[0], C[1], R * 0.34, '255,236,170', 0.9 * a);
        g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 132; i++) {
          const [f0, p, w, k] = P[i],
            u = (f0 + t * 0.11 * w) % 1,
            d = u * L,
            fi = (p - 0.5) * 0.44,
            kl = Math.min(d, R * 1.4),
            x = C[0] + s[0] * d + s[1] * (Math.sin(fi) * kl + (p - 0.5) * R * 0.25),
            y = C[1] + s[1] * d + s[0] * (Math.sin(fi) * kl + (p - 0.5) * R * 0.25),
            z = hl(sat((d / R - 0.4) / 0.42)) * hl(sat((tf - 1.6) / 1.2)),
            b = michej(DRUHY[0], DRUHY[k], z),
            j = a * sat(u / 0.04) * sat((1 - u) / 0.08);
          g.strokeStyle = `rgba(${b},${0.45 * j})`;
          g.lineWidth = 1.8;
          g.beginPath();
          g.moveTo(x - s[0] * 24, y - s[1] * 24);
          g.lineTo(x, y);
          g.stroke();
          D.svit(x, y, D.tel ? 9 : 12, b, j);
          D.svit(x, y, 4, '255,255,255', j);
        }
        g.globalCompositeOperation = 'source-over';
        const y1 = D.tel ? C[1] - 8 : C[1] - R * 0.52;
        D.napis('v jádru vznikají elektronová', D.tel ? D.W / 2 : C[0], D.tel ? y1 - R * 0.52 : y1, v, {
          zar: 'center',
          a: hl(sat((tf - 0.7) / 0.7)) * (D.tel ? 0.95 : 1),
          barva: '#cfe6ff',
        });
        D.titul(
          'přilétají všechny tři druhy',
          D.tel ? D.W / 2 : D.W * 0.69,
          D.tel ? D.B - 30 : D.H * 0.27,
          D.tel ? 21 : 32,
          { zar: 'center', a: hl(sat((tf - 4.2) / 0.8)) }
        );
        return D.vineta(0.35);
      }
      if (f === 'slunce') {
        const R = Math.min(D.W * 0.46, D.H * 0.36) * (1 + 0.02 * tf);
        D.svit(D.W / 2, D.H / 2, R * 2.2, '255,180,60', 0.35);
        slunce(D.W / 2, D.H / 2, R, 1);
        return D.vineta(0.3);
      }
      /* koule: 1 = představení, d0 až d3 = posluchač zapíná druhy */
      const q = f === '1' ? plat(D.tel ? 0.64 : 1.01 + 0.006 * Math.min(tf, 8), 1) : plat(D.tel ? 0.58 : 1.08, 0.55);
      if (!q) return;
      const cx = q.x(J.stred[0]),
        cy = q.y(J.stred[1]),
        r = q.x(J.okraj[0]) - cx;
      if (f === '1') {
        D.svit(cx, cy, r * 1.25, '120,190,255', 0.16 + 0.04 * Math.sin(t * 1.3));
        okraj(cx, cy, r, 1);
        const a = hl(sat((tf - 4.2) / 0.8));
        D.vineta(D.tel ? 0.2 : 0.45);
        D.zastavka('Kanada, 2 km pod zemí', 'Koule SNO', tf - 0.6);
        /* míra: 12 metrů přes celý průměr */
        g.strokeStyle = `rgba(255,248,226,${0.9 * a})`;
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(cx - r * a, cy);
        g.lineTo(cx + r * a, cy);
        for (const k of [-1, 1]) {
          g.moveTo(cx + k * r * a, cy - 8);
          g.lineTo(cx + k * r * a, cy + 8);
        }
        g.stroke();
        D.popis('12 metrů', cx, cy + 22, v, a);
        D.titul('1 000 tun těžké vody', cx, cy - r * 0.32, D.tel ? 24 : 34, {
          zar: 'center',
          a: hl(sat((tf - 5.4) / 0.7)),
        });
        return;
      }
      const n = st.n,
        u = hl(sat((performance.now() - st.t0) / 1100)),
        p = PODIL.map((x, i) => (i < n - 1 ? x : i === n - 1 ? x * u : 0)),
        S = p[0] + p[1] + p[2];
      proud(
        t,
        0,
        D.T,
        D.W,
        D.B - D.T,
        120,
        0.85,
        (k, x, y) => (k < n && Math.hypot(x - cx, y - cy) < r * 0.98 ? 1 : 0),
        D.tel ? 0.8 : 1.1
      );
      okraj(cx, cy, r, 0.6);
      D.svit(cx, cy, r * 1.5, '255,190,90', 0.45 * S);
      slunce(cx, cy, r * 0.74, 0.05 + 0.95 * S ** 1.15);
      /* prstenec: kolik neutrin je vidět */
      const rr = r * 1.1,
        w = D.tel ? 7 : 11;
      g.lineCap = 'butt';
      g.lineWidth = w;
      g.strokeStyle = 'rgba(210,228,255,0.14)';
      g.beginPath();
      g.arc(cx, cy, rr, 0, TAU);
      g.stroke();
      let f0 = -Math.PI / 2;
      p.forEach((x, i) => {
        if (x <= 0) return;
        g.strokeStyle = `rgb(${DRUHY[i]})`;
        g.beginPath();
        g.arc(cx, cy, rr, f0 + 0.012, f0 + x * TAU - 0.012);
        g.stroke();
        f0 += x * TAU;
      });
      const V = D.tel ? 40 : 74,
        X = D.tel ? D.W / 2 : (cx + rr + D.W) / 2 + 6,
        Y = D.tel ? D.T + 30 : D.H * 0.42;
      D.titul(`${Math.round(S * 100)} %`, X, Y, V, { zar: 'center', a: n ? 1 : 0.35 });
      D.napis('z neutrin od Slunce', X, Y + V * (D.tel ? 0.72 : 0.66), D.tel ? 13 : 15.5, {
        zar: 'center',
        barva: '#cfe4ff',
      });
      D.vineta(0.4);
    },
    stitek: (f) => (f === 'slunce' ? 'skutečný snímek (NASA/SDO)' : f === 'nobel' ? '' : 'ilustrace'),
  };
}
