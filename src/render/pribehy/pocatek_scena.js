// Soustava 200 – P15 Buňka, která nikdy neumřela (3.2): mladá Země a vznik Měsíce (F-ZEM-02), akce pocatek:*. Země bez života
// s prvními oceány a krystalem zirkonu (Wilde a kol. 2001), chladnoucí kůra, srážka s tělesem velikosti Marsu a blízký Měsíc
// (Canup a Asphaug 2001). Obrazy vykreslené předem (tools/ilustrace/zivot.py), pohyb a světlo kreslí tenhle soubor. Ilustrace.
import { dio } from './dio.js';
import { TAU, rng, hl, sat, mix, vesmir, planeta } from './cesta_spol.js';
import { prednacti } from './obrazky.js';
import { srazkaPas, odDotyku, PAS_KONEC, PAS_POMER, PAS_ZEME } from './srazka_pas.js';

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
  /* srážka s tělesem velikosti Marsu: pohyb ze simulace (srazka_pas.js), potom disk trosek kolem Země */
  srazka(D, t) {
    const { W, H, g } = D,
      TB = 2.2,
      w = t - TB,
      cy = (D.T + D.B) / 2,
      v = Math.min(W * (D.tel ? 1.75 : 0.98), (D.B - D.T) * 2.02),
      vy = v / PAS_POMER,
      u = hl(sat(w / PAS_KONEC)),
      /* na úzkém displeji se obraz posouvá za dějem */
      x0 = W * 0.5 - v * (D.tel ? mix(0.47, 0.53, u) : 0.5) + D.px(0.12),
      y0 = cy - vy * mix(0.53, 0.5, u),
      /* potom se trosky rozběhnou kolem Země a ta připluje doprostřed */
      dale = hl(sat((w - PAS_KONEC) / 1.5)),
      str = hl(sat((w - PAS_KONEC - 0.7) / 3.2));
    vesmir(D, t, 451, ['#1a1220', '#0b0811', '#030205']);
    if (dale > 0) {
      /* disk žhavých trosek, ze kterého se skládá Měsíc */
      const [kx, ky, kr] = PAS_ZEME.do,
        cx = mix(x0 + kx * v, W * 0.5, str),
        zy = mix(y0 + (ky * v) / PAS_POMER, cy, str),
        R = mix(kr * v * 1.02, Math.min(H * 0.17, W * 0.2), str),
        r = rng(3),
        P = Array.from({ length: 1500 }, () => [r() * TAU, 1.45 + r() ** 1.5 * 2.3, r(), r()]),
        kresli = (vp) => {
          /* měkké světlo disku; přední část leží o kousek níž, aby na Zemi nevznikla rovná hrana */
          g.save();
          g.translate(cx, zy + (vp ? R * 0.42 : -R * 0.06));
          g.rotate(-0.12);
          g.scale(1, vp ? 0.13 : 0.24);
          D.svit(0, 0, R * 3.6, '255,120,50', (vp ? 0.22 : 0.4) * dale);
          g.restore();
          g.globalCompositeOperation = 'lighter';
          for (const [f0, d, s, q] of P) {
            const f = f0 + (t * 1.3) / d ** 1.5,
              z = Math.sin(f);
            if (z > 0 !== vp) continue;
            const x = cx + Math.cos(f) * d * R,
              y = zy + z * d * R * 0.24 + (q - 0.5) * R * 0.07 - Math.cos(f) * d * R * 0.12;
            if (s > 0.96) D.svit(x, y, 9 * D.s, '255,196,120', dale * 0.8);
            const c = 0.8 + 2.2 * s * s * D.s;
            g.globalCompositeOperation = 'lighter';
            g.globalAlpha = dale * (0.3 + 0.6 * q);
            g.fillStyle = s > 0.7 ? '#ffd9a0' : s > 0.35 ? '#ff9a4a' : '#e0622a';
            g.fillRect(x - c / 2, y - c / 2, c, c);
          }
          g.globalCompositeOperation = 'source-over';
          g.globalAlpha = 1;
        };
      kresli(false);
      D.svit(cx, zy, R * 1.9, '255,120,50', 0.5 * dale);
      planeta(D, 'p15_lava', cx, zy, R, dale, t * 0.05);
      kresli(true);
    }
    if (dale < 1) srazkaPas(D, w, x0, y0, v, 1 - dale);
    /* záblesk v místě dotyku */
    const b = w > 0 ? Math.exp(-w * 2.6) * Math.min(1, w / 0.1) : 0;
    if (b > 0.01) {
      D.svit(x0 + 0.53 * v, y0 + 0.45 * vy, v * 0.3, '255,170,90', 0.6 * b);
      D.svit(x0 + 0.53 * v, y0 + 0.45 * vy, v * 0.1, '255,240,214', 0.9 * b);
      g.globalAlpha = 1;
    }
    D.vineta(0.4);
    D.zastavka('začátek září', 'Velká srážka', t);
    const lx = D.tel ? 18 : Math.max(28, W * 0.042),
      ly = D.T + (D.tel ? 76 : 22 + Math.min(46, W * 0.027) * 2.05);
    D.napis('těleso velké asi jako Mars', lx, ly, D.tel ? 14 : 18, { a: sat((t - 1.2) / 0.6), barva: '#ffdcc0' });
    if (w > 0.4) {
      const a = sat((w - 0.4) / 0.6),
        vl = D.tel ? 13 : 15.5,
        yy = D.B - vl * 1.5;
      D.napis(`od dotyku ${odDotyku(w)}`, lx, yy - vl * 1.6, vl * 1.15, { a: a * (1 - dale), barva: '#ffe6c8' });
      D.napis('pohyb počítala simulace z 25 tisíc částic', lx, yy, vl * 0.88, {
        a: a * 0.85 * (1 - dale),
        barva: '#e8c9b0',
      });
    }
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
  prednacti('p15_ocean', 'p15_mesic', 'p15_theia', 'p15_lava', 'p15_zhava', 'p15_srazka', 'p15_zirkon');
  return {
    faze: (f) => void (st.faze = f),
    stav: () => ({ faze: st.faze }),
    draw(t, f, tf) {
      D.kam = 0;
      (SCENY[f] || SCENY.zeme)(D, tf);
    },
  };
}
