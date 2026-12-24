// Soustava 200 – P17 Elektron není kulička: zeptej se atomu (F-ATO-07, 3.2). Jedno klepnutí = jedno měření = jedna tečka.
// Tečky padají podle hustoty stavu 1s, ρ ∝ e^(−2r/a₀): vzdálenost od jádra má rozdělení gama(3) s měřítkem a₀/2 a směr je
// náhodný (OpenStax University Physics 3, 8.1). Z tisíce teček je vidět oblak; ten samý výpočet kreslí i hladký oblak
// (oblak.js). Fáze „snimek“: na každém snímku jediná tečka, pokaždé jinde. Mezi dvěma tečkami není nic: žádnou dráhu nikdo nenaměřil, proto se tu žádná nekreslí. Jádro je zvětšené
// (skutečné by bylo 60 000× menší než oblak). Fáze „namesti“: pod oblakem prosvítá Václavské náměstí z P16, a₀ = 375 m.
import { dio } from './dio.js';
import { TAU, hl, sat, mix } from './bunka_kresba.js';
import { kresliOblak } from './oblak.js';
import { obr, prednacti } from './obrazky.js';

const NEJVIC = 2600,
  RYCHLE = 5600 /* ms: jak dlouho trvá tisíc otázek */,
  SIRKA0 = 1900 /* m: šířka snímku p16_shora0 */,
  A0M = 375,
  SNIMEK = 1300; /* ms na jeden snímek */
/* jedno měření polohy: [x, y, z] v jednotkách a₀ */
export function zmer(r = Math.random) {
  const d = -0.5 * Math.log(Math.max(1e-12, r() * r() * r())),
    c = 2 * r() - 1,
    f = r() * TAU,
    s = Math.sqrt(1 - c * c);
  return [d * s * Math.cos(f), d * c, d * s * Math.sin(f)];
}
/* jádro: červenooranžový uhlík se září */
export function jadro(D, x, y, r, a, t = 0) {
  const p = 1 + 0.05 * Math.sin(t * 2.1);
  D.svit(x, y, r * 9 * p, '255,92,40', 0.34 * a);
  D.svit(x, y, r * 3.4 * p, '255,140,70', 0.75 * a);
  D.svit(x, y, r * 1.5, '255,232,205', a);
}

export function createZeptej(K) {
  const D = dio(K),
    g = K.g;
  const st = { f: '', B: [], auto: null, tuk: null, dvojice: null, ot: 0.4, posl: 0, kolik: 0 };
  const geo = () => {
    const T = D.H * 0.09,
      B = D.H * 0.91;
    return { x: D.W / 2, y: mix(T, B, D.tel ? 0.42 : 0.47), A: Math.min(D.W * 0.4, (B - T) * 0.4) / 2.35 };
  };
  const pridej = () => {
    let b = zmer();
    if (!st.B.length)
      while (Math.hypot(...b) < 0.8 || Math.hypot(...b) > 1.7) b = zmer(); /* první tečka ať není v záři jádra */
    st.B.push([...b, performance.now()]);
    st.kolik++;
  };
  const otoc = ([x, y, z]) => {
    const c = Math.cos(st.ot),
      s = Math.sin(st.ot);
    return [x * c + z * s, y, z * c - x * s];
  };
  const promitni = (b, G) => {
    const [x, y, z] = otoc(b),
      q = 1 + z * 0.045; /* mírná perspektiva */
    return [G.x + x * G.A * q, G.y - y * G.A * q, z];
  };
  /* dvě tečky daleko od sebe, mezi kterými zůstane otazník */
  function vyberDvojici() {
    const G = geo();
    let n = 0;
    while (st.B.length < 40) (pridej(), (st.B[st.B.length - 1][3] = 0));
    for (let i = 0; i < st.B.length && !n; i++)
      for (let j = i + 1; j < Math.min(st.B.length, i + 160); j++) {
        const a = promitni(st.B[i], G),
          b = promitni(st.B[j], G),
          d = Math.abs(a[0] - b[0]) / G.A;
        if (
          d > 1.9 &&
          d < 2.6 &&
          Math.abs(a[1] - b[1]) < G.A * 0.6 &&
          Math.abs(a[1] - G.y) > G.A * 0.45 &&
          (a[1] - G.y) * (b[1] - G.y) > 0
        ) {
          st.dvojice = [i, j];
          n = 1;
          break;
        }
      }
    if (!n) st.dvojice = [0, 1];
  }
  const tecka = (x, y, z, vek, a, v, kruh) => {
    const nova = sat(1 - vek / 900),
      s = v * (1 + 0.18 * z) * (1 + 1.6 * nova * nova);
    D.svit(x, y, s * 3.1, '120,165,255', Math.min(1, a * (0.34 + 0.5 * nova)));
    D.svit(x, y, s * 1.25, '235,243,255', Math.min(1, a * (0.8 + 0.2 * nova)));
    if (nova > 0 && kruh) {
      g.globalAlpha = 0.55 * nova * a;
      g.strokeStyle = '#cfe0ff';
      g.lineWidth = 1.2;
      g.beginPath();
      g.arc(x, y, 6 + (1 - nova) * 46, 0, TAU);
      g.stroke();
      g.globalAlpha = 1;
    }
  };
  return {
    volna: () => st.f === 'hra' || st.f === 'deset',
    klik() {
      pridej();
      if (st.tuk) st.tuk(st.B.length);
      return true;
    },
    naTap: (f) => (st.tuk = f),
    /* posluchač nic neudělal: zeptá se aplikace */
    dohraj(n) {
      while (st.B.length < n) pridej();
    },
    stav: () => ({ faze: st.f, tecek: st.B.length }),
    stitek: (f, tf) => (f === 'tisic' && tf < RYCHLE / 1000 ? 'ilustrace, zrychleně' : 'ilustrace podle výpočtu'),
    faze(f, rychle) {
      const now = performance.now();
      st.f = f;
      if (f === '1') st.B = [];
      if (rychle && !st.B.length && f !== '1')
        while (st.B.length < (f === 'hra' ? 0 : f === 'deset' ? 1 : 11)) pridej();
      if (f === 'tisic') st.auto = { t0: rychle ? now - 60000 : now, od: st.B.length, do_: 1000 };
      else if (f === 'oblak' || f === 'namesti') {
        while (rychle && st.B.length < 1000) (pridej(), (st.B[st.B.length - 1][3] = 0));
        st.auto = { t0: now, od: st.B.length, do_: NEJVIC };
      } else st.auto = null;
      if (f === 'namesti') prednacti('p16_shora0');
      if (f === 'kudy') vyberDvojici();
      if (f === 'snimek') st.sn = { t0: now - (rychle ? 4 * SNIMEK : 0), b: [] };
    },
    draw(t, f, tf) {
      const G = geo(),
        now = performance.now(),
        dt = Math.min(100, now - (st.posl || now));
      st.posl = now;
      if (f !== 'kudy') st.ot += dt / 15000;
      D.spad(g, [
        [0, '#02040b'],
        [0.5, '#050a18'],
        [1, '#02040b'],
      ]);
      if (st.auto) {
        const u = sat((now - st.auto.t0) / RYCHLE),
          n = Math.round(mix(st.auto.od, st.auto.do_, Math.pow(u, st.auto.do_ > 1000 ? 1 : 2.7)));
        while (st.B.length < n) (pridej(), (st.B[st.B.length - 1][3] = st.B.length > 400 ? 0 : now));
      }
      if (f === 'snimek') return snimky(t, now);
      const oblak = f === 'oblak' || f === 'namesti' ? hl(sat(tf / 1.8)) : 0,
        zh = f === 'kudy' ? hl(sat(tf / 1.3)) : 0;
      /* Václavské náměstí ve stejném měřítku jako v P16 */
      if (f === 'namesti') {
        const im = obr('p16_shora0'),
          a = hl(sat((tf - 0.3) / 1.4)) * 0.95;
        if (im) {
          const w = (SIRKA0 / A0M) * G.A,
            h = (w * im.height) / im.width;
          g.globalAlpha = a;
          g.drawImage(im, G.x - w / 2, G.y - h / 2, w, h);
          g.globalAlpha = 1;
          const q = g.createRadialGradient(G.x, G.y, G.A * 1.4, G.x, G.y, G.A * 2.5);
          q.addColorStop(0, 'rgba(3,6,14,0)');
          q.addColorStop(1, 'rgba(3,6,14,1)');
          g.fillStyle = q;
          g.fillRect(0, 0, D.W, D.H);
          D.popis('Václavské náměstí ve stejném měřítku', G.x, G.y + G.A * 2.2, D.tel ? 14 : 16, a);
        }
      }
      if (oblak || f === 'kudy')
        kresliOblak(
          g,
          'modry',
          G.x,
          G.y,
          G.A,
          t,
          f === 'kudy' ? 0.8 * (1 - zh) : f === 'namesti' ? mix(0.8, 0.5, oblak) : 0.8 * oblak
        );
      /* tečky: vzdálenější dřív */
      const n = st.B.length,
        v = n < 60 ? 4.2 : mix(4.2, 1.35, sat((n - 60) / 700));
      for (let i = 0; i < n; i++) {
        const b = st.B[i],
          hl2 = f === 'kudy' && st.dvojice && st.dvojice.includes(i);
        if (zh >= 1 && !hl2) continue;
        const [x, y, z] = promitni(b, G);
        if (hl2) tecka(x, y, z, 1e6, 1, mix(v, D.tel ? 6 : 8, zh));
        else
          tecka(
            x,
            y,
            z,
            now - b[3],
            (n > 400 ? 0.62 : 1) * (1 - zh) * mix(1, f === 'namesti' ? 0.3 : 0.75, oblak),
            v,
            n < 60
          );
      }
      jadro(D, G.x, G.y, D.tel ? 5 : 6.5, 1 - 0.55 * zh, t);
      /* popisky */
      if (f === '1' || (f === 'hra' && n === 0)) {
        const a = f === '1' ? hl(sat((tf - 0.5) / 0.8)) : 1 - hl(sat((tf - 2.6) / 0.8));
        D.stitek('jádro', G.x + 9, G.y - 9, G.x + G.A * 0.5, G.y - G.A * 0.55, a, D.tel ? 14 : 16);
      }
      if (f === 'kudy' && st.dvojice) {
        const a = promitni(st.B[st.dvojice[0]], G),
          b = promitni(st.B[st.dvojice[1]], G),
          u = hl(sat((tf - 1.2) / 0.9));
        D.titul('?', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 4, D.tel ? 54 : 76, {
          a: u * (0.86 + 0.14 * Math.sin(t * 2.2)),
          zar: 'center',
        });
      }
      const pocet = f === 'hra' || f === 'deset' || f === 'tisic' ? n : 0;
      if (pocet) {
        const x = D.tel ? D.W / 2 : D.W * 0.07,
          y = D.tel ? D.H * 0.8 : D.H * 0.72,
          zar = D.tel ? 'center' : 'left',
          c = Math.min(1000, pocet);
        D.titul(c.toLocaleString('cs-CZ'), x, y, D.tel ? 34 : 50, { zar });
        D.napis(
          c === 1 ? 'otázka, jedna tečka' : c < 5 ? 'otázky' : 'otázek',
          x + (D.tel ? 0 : 3),
          y + (D.tel ? 28 : 40),
          D.tel ? 14 : 17,
          { zar, barva: '#cfdcf6' }
        );
      }
      if (st.tuk && f === 'hra' && !n)
        D.popis(
          'klepni kamkoli',
          G.x,
          G.y + G.A * 1.5,
          D.tel ? 15 : 17,
          hl(sat((tf - 1.6) / 0.8)) * (0.72 + 0.28 * Math.sin(t * 3))
        );
      D.vineta(0.4);
    },
  };

  /* fotografie elektronu: každý snímek jiná tečka, starší snímky se řadí vedle */
  function snimky(t, now) {
    const T = D.H * 0.09,
      vys = D.H * 0.82,
      s = D.tel ? Math.min(D.W * 0.76, vys * 0.44) : Math.min(vys * 0.66, D.W * 0.42),
      x = D.tel ? D.W / 2 : D.W * 0.46,
      y = T + vys * (D.tel ? 0.46 : 0.6),
      c = (now - st.sn.t0) / SNIMEK,
      k = Math.floor(c),
      fr = c - k;
    while (st.sn.b.length <= k) {
      let b;
      do b = zmer();
      while (Math.hypot(b[0], b[1]) > 2.05 || Math.hypot(b[0], b[1]) < 0.34);
      st.sn.b.push(b);
    }
    const list = (i, cx, cy, v, a, zablesk = 0) => {
      const b = st.sn.b[i],
        m = v / 2 / 2.45,
        r = v * 0.028;
      g.save();
      g.globalAlpha = a;
      g.shadowColor = 'rgba(0,0,0,0.7)';
      g.shadowBlur = 22;
      g.fillStyle = '#f3efe4';
      g.beginPath();
      g.roundRect(cx - v / 2 - r, cy - v / 2 - r, v + 2 * r, v + 2 * r, r * 0.7);
      g.fill();
      g.shadowColor = 'transparent';
      g.fillStyle = '#040914';
      g.fillRect(cx - v / 2, cy - v / 2, v, v);
      g.restore();
      jadro(D, cx, cy, Math.max(1.6, v * 0.011), a, 0);
      const [px, py] = [cx + b[0] * m, cy - b[1] * m];
      D.svit(px, py, v * 0.055, '120,180,255', 0.8 * a);
      D.svit(px, py, v * 0.017, '255,255,255', a);
      if (zablesk > 0) {
        g.globalAlpha = zablesk;
        g.fillStyle = '#eef4ff';
        g.fillRect(cx - v / 2, cy - v / 2, v, v);
        g.globalAlpha = 1;
      }
    };
    const mv = s * (D.tel ? 0.25 : 0.3),
      n = D.tel ? 4 : 3,
      krok = mv * (D.tel ? 1.2 : 1.18),
      pos = hl(sat(fr / 0.35));
    for (let j = n; j >= 1; j--) {
      /* j = 1 je předchozí snímek; při novém záblesku se řada posune o jedno místo */
      const i = k - j;
      if (i < 0) continue;
      const q = j - 1 + pos,
        a = q > n - 1 ? 1 - (q - (n - 1)) : 1,
        [cx, cy] = D.tel
          ? [x - s / 2 + mv / 2 + (n - q) * krok * 0.94 - krok * 0.0, y + s / 2 + mv * 0.72]
          : [x + s / 2 + mv * 0.78, y - s / 2 + mv / 2 + (q - 0) * krok - krok * 0.0];
      list(i, D.tel ? Math.min(cx, D.W - mv * 0.62) : cx, cy, mv, a * (j === 1 ? pos : 1));
    }
    list(k, x, y, s, 1, 0.75 * sat(1 - fr / 0.13));
    D.vineta(0.35);
  }
}
