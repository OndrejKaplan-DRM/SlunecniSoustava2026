// Soustava 200 – P02 Slunce o půlnoci (3.2): snímek, který tečku po tečce skládá detektor (F-NEU-05). Tečky počítá neu_foto.js;
// noci přibývají logaritmicky, aby byla vidět první noc i pět set. Potom srovnání s výpočtem a kdo další neutrina počítal
// (podíly změřeno / výpočet: Bilenky, Giunti, Grimus 1999, tab. 5.2: Homestake 0,33; Kamiokande 0,54; SAGE 0,52; GALLEX 0,60).
import { dio } from './dio.js';
import { body, pocty, createSnimek, OCEK, fotka } from './neu_foto.js';
import { hl, sat, mix, TAU } from './bunka_kresba.js';

const CIL = {
    n1: 1,
    n30: 30,
    falesne: 30,
    n500: 500,
    je: 500,
    meritko: 500,
    nesedi: 500,
    ocekavani: 500,
    homestake: 500,
    pocty: 500,
  },
  DOBA = { n1: 1.7, n30: 2.6, n500: 6 };
const tis = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');

export function createSnimekScena(K) {
  const D = dio(K),
    S = createSnimek(560);
  let S2 = null;
  const st = { a: 0, b: 0, t0: 0, za: 0 };
  const noci = (now) => {
    const u = st.za ? hl(sat((now - st.t0) / 1000 / st.za)) : 1;
    return Math.exp(mix(Math.log(st.a + 1), Math.log(st.b + 1), u)) - 1;
  };
  /* pole: poloha a strana snímku */
  const pole = () => {
    if (D.tel) {
      const v = Math.min(D.W * 0.88, (D.B - D.T) * 0.58);
      return { x: (D.W - v) / 2, y: D.T + 62, v };
    }
    const v = (D.B - D.T) * 0.87;
    return { x: (D.W - v) / 2, y: D.T + 8, v };
  };
  function ram(p, a) {
    const g = D.g,
      d = 26,
      o = 10;
    g.strokeStyle = `rgba(255,246,226,${0.85 * a})`;
    g.lineWidth = 2.2;
    for (const [i, j] of [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
    ]) {
      const x = p.x - o + i * (p.v + 2 * o),
        y = p.y - o + j * (p.v + 2 * o);
      g.beginPath();
      g.moveTo(x + (i ? -d : d), y);
      g.lineTo(x, y);
      g.lineTo(x, y + (j ? -d : d));
      g.stroke();
    }
  }
  /* pět set políček, každé je jedna noc */
  function mrizka(n, x, y, sl, k, a) {
    const g = D.g,
      rad = Math.ceil(500 / sl);
    for (let i = 0; i < 500; i++) {
      const on = i < n;
      g.globalAlpha = a * (on ? 0.95 : 0.2);
      g.fillStyle = on ? '#ffcf7e' : '#9fb4d8';
      g.fillRect(x + (i % sl) * k, y + ((i / sl) | 0) * k, k * 0.68, k * 0.68);
    }
    g.globalAlpha = 1;
    return rad * k;
  }
  /* čárka k místu na zářícím snímku: tmavý podklad, světlý střed */
  const cara = (x0, y0, x1, y1, a) => {
    const u = hl(sat(a));
    for (const [b, w] of [
      [`rgba(4,14,40,${0.8 * u})`, 5],
      [`rgba(236,246,255,${u})`, 1.8],
    ]) {
      D.g.strokeStyle = b;
      D.g.lineWidth = w;
      D.g.beginPath();
      D.g.moveTo(x0, y0);
      D.g.lineTo(mix(x0, x1, u), mix(y0, y1, u));
      D.g.stroke();
    }
  };
  const pozadi = (t, a = 1) => {
    D.g.fillStyle = '#020409';
    D.g.fillRect(0, 0, D.W, D.H);
    D.deska('p02_nadrz_t', 0.16, 0.5, 0.5, 1.07 + 0.012 * Math.sin(t * 0.12), 0.85 * a);
  };
  return {
    faze(f, rychle) {
      const now = performance.now(),
        c = CIL[f] ?? 0;
      if (rychle) Object.assign(st, { a: c, b: c, za: 0 });
      else if (c !== st.b) Object.assign(st, { a: c < st.b ? c : noci(now), b: c, t0: now, za: DOBA[f] || 0 });
    },
    stav: () => ({ noci: noci(performance.now()) }),
    draw(t, f, tf) {
      const g = D.g,
        now = performance.now(),
        n = noci(now),
        tecek = S.nastav(n);
      if (f === 'homestake' || f === 'pocty') return homestake(t, f, tf);
      pozadi(t);
      const p = pole(),
        dva = f === 'ocekavani' ? hl(sat(tf / 1.3)) : 0;
      if (f === 'ocekavani' || f === 'nesedi') {
        /* dvě fotografie: změřeno a podle výpočtu */
        const v = D.tel ? Math.min(D.W * 0.62, (D.B - D.T) * 0.345) : Math.min((D.B - D.T) * 0.74, D.W * 0.33),
          y0 = D.tel ? D.T + v * 0.68 : (D.T + D.B) / 2 - 6,
          x1 = D.tel ? D.W / 2 : mix(D.W * 0.5, D.W * 0.29, dva),
          u = f === 'nesedi' ? hl(sat(tf / 0.9)) : 1;
        if (!S2 && f === 'ocekavani') (S2 = createSnimek(560)).nastav(500, OCEK);
        fotka(
          D,
          x1,
          y0,
          v * mix(1.12, 1, u),
          mix(0, -0.03, u),
          (q, s) => q.drawImage(S.c, 0, 0, s, s),
          dva > 0.5 ? 'změřeno' : 'Slunce o půlnoci',
          1
        );
        if (dva > 0) {
          const x2 = D.tel ? D.W / 2 : mix(D.W * 1.2, D.W * 0.71, dva),
            y2 = D.tel ? y0 + v * 1.22 + 40 : y0;
          fotka(D, x2, y2, v, 0.028, (q, s) => q.drawImage(S2.c, 0, 0, s, s), 'podle výpočtu', dva);
          const a = hl(sat((tf - 5.7) / 0.7));
          D.titul('necelá polovina', D.W / 2, D.tel ? (y0 + y2) / 2 + 3 : D.B + 6, D.tel ? 25 : 32, {
            zar: 'center',
            a,
            barva: '#ffe3a8',
          });
          if (!D.tel) {
            /* šipka ukazuje na chudší snímek */
            D.stitek('45 %', x1 + v * 0.18, y0 - v * 0.1, D.W * 0.485, y0 - v * 0.34, sat((tf - 5.9) / 0.6), 22);
          }
        }
        return D.vineta(0.45);
      }
      const je = f === 'je' ? hl(sat((tf - 0.2) / 1.6)) : f === 'meritko' ? 1 : 0,
        ui = f === 'je' || f === 'meritko' ? 1 - je : 1,
        yp = D.tel ? p.y + p.v + 40 : p.y + p.v + 36 /* řádek pod snímkem */,
        z = 1 + 0.02 * je;
      D.svit(p.x + p.v / 2, p.y + p.v / 2, p.v * 0.95, '255,150,60', 0.24 * sat(n / 200) + 0.1 * je);
      g.save();
      g.translate(p.x + p.v / 2, p.y + p.v / 2);
      g.scale(z, z);
      g.globalAlpha = f === 'start' ? hl(sat(tf / 0.8)) : 1;
      g.drawImage(S.c, -p.v / 2, -p.v / 2, p.v, p.v);
      g.restore();
      g.globalAlpha = 1;
      ram(p, 1);
      const bod = (x, y) => [p.x + x * p.v, p.y + y * p.v],
        B = body(),
        [np, nf] = pocty(n);
      /* čerstvé tečky ještě svítí */
      if (n < 60)
        for (let k = Math.max(0, np - 7); k < np; k++) {
          const [x, y] = bod(B.P[k * 2], B.P[k * 2 + 1]);
          D.svit(x, y, 20, '255,226,170', n < 2 ? 0.75 + 0.25 * Math.sin(t * 5 + k) : 0.45 * ((k - np + 8) / 7));
        }
      if (f === 'start') {
        /* záblesk v nádrži → kroužek → tečka ve snímku */
        for (let k = 0; k < 3; k++) {
          const u = tf - 2.8 - k * 1.05;
          if (u < 0) continue;
          const [x, y] = bod([0.44, 0.57, 0.49][k], [0.46, 0.53, 0.6][k]),
            r = p.v * 0.3 * (1 - hl(sat(u / 0.8)));
          for (let i = 0; i < 26 && r > 2; i++) {
            const a = (i / 26) * TAU + k;
            D.svit(x + Math.cos(a) * r, y + Math.sin(a) * r, 8, '150,214,255', 0.9 * sat(u / 0.15));
          }
          if (u > 0.7) D.svit(x, y, 26 * Math.exp(-(u - 0.7) * 1.4) + 9, '255,232,190', 1);
        }
        D.popis('každé zachycené neutrino = jedna tečka', D.W / 2, yp, D.tel ? 14 : 17, hl(sat((tf - 3) / 0.7)));
      }
      if (f === 'noc') {
        /* den a noc: fotíme, jen když je Slunce pod obzorem */
        const u = (tf - 0.4) / 5.2,
          hor = p.y + p.v * 0.5,
          X = p.x + p.v * (0.08 + 0.84 * sat(u)),
          Y = hor - Math.sin(sat(u) * TAU) * p.v * 0.27,
          pod = Y > hor + 6,
          a = hl(sat(tf / 0.6));
        g.save();
        g.beginPath();
        g.rect(p.x, p.y, p.v, p.v);
        g.clip();
        g.fillStyle = `rgba(74,120,190,${0.34 * a * (pod ? 0.25 : 1)})`;
        g.fillRect(p.x, p.y, p.v, p.v / 2);
        g.fillStyle = `rgba(20,14,10,${0.8 * a})`;
        g.fillRect(p.x, hor, p.v, p.v / 2);
        g.strokeStyle = `rgba(255,240,210,${0.7 * a})`;
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(p.x, hor);
        g.lineTo(p.x + p.v, hor);
        g.stroke();
        g.setLineDash([3, 8]);
        g.beginPath();
        for (let i = 0; i <= 60; i++)
          g.lineTo(p.x + p.v * (0.08 + (0.84 * i) / 60), hor - Math.sin((i / 60) * TAU) * p.v * 0.27);
        g.strokeStyle = `rgba(255,220,150,${0.45 * a})`;
        g.stroke();
        g.setLineDash([]);
        D.svit(X, Y, 74, '255,190,90', a);
        D.svit(X, Y, 26, '255,250,226', a);
        g.restore();
        D.titul(pod ? 'noc: fotíme' : 'den: čekáme', p.x + p.v / 2, p.y + p.v * (pod ? 0.2 : 0.8), D.tel ? 24 : 34, {
          zar: 'center',
          a,
          barva: pod ? '#ffe3a8' : '#b9cbe6',
        });
        ram(p, 1);
      }
      if (f === 'falesne') {
        const a = hl(sat((tf - 0.3) / 0.7));
        for (let k = 0; k < nf; k++) {
          const [x, y] = bod(B.F[k * 2], B.F[k * 2 + 1]);
          D.svit(x, y, 11, '90,170,255', a * (0.72 + 0.28 * Math.sin(t * 4 + k)));
        }
        /* legenda u počítadla (na telefonu pod snímkem) */
        const lx = D.tel ? D.W / 2 : p.x + p.v + p.x / 2 + 6,
          ly = D.tel ? yp : D.T + (D.B - D.T) * 0.3 + 150,
          vl = D.tel ? 14.5 : 18;
        D.svit(lx, ly - (D.tel ? 0 : 34), 15, '90,170,255', a * (D.tel ? 0 : 1));
        D.napis('falešné tečky', lx, ly, vl, { zar: 'center', a, barva: '#a9d4ff' });
        D.napis('radioaktivita a kosmické záření', lx, ly + vl * 1.45, vl * 0.8, {
          zar: 'center',
          a: hl(sat((tf - 4.1) / 0.6)),
          barva: '#a9d4ff',
        });
      }
      if (f === 'meritko') {
        const [x, y] = bod(0.5, 0.5),
          r = ((25 / 60) * p.v) / 2,
          a = hl(sat((tf - 1.7) / 0.8)),
          b = hl(sat((tf - 5.2) / 0.7));
        for (const [barva, w] of [
          [`rgba(4,14,40,${0.75 * a})`, 5],
          [`rgba(214,238,255,${a})`, 2],
        ]) {
          g.strokeStyle = barva;
          g.lineWidth = w;
          g.setLineDash([7, 8]);
          g.beginPath();
          g.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * a);
          g.stroke();
          g.setLineDash([]);
        }
        const v = D.tel ? 14.5 : 18;
        if (D.tel) D.napis('kroužek: přesnost asi 25°', D.W / 2, yp, v, { zar: 'center', a, barva: '#cfe8ff' });
        else {
          cara(x - r * 0.97, y - r * 0.3, x - p.v * 0.6, y - r * 0.8, a);
          D.napis('přesnost', x - p.v * 0.6 - 10, y - r * 0.8 - v * 0.7, v, { zar: 'right', a });
          D.napis('asi 25°', x - p.v * 0.6 - 10, y - r * 0.8 + v * 0.7, v, { zar: 'right', a });
        }
        if (b > 0) {
          const rs = Math.max(2.4, ((0.2666 / 60) * p.v) / 2);
          D.K.kruh(x, y, rs + 3.4, `rgba(4,14,40,${0.8 * b})`);
          D.K.kruh(x, y, rs, `rgba(240,249,255,${b})`);
          if (D.tel)
            D.napis('bílá tečka: skutečné Slunce', D.W / 2, yp + 26, v, { zar: 'center', a: b, barva: '#ffffff' });
          else {
            const X = x + p.v * 0.6,
              Y = y + r * 0.42;
            cara(x + rs + 5, y + 1, X, Y, b);
            D.napis('skutečná velikost', X + 10, Y - v * 0.7, v, { a: b });
            D.napis('Slunce na obloze', X + 10, Y + v * 0.7, v, { a: b });
          }
        }
      }
      if (f === 'je')
        D.titul('Slunce o půlnoci', D.W / 2, yp + (D.tel ? 10 : 2), D.tel ? 30 : 38, {
          zar: 'center',
          a: hl(sat((tf - 1.1) / 0.8)),
        });
      /* počítadla */
      if (f !== 'start' && f !== 'noc' && ui > 0.05) {
        const V = D.tel ? 30 : 58,
          m = D.tel ? 12 : 13;
        if (D.tel) {
          const y = p.y + p.v + (f === 'falesne' ? 92 : 62);
          D.titul(tis(n), D.W * 0.3, y, V, { zar: 'center', a: ui });
          D.napis(n < 1.5 ? 'NOC' : 'NOCÍ', D.W * 0.3, y + 28, m, {
            zar: 'center',
            prost: 1.6,
            a: ui,
            barva: '#b6f5d6',
          });
          D.titul(tis(tecek), D.W * 0.7, y, V, { zar: 'center', a: ui });
          D.napis('TEČEK', D.W * 0.7, y + 28, m, { zar: 'center', prost: 1.6, a: ui, barva: '#b6f5d6' });
          mrizka(n, D.W * 0.5 - 25 * 6.4, y + 50, 50, 6.4, ui);
        } else {
          const x = p.x / 2 - 6,
            y = D.T + (D.B - D.T) * 0.3,
            x2 = p.x + p.v + p.x / 2 + 6,
            k = Math.min(9.4, (p.x - 60) / 25);
          D.titul(tis(n), x, y, V, { zar: 'center', a: ui });
          D.napis(n < 1.5 ? 'NOC' : 'NOCÍ', x, y + V * 0.8, m, { zar: 'center', prost: 1.8, a: ui, barva: '#b6f5d6' });
          mrizka(n, x - 12.5 * k, y + V * 1.3, 25, k, ui);
          D.titul(tis(tecek), x2, y, V, { zar: 'center', a: ui });
          D.napis('TEČEK', x2, y + V * 0.8, m, { zar: 'center', prost: 1.8, a: ui, barva: '#b6f5d6' });
        }
      }
      D.vineta(0.3);
    },
    stitek: () => 'spočítaný snímek',
  };
  function homestake(t, f, tf) {
    const u = f === 'pocty' ? hl(sat(tf / 1)) : 0,
      g = D.g,
      q = D.deska('p02_homestake', 0.2, D.tel ? 0.42 : 0.5, 0.5, 1.06 + 0.004 * Math.min(12, t), 1);
    if (u > 0) {
      g.fillStyle = `rgba(3,5,12,${0.78 * u})`;
      g.fillRect(0, 0, D.W, D.H);
    }
    D.vineta(0.4);
    if (f === 'homestake') {
      D.zastavka('1968, Jižní Dakota', 'Důl Homestake', tf - 2.1);
      D.popis(
        D.tel ? 'první past na neutrina ze Slunce' : 'první past na neutrina ze Slunce, 1,5 km pod zemí',
        D.W / 2,
        D.B + 4,
        D.tel ? 14 : 16.5,
        hl(sat((tf - 5) / 0.7))
      );
      return q;
    }
    const L = [
        ['Homestake', '1968', 0.33, 'třetina'],
        ['Kamiokande', '1989', 0.54, 'polovina'],
        ['SAGE a GALLEX', '1991', 0.56, 'něco přes polovinu'],
        ['Super-Kamiokande', '1998', 0.45, 'necelá polovina'],
      ],
      sl = D.tel ? 2 : 4,
      r = D.tel ? Math.min(D.W * 0.17, 68) : Math.min(D.W * 0.075, (D.B - D.T) * 0.2);
    L.forEach(([jm, rok, p, sl_], i) => {
      const a = hl(sat((tf - 0.7 - i * 0.55) / 0.7));
      if (a <= 0) return;
      const x = D.W * (D.tel ? 0.27 + 0.46 * (i % sl) : 0.155 + 0.23 * i),
        y = D.tel ? mix(D.T, D.B, 0.26 + 0.46 * ((i / sl) | 0)) : (D.T + D.B) / 2 - 24;
      /* plné Slunce = kolik jich mělo být; svítící část = kolik jich zachytili */
      g.save();
      g.beginPath();
      g.arc(x, y, r, 0, TAU);
      g.fillStyle = `rgba(255,190,90,${0.1 * a})`;
      g.fill();
      g.strokeStyle = `rgba(255,214,140,${0.6 * a})`;
      g.lineWidth = 1.5;
      g.setLineDash([4, 6]);
      g.stroke();
      g.setLineDash([]);
      g.clip();
      const h = 2 * r * p * a,
        gr = g.createLinearGradient(0, y + r - h, 0, y + r);
      gr.addColorStop(0, '#fff0c4');
      gr.addColorStop(0.5, '#ffc45e');
      gr.addColorStop(1, '#f08a24');
      g.fillStyle = gr;
      g.fillRect(x - r, y + r - h, 2 * r, h);
      g.restore();
      D.svit(x, y + r * 0.5, r * 1.1, '255,170,70', 0.28 * a);
      D.titul(jm, x, y + r + (D.tel ? 22 : 34), D.tel ? 16 : 22, { zar: 'center', a });
      D.napis(rok + ' · ' + sl_, x, y + r + (D.tel ? 42 : 62), D.tel ? 11.5 : 14.5, {
        zar: 'center',
        a,
        barva: '#cfe4ff',
      });
    });
    D.popis(
      'svítí to, co zachytili; čárkovaně, kolik mělo přiletět',
      D.W / 2,
      D.B + 4,
      D.tel ? 12 : 15.5,
      hl(sat((tf - 3) / 0.7))
    );
    return q;
  }
}
