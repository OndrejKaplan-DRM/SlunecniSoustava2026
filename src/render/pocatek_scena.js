// Soustava 200 – P15 Buňka, která nikdy neumřela (3.2): mladá Země a vznik Měsíce (F-ZEM-02), akce pocatek:*. Země bez života
// s prvními oceány a krystalem zirkonu (Wilde a kol. 2001), chladnoucí kůra, srážka s tělesem velikosti Marsu a blízký Měsíc
// (Canup a Asphaug 2001). Obrazy vykreslené předem (tools/ilustrace/zivot.py), pohyb a světlo kreslí tenhle soubor. Ilustrace.
import { dio } from './dio.js';
import { TAU, rng, hl, sat, mix, vesmir, planeta } from './cesta_spol.js';
import { prednacti } from './obrazky.js';

const SCENY = {
  /* Země bez života a blízký Měsíc */
  zeme(D, t) {
    const { W, H } = D,
      r = Math.min((D.B - D.T) * 0.54, W * 0.42) * (1 + 0.05 * (1 - Math.exp(-t / 8))),
      cx = W * (D.tel ? 0.5 : 0.54) + D.px(0.3),
      cy = (D.T + D.B) / 2 + H * 0.01;
    vesmir(D, t, 435, ['#131426', '#080a16', '#030308']);
    D.svit(cx - r * 1.6, cy - r * 1.1, r * 2.6, '255,226,190', 0.16);
    D.svit(cx, cy, r * 1.4, '150,190,220', 0.16);
    planeta(D, 'p15_ocean', cx, cy, r, 1, 0.012 * t);
    planeta(
      D,
      'p15_mesic',
      cx + r * (D.tel ? 0.86 : 1.62) + D.px(0.2),
      cy - r * (D.tel ? 1.36 : 0.62),
      r * (D.tel ? 0.19 : 0.2),
      1,
      -0.3
    );
    D.vineta(0.35);
    D.zastavka('začátek září', 'Země bez života', t);
  },
  /* první oceány; důkaz = zrnko zirkonu */
  oceany(D, t) {
    const { W, H, g } = D,
      tel = D.tel,
      p = hl(sat((t - 4.2) / 1.5)) /* zirkon přijede, planeta uhne */,
      r = (tel ? W * 0.5 : H * 0.52) * (1 + 0.04 * (1 - Math.exp(-t / 8))),
      cx = W * (tel ? 0.5 : mix(0.5, 0.31, p)) + D.px(0.3),
      cy = tel ? mix((D.T + D.B) / 2, D.T + H * 0.2, p) : H * mix(0.52, 0.56, p);
    vesmir(D, t, 44, ['#101a2c', '#070c18', '#02040a']);
    D.svit(cx, cy, r * 1.35, '120,190,230', 0.2);
    planeta(D, 'p15_ocean', cx, cy, r * (tel ? mix(1, 0.72, p) : 1), 1, 0.4 + 0.012 * t);
    if (p > 0) {
      const x = W * (tel ? 0.5 : mix(1.1, 0.74, p)),
        y = tel ? D.B - H * 0.2 + (1 - p) * H * 0.2 : (D.T + D.B) / 2 - H * 0.015,
        R = tel ? H * 0.125 : Math.min(H * 0.27, W * 0.17);
      /* lupa: tmavé okénko s krystalem */
      D.svit(x, y, R * 1.7, '255,190,150', 0.25 * p);
      g.globalAlpha = p;
      const gr = g.createRadialGradient(x - R * 0.3, y - R * 0.3, R * 0.1, x, y, R);
      gr.addColorStop(0, '#2a2030');
      gr.addColorStop(1, '#0a0912');
      g.beginPath();
      g.arc(x, y, R, 0, TAU);
      g.fillStyle = gr;
      g.fill();
      g.lineWidth = 2.5;
      g.strokeStyle = 'rgba(255,232,210,0.9)';
      g.stroke();
      g.globalAlpha = 1;
      D.kus('p15_zirkon', x, y, R * 1.95, p, 0.1 * Math.sin(t * 0.5));
      D.svit(x - R * 0.2, y - R * 0.35, R * 0.35 * (1 + 0.2 * Math.sin(t * 2.3)), '255,244,236', 0.5 * p);
      const a = sat((t - 5.4) / 0.7),
        vl = tel ? 17 : 22;
      D.titul('zirkon z Austrálie', x, y + R + vl * 1.1, vl, { zar: 'center', a });
      D.napis('4,4 miliardy let · velký asi 0,2 mm', x, y + R + vl * 2.4, tel ? 13 : 16, {
        zar: 'center',
        a,
        barva: '#ffdcc0',
      });
    }
    D.vineta(0.35);
    D.zastavka('6. září', 'První oceány', t);
  },
  /* chladnoucí kůra: jiskry stoupají, praskliny dýchají */
  lava(D, t) {
    const { W, H, g } = D;
    D.vrstva('lav0', 0.05, (x) =>
      D.spad(x, [
        [0, '#0c0710'],
        [0.25, '#3a120f'],
        [0.44, '#a3421c'],
        [0.5, '#e07a30'],
        [1, '#1a0805'],
      ])
    );
    D.svit(W * 0.5, H * 0.43, W * 0.5, '255,130,60', 0.4);
    /* kouř nad sopkami */
    D.mlha(H * 0.3, H * 0.4, '70,34,30', 0.75, t * 7, 0.2, 1.8);
    const q = D.deska('p15_zhava', 0.45, 0.5, 0.52, 1.04 + 0.06 * (1 - Math.exp(-t / 9)));
    if (q) {
      const r = rng(4480);
      for (let i = 0; i < 9; i++)
        D.svit(
          q.x(r()),
          q.y(0.5 + 0.45 * r()),
          W * (0.05 + 0.07 * r()),
          '255,120,40',
          0.16 * (0.5 + 0.5 * Math.sin(t * (0.6 + r()) + i * 2))
        );
    }
    /* meteory */
    for (let i = 0; i < 3; i++) {
      const p = ((t * 0.31 + i * 0.37) % 1) * 2.2,
        r = rng(9 + i * 5 + Math.floor(t * 0.31 + i * 0.37) * 11),
        x0 = W * (0.3 + 0.8 * r()),
        y0 = H * 0.02;
      if (p > 1) continue;
      const x = x0 - p * W * 0.24,
        y = y0 + p * H * 0.36,
        gr = g.createLinearGradient(x, y, x + W * 0.09, y - H * 0.135);
      gr.addColorStop(0, `rgba(255,240,210,${0.95 * (1 - p)})`);
      gr.addColorStop(1, 'rgba(255,140,60,0)');
      g.strokeStyle = gr;
      g.lineWidth = 2.4;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + W * 0.09, y - H * 0.135);
      g.stroke();
    }
    D.smeti(45, 60, t, {
      barva: '255,170,80',
      a: 0.85,
      r0: 1,
      r1: 3.4,
      vy: -34,
      vx: 10,
      y0: H * 0.1,
      y1: H * 1.02,
      kyv: 14,
    });
    D.vineta(0.4);
    D.zastavka('začátek září', 'Rozžhavený povrch', t);
  },
  /* srážka s tělesem velikosti Marsu */
  srazka(D, t) {
    const { W, H, g } = D,
      TB = 2.5,
      cy = (D.T + D.B) / 2,
      cx = W * 0.5,
      /* v obrazu srážky má Země střed 0,331 × 0,520 a poloměr 0,250 šířky, Theia 0,712 × 0,387 a 0,121 */
      v = Math.min(W * (D.tel ? 1.5 : 0.95), (D.B - D.T) * 1.95),
      vy = (v * 9) / 16,
      x0 = cx - v * (D.tel ? 0.48 : 0.5),
      y0 = cy - vy * 0.5,
      ex = x0 + 0.331 * v,
      ey = y0 + 0.52 * vy,
      er = 0.25 * v,
      dale = hl(sat((t - 7) / 2.4)); /* trosky se rozběhnou kolem Země */
    vesmir(D, t, 451, ['#1a1220', '#0b0811', '#030205']);
    if (t < TB + 0.35) {
      const u = sat((t - 0.1) / (TB - 0.1)),
        p = u * u * 0.55 + u * 0.45,
        tx = mix(W * 1.12, x0 + 0.7 * v, p),
        ty = mix(D.T - H * 0.1, y0 + 0.4 * vy, p);
      D.svit(ex, ey, er * 1.5, '255,130,60', 0.22);
      planeta(D, 'p15_lava', ex, ey, er, 1, t * 0.02);
      D.g.globalAlpha = 1;
      planeta(D, 'p15_mesic', tx, ty, 0.121 * v * mix(0.72, 1, p), 1, t * 0.12);
      D.svit(tx, ty, 0.2 * v, '255,170,110', 0.22 * p);
    }
    if (t >= TB) {
      const w = t - TB,
        zv = 1 + 0.1 * (1 - Math.exp(-w / 5));
      if (dale < 1) {
        g.save();
        g.translate(cx, cy);
        g.scale(zv, zv);
        g.translate(-cx, -cy);
        D.kus('p15_srazka', x0 + v / 2, cy, v, sat(w / 0.3) * (1 - dale));
        const bx = x0 + 0.583 * v,
          by = y0 + 0.42 * vy;
        D.svit(
          bx,
          by,
          v * (0.16 + 0.1 * Math.min(3, w)),
          '255,200,130',
          0.55 * (1 - dale) * (0.8 + 0.2 * Math.sin(t * 7))
        );
        /* trosky letí ven v oblouku */
        const r = rng(31);
        for (let i = 0; i < 230; i++) {
          const f = -1.25 + r() * 2.5 + (r() < 0.5 ? Math.PI * 0.5 : -Math.PI * 0.5),
            s = 0.04 + r() ** 1.6 * 0.42,
            d = v * s * (1 - Math.exp(-w * 0.55)) * 1.6,
            x = bx + Math.cos(f) * d * 0.75,
            y = by + Math.sin(f) * d + w * w * 0.9 * s * 8;
          D.svit(
            x,
            y,
            (1.6 + 5 * r() ** 2) * D.s * 1.5,
            r() < 0.6 ? '255,170,90' : '255,226,170',
            (0.95 - 0.5 * s) * Math.exp(-w * 0.13) * (1 - dale)
          );
        }
        g.restore();
      }
      if (dale > 0) {
        /* disk žhavých trosek, ze kterého se skládá Měsíc */
        const R = Math.min(H * 0.17, W * 0.2),
          r = rng(3),
          P = Array.from({ length: 460 }, () => [r() * TAU, 1.5 + r() ** 1.3 * 2.1, r(), r()]),
          kr = (vp) => {
            for (const [f0, d, s, q] of P) {
              const f = f0 + (t * 1.3) / d ** 1.5,
                z = Math.sin(f);
              if (z > 0 !== vp) continue;
              D.svit(
                cx + Math.cos(f) * d * R,
                cy + z * d * R * 0.24 + (q - 0.5) * R * 0.1 - Math.cos(f) * d * R * 0.12,
                (4 + 9 * s * s) * D.s,
                s > 0.6 ? '255,214,150' : '255,140,70',
                dale * (0.35 + 0.5 * s)
              );
            }
          };
        kr(false);
        D.svit(cx, cy, R * 1.9, '255,120,50', 0.42 * dale);
        planeta(D, 'p15_lava', cx, cy, R, dale, t * 0.05);
        kr(true);
      }
      const b = Math.exp(-w * 2.2) * (w < 0.12 ? w / 0.12 : 1);
      if (b > 0.01) {
        g.fillStyle = `rgba(255,240,214,${0.92 * b})`;
        g.fillRect(0, 0, W, H);
      }
    }
    D.vineta(0.4);
    D.zastavka('začátek září', 'Velká srážka', t);
    D.napis(
      'těleso velké asi jako Mars',
      D.tel ? 18 : Math.max(28, W * 0.042),
      D.T + (D.tel ? 76 : 22 + Math.min(46, W * 0.027) * 2.05),
      D.tel ? 14 : 18,
      { a: sat((t - 1.2) / 0.6) * (1 - sat((t - 6) / 1)), barva: '#ffdcc0' }
    );
  },
  /* obrovský Měsíc nad žhavou krajinou */
  mesic(D, t) {
    const { W, H } = D;
    vesmir(D, t, 452, ['#1c0f16', '#0a0710', '#050306']);
    D.vrstva('mes0', 0.05, (x, w, h, m) => {
      const gr = x.createLinearGradient(0, h * 0.12, 0, h * 0.5);
      gr.addColorStop(0, 'rgba(120,34,18,0)');
      gr.addColorStop(1, 'rgba(206,84,36,0.85)');
      x.fillStyle = gr;
      x.fillRect(-m, 0, w + 2 * m, h);
    });
    const r = Math.min(H * 0.235, W * 0.34),
      u = 1 - Math.exp(-t / 5.5),
      x = W * (D.tel ? 0.54 : 0.63) + D.px(0.12) + u * W * 0.02,
      y = H * 0.44 - u * r * 0.52;
    D.svit(x, y, r * 2, '255,214,190', 0.24);
    planeta(D, 'p15_mesic', x, y, r, hl(sat(t / 1.2)), 0.1);
    D.mlha(H * 0.42, H * 0.2, '150,64,36', 0.6, t * 9, 0.3, 1.7);
    const q = D.deska('p15_zhava', 0.45, 0.5, 0.52, 1.04 + 0.03 * u);
    if (q) {
      /* měsíční svit na chladné kůře */
      D.svit(x, H * 0.62, W * 0.24, '255,220,200', 0.12);
      const r2 = rng(5);
      for (let i = 0; i < 9; i++)
        D.svit(
          q.x(r2()),
          q.y(0.5 + 0.45 * r2()),
          W * (0.05 + 0.07 * r2()),
          '255,120,40',
          0.14 * (0.5 + 0.5 * Math.sin(t * (0.6 + r2()) + i * 2))
        );
    }
    D.smeti(46, 44, t, {
      barva: '255,170,80',
      a: 0.7,
      r0: 1,
      r1: 3,
      vy: -26,
      vx: 9,
      y0: H * 0.12,
      y1: H * 1.02,
      kyv: 14,
    });
    D.vineta(0.4);
    D.zastavka('začátek září', 'Měsíc blízko, den krátký', t);
  },
};

export function createPocatek(K) {
  const D = dio(K),
    st = { faze: 'zeme' };
  prednacti('p15_ocean', 'p15_mesic', 'p15_lava', 'p15_zhava', 'p15_srazka', 'p15_zirkon');
  return {
    faze: (f) => void (st.faze = f),
    stav: () => ({ faze: st.faze }),
    draw(t, f, tf) {
      D.kam = 0;
      (SCENY[f] || SCENY.zeme)(D, tf);
      D.zrno(0.035);
    },
  };
}
