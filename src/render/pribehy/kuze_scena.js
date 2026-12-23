// Soustava 200 – P15 Buňka, která nikdy neumřela (3.2): mikroskop do kůže na prstu (F-ZEM-03). Bříško skutečného prstu (sken),
// kolečko mikroskopu, řez kůží jako fluorescenční snímek (tools/ilustrace/kuze.py) a buňka, která se dělí (vykreslené snímky).
// Kamera jede po řezu: povrch s odumřelými šupinkami, spodní vrstva, detail dělení, cesta buňky nahoru. Všechno je ilustrace.
import DATA from '../../data/ilustrace.json';
import { dio } from './dio.js';
import { TAU, hl, sat, mix, mitoza, DCERA, MZ } from './cesta_spol.js';
import { obr, prednacti } from './obrazky.js';

const P = DATA.p15_kuze,
  SIRKA_UM = 215 /* šířka řezu v mikrometrech */,
  T_DEL = 5.6; /* trvání dělení v sekundách */
/* buňka spodní vrstvy, která se dělí: blízko středu řezu, v prohlubni */
const CIL = P.baz.reduce((a, b) => (Math.abs(b[0] - 0.549) < Math.abs(a[0] - 0.549) ? b : a));
const DALSI = P.baz.filter((b) => b !== CIL && Math.abs(b[0] - CIL[0]) > 0.05).filter((b, i) => i % 5 === 2);
/* pohledy: střed řezu a kolikrát je zvětšený */
const KAM = {
  1: [0.5, 0.45, 1.0],
  povrch: [0.47, 0.2, 2.1],
  spodni: [0.545, 0.6, 1.9],
  deleni: [CIL[0], CIL[1], 9],
  obnova: [0.6, 0.4, 1.12],
  nit: [CIL[0], CIL[1], 6.4],
};
const povrchY = (u) => {
  const i = Math.min(P.povrch.length - 2, Math.max(0, u * (P.povrch.length - 1))),
    k = Math.floor(i);
  return mix(P.povrch[k][1], P.povrch[k + 1][1], i - k);
};
const hranaY = (u) => {
  const i = Math.min(P.hrana.length - 2, Math.max(0, u * (P.hrana.length - 1))),
    k = Math.floor(i);
  return mix(P.hrana[k][1], P.hrana[k + 1][1], i - k);
};

export function createKuze(K) {
  const D = dio(K),
    g = K.g,
    st = { faze: '1', delT0: -1, od: KAM[1], tKam: -1e9, nitT0: -1 };
  prednacti('p15_bricho', 'p15_kuze', 'p15_mitoza');
  const kamera = (now) => {
    const c = KAM[st.faze] || KAM[1],
      e = hl(sat((now - st.tKam) / 1700));
    return [mix(st.od[0], c[0], e), mix(st.od[1], c[1], e), Math.exp(mix(Math.log(st.od[2]), Math.log(c[2]), e))];
  };
  /* řez na plátně: vrací převod podílů řezu na body plátna */
  function rez(cu, cv, z, a = 1) {
    const im = obr('p15_kuze'),
      W = K.W,
      H = K.H,
      zak = Math.max(W, (H * 16) / 9) * 1.02 * z,
      vy = (zak * 9) / 16,
      sx = Math.min(0, Math.max(W - zak, W / 2 - cu * zak)) + D.px(0.12),
      sy = Math.min(0, Math.max(H - vy, H * 0.47 - cv * vy));
    if (im && a > 0) {
      g.globalAlpha = a;
      g.imageSmoothingQuality = 'high';
      g.drawImage(im, sx, sy, zak, vy);
      g.globalAlpha = 1;
    }
    return { x: (u) => sx + u * zak, y: (v) => sy + v * vy, m: zak };
  }
  /* celé dělení na plátně: velikost podle místa mezi kalendářem a titulky */
  const velka = () => Math.min(K.W * (D.tel ? 1.08 : 0.72), (K.dolni() - K.horni()) * 1.5);
  function deleni(now, a) {
    const td = (now - st.delT0) / 1000,
      u = sat((td - 0.7) / T_DEL),
      v = velka(),
      x = K.W / 2 + D.px(0.5),
      y = (K.horni() + K.dolni()) / 2 + D.py(0.5) + Math.sin(now / 1700) * 4;
    D.svit(x, y, v * 0.52, '70,190,170', 0.3 * a);
    mitoza(D, x, y, v, u, a, -0.1);
    /* obě nové buňky krátce posvítí stejnou barvou */
    const z = td - 0.7 - T_DEL,
      s = z > 0 ? Math.sin(sat(z / 2.4) * Math.PI) + 0.16 * sat(z / 2.4) : 0;
    if (s > 0)
      for (const q of [-1, 1])
        D.svit(
          x + q * DCERA.x * v * Math.cos(0.1),
          y - q * DCERA.x * v * Math.sin(0.1),
          DCERA.r * v * 1.9,
          '150,255,206',
          0.5 * s * a
        );
    return { x, y, v, u };
  }
  function meritko(m, a) {
    const um = 50,
      w = (um / SIRKA_UM) * m,
      x = D.tel ? 20 : K.W * 0.05,
      y = K.dolni() - 4;
    if (w > K.W * 0.6 || a <= 0) return;
    g.globalAlpha = a * 0.9;
    g.strokeStyle = '#eafff4';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x, y - 6);
    g.lineTo(x, y);
    g.lineTo(x + w, y);
    g.lineTo(x + w, y - 6);
    g.stroke();
    g.globalAlpha = 1;
    D.napis('0,05 mm', x + w / 2, y - 14, 13.5, { zar: 'center', a: a * 0.95 });
  }
  /* jedna buňka jde ze spodní vrstvy nahoru: zploští se, ztratí jádro a nahoře se odloupne */
  function poutnik(q, u0, u, sil) {
    const yb = hranaY(u0) - 0.05,
      yt = povrchY(u0),
      k = hl(sat(u / 0.86)),
      x = q.x(u0 + 0.012 * Math.sin(u * 9 + u0 * 40)),
      y = q.y(mix(yb, yt, k)) - (u > 0.86 ? ((u - 0.86) / 0.14) ** 1.3 * 60 * D.s : 0),
      pl = hl(sat((u - 0.35) / 0.42)),
      rx = mix(0.036, 0.085, pl) * q.m * 0.5,
      ry = mix(0.044, 0.0066, pl) * q.m * 0.5,
      a = sil * sat(u / 0.06) * (1 - hl(sat((u - 0.9) / 0.1)));
    /* stopa: odkud přišla */
    const y0 = q.y(yb),
      gs = g.createLinearGradient(0, y0, 0, y);
    gs.addColorStop(0, 'rgba(190,255,226,0)');
    gs.addColorStop(1, 'rgba(190,255,226,0.75)');
    g.globalAlpha = a * (1 - sat((u - 0.8) / 0.2));
    g.strokeStyle = gs;
    g.lineWidth = 3;
    g.lineCap = 'round';
    g.beginPath();
    for (let i = 0; i <= 14; i++) {
      const w = (u * i) / 14,
        yy = q.y(mix(yb, yt, hl(sat(w / 0.86))));
      g.lineTo(q.x(u0 + 0.012 * Math.sin(w * 9 + u0 * 40)), yy);
    }
    g.stroke();
    g.globalAlpha = 1;
    D.svit(x, y, Math.max(rx, 26) * 1.9, '170,255,214', 0.5 * a);
    g.save();
    g.globalAlpha = a;
    g.translate(x, y);
    g.rotate(u > 0.86 ? -(u - 0.86) * 2.4 : 0);
    g.beginPath();
    g.ellipse(0, 0, rx, Math.max(1.6, ry), 0, 0, TAU);
    g.fillStyle = `rgba(${mix(28, 170, pl) | 0},${mix(120, 158, pl) | 0},${mix(104, 96, pl) | 0},0.78)`;
    g.fill();
    g.lineWidth = 2;
    g.strokeStyle = '#d6ffec';
    g.stroke();
    const j = 1 - sat((u - 0.5) / 0.18);
    if (j > 0) {
      g.globalAlpha = a * j;
      g.beginPath();
      g.ellipse(0, 0, rx * 0.42, Math.max(1, ry * 0.46), 0, 0, TAU);
      g.fillStyle = '#9d86ff';
      g.fill();
    }
    g.restore();
    g.globalAlpha = 1;
  }
  return {
    faze(f, rychle) {
      const now = performance.now();
      st.od = rychle ? KAM[f] || KAM[1] : kamera(now);
      st.tKam = rychle ? -1e9 : now;
      if (f === 'deleni') st.delT0 = rychle ? now - 60000 : now;
      else if (f === '1') st.delT0 = -1;
      if (f === 'nit') {
        st.nitT0 = rychle ? now - 60000 : now;
        if (st.delT0 < 0) st.delT0 = now - 60000;
      }
      st.faze = f;
    },
    rozdeleno: () => st.delT0 >= 0,
    stav: () => ({ faze: st.faze, kamera: kamera(performance.now()) }),
    draw(t, f, tf) {
      const now = performance.now(),
        W = K.W,
        H = K.H,
        [cu, cv, z] = kamera(now),
        mid = (K.horni() + K.dolni()) / 2;
      g.fillStyle = '#02070c';
      g.fillRect(0, 0, W, H);
      /* úvod: bříško prstu, kolečko mikroskopu se otevře do řezu */
      const u0 = f === '1' ? sat((tf - 2.1) / 1.5) : 1;
      if (u0 < 1) {
        D.vrstva('kuz0', 0.05, (x) =>
          D.spad(x, [
            [0, '#0b1a26'],
            [0.5, '#12303a'],
            [1, '#04090f'],
          ])
        );
        D.svit(W * 0.5, H * 0.42, H * 0.7, '70,140,150', 0.35);
        const im = obr('p15_bricho'),
          p = hl(sat(tf / 3.4)),
          zv = Math.max(W, (H * 16) / 9) * (D.tel ? 0.92 : 0.98) * Math.exp(p * 0.95),
          x0 = W / 2 - 0.5 * zv,
          y0 = mix(H * 0.44, mid, p) - 0.335 * ((zv * 9) / 16);
        if (im) g.drawImage(im, x0, y0, zv, (zv * 9) / 16);
        D.vineta(0.55);
        /* kolečko mikroskopu */
        const kr = Math.min(W, H) * mix(0.1, 0.13, hl(sat(tf / 1.2))),
          ka = sat((tf - 0.5) / 0.7);
        g.strokeStyle = 'rgba(214,255,240,0.95)';
        g.globalAlpha = ka * (1 - u0);
        g.lineWidth = 2.5;
        g.beginPath();
        g.arc(W / 2, mid, kr, 0, TAU);
        g.stroke();
        g.globalAlpha = 1;
        D.svit(W / 2, mid, kr * 1.7, '150,255,224', 0.25 * ka * (1 - u0));
        if (u0 > 0) {
          const e = hl(u0),
            R = mix(kr, Math.hypot(W, H) * 0.56, e * e);
          g.save();
          g.beginPath();
          g.arc(W / 2, mid, R, 0, TAU);
          g.clip();
          rez(cu, cv, mix(1.5, z, e));
          g.restore();
          g.strokeStyle = `rgba(200,255,236,${0.9 * (1 - e)})`;
          g.lineWidth = 3;
          g.beginPath();
          g.arc(W / 2, mid, R, 0, TAU);
          g.stroke();
        }
        return;
      }
      const q = rez(cu, cv, z),
        blizko = sat((z - 2.6) / 4); /* detail jedné buňky */
      if (blizko > 0) {
        g.fillStyle = `rgba(2,12,18,${0.8 * blizko})`;
        g.fillRect(0, 0, W, H);
      }
      D.vineta(0.42);
      if (f === '1') {
        const X = D.tel ? 0.62 : 0.8,
          a1 = sat((tf - 3.9) / 0.7),
          a2 = sat((tf - 4.4) / 0.7),
          ux = (W * X - q.x(0)) / q.m;
        D.stitek(
          'pokožka',
          q.x(ux),
          q.y(mix(povrchY(ux), hranaY(ux), 0.5)),
          q.x(ux) + (D.tel ? 30 : 70),
          Math.max(H * 0.09 + 26, q.y(povrchY(ux)) - 40),
          a1,
          18
        );
        D.stitek('škára', q.x(ux), q.y(hranaY(ux) + 0.12), q.x(ux) + (D.tel ? 40 : 70), q.y(hranaY(ux) + 0.19), a2, 18);
        meritko(q.m, a2);
      }
      if (f === 'povrch') {
        const a = hl(sat((tf - 0.6) / 1));
        /* všechno pod rohovou vrstvou ztmavne */
        const y1 = q.y(povrchY(0.5) + (hranaY(0.5) - povrchY(0.5)) * P.roh * 0.92),
          gr = g.createLinearGradient(0, y1, 0, y1 + H * 0.2);
        gr.addColorStop(0, 'rgba(2,10,16,0)');
        gr.addColorStop(1, 'rgba(2,10,16,0.72)');
        g.globalAlpha = a;
        g.fillStyle = gr;
        g.fillRect(0, y1, W, H - y1);
        g.globalAlpha = 1;
        /* šupinky se odlupují a odlétají */
        for (let i = 0; i < 6; i++) {
          const u = ((tf * 0.13 + i * 0.217) % 1) * 1.15,
            ux = 0.27 + ((i * 0.377) % 1) * 0.42,
            zv = hl(sat(u / 0.32)),
            x = q.x(ux) + u * u * W * 0.1 * (i % 2 ? 1 : 0.5),
            y = q.y(povrchY(ux)) + 5 - Math.max(0, u - 0.2) ** 1.25 * H * 0.24,
            d = q.m * (0.036 + 0.012 * (i % 3)),
            rot = -0.42 * zv - u * 0.5 * (i % 2 ? 1 : -0.4),
            al = a * sat(u / 0.08) * (1 - hl(sat((u - 0.72) / 0.38)));
          if (al <= 0) continue;
          g.save();
          g.translate(x, y);
          g.rotate(rot);
          g.globalAlpha = al;
          const pr = 1 + 0.6 * zv;
          g.beginPath();
          g.moveTo(-d / 2, 0);
          g.quadraticCurveTo(0, -d * 0.11 * pr, d / 2, -d * 0.02);
          g.quadraticCurveTo(0, d * 0.05 - d * 0.05 * pr, -d / 2, 0);
          g.fillStyle = '#c9b98a';
          g.fill();
          g.strokeStyle = '#fff3cc';
          g.lineWidth = 1.6;
          g.stroke();
          g.restore();
          D.svit(x, y, d * 0.7, '255,232,170', 0.28 * al);
        }
        g.globalAlpha = 1;
        const ux = 0.5;
        D.stitek(
          'odumřelé buňky, bez jader',
          q.x(ux),
          q.y(povrchY(ux) + 0.03),
          q.x(ux) + (D.tel ? -20 : 60),
          Math.max(H * 0.09 + 26, q.y(povrchY(ux)) - H * 0.13),
          sat((tf - 1.4) / 0.7),
          18
        );
      }
      if (f === 'spodni') {
        const a = hl(sat((tf - 0.8) / 1));
        /* rozsvítí se řada živých buněk nad membránou */
        for (const b of P.baz)
          D.svit(
            q.x(b[0]),
            q.y(b[1]),
            b[3] * q.m * 0.34,
            '150,255,210',
            a * (0.2 + 0.1 * Math.sin(tf * 2 - b[0] * 30))
          );
        DALSI.concat([CIL]).forEach((b, i) => {
          const v = (b[3] * q.m * 0.32) / MZ.r,
            u = sat((((tf * 0.16 + i * 0.29) % 1.35) - 0.15) / 0.9);
          mitoza(
            D,
            q.x(b[0]),
            q.y(b[1]),
            v,
            b === CIL ? 0 : u,
            a,
            Math.atan2(hranaY(b[0] + 0.01) - hranaY(b[0] - 0.01), 0.0356)
          );
        });
        D.stitek(
          'tady se buňky dělí',
          q.x(CIL[0]) - 4,
          q.y(CIL[1]),
          q.x(CIL[0]) + (D.tel ? 6 : 120),
          q.y(CIL[1]) - H * 0.2,
          sat((tf - 1.7) / 0.7),
          18
        );
        meritko(q.m, a);
      }
      if (f === 'deleni' && st.delT0 >= 0) deleni(now, hl(sat((tf - 0.35) / 1)));
      if (f === 'obnova') {
        const a = hl(sat((tf - 0.9) / 0.9));
        for (let i = 0; i < 7; i++) poutnik(q, 0.3 + ((i * 0.271) % 0.52), (tf * 0.115 + i * 0.147) % 1, a);
        const ux = (W * (D.tel ? 0.8 : 0.84) - q.x(0)) / q.m,
          x = q.x(ux),
          y0 = q.y(hranaY(ux)) - 10,
          y1 = q.y(povrchY(ux)) - 6,
          k = hl(sat((tf - 1.6) / 1.6)),
          ye = mix(y0, y1, k);
        g.globalAlpha = a;
        g.strokeStyle = '#fff6df';
        g.lineWidth = 3;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(x, y0);
        g.lineTo(x, ye);
        g.moveTo(x - 10, ye + 13);
        g.lineTo(x, ye);
        g.lineTo(x + 10, ye + 13);
        g.stroke();
        g.globalAlpha = 1;
        D.titul('asi měsíc', x - 18, (y0 + y1) / 2, D.tel ? 22 : 30, { zar: 'right', a: sat((tf - 2.6) / 0.8) });
      }
      if (f === 'nit') {
        const d = deleni(now, 1),
          u = hl(sat((now - st.nitT0) / 2000)),
          v = d.v;
        /* nit sejde z kalendáře do obou buněk */
        const B = D.krivka([
          [W * (D.tel ? 0.93 : 0.9), H * 0.07],
          [W * 0.88, K.horni() + H * 0.06],
          [d.x + v * 0.42, d.y - v * 0.26],
          [d.x + DCERA.x * v, d.y - DCERA.x * v * 0.1],
          [d.x, d.y],
          [d.x - DCERA.x * v, d.y + DCERA.x * v * 0.1],
        ]);
        D.nit(B, -t, { do_: u, sila: 1.15 });
      }
    },
  };
}
