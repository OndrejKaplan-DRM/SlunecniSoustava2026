// Soustava 200 – P02 Slunce o půlnoci (3.2): Super-Kamiokande (F-NEU-04). Hora Ikenojama ve skutečném tvaru (výšková data SRTM)
// s nádrží ve skutečné velikosti kilometr pod vrcholem; nádrž zevnitř (vlastní model: 33,8 × 36,2 m, 11 132 čidel po 70,7 cm).
// Polohy čidel počítá scéna ze stejné kamery jako model, takže Čerenkovův kužel (42°) rozsvítí právě ta čidla, na která dopadne.
import { dio } from './dio.js';
import ILU from '../../data/ilustrace.json';
import { hl, sat, mix, rng, TAU } from './bunka_kresba.js';

const R = 16.9,
  V = 36.2,
  ROZ = 0.707,
  KAM = { p: [-14.6, -3.2, 14.2], cil: [4.0, 1.2, 14.6], f: 16.5 / 36 } /* stejná jako v tools/ilustrace/neutrina.py */,
  UHEL = (42 * Math.PI) / 180;
const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  sk = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  kr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  norm = (a) => {
    const l = Math.hypot(...a);
    return a.map((x) => x / l);
  };
const FW = norm(minus(KAM.cil, KAM.p)),
  RI = norm(kr(FW, [0, 0, 1])),
  UP = kr(RI, FW);
/* bod nádrže (m) → podíl desky [u, v, hloubka] */
const prom = (b) => {
  const d = minus(b, KAM.p),
    z = sk(d, FW),
    q = KAM.f / Math.max(z, 0.05);
  return [0.5 + sk(d, RI) * q, 0.5 - ((sk(d, UP) * q) / 9) * 16, z];
};
let CID = null;
function cidla() {
  if (CID) return CID;
  const o = [];
  const pridej = (p, n) => {
    const q = prom([p[0] + n[0] * 0.12, p[1] + n[1] * 0.12, p[2] + n[2] * 0.12]);
    if (q[2] > 0.5 && q[0] > -0.03 && q[0] < 1.03 && q[1] > -0.03 && q[1] < 1.03)
      o.push({ p, u: q[0], v: q[1], z: q[2] });
  };
  for (let i = 0; i < 51; i++)
    for (let k = 0; k < 150; k++) {
      const a = ((k + 0.5) / 150) * TAU;
      pridej([R * Math.cos(a), R * Math.sin(a), ((i + 0.5) * V) / 51], [-Math.cos(a), -Math.sin(a), 0]);
    }
  for (const [z, s] of [
    [0, 1],
    [V, -1],
  ])
    for (let i = -24; i <= 24; i++)
      for (let k = -24; k <= 24; k++) if (Math.hypot(i, k) * ROZ < R - 0.3) pridej([i * ROZ, k * ROZ, z], [0, 0, s]);
  return (CID = o);
}
/* záblesk: elektron v bodě b letí směrem d; vrátí zasažená čidla s dobou letu světla. Rozptyl elektronu kužel rozmaže */
function zasah(b, d, seme, kolik = 0.62) {
  const r = rng(seme);
  return cidla()
    .map((c) => {
      const w = minus(c.p, b),
        l = Math.hypot(...w),
        th = Math.acos(Math.max(-1, Math.min(1, sk(w, d) / l))),
        od = (th - UHEL) / 0.075,
        s = kolik * Math.exp((-od * od) / 2) * Math.min(1.6, (13 / l) ** 2);
      return r() < s ? { c, l, j: 0.55 + 0.45 * r() } : null;
    })
    .filter(Boolean);
}
const SMER = norm([0.9, 0.1, 0.27]),
  BOD = [4.4, -1.4, 11.8];

export function createNadrz(K) {
  const D = dio(K),
    J = ILU.p02_hora,
    JN = ILU.p02_nadrz;
  let hlavni = null,
    drobne = null,
    q = null;
  /* deska nádrže; vrací převod podílu desky na plátno */
  const deska = (jm, t, a = 1, zv = 1.07) =>
    D.deska(jm, 0.16, D.tel ? 0.555 : 0.5, 0.5, zv + 0.012 * Math.sin(t * 0.12), a);
  const X = (b) => {
    const p = prom(b);
    return [q.x(p[0]), q.y(p[1]), p[2]];
  };
  const sviti = (c, a, barva = '140,214,255') => {
    const r = (q.m * 0.0052 * 15) / c.z;
    D.svit(q.x(c.u), q.y(c.v), r * 2.5, barva, Math.min(1, a));
    D.svit(q.x(c.u), q.y(c.v), r * 1.0, '240,250,255', Math.min(1, a));
  };
  /* proud neutrin zespodu skrz nádrž */
  const Q = (() => {
    const r = rng(9);
    return Array.from({ length: 420 }, () => {
      const f = r() * TAU,
        d = Math.sqrt(r()) * 17;
      return [Math.cos(f) * d + 3, Math.sin(f) * d, r(), 0.7 + 0.6 * r()];
    });
  })();
  function proud(t, a, n) {
    const g = D.g;
    g.globalCompositeOperation = 'lighter';
    g.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const [x, y, f, v] = Q[i],
        u = (f + t * 0.42 * v) % 1,
        s = mix(-26, 52, u),
        A = X([x + SMER[0] * s * 0.35, y + SMER[1] * s, s]),
        B = X([x + SMER[0] * (s + 3.4) * 0.35, y + SMER[1] * (s + 3.4), s + 3.4]);
      if (A[2] < 1.2 || B[2] < 1.2) continue;
      const j = a * sat(u / 0.1) * sat((1 - u) / 0.12) * Math.min(1, 9 / B[2] + 0.4),
        gr = g.createLinearGradient(A[0], A[1], B[0], B[1]);
      gr.addColorStop(0, 'rgba(120,190,255,0)');
      gr.addColorStop(1, `rgba(196,230,255,${Math.min(1, 1.25 * j).toFixed(3)})`);
      g.strokeStyle = gr;
      g.lineWidth = Math.min(4.5, Math.max(1.1, 20 / B[2]));
      g.beginPath();
      g.moveTo(A[0], A[1]);
      g.lineTo(B[0], B[1]);
      g.stroke();
      D.svit(B[0], B[1], Math.min(18, Math.max(5, 90 / B[2])), '200,232,255', j);
    }
    g.globalCompositeOperation = 'source-over';
  }
  const e1 = norm(kr(SMER, [0, 0, 1])),
    e2 = kr(SMER, e1);
  /* prstenec kuželu ve vzdálenosti s od místa srážky, končí na stěně */
  const konec = (d) => {
    /* kde paprsek z BOD směrem d narazí na plášť, dno nebo strop */
    const a = d[0] ** 2 + d[1] ** 2,
      b = 2 * (BOD[0] * d[0] + BOD[1] * d[1]),
      c = BOD[0] ** 2 + BOD[1] ** 2 - R * R,
      s1 = (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a),
      s2 = d[2] > 0 ? (V - BOD[2]) / d[2] : d[2] < 0 ? -BOD[2] / d[2] : 1e9;
    return Math.min(s1, s2);
  };
  const paprsky = Array.from({ length: 73 }, (_, i) => {
    const f = (i / 72) * TAU,
      d = [0, 1, 2].map((k) => SMER[k] * Math.cos(UHEL) + (e1[k] * Math.cos(f) + e2[k] * Math.sin(f)) * Math.sin(UHEL));
    return { d, l: konec(d) };
  });
  function kuzel(s, a) {
    const g = D.g,
      na = (p, x) => X([BOD[0] + p.d[0] * x, BOD[1] + p.d[1] * x, BOD[2] + p.d[2] * x]);
    g.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 6; k++) {
      const s1 = s - k * 0.55;
      if (s1 <= 0.2) break;
      g.beginPath();
      paprsky.forEach((p, i) => {
        const b = na(p, Math.min(s1, p.l));
        if (i) g.lineTo(b[0], b[1]);
        else g.moveTo(b[0], b[1]);
      });
      g.strokeStyle = `rgba(110,190,255,${a * 0.42 * (1 - k / 6)})`;
      g.lineWidth = 2.6 - k * 0.3;
      g.stroke();
    }
    /* stěna kužele */
    const b0 = X(BOD);
    for (let i = 0; i < 72; i += 1) {
      const p = na(paprsky[i], Math.min(s, paprsky[i].l)),
        r = na(paprsky[i + 1], Math.min(s, paprsky[i + 1].l)),
        gr = g.createLinearGradient(b0[0], b0[1], p[0], p[1]);
      gr.addColorStop(0, `rgba(90,170,255,${0.05 * a})`);
      gr.addColorStop(1, `rgba(120,200,255,${0.17 * a})`);
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(b0[0], b0[1]);
      g.lineTo(p[0], p[1]);
      g.lineTo(r[0], r[1]);
      g.fill();
    }
    g.globalCompositeOperation = 'source-over';
  }
  const krouzek = (hrana, a, t) => {
    hlavni = hlavni || zasah(BOD, SMER, 5);
    for (const h of hlavni) {
      const u = sat((hrana - h.l) / 0.8);
      if (u > 0) sviti(h.c, a * u * h.j * (0.86 + 0.14 * Math.sin(t * 9 + h.l * 40)));
    }
  };
  const rh = rng(3),
    hvezdy = Array.from({ length: 90 }, () => [rh(), rh(), 0.6 * rh()]);
  function hora(t, tf, a) {
    const g = D.g,
      zoom = hl(sat((tf - 2.6) / 1.5)),
      zv = mix(D.tel ? 1.62 : 1.04, 7, zoom ** 1.8);
    const W = D.W * 1.1,
      h = (W * 9) / 16,
      fx = J.nadrz[0],
      fy = J.nadrz[1],
      sx = mix(D.W * 0.5, D.W * 0.5, zoom),
      sy = mix(D.H * 0.5 + (fy - 0.5) * h, D.H * 0.5, zoom);
    const M = W * zv,
      Hh = h * zv,
      x0 = sx - fx * M,
      y0 = sy - fy * Hh;
    q = { x: (u) => x0 + u * M, y: (v) => y0 + v * Hh, m: M };
    /* zimní svítání za horou; pod vyříznutým blokem je tma */
    const yr = q.y(J.vrchol[1]) - Hh * 0.05,
      gr = g.createLinearGradient(0, 0, 0, yr + Hh * 0.34);
    [
      [0, '#0a1430'],
      [0.36, '#263a72'],
      [0.6, '#7c6d98'],
      [0.74, '#dc9d84'],
      [0.86, '#3a2a2c'],
      [1, '#070608'],
    ].forEach(([k, b]) => gr.addColorStop(k, b));
    g.fillStyle = gr;
    g.fillRect(0, 0, D.W, D.H);
    hvezdy.forEach(([u, w, j]) => {
      g.fillStyle = `rgba(255,255,255,${j})`;
      g.fillRect(u * D.W, w * yr * 0.6, 1.5, 1.5);
    });
    D.obraz('p02_hora', x0, y0, M, Hh, a);
    if (y0 + Hh < D.H) {
      /* telefon: spodek skály se ztratí ve tmě, ne na rovné hraně */
      const sp = g.createLinearGradient(0, y0 + Hh * 0.72, 0, y0 + Hh * 0.985);
      sp.addColorStop(0, 'rgba(7,6,8,0)');
      sp.addColorStop(1, 'rgba(7,6,8,1)');
      g.fillStyle = sp;
      g.fillRect(0, y0 + Hh * 0.72, D.W, D.H);
    }
    const [nx, ny] = [q.x(J.nadrz[0]), q.y(J.nadrz[1])];
    D.svit(nx, ny, 16 + 300 * zoom ** 2, '255,196,96', 0.9);
    D.vineta(0.4);
    const p = 1 - sat((tf - 2.7) / 0.5),
      yv = q.y(J.vrchol[1]);
    /* svislá míra: kilometr skály */
    const u = hl(sat((tf - 0.7) / 0.9));
    g.strokeStyle = `rgba(255,248,226,${0.85 * u * p})`;
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(nx, yv + 5);
    g.lineTo(nx, mix(yv + 5, ny - 9, u));
    g.moveTo(nx - 7, yv + 5);
    g.lineTo(nx + 7, yv + 5);
    g.stroke();
    D.titul('1 km skály', nx + 18, (yv + ny) / 2, D.tel ? 20 : 27, { a: hl(sat((tf - 1.2) / 0.6)) * p });
    D.napis('Super-Kamiokande', nx + 18, ny + 4, D.tel ? 13.5 : 17, {
      a: hl(sat((tf - 1.7) / 0.6)) * p,
      barva: '#ffe1a6',
    });
    D.zastavka('Japonsko', 'Hora Ikenojama', p > 0.99 ? tf : 0.35 + 0.9 * p);
    return zoom;
  }
  return {
    draw(t, f, tf) {
      const g = D.g,
        v = D.tel ? 14 : 18;
      let kryt = 0;
      if (f === 'hora') {
        const u = hl(sat((tf - 3.15) / 0.75));
        if (u < 1) hora(t, tf, 1);
        if (u > 0) {
          q = deska('p02_nadrz', t, u, mix(1.6, 1.07, hl(sat((tf - 3.15) / 2.6)))) || q;
          D.vineta(0.35 * u);
          D.zastavka('kilometr pod horou', '50 000 tun čisté vody', tf - 4.2);
        }
        return;
      }
      const tma = f === 'cidla' ? hl(sat((tf - 4.4) / 1.1)) : 1;
      if (tma < 1) q = deska('p02_nadrz', t, 1) || q;
      if (tma > 0) q = deska('p02_nadrz_t', t, tma) || q;
      if (!q) return;
      if (f === 'cidla') {
        const a = sat((tf - 1) / 0.7) * (1 - tma),
          c = cidla().find((o) => Math.abs(o.u - (D.tel ? 0.56 : 0.66)) < 0.012 && Math.abs(o.v - 0.4) < 0.02);
        if (c)
          D.stitek(
            'čidlo, půl metru napříč',
            q.x(c.u),
            q.y(c.v),
            q.x(c.u) + (D.tel ? 10 : 90),
            q.y(c.v) - (D.tel ? 90 : 76),
            a,
            v
          );
        D.stitek(
          'dva lidé ve člunu',
          q.x(JN.clun[0]),
          q.y(JN.clun[1]) - 14,
          q.x(JN.clun[0]) - (D.tel ? 40 : 130),
          q.y(JN.clun[1]) - (D.tel ? 90 : 84),
          sat((tf - 2.2) / 0.7) * (1 - tma),
          v
        );
        D.zastavka('na stěnách nádrže', 'Přes 11 000 čidel', tf < 4.2 ? tf + 0.3 : 0.35 + 0.9 * (1 - tma));
        D.vineta(0.35);
        return;
      }
      if (f === 'proud' || f === 'tip' || f === 'mijeni') {
        proud(t, f === 'proud' ? hl(sat(tf / 1.2)) : 0.85, D.tel ? 260 : 420);
        if (f === 'proud') {
          const a = hl(sat((tf - 1.7) / 0.7)),
            y = (D.T + D.B) / 2 - 14;
          D.titul('1 000 000 000 000 000 000', D.W / 2, y, D.tel ? 25 : Math.min(58, D.W * 0.043), {
            zar: 'center',
            a,
          });
          D.napis('neutrin každou vteřinu', D.W / 2, y + (D.tel ? 30 : 50), D.tel ? 15 : 20, {
            zar: 'center',
            a: hl(sat((tf - 2.4) / 0.7)),
            barva: '#cfe4ff',
          });
        }
        if (f === 'mijeni') {
          /* jedno se srazí: jiskra */
          const b = X(BOD),
            u = tf - 5.1;
          if (u > 0) {
            D.svit(
              b[0],
              b[1],
              60 * Math.exp(-u * 2.2) + 14,
              '255,236,190',
              Math.min(1, 1.4 * Math.exp(-u * 1.1) + 0.25)
            );
            D.stitek('elektron', b[0], b[1], b[0] - (D.tel ? 30 : 90), b[1] + 70, sat((u - 0.2) / 0.5), v);
          }
        }
        D.vineta(0.4);
        return;
      }
      if (f === 'zablesk' || f === 'krouzek') {
        const s = f === 'krouzek' ? 60 : tf < 1.5 ? 0 : (tf - 1.5) * 5.4,
          b = X(BOD),
          zhas = f === 'krouzek' ? 1 - hl(sat(tf / 1.4)) : 1;
        /* neutrino přiletí zespodu a srazí se s elektronem */
        if (f === 'zablesk' && tf < 1.6) {
          const u = sat(tf / 1.45),
            z = (1 - u) * 16,
            A = X([BOD[0] - SMER[0] * z, BOD[1] - SMER[1] * z, BOD[2] - SMER[2] * z]);
          D.nit(
            [
              [A[0] - (b[0] - A[0]) * 0.35 - 1, A[1] - (b[1] - A[1]) * 0.35 + 1],
              [A[0], A[1]],
            ],
            t,
            { a: 0.9, barva: '150,208,255', pulz: 0 }
          );
          D.svit(A[0], A[1], 18, '226,244,255', 1);
        }
        if (s > 0 && zhas > 0) kuzel(Math.min(s, 40), zhas * (s < 34 ? 1 : Math.max(0.25, 1 - (s - 34) / 10)));
        krouzek(s, 1, t);
        if (f === 'zablesk' && tf > 1.35) {
          const u = tf - 1.45,
            k = X([
              BOD[0] + SMER[0] * Math.min(1.5, u * 1.6),
              BOD[1] + SMER[1] * Math.min(1.5, u * 1.6),
              BOD[2] + SMER[2] * Math.min(1.5, u * 1.6),
            ]);
          D.svit(b[0], b[1], 110 * Math.exp(-u * 2.4) + 16, '255,240,205', Math.min(1, 1.3 * Math.exp(-u) + 0.3));
          D.nit(
            [
              [b[0], b[1]],
              [k[0], k[1]],
            ],
            t,
            { barva: '255,226,170', pulz: 0, sila: 0.8 }
          );
          D.stitek('elektron', k[0], k[1], k[0] - (D.tel ? 60 : 110), k[1] + 66, sat((tf - 2.1) / 0.5), v);
          D.napis('kužel modrého světla', D.W * (D.tel ? 0.5 : 0.62), D.tel ? D.T + 70 : D.H * 0.2, v * 1.05, {
            zar: 'center',
            a: hl(sat((tf - 4.2) / 0.7)),
            barva: '#bfe2ff',
          });
        }
        if (f === 'krouzek') {
          D.zastavka('na stěně', 'Kroužek ze světla', tf);
          /* osa kroužku ukazuje zpátky, odkud neutrino přiletělo */
          const u = hl(sat((tf - 3) / 1.5)),
            k = konec(SMER),
            A = X([BOD[0] + SMER[0] * k, BOD[1] + SMER[1] * k, BOD[2] + SMER[2] * k]),
            Z = X([BOD[0] - SMER[0] * 9.2, BOD[1] - SMER[1] * 9.2, BOD[2] - SMER[2] * 9.2]);
          if (u > 0) {
            D.nit(
              D.krivka(
                [
                  [A[0], A[1]],
                  [mix(A[0], Z[0], 0.5), mix(A[1], Z[1], 0.5)],
                  [Z[0], Z[1]],
                ],
                12
              ),
              -t,
              { do_: u, barva: '255,206,130', sila: 0.8, a: 0.95 }
            );
            D.napis('odtud přiletělo', D.tel ? Z[0] - 14 : Z[0] + 18, Math.min(D.B - 4, Z[1] + 14), v, {
              zar: D.tel ? 'right' : 'left',
              a: hl(sat((tf - 4.4) / 0.6)),
              barva: '#ffe1a6',
            });
          }
        }
        D.vineta(0.35);
        return;
      }
      if (f === 'pocet') {
        /* dvacet dva záblesků za den, zrychleně */
        if (!drobne) {
          const r = rng(77);
          drobne = Array.from({ length: 22 }, (_, i) => {
            const a = r() * TAU,
              d = Math.sqrt(r()) * 9,
              sm = norm([0.7 + 0.5 * r(), (r() - 0.5) * 0.9, (r() - 0.35) * 0.8]);
            return {
              kdy: 0.3 + i * 0.19 + 0.05 * r(),
              z: zasah([Math.cos(a) * d - 1, Math.sin(a) * d, 8 + r() * 16], sm, 100 + i, 0.34),
            };
          });
        }
        let n = 0;
        for (const e of drobne) {
          const u = tf - e.kdy;
          if (u < 0) continue;
          n++;
          const a = u < 0.08 ? u / 0.08 : Math.exp(-(u - 0.08) * 1.5);
          if (a > 0.03) for (const h of e.z) sviti(h.c, a * h.j);
        }
        kryt = 1;
        const V2 = D.tel ? 62 : 104,
          y = (D.T + D.B) / 2 - 20;
        D.titul(String(n), D.W / 2, y, V2, { zar: 'center', a: kryt });
        D.napis('záblesků od Slunce za den', D.W / 2, y + V2 * 0.72, D.tel ? 15.5 : 20, {
          zar: 'center',
          a: kryt,
          barva: '#cfe4ff',
        });
        /* den: ciferník o 24 dílcích */
        const g0 = D.W / 2,
          ry = y - 2,
          rr = V2 * (D.tel ? 1.95 : 1.5);
        for (let i = 0; i < 24; i++) {
          const a = (i / 24) * TAU - Math.PI / 2,
            on = i / 24 < sat(tf / 4.6);
          g.strokeStyle = on ? 'rgba(255,214,140,0.95)' : 'rgba(200,220,255,0.24)';
          g.lineWidth = 3;
          g.beginPath();
          g.moveTo(g0 + Math.cos(a) * rr, ry + Math.sin(a) * rr);
          g.lineTo(g0 + Math.cos(a) * (rr + 10), ry + Math.sin(a) * (rr + 10));
          g.stroke();
        }
        D.vineta(0.4);
      }
    },
    stitek: () => 'ilustrace',
  };
}
