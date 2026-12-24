// Soustava 200 – P17 Elektron není kulička: noční stůl se spektroskopem (F-SER-05, 3.2). Stůl, svíčka, trubice s vodíkem a sken
// skutečného spektroskopu (Virtual Museums of Małopolska, CC BY) jsou vykreslené předem v Cycles (tools/ilustrace/elektron.py);
// okno je průhledné a je v něm spočítaná obloha s Orionem. Přístroj se otáčí v patnácti snímcích od svíčky přes trubici
// k oknu. Pruhy: svíčka = zář tělesa o teplotě asi 1 900 K, vodík a kyslík = polohy čar podle NIST, mlhovina = poměry čar podle
// Estebana a kol. 2004. Plamen a doutnání trubice kreslí aplikace.
import { dio } from './dio.js';
import { hl, sat, mix, dobeh } from './bunka_kresba.js';
import { obr, prednacti, kryj } from './obrazky.js';
import { panoP17, nocBezMesice } from './elektron_okno.js';
import { duha, ram, cary, mista, stupnice, zar, kde, VODIK, MLHOVINA } from './spektrum.js';
import I from '../../data/ilustrace.json';

const DEG = Math.PI / 180,
  SNIMKU = 15,
  SLOUPCU = 5,
  M42 = [83.79054, -5.41398],
  PAS = [84.05, -1.2],
  SVICKA = zar(1900);
const RADKY = ['svíčka', 'trubice s vodíkem', 'mlhovina v Orionu'];

/* živý plamen svíčky: x, y = knot, v = výška */
export function plamen(D, x, y, v, t) {
  const g = D.g,
    k = Math.sin(t * 2.1) * 0.5 + Math.sin(t * 5.3 + 1) * 0.3 + Math.sin(t * 11.7) * 0.12,
    h = v * (1 + 0.05 * Math.sin(t * 3.7) + 0.03 * Math.sin(t * 9.1)),
    dx = k * v * 0.05;
  D.svit(x + dx * 0.4, y - h * 0.5, v * 4.6, '255,146,58', 0.42 * (1 + 0.05 * k));
  D.svit(x + dx * 0.4, y - h * 0.5, v * 1.5, '255,176,84', 0.5);
  const tvar = (s, dole) => {
    const w = v * 0.17 * s;
    g.beginPath();
    g.moveTo(x, y + dole);
    g.bezierCurveTo(x - w * 1.25, y - h * 0.12, x - w * 0.95, y - h * 0.5 * s, x + dx, y - h * s);
    g.bezierCurveTo(x + w * 0.95, y - h * 0.5 * s, x + w * 1.25, y - h * 0.12, x, y + dole);
    g.closePath();
  };
  g.save();
  g.globalCompositeOperation = 'lighter';
  let q = g.createLinearGradient(0, y + v * 0.05, 0, y - h);
  q.addColorStop(0, 'rgba(46,80,255,0.55)');
  q.addColorStop(0.16, 'rgba(120,70,60,0.35)');
  q.addColorStop(0.42, 'rgba(255,168,66,0.95)');
  q.addColorStop(0.8, 'rgba(255,190,92,0.9)');
  q.addColorStop(1, 'rgba(255,140,50,0.0)');
  g.fillStyle = q;
  for (const [s, a] of [
    [1.06, 0.3],
    [1, 0.6],
    [0.9, 0.7],
  ]) {
    g.globalAlpha = a;
    tvar(s, v * 0.05);
    g.fill();
  }
  q = g.createLinearGradient(0, y - h * 0.12, 0, y - h * 0.82);
  q.addColorStop(0, 'rgba(255,220,150,0)');
  q.addColorStop(0.45, 'rgba(255,246,214,1)');
  q.addColorStop(1, 'rgba(255,226,160,0)');
  g.fillStyle = q;
  g.globalAlpha = 0.9;
  tvar(0.74, -v * 0.1);
  g.fill();
  g.restore();
}

/* dva sousední snímky z atlasu přes sebe, s měkkým okrajem: zrno renderu se na hraně výřezu liší od podkladu a byla by vidět linka */
let PL = null;
function dilek(O, i, u, w, h) {
  if (!PL || PL.c.width !== w || PL.c.height !== h) {
    const [c, m] = [0, 0].map(() => Object.assign(document.createElement('canvas'), { width: w, height: h })),
      q = m.getContext('2d');
    for (const [x, y, d] of [
      [w, 0, 0.05],
      [0, h, 0.07],
    ]) {
      const gr = q.createLinearGradient(0, 0, x, y);
      for (const [k, al] of [
        [0, 0],
        [d, 1],
        [1 - d, 1],
        [1, 0],
      ])
        gr.addColorStop(k, `rgba(0,0,0,${al})`);
      q.fillStyle = gr;
      q.fillRect(0, 0, w, h);
      q.globalCompositeOperation = 'destination-in';
    }
    PL = { c, m, q: c.getContext('2d') };
  }
  const { c, m, q } = PL,
    snimek = (n, al, jak) => {
      if (n >= SNIMKU || al < 0.02) return;
      q.globalCompositeOperation = jak;
      q.globalAlpha = al;
      q.drawImage(O, (n % SLOUPCU) * w, Math.floor(n / SLOUPCU) * h, w, h, 0, 0, w, h);
    };
  snimek(i, 1, 'copy');
  snimek(i + 1, u, 'source-over');
  q.globalAlpha = 1;
  q.globalCompositeOperation = 'destination-in';
  q.drawImage(m, 0, 0);
  return c;
}

export function createStul(K) {
  const D = dio(K),
    g = K.g;
  const st = { f: '', u: 0, cil: 0, sviti: 0, tSv: -1e9, r: [0, 0, 0], tuk: null, tah: null, W: 0, pk: null };
  const dob = dobeh();
  const V = (jm) => (D.tel ? jm + '_v' : jm);
  prednacti(...['p17_stul', 'p17_stul_h', 'p17_ot'].map(V));
  const radek = (i, now, rychle) => {
    if (!st.r[i]) st.r[i] = rychle ? now - 9000 : now;
  };
  /* pohled do okna: Orion doprostřed skla */
  function obloha(p0, p1, t) {
    const p = panoP17(),
      cx = (p0[0] + p1[0]) / 2,
      cy = mix(Math.max(p0[1], D.H * 0.09), p1[1], D.tel ? 0.5 : 0.42),
      [az, el] = p.kde(...PAS) /* střed Orionu: jeho pás */,
      k = Math.min(window.devicePixelRatio || 1, 1.25);
    nocBezMesice(p);
    p.jas = 0.85;
    p.hvezdy = 2.1;
    p.kam.fov = (D.tel ? 62 : 76) * DEG;
    const F = D.H / 2 / Math.tan(p.kam.fov / 2),
      ve = el - Math.atan((D.H / 2 - cy) / F) / DEG;
    p.kam.el = ve * DEG;
    p.kam.az = (az - Math.atan((cx - D.W / 2) / F) / DEG / Math.cos(ve * DEG)) * DEG;
    /* jen sklo okna: na slabé grafice čtvrtina práce proti celé obrazovce */
    const v = [Math.max(0, p0[0] - 2), Math.max(0, p0[1] - 2), Math.min(D.W, p1[0] + 2), Math.min(D.H, p1[1] + 2)],
      im = p.kresli(D.W, D.H, t, k, v);
    if (!im) return;
    const [x, y, w, h] = [v[0], v[1], v[2] - v[0], v[3] - v[1]],
      m = im.width / D.W;
    g.drawImage(im, x * m, y * m, w * m, h * m, x, y, w, h);
    return p.bod(...p.kde(...M42));
  }
  /* tah prstem nebo myší natáčí přístroj; klepnutí ho otočí samo */
  const pohyb = (e) => {
      const h = st.tah;
      if (!h) return;
      const d = (e.clientX - h.x) / (D.W * (D.tel ? 0.5 : 0.28));
      if (Math.abs(e.clientX - h.x) > 5) h.hnul = true;
      if (h.hnul) st.u = st.cil = sat(h.u + d * 0.5);
    },
    pust = () => {
      const h = st.tah;
      st.tah = null;
      window.removeEventListener('pointermove', pohyb);
      window.removeEventListener('pointerup', pust);
      window.removeEventListener('pointercancel', pust);
      if (!h || (h.hnul && st.u < 0.2)) return;
      st.cil = 0.5;
      if (st.tuk) st.tuk(1);
    };
  return {
    volna: () => st.f === 'hra',
    klik(e) {
      st.tah = { x: e.clientX, u: st.u, hnul: false };
      window.addEventListener('pointermove', pohyb);
      window.addEventListener('pointerup', pust);
      window.addEventListener('pointercancel', pust);
      return true;
    },
    naTap: (f) => (st.tuk = f),
    dohraj: () => (st.cil = 0.5),
    stav: () => ({
      faze: st.f,
      uhel: +st.u.toFixed(2),
      cil: st.cil,
      radku: st.r.filter(Boolean).length,
      sviti: st.sviti,
    }),
    stitek: (f) =>
      f === 'mlhovina' || f === 'shoda'
        ? 'stůl je ilustrace, obloha spočítaná'
        : 'ilustrace, čáry na změřených místech',
    faze(f, rychle) {
      const now = performance.now(),
        poradi = ['1', 'svicka', 'trubice', 'hra', 'vodik', 'mlhovina', 'shoda'].indexOf(f);
      st.f = f;
      if (f === '1') Object.assign(st, { u: 0, cil: 0, sviti: 0, r: [0, 0, 0] });
      if (poradi >= 1) radek(0, now, rychle);
      if (poradi >= 2 && !st.sviti) ((st.sviti = 1), (st.tSv = rychle ? now - 9000 : now));
      if (poradi >= 4) ((st.cil = poradi >= 5 ? 1 : 0.5), radek(1, now, rychle));
      if (poradi >= 5) st.r[2] = st.r[2] || (rychle ? now - 9000 : now + 900);
      if (rychle) st.u = st.cil;
    },
    draw(t, f, tf) {
      const now = performance.now(),
        jm = V('p17_stul'),
        d = I[jm],
        A = obr(jm),
        B = obr(V('p17_stul_h')),
        y0 = D.H * 0.09,
        vh = D.H * 0.82;
      g.fillStyle = '#05060a';
      g.fillRect(0, 0, D.W, D.H);
      if (!A || !d) return;
      /* rovnoměrné otáčení s měkkým dojezdem */
      const mk = 0.6 * dob.krok(now / 1000); /* nejvíc 0,6 otáčky dílku za sekundu */
      if (!st.tah) st.u += Math.max(-mk, Math.min(mk, (st.cil - st.u) * dob.podil(0.13)));
      if (Math.abs(st.cil - st.u) < 0.002) st.u = st.cil;
      /* trubice se rozsvítí třemi zábleskvy, pak svítí klidně */
      const ts = (now - st.tSv) / 1000,
        sv = !st.sviti
          ? 0
          : ts < 0.75
            ? (Math.sin(ts * 31) > 0.1 ? 0.75 : 0.1) * sat(ts * 5)
            : sat(0.7 + (ts - 0.75) * 1.4) * (0.985 + 0.015 * Math.sin(t * 37));
      const zv = 1.0 + 0.012 * Math.sin(t * 0.11),
        px = (K.R.mx || 0) * -0.004;
      const P0 = kryj(g, A, 0, y0, D.W, vh, 0.5 - px, D.tel ? 0.5 : 0.41, zv),
        bod = ([u, v]) => [P0.x(u), P0.y(v)];
      const M = obloha(bod(d.okno0), bod(d.okno1), t);
      kryj(g, A, 0, y0, D.W, vh, 0.5 - px, D.tel ? 0.5 : 0.41, zv);
      if (sv > 0 && B) {
        g.globalAlpha = sv;
        kryj(g, B, 0, y0, D.W, vh, 0.5 - px, D.tel ? 0.5 : 0.41, zv);
        /* natočený přístroj: dva sousední snímky přes sebe */
        const O = obr(V('p17_ot'));
        if (O && st.u > 0.003) {
          const [a, b, c, e] = d.vyrez,
            q = st.u * (SNIMKU - 1),
            i = Math.min(SNIMKU - 1, Math.floor(q)),
            sw = O.width / SLOUPCU,
            sh = O.height / Math.ceil(SNIMKU / SLOUPCU),
            [x0, y1] = bod([a, b]),
            [x1, y2] = bod([c, e]);
          g.save();
          g.beginPath();
          g.rect(0, y0, D.W, vh);
          g.clip();
          g.globalAlpha = sv;
          g.drawImage(dilek(O, i, q - i, sw, sh), x0, y1, x1 - x0, y2 - y1);
          g.restore();
        }
        g.globalAlpha = 1;
      }
      const vk = P0.m * (D.tel ? 0.075 : 0.034),
        [fx, fy] = bod(d.knot || d.plamen);
      g.save();
      g.beginPath();
      g.rect(0, y0, D.W, vh);
      g.clip();
      plamen(D, fx, fy + vk * 0.12, vk, t);
      if (sv > 0) {
        const [ax, ay] = bod(d.vodik0),
          [bx, by] = bod(d.vodik1),
          r = Math.abs(ay - by);
        D.svit((ax + bx) / 2, (ay + by) / 2, r * 1.15, '255,60,120', 0.3 * sv);
        for (const u of [0.3, 0.42, 0.54, 0.66])
          D.svit(mix(ax, bx, u), mix(ay, by, u), r * 0.16, '255,120,165', 0.35 * sv);
      }
      g.restore();
      if (M && st.cil === 1) {
        /* kam se přístroj dívá: kroužek kolem mlhoviny v okně */
        const a = sat((st.u - 0.8) * 5);
        D.svit(M[0], M[1], 16, '255,150,140', 0.5 * a);
        g.globalAlpha = 0.85 * a;
        g.strokeStyle = '#ffe2a6';
        g.lineWidth = 1.3;
        g.beginPath();
        g.arc(M[0], M[1], 15, 0, 7);
        g.stroke();
        g.globalAlpha = 1;
      }
      pobidka(f, t, tf, bod, d);
      if (st.u > 0.47 && f === 'hra') radek(1, now, false);
      pruhy(f, t, tf, now);
      D.vineta(0.3);
    },
  };
  function pobidka(f, t, tf, bod, d) {
    if (f !== 'hra' || st.cil >= 0.5 || st.tah) return;
    const a = hl(sat((tf - 0.8) / 0.7)) * (0.72 + 0.28 * Math.sin(t * 3)),
      [ax, ay] = bod(d.vodik0),
      [bx, by] = bod(d.vodik1),
      r = Math.abs(ay - by) * 0.62;
    g.globalAlpha = a * 0.8;
    g.strokeStyle = '#ffe2a6';
    g.lineWidth = 1.6;
    g.beginPath();
    g.ellipse((ax + bx) / 2, (ay + by) / 2, r * 0.36, r, 0, 0, 7);
    g.stroke();
    g.globalAlpha = 1;
    const [px, py] = bod(d.pristroj);
    D.popis(
      D.tel ? 'natoč spektroskop k trubici' : 'natoč spektroskop k trubici, tahem nebo klepnutím',
      px,
      py - (D.tel ? 74 : 92),
      D.tel ? 14 : 16,
      a
    );
  }
  function pruhy(f, t, tf, now) {
    const m = mista(D, 3),
      a0 = hl(sat((now - (st.r[0] || now)) / 700)),
      konec = m[2],
      na = (i) => (st.r[i] ? hl(sat((now - st.r[i]) / 900)) : 0),
      dolu = (2 - na(1) - na(2)) * (m[1].y - m[0].y);
    /* pruhy se skládají odspodu a každý další je nadzvedne, takže na začátku nezakrývají přístroj */
    for (const p of m) p.y += dolu;
    /* měkký podklad, ať jsou pruhy a nápisy čitelné na desce stolu */
    const q = g.createLinearGradient(0, m[0].y - 60, 0, D.H * 0.91);
    q.addColorStop(0, 'rgba(3,3,8,0)');
    q.addColorStop(0.35, 'rgba(3,3,8,0.55)');
    q.addColorStop(1, 'rgba(3,3,8,0.82)');
    g.fillStyle = q;
    g.globalAlpha = f === '1' ? hl(sat((tf - 1.6) / 1)) : 1;
    g.fillRect(0, m[0].y - 60, D.W, D.H * 0.91 - m[0].y + 60);
    m.forEach((p, i) => {
      const za = st.r[i] ? hl(sat((now - st.r[i]) / 700)) : 0,
        prazdny = i === 0 && f === '1' ? hl(sat((tf - 1.8) / 0.9)) : 0,
        a = Math.max(za, prazdny);
      if (a <= 0) return;
      ram(g, p.x, p.y, p.w, p.h, a);
      if (za <= 0) return;
      D.napis(RADKY[i], p.x, p.y - 14, p.vel, { a: za });
      const u = (now - st.r[i]) / 1000;
      if (i === 0) duha(g, 'svicka', p.x, p.y, p.w, p.h, SVICKA, 1, 1 - hl(sat(u / 1.3)), 1);
      else cary(g, i === 1 ? VODIK : MLHOVINA, p.x, p.y, p.w, p.h, 1, (k) => hl(sat((u - 0.15 - k * 0.16) / 0.5)));
      if (i === 2) {
        const b = hl(sat((u - 1.6) / 0.6));
        D.napis('kyslík', kde(D.tel ? 500.7 : 498.4, p.x, p.w), p.y - 14, p.vel - 1, {
          a: b,
          zar: D.tel ? 'left' : 'center',
          barva: '#b9ffd0',
        });
      }
    });
    stupnice(D, konec.x, konec.y + konec.h + 6, konec.w, st.r[2] ? hl(sat((now - st.r[2]) / 900)) : 0, 11);
    if (f === 'shoda') {
      /* tatáž červená na stole i v Orionu: svislá linka od čáry vodíku k čáře mlhoviny */
      const u = hl(sat((tf - 1.6) / 1.1)),
        x = kde(656.28, m[1].x, m[1].w),
        ya = m[1].y + m[1].h,
        yb = mix(ya, m[2].y, u);
      g.strokeStyle = '#ff8d8d';
      g.lineWidth = 2;
      g.globalAlpha = 0.95 * sat(u * 5);
      g.beginPath();
      g.moveTo(x, ya + 2);
      g.lineTo(x, yb - 2);
      g.stroke();
      g.globalAlpha = 1;
      const b = hl(sat((tf - 2.6) / 0.6));
      for (const p of [m[1], m[2]]) {
        g.globalAlpha = b * (0.75 + 0.25 * Math.sin(t * 3));
        g.strokeStyle = '#ffd2c8';
        g.lineWidth = 1.5;
        g.beginPath();
        g.roundRect(x - 13, p.y - 4, 26, p.h + 8, 6);
        g.stroke();
      }
      g.globalAlpha = 1;
      D.napis('656 nm', x + 20, (ya + m[2].y) / 2, m[1].vel, { a: b, barva: '#ffd2c8' });
    }
  }
}
