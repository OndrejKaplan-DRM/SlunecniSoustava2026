// Soustava 200 – P16 Kulička na Václaváku: atom vodíku zvětšený na Václavské náměstí (F-ATO-03, 3.2). Noční Praha je vykreslená
// předem ze skutečných půdorysů a výšek domů v OpenStreetMap (tools/ilustrace/mesto.py), kulička na mozaice z vlastního modelu
// (dlazba.py). Oblak elektronu kreslí aplikace: rozložení 1s, a₀ = 375 m (průměr 2a₀ = 750 m podle Pražské informační služby).
// Jádro je kulička o průměru 750 m : 62 930 = 1,19 cm (poloměr protonu 0,8409 fm, CODATA 2018), jádro zlata ve stejném měřítku
// 4,0 cm. Hledání: každé ťuknutí přiblíží desetkrát (1 900 m → 1,9 m), nakonec se ťukne přímo na kuličku.
import { TAU, rng, hl, sat, mix } from './bunka_kresba.js';
import { obr, prednacti, kryj } from './obrazky.js';
import { kresliOblak } from './oblak.js';
import D from '../../data/ilustrace.json';

const A0 = 375 /* m */,
  STUPNE = ['p16_shora0', 'p16_shora1', 'p16_shora2', 'p16_shora3'],
  SIRKA0 = 1900 /* m: šířka prvního snímku shora, každý další je desetina */,
  VYSKA0 = 900 /* m na výšku obrazu při prvním stupni */,
  KDE = [0.262, -0.187]; /* m: kulička od středu náměstí (dlazba.py MISTO) */

/* polohy elektronu: hustota |ψ|² ~ e^(−2r/a₀), vzdálenost má rozdělení gama(3) s měřítkem a₀/2; jen nad zemí */
const MRAK = (() => {
  const r = rng(1926),
    o = [];
  while (o.length < 3000) {
    const d = -(A0 / 2) * Math.log(Math.max(1e-9, r() * r() * r())),
      c = 2 * r() - 1,
      f = r() * TAU,
      s = Math.sqrt(1 - c * c);
    if (c > 0 && d < 1150) o.push([d * s * Math.cos(f), d * s * Math.sin(f), d * c, r(), r()]);
  }
  return o;
})();

export function createNamesti(K) {
  const g = K.g;
  const st = { f: '1', tf0: 0, z: '', zp: '', tz: 0, l: 0, l0: 0, l1: 0, tl: -1e9, nasel: 0, chyb: 0, naHotovo: null };
  const vysku = () => K.H > K.W * 1.1,
    V = (jm) => (vysku() ? jm + '_v' : jm),
    jev = () => ({ y: K.H * 0.09, h: K.H * 0.82 });
  prednacti(...['p16_mesto', 'p16_mesto_m', 'p16_kulicka', 'p16_zlato'].map(V), ...STUPNE);

  /* bod náměstí v metrech (x vpravo, y od Můstku k muzeu, výška) → plátno, podle kamery snímku */
  const promitni = (P, m) => (x, y, z) => {
    const q = m.map((r) => r[0] * x + r[1] * y + r[2] * z + r[3]),
      w = q[3];
    return [P.x((q[0] / w + 1) / 2), P.y((1 - q[1] / w) / 2), w];
  };
  /* celý obraz ilustrace mezi pruhy kina; zv = pomalé přibližování */
  function snimek(jm, zv = 1, fx = 0.5, fy = 0.5, a = 1, lig = false) {
    const im = obr(V(jm)),
      { y, h } = jev();
    if (!im) return null;
    g.globalAlpha = a;
    if (lig) g.globalCompositeOperation = 'lighter';
    const P = kryj(g, im, 0, y, K.W, h, fx, fy, zv);
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    return P;
  }

  /* ---------- noční Praha šikmo ---------- */
  function mesto(now) {
    const d = D[V('p16_mesto')],
      t = (now - st.tz) / 1000,
      f = st.f,
      mrak =
        f === 'mrak' || f === 'bok'
          ? hl(sat((now - (f === 'bok' ? st.tf0 - 5000 : st.tf0)) / 2600))
          : hl(sat((t - 2.2) / 3)) * 0.5,
      zv = 1.05 - 0.05 * hl(sat(t / 9)),
      /* osa náměstí má být celá vidět, od Můstku dole až k muzeu; u oblaku se pohled vrátí doprostřed */
      fy = vysku() ? 0.5 : mix(0.615, 0.5, f === 'mrak' ? hl(sat((now - st.tf0) / 2600)) : f === 'bok' ? 1 : 0),
      P = snimek('p16_mesto', zv, 0.5, fy);
    if (!P || !d) return;
    /* město pohasne, aby byl oblak vidět; jeho světlo dopadá na domy (samostatně vykreslený snímek, přičte se) */
    const { y: yj, h: hj } = jev();
    g.fillStyle = `rgba(3, 6, 20, ${(0.82 * mrak).toFixed(3)})`;
    g.fillRect(0, yj, K.W, hj);
    snimek('p16_mesto_m', zv, 0.5, fy, mrak * 0.1, true);
    if (vysku()) {
      /* na výšku je nad městem kus noci: záře města u obzoru se nahoru vytrácí do tmy */
      const o = g.createLinearGradient(0, yj, 0, yj + hj * 0.17);
      o.addColorStop(0, '#050913');
      o.addColorStop(0.5, 'rgba(9, 14, 28, 0.96)');
      o.addColorStop(0.78, 'rgba(20, 21, 34, 0.55)');
      o.addColorStop(1, 'rgba(26, 24, 34, 0)');
      g.fillStyle = o;
      g.fillRect(0, yj, K.W, hj * 0.17);
    }
    const B = promitni(P, d.m);
    oblak(now, B, mrak, f);
    if (f === '1' || f === '') osa(now, B, t);
    if (f === 'bok') vysky(now, B, hl(sat((now - st.tf0) / 1400)));
    else if (f === 'mrak') {
      const [x, y] = B(-A0 * 0.62, 0, A0 * 0.72);
      popis('oblak jediného elektronu', x, y, -46, -20, mrak);
    }
  }
  function oblak(now, B, a, f) {
    if (a <= 0.01) return;
    const [cx, cy] = B(0, 0, 0),
      [rx] = B(A0, 0, 0),
      R = Math.abs(rx - cx);
    g.save();
    const { y, h } = jev();
    g.beginPath();
    g.rect(0, y, K.W, h);
    g.clip();
    g.globalCompositeOperation = 'lighter';
    /* mlha s hustotou stavu 1s; střed je nad dlažbou uprostřed náměstí */
    kresliOblak(g, 'modry', cx, cy, R, now / 1000, a * 0.62);
    g.globalCompositeOperation = 'lighter';
    /* jediný elektron: v každém okamžiku ho lze najít jen na jednom místě; stopy nálezů pomalu hasnou a skládají oblak */
    const t = now / 1000,
      n = Math.round(MRAK.length * (f === '1' ? 0.4 : 1)),
      v = Math.max(1.1, K.m() / 620);
    for (let i = 0; i < n; i++) {
      const [x, yy, z, p, q] = MRAK[i],
        u = (t * (0.1 + 0.05 * q) + p) % 1,
        j = u < 0.06 ? u / 0.06 : Math.pow(1 - (u - 0.06) / 0.94, 1.7);
      if (j < 0.05) continue;
      const [sx, sy] = B(x, yy, z);
      g.globalAlpha = a * j * 0.6;
      g.fillStyle = i % 9 ? '#9dbeff' : '#eaf1ff';
      g.fillRect(sx, sy, v, v);
    }
    /* poslední nález */
    const i = Math.floor(t * 2.4) % MRAK.length,
      u = (t * 2.4) % 1,
      [sx, sy] = B(MRAK[i][0] * 0.8, MRAK[i][1] * 0.8, MRAK[i][2] * 0.8);
    if (f !== '1') {
      K.zar(sx, sy, 22 * (1 + u), 'rgba(170, 205, 255, 0.95)', a * (1 - u));
      K.kruh(sx, sy, 2.6, `rgba(255, 255, 255, ${(a * (1 - u)).toFixed(3)})`);
    }
    g.restore();
  }
  /* světelná čára po ose náměstí: od Můstku k muzeu, 750 m */
  function osa(now, B, t) {
    const u = hl(sat((t - 0.9) / 2.6)),
      n = 40;
    if (u <= 0) return;
    const b = [];
    for (let i = 0; i <= n; i++) b.push(B(0, mix(-375, 375, (i / n) * u), 1));
    for (const [w, c] of [
      [9, 'rgba(255, 206, 120, 0.20)'],
      [3.4, 'rgba(255, 214, 140, 0.55)'],
      [1.4, '#fff3d8'],
    ]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.lineCap = 'round';
      g.beginPath();
      b.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.stroke();
    }
    const [x0, y0] = b[0],
      [x1, y1] = b[n];
    K.kruh(x0, y0, 4, '#fff3d8');
    K.zar(x1, y1, 16, 'rgba(255, 220, 150, 0.8)');
    K.kruh(x1, y1, 3.2, '#fff3d8');
    popis('Můstek', x0, y0, 54, -8, u);
    if (u > 0.96) {
      const a = hl(sat((t - 3.4) / 0.8)),
        [mx, my] = B(10, 405, 60);
      popis('Národní muzeum', mx, my, 58, -26, a);
      const [sx, sy] = B(0, -20, 1);
      g.globalAlpha = a;
      K.titul('750 m', sx + (vysku() ? 12 : 20), sy - 4, vysku() ? 27 : 42);
      g.globalAlpha = 1;
    }
  }
  /* atom je koule: polokoule nad domy, výška 375 m proti domům */
  function vysky(now, B, a) {
    g.save();
    const { y, h } = jev();
    g.beginPath();
    g.rect(0, y, K.W, h);
    g.clip();
    g.strokeStyle = 'rgba(176, 206, 255, 0.55)';
    g.lineWidth = 1.2;
    const cara = (fce, n, c) => {
      g.globalAlpha = a * c;
      g.beginPath();
      for (let i = 0; i <= n; i++) {
        const [x, yy] = B(...fce(i / n));
        i ? g.lineTo(x, yy) : g.moveTo(x, yy);
      }
      g.stroke();
    };
    /* poledníky a rovnoběžky polokoule se pomalu otáčejí, aby bylo vidět, že je to koule */
    const ot = now / 9000;
    for (let k = 0; k < 8; k++) {
      const f = ot + (k / 8) * TAU;
      cara(
        (u) => [
          A0 * Math.cos((u * Math.PI) / 2) * Math.cos(f),
          A0 * Math.cos((u * Math.PI) / 2) * Math.sin(f),
          A0 * Math.sin((u * Math.PI) / 2),
        ],
        28,
        0.42
      );
    }
    for (const v of [0, 0.34, 0.64, 0.87])
      cara(
        (u) => [A0 * Math.sqrt(1 - v * v) * Math.cos(u * TAU), A0 * Math.sqrt(1 - v * v) * Math.sin(u * TAU), A0 * v],
        72,
        v ? 0.42 : 1
      );
    g.globalAlpha = 1;
    g.restore();
    /* svislice */
    const [x0, y0] = B(0, 0, 0),
      [x1, y1] = B(0, 0, A0 * a);
    g.strokeStyle = '#fff3d8';
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
    g.stroke();
    K.kruh(x1, y1, 3.2, '#fff3d8');
    g.globalAlpha = a;
    K.titul('375 m', x0 + 14, mix(y0, y1, 0.62), vysku() ? 24 : 36);
    g.globalAlpha = 1;
    const [dx, dy] = B(-176, -170, 26);
    popis('domy asi 25 m', dx, dy, vysku() ? -14 : -60, vysku() ? 46 : 34, a);
  }

  /* ---------- kulička zblízka ---------- */
  function kulicka(now, jm) {
    const t = (now - st.tz) / 1000,
      d = D[V(jm)],
      P = snimek(jm, 1.12 - 0.12 * hl(sat(t / 7)), d ? d.x : 0.5, d ? d.y : 0.5);
    if (!P || !d) return;
    const a = hl(sat((t - 0.9) / 0.9)),
      x = P.x(d.x),
      y = P.y(d.y),
      r = d.r * P.m;
    /* okraj kuličky občas zajiskří */
    const j = Math.pow(Math.max(0, Math.sin(now / 900)), 12);
    K.zar(x - r * 0.35, y - r * 0.45, r * 0.9, 'rgba(255, 236, 200, 0.9)', 0.7 * j);
    if (jm === 'p16_zlato') {
      const gx = P.x(d.zx),
        gy = P.y(d.zy),
        gr = d.zr * P.m;
      kota(gx - gr, gx + gr, gy - gr - 16, '4 cm', a);
      if (vysku()) popis('jádro zlata', gx - gr * 0.2, gy + gr * 0.93, -34, 46, a);
      else popis('jádro zlata', gx + gr * 0.55, gy - gr * 0.62, 60, -34, a);
      popis('jádro vodíku', x, y - r * 0.4, vysku() ? -10 : -56, -64, a);
    } else {
      kota(x - r, x + r, y - r - 16, '1,2 cm', a);
      popis(
        st.nasel && st.f === 'hledej' ? 'Tady je! Jádro atomu vodíku' : 'jádro atomu vodíku',
        x + r * 0.6,
        y - r * 0.5,
        vysku() ? 14 : 62,
        vysku() ? -84 : -56,
        a
      );
    }
  }
  function kota(x0, x1, y, t, a) {
    g.globalAlpha = a;
    g.strokeStyle = 'rgba(255, 243, 216, 0.9)';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(x0, y - 5);
    g.lineTo(x0, y + 5);
    g.moveTo(x1, y - 5);
    g.lineTo(x1, y + 5);
    g.moveTo(x0, y);
    g.lineTo(x1, y);
    /* tmavá mlha pod mírou: rozmazaná světla ulice jsou skoro bílá a číslo by na nich zaniklo */
    g.save();
    g.translate((x0 + x1) / 2, y - 14);
    g.scale(1, 0.5);
    K.zar(0, 0, Math.max(70, (x1 - x0) * 0.62), 'rgba(4, 8, 18, 0.85)', a);
    g.restore();
    g.globalAlpha = a;
    g.stroke();
    K.titul(t, (x0 + x1) / 2, y - 18, vysku() ? 19 : 25, '#ffefcc', 'center');
    g.globalAlpha = 1;
  }
  /* popisek s tenkou čárkou: dx, dy = kam čárka vede */
  function popis(t, x, y, dx, dy, a) {
    if (a > 0.01) K.stitek(t, x, y, x + dx, y + dy, a, vysku() ? 13.5 : 15.5);
  }

  /* ---------- hledání: snímky shora vnořené do sebe po desítkách ---------- */
  /* bodů na metr při stupni l; snímek široký 1 900 m musí pokrýt i nejširší okno */
  const naMetr = (l) => Math.max(Math.min(jev().h, K.W) / VYSKA0, (K.W * 1.004) / SIRKA0) * 10 ** l;
  function shora(now) {
    const { y, h } = jev(),
      u = hl(sat((now - st.tl) / 1500));
    st.l = mix(st.l0, st.l1, u);
    const m = naMetr(st.l),
      n = Math.min(3, Math.floor(st.l + 1e-6)),
      /* střed se během posledního přiblížení posouvá ke kuličce */
      cx = K.W / 2,
      cy = y + h / 2;
    g.save();
    g.beginPath();
    g.rect(0, y, K.W, h);
    g.clip();
    g.fillStyle = '#070a14';
    g.fillRect(0, y, K.W, h);
    for (let i = Math.max(0, n - 1); i <= Math.min(3, n + 1); i++) {
      const im = obr(STUPNE[i]);
      if (!im) continue;
      const w = (SIRKA0 / 10 ** i) * m,
        a = i === 0 ? 1 : sat((w / Math.max(K.W, h) - 0.16) / 0.42);
      if (a <= 0) continue;
      g.globalAlpha = a;
      g.imageSmoothingQuality = 'high';
      g.drawImage(im, cx - w / 2, cy - w / 2, w, w);
    }
    g.globalAlpha = 1;
    /* obrys atomu: průměr 750 m */
    const R = A0 * m;
    if (R < K.W * 3) {
      const gr = g.createRadialGradient(cx, cy, 0, cx, cy, R * 1.5);
      for (let i = 0; i <= 8; i++)
        gr.addColorStop(i / 8, `rgba(84, 132, 255, ${(0.42 * Math.exp(-3 * (i / 8)) * (1 - i / 8)).toFixed(4)})`);
      g.globalCompositeOperation = 'lighter';
      g.fillStyle = gr;
      g.fillRect(cx - R * 1.5, cy - R * 1.5, R * 3, R * 3);
      g.globalCompositeOperation = 'source-over';
      g.strokeStyle = 'rgba(176, 206, 255, 0.6)';
      g.lineWidth = 1.2;
      g.beginPath();
      g.arc(cx, cy, R, 0, TAU);
      g.stroke();
    } else {
      g.fillStyle = 'rgba(84, 132, 255, 0.10)';
      g.fillRect(0, y, K.W, h);
    }
    g.restore();
    const klid = u >= 1,
      p = 0.5 + 0.5 * Math.sin(now / 420);
    if (st.l < 2.6) {
      /* kam ťuknout */
      const r = 17 + 7 * p;
      g.strokeStyle = `rgba(255, 226, 160, ${0.55 + 0.35 * p})`;
      g.lineWidth = 1.8;
      g.beginPath();
      g.arc(cx, cy, r, 0, TAU);
      g.stroke();
      K.kruh(cx, cy, 2.4, '#fff3d8');
      if (klid)
        K.textPill(
          st.l < 0.5 ? 'ťukni a přibliž se desetkrát' : 'ještě blíž',
          cx,
          cy + 46,
          15,
          '#fff2d0',
          'center',
          600
        );
    } else {
      /* kulička se občas zaleskne; po dvou chybách se ukáže kroužek */
      const kx = cx + KDE[0] * m,
        ky = cy - KDE[1] * m,
        j = Math.pow(Math.max(0, Math.sin(now / 700)), 9);
      K.zar(kx, ky, 15, 'rgba(255, 190, 120, 0.95)', 0.25 + 0.75 * j);
      if (j > 0.35) jiskra(kx - 1.5, ky - 1.5, 13 * j);
      if (st.chyb > 1) {
        g.strokeStyle = 'rgba(255, 226, 160, 0.9)';
        g.lineWidth = 1.8;
        g.beginPath();
        g.arc(kx, ky, 20 + 5 * p, 0, TAU);
        g.stroke();
      }
      if (klid)
        K.textPill(
          'kulička je někde tady. Ťukni na ni',
          cx,
          y + h - (vysku() ? 150 : 118),
          15,
          '#fff2d0',
          'center',
          600
        );
    }
    /* měřítko: jak široký kus náměstí je vidět */
    const krok = [200, 20, 2, 0.2][Math.min(3, Math.round(st.l))],
      sir = krok * m;
    if (klid) {
      const x0 = vysku() ? 18 : 34,
        yy = y + 30;
      g.strokeStyle = 'rgba(255, 243, 216, 0.85)';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(x0, yy - 5);
      g.lineTo(x0, yy);
      g.lineTo(x0 + sir, yy);
      g.lineTo(x0 + sir, yy - 5);
      g.stroke();
      K.text(krok < 1 ? '20 cm' : `${krok} m`, x0 + sir / 2, yy + 14, 13, '#fff3d8', 'center', 600);
    }
  }
  function jiskra(x, y, r) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.strokeStyle = 'rgba(255, 246, 226, 0.95)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(x - r, y);
    g.lineTo(x + r, y);
    g.moveTo(x, y - r);
    g.lineTo(x, y + r);
    g.stroke();
    g.restore();
  }

  const KRESLI = {
    mesto,
    hledani: shora,
    kulicka: (n) => kulicka(n, 'p16_kulicka'),
    zlato: (n) => kulicka(n, 'p16_zlato'),
  };
  function zaber(z, rychle) {
    if (st.z === z) return;
    st.zp = rychle ? '' : st.z;
    st.z = z;
    st.tz = performance.now() - (rychle ? 9000 : 0);
  }
  return {
    faze(f, rychle) {
      const now = performance.now();
      st.f = f;
      st.tf0 = rychle ? now - 5000 : now;
      if (f === 'hledej') {
        ((st.l = st.l0 = st.l1 = 0), (st.tl = -1e9), (st.nasel = 0), (st.chyb = 0));
        zaber('hledani', rychle);
      } else zaber(f === 'kulicka' ? 'kulicka' : f === 'zlato' ? 'zlato' : 'mesto', rychle);
    },
    volna: () => st.f === 'hledej' && !st.nasel,
    /* zavolá se, jakmile posluchač kuličku najde; prodlouzit při každém ťuknutí */
    naTap(fn) {
      st.naHotovo = fn;
    },
    stav: () => ({ faze: st.f, z: st.z, l: st.l, nasel: st.nasel }),
    klik(e) {
      if (st.f !== 'hledej' || st.nasel) return false;
      const now = performance.now();
      if (now - st.tl < 1500) return true;
      if (st.l < 2.99) {
        st.l0 = st.l;
        st.l1 = Math.round(st.l) + 1;
        st.tl = now;
        if (st.naHotovo) st.naHotovo(0);
        return true;
      }
      const { y, h } = jev(),
        m = naMetr(3),
        d = Math.hypot(e.clientX - (K.W / 2 + KDE[0] * m), e.clientY - (y + h / 2 - KDE[1] * m));
      if (d < 34) {
        st.nasel = 1;
        zaber('kulicka');
        if (st.naHotovo) st.naHotovo(1);
      } else {
        st.chyb++;
        if (st.naHotovo) st.naHotovo(0);
      }
      return true;
    },
    draw() {
      const now = performance.now(),
        u = hl(sat((now - st.tz) / 1000));
      g.fillStyle = '#05070f';
      g.fillRect(0, 0, K.W, K.H);
      if (st.zp && u < 1) {
        /* při přechodu ke kuličce se město přibližuje, jinak se obrazy jen prolnou */
        g.save();
        if (st.z === 'kulicka') {
          const q = 1 + 5 * u * u;
          g.translate(K.W / 2, K.H * 0.5);
          g.scale(q, q);
          g.translate(-K.W / 2, -K.H * 0.5);
        }
        const tz = st.tz;
        st.tz = tz - 9000;
        KRESLI[st.zp](now);
        st.tz = tz;
        g.restore();
        g.globalAlpha = u;
        g.fillStyle = '#05070f';
        g.fillRect(0, 0, K.W, K.H);
        g.globalAlpha = 1;
      } else st.zp = '';
      if (!st.zp) KRESLI[st.z] && KRESLI[st.z](now);
      else if (u > 0.5) {
        /* druhá půlka: nový obraz se vynoří z tmy */
        KRESLI[st.z] && KRESLI[st.z](now);
        g.globalAlpha = 2 - 2 * u;
        g.fillStyle = '#05070f';
        g.fillRect(0, 0, K.W, K.H);
        g.globalAlpha = 1;
      }
    },
  };
}
