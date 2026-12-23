// Soustava 200 – P15 Buňka, která nikdy neumřela (3.2): dioráma předků a jejich světa (akce rod:*): lidé, malý savec
// v lese dinosaurů, kos se stínem tyranosaura, Acanthostega, kambrické moře, tři velká vymírání a řetěz předků.
// Siluety PhyloPic (jen CC0 a volná díla, zdroje/ILUSTRACE.md), krajina a světlo vlastní; všechno je ilustrace.
import { TAU, rng, hl, sat, mix } from './bunka_kresba.js';

/* zvlněný hřeben: body od kraje ke kraji */
function hreben(x, W, m, y0, amp, sd, H, barva, ost = 1) {
  const r = rng(sd),
    f = Array.from({ length: 5 }, () => [r() * TAU, 0.6 + r()]);
  x.beginPath();
  x.moveTo(-m, H + 40);
  for (let i = -m; i <= W + m; i += 6) {
    let v = 0;
    f.forEach(([p, q], k) => (v += (Math.sin((i / W) * TAU * q * (k + 1) * 0.9 + p) / (k + 1)) * (k > 2 ? ost : 1)));
    x.lineTo(i, y0 - amp * v);
  }
  x.lineTo(W + m, H + 40);
  x.closePath();
  x.fillStyle = barva;
  x.fill();
}
/* akácie: kmen se rozvětvuje, koruna je plochý deštník z listových chomáčů */
function akacie(x, px, py, v, sd, barva) {
  const r = rng(sd);
  x.strokeStyle = x.fillStyle = barva;
  x.lineCap = 'round';
  const vetev = (ax, ay, u, d, tl, n) => {
    const bx = ax + Math.cos(u) * d,
      by = ay + Math.sin(u) * d;
    x.lineWidth = tl;
    x.beginPath();
    x.moveTo(ax, ay);
    x.quadraticCurveTo(ax + Math.cos(u) * d * 0.4 + (r() - 0.5) * d * 0.2, ay + Math.sin(u) * d * 0.6, bx, by);
    x.stroke();
    if (n)
      for (let i = 0; i < 3; i++)
        vetev(bx, by, mix(u, -Math.PI / 2 + (i - 1) * 1.05, 0.75) + (r() - 0.5) * 0.3, d * (0.62 + r() * 0.2), tl * 0.62, n - 1);
    else
      for (let i = 0; i < 16; i++) {
        const w = v * (0.05 + r() * 0.06);
        x.beginPath();
        x.ellipse(bx + (r() - 0.5) * v * 0.24, by - v * 0.015 + (r() - 0.6) * v * 0.055, w, w * 0.3, (r() - 0.5) * 0.3, 0, TAU);
        x.fill();
      }
  };
  vetev(px, py, -Math.PI / 2 + (r() - 0.5) * 0.25, v * 0.46, v * 0.05, 3);
}
/* jemná tráva podél čáry */
function trava(x, W, m, y, v, sd, barva, n = 420) {
  const r = rng(sd);
  x.strokeStyle = barva;
  x.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const a = -m + r() * (W + 2 * m),
      h = v * (0.35 + r() ** 2 * 0.9),
      s = (r() - 0.5) * h * 0.7;
    x.lineWidth = 0.8 + r() * 1.3;
    x.beginPath();
    x.moveTo(a, y + 6);
    x.quadraticCurveTo(a + s * 0.2, y - h * 0.6, a + s, y - h);
    x.stroke();
  }
}

export const ZVIRATA = {
  /* savana pozdě odpoledne: rodina jde trávou, nit prochází ženou uprostřed */
  lide(D, t) {
    const { W, H, g } = D,
      yz = H * 0.735,
      v = Math.min(H * 0.36, W * 0.5);
    D.vrstva('lide0', 0.1, (x) => {
      D.spad(x, [
        [0, '#170f33'],
        [0.3, '#4a2350'],
        [0.52, '#a8434c'],
        [0.68, '#ee8a45'],
        [0.735, '#ffd08a'],
        [0.74, '#5b2b2a'],
        [1, '#0b0610'],
      ]);
    });
    const sx = W * (D.tel ? 0.3 : 0.27) + D.px(0.12),
      sy = yz - H * 0.075;
    D.svit(sx, sy, H * 0.62, '255,150,70', 0.55);
    D.svit(sx, sy, H * 0.24, '255,214,150', 0.8);
    D.K.kruh(sx, sy, H * 0.052, '#fff3d6');
    D.vrstva('lide1', 0.25, (x, w, h, m) => {
      hreben(x, w, m, yz - H * 0.022, H * 0.018, 5, H, '#8d3f45');
      hreben(x, w, m, yz - H * 0.004, H * 0.008, 8, H, '#5f2a35');
      const r = rng(12);
      for (let i = 0; i < 9; i++) akacie(x, (i + r() * 0.8) * (w / 8.4), yz + r() * 4, H * (0.055 + r() * 0.05), 30 + i, '#4a2030');
    });
    D.mlha(yz - H * 0.01, H * 0.1, '255,176,110', 0.34, t * 5, 0.3);
    D.vrstva('lide2', 0.55, (x, w, h, m) => {
      const gr = x.createLinearGradient(0, yz, 0, H);
      gr.addColorStop(0, '#46212a');
      gr.addColorStop(0.35, '#1d0d17');
      gr.addColorStop(1, '#08040a');
      hreben(x, w, m, yz + H * 0.012, H * 0.006, 21, H, gr);
      akacie(x, w * (D.tel ? 0.97 : 0.885), yz + H * 0.03, H * 0.44, 7, '#160a14');
    });
    /* rodina: teplý okraj od slunce a tmavé tělo */
    const P = [
        ['stary', 0.735, 0.86],
        ['divka', 0.63, 0.9],
        ['zena', 0.5, 0.9],
        ['dite', 0.41, 0.72],
        ['muz', 0.3, 1.13],
      ],
      krok = ((t * 0.012) % 1) * W * 0.2,
      yg = yz + H * 0.062;
    let zx = 0;
    P.forEach(([jm, u, m], i) => {
      const x = (D.tel ? (u - 0.5) * 1.5 + 0.5 : u) * W - krok + D.px(0.7),
        a = sat((t - i * 0.12) / 0.7);
      if (jm === 'zena') zx = x;
      D.loutka(jm, x - 2.2, yg - 1.2, v * m, t + i * 0.37, { b: '#ffb574', zrc: true, a });
      D.loutka(jm, x, yg, v * m, t + i * 0.37, { b: '#150913', zrc: true, a });
    });
    D.vrstva('lide3', 1, (x, w, h, m) => trava(x, w, m, yg + H * 0.02, H * 0.05, 3, '#0c050c', 520));
    D.smeti(8, 34, t, { barva: '255,196,120', a: 0.5, r0: 1, r1: 3, y0: H * 0.4, y1: H * 0.85, vx: -7, vy: -3 });
    const ys = yg - v * 0.55;
    D.nit(
      D.krivka([
        [W * 1.02, ys - H * 0.02],
        [zx + W * 0.2, ys + H * 0.03],
        [zx, ys],
        [zx - W * 0.22, ys - H * 0.03],
        [-W * 0.02, ys + H * 0.02],
      ]),
      t,
      { do_: hl(sat(t / 1.6)) }
    );
    D.svit(zx, ys, 26 + 5 * Math.sin(t * 5), '200,255,226', sat((t - 0.8) / 0.6));
    D.vineta(0.5);
    D.zastavka('31. prosince, 23:49', 'Lidé jako ty', t);
  },
  /* druhohory: v mlze jdou sauropodi, v popředí na kmeni malý savec */
  savec(D, t) {
    const { W, H, g } = D,
      yz = H * 0.66;
    D.vrstva('sav0', 0.08, (x) =>
      D.spad(x, [
        [0, '#081521'],
        [0.28, '#12333f'],
        [0.52, '#3f7a74'],
        [0.66, '#c9d9a4'],
        [0.7, '#2c5653'],
        [1, '#04090d'],
      ])
    );
    D.svit(W * 0.36 + D.px(0.1), yz - H * 0.08, H * 0.6, '235,240,180', 0.34);
    const bl = { b1: '#3d6c69', b2: '#86a893' },
      st = { b1: '#234a4d', b2: '#4f7a72' };
    D.vrstva('sav1', 0.2, (x, w, h, m) => hreben(x, w, m, yz - H * 0.03, H * 0.03, 9, H, '#7fa48f'));
    D.sil('brachio', W * 0.62 - t * 1.2 + D.px(0.22), yz + H * 0.02, H * 0.27, { ...bl, zrc: true });
    D.sil('brachio', W * 0.76 - t * 1.0 + D.px(0.2), yz + H * 0.02, H * 0.2, { ...bl });
    D.mlha(yz - H * 0.01, H * 0.16, '214,226,180', 0.75, t * 6, 0.25);
    D.sil('diplo', W * 0.3 + t * 2.2 + D.px(0.4), yz + H * 0.05, H * 0.46, st);
    D.vrstva('sav2', 0.45, (x, w) => {
      for (const [jm, u, v] of [
        ['arau', 0.02, 0.62],
        ['arau2', 0.13, 0.5],
        ['arau', 0.9, 0.74],
        ['arau2', 0.8, 0.44],
        ['cykas', 0.44, 0.2],
        ['cykas', 0.7, 0.24],
      ])
        kresli(D, x, jm, u * w, yz + H * 0.06, v * H, '#1c3f43', '#2c5654');
    });
    D.mlha(yz + H * 0.03, H * 0.2, '180,206,176', 0.6, -t * 8, 0.55);
    D.vrstva('sav3', 0.8, (x, w, h, m) => {
      hreben(x, w, m, yz + H * 0.1, H * 0.02, 14, H, '#0a1a1d');
      for (const [jm, u, v, z] of [
        ['cykas3', 0.05, 0.27, 0],
        ['kaprad', 0.2, 0.17, 0],
        ['kaprad', 0.93, 0.24, 1],
        ['kaprad2', 0.8, 0.17, 0],
        ['preslicka', 0.985, 0.36, 0],
        ['preslicka', 0.955, 0.28, 0],
      ])
        kresli(D, x, jm, u * w, yz + H * 0.13, v * H, '#0b1d20', '#071316', z);
    });
    /* kmen: kůra, mech na horní hraně */
    const yk = Math.min(D.B - H * 0.015, H * 0.81);
    D.vrstva('sav4', 1, (x, w, h, m) => {
      const r = rng(4),
        bod = (i) => yk + Math.sin(i * 0.004 + 0.6) * H * 0.008 + Math.sin(i * 0.031) * H * 0.003 - (i - w / 2) * 0.018;
      x.beginPath();
      x.moveTo(-m, H + 40);
      for (let i = -m; i <= w + m; i += 5) x.lineTo(i, bod(i));
      x.lineTo(w + m, H + 40);
      const gr = x.createLinearGradient(0, yk, 0, yk + H * 0.17);
      gr.addColorStop(0, '#2b2a1c');
      gr.addColorStop(0.3, '#12130f');
      gr.addColorStop(1, '#050706');
      x.fillStyle = gr;
      x.fill();
      x.save();
      x.clip();
      for (let i = 0; i < 90; i++) {
        const a = -m + r() * (w + 2 * m),
          b = yk + r() ** 1.4 * H * 0.15,
          d = 30 + r() * 130;
        x.strokeStyle = `rgba(${r() < 0.4 ? '96,92,58' : '0,0,0'},${0.18 + r() * 0.3})`;
        x.lineWidth = 0.8 + r() * 2;
        x.beginPath();
        x.moveTo(a, b);
        x.quadraticCurveTo(a + d / 2, b + (r() - 0.5) * 9, a + d, b + (r() - 0.5) * 5 - d * 0.018);
        x.stroke();
      }
      x.restore();
      for (let i = 0; i < 1500; i++) {
        const a = -m + r() * (w + 2 * m);
        x.strokeStyle = r() < 0.35 ? 'rgba(150,190,96,0.75)' : 'rgba(58,92,44,0.85)';
        x.lineWidth = 1.1;
        x.beginPath();
        x.moveTo(a, bod(a) + 2 + r() * 5);
        x.lineTo(a + (r() - 0.5) * 4, bod(a) - 1 - r() * 5);
        x.stroke();
      }
    });
    /* savec: dýchá, má mokré oko a vousky */
    const v = Math.min(H * 0.2, W * 0.24),
      sx = W * (D.tel ? 0.5 : 0.56) + D.px(1),
      sy = yk + 5 - (sx - W / 2) * 0.018,
      w = D.sirka('savec', v);
    D.nit(
      D.krivka([
        [W * 1.02, sy - v * 0.95],
        [sx + w * 0.42, sy - v * 0.62],
        [sx + w * 0.1, sy - v * 0.5],
        [sx - w * 0.4, sy - v * 0.42],
        [-W * 0.02, sy - v * 0.8],
      ]),
      t,
      { do_: hl(sat(t / 1.6)) }
    );
    D.sil('savec', sx + 3, sy + 4, v, { b1: 'rgba(0,0,0,0.5)', a: 0.6 });
    D.sil('savec', sx, sy, v, {
      b1: '#4a3a2a',
      b2: '#15110d',
      lem: ['#ffe7b0', -1.4, 2.2, 1.5],
      sy: 1 + 0.012 * Math.sin(t * 7),
    });
    const ox = sx + w * 0.425,
      oy = sy - v * 0.795;
    D.K.kruh(ox, oy, v * 0.036, '#050505');
    if (t % 4.6 > 0.14) D.K.kruh(ox + v * 0.011, oy - v * 0.012, v * 0.012, '#fff');
    g.strokeStyle = 'rgba(255,236,200,0.5)';
    g.lineWidth = 0.9;
    for (let i = 0; i < 5; i++) {
      g.beginPath();
      g.moveTo(sx + w * 0.475, sy - v * 0.66);
      g.quadraticCurveTo(
        sx + w * 0.52,
        sy - v * (0.72 - i * 0.045),
        sx + w * 0.56,
        sy - v * (0.78 - i * 0.09) + Math.sin(t * 9 + i) * 1.4
      );
      g.stroke();
    }
    D.svit(sx + w * 0.06, sy - v * 0.48, 22 + 5 * Math.sin(t * 7), '180,255,216', 0.8 * sat((t - 0.9) / 0.6));
    D.smeti(3, 40, t, { barva: '236,244,190', a: 0.5, r0: 1, r1: 3.4, y0: H * 0.2, y1: H * 0.8, vx: 5, vy: 4 });
    D.vineta(0.55);
    D.zastavka('mezi Vánoci a Silvestrem', 'Malý savec mezi obry', t);
  },
  /* zahrada ráno: kos na plotě a jeho stín na zdi, který dorůstá v tyranosaura */
  ptaci(D, t) {
    const { W, H } = D;
    D.vrstva('pta0', 0.25, (x, w, h, m) => {
      const gr = x.createLinearGradient(0, 0, w, h * 0.9);
      gr.addColorStop(0, '#f6dfae');
      gr.addColorStop(0.5, '#e7bd86');
      gr.addColorStop(1, '#a86f58');
      x.fillStyle = gr;
      x.fillRect(-m, -40, w + 2 * m, h + 80);
      /* omítka: jemná zrna a pár vlasových prasklin */
      const r = rng(6);
      for (let i = 0; i < 5200; i++) {
        x.fillStyle = r() < 0.5 ? 'rgba(255,246,220,0.16)' : 'rgba(110,66,40,0.10)';
        const s = 0.6 + r() * 2.2;
        x.fillRect(-m + r() * (w + 2 * m), r() * h, s * 2, s);
      }
      x.strokeStyle = 'rgba(120,70,46,0.22)';
      for (let k = 0; k < 4; k++) {
        let a = r() * w,
          b = h * 0.1;
        x.lineWidth = 0.9;
        x.beginPath();
        x.moveTo(a, b);
        for (let i = 0; i < 26; i++) x.lineTo((a += (r() - 0.5) * 18), (b += r() * h * 0.03));
        x.stroke();
      }
    });
    /* stín větve s listy */
    D.vrstva('pta1', 0.32, (x, w, h) => {
      const r = rng(19);
      x.fillStyle = 'rgba(112,66,52,0.20)';
      for (let i = 0; i < 80; i++) {
        const u = r(),
          a = w * (0.66 + u * 0.42),
          b = h * (0.06 + 0.3 * u + r() * 0.13);
        x.beginPath();
        x.ellipse(a, b, 16 + r() * 26, 7 + r() * 8, r() * 3, 0, TAU);
        x.fill();
      }
    });
    const u = hl(sat((t - 1.9) / 1.7)),
      cx = W * (D.tel ? 0.5 : 0.44) + D.px(0.35),
      dol = D.B - H * 0.035,
      vk = Math.min(H * 0.27, W * 0.42),
      vt = Math.min((D.B - D.T) * 0.92, W * 0.29) * (1 + 0.012 * Math.sin(t * 1.7)),
      sil = (a) => ({ b1: '#7b4a44', b2: '#6a3d3c', mek: 5, a: a * 0.72 });
    if (u < 1) D.sil('kos', cx + W * 0.03, dol, mix(vk * 1.35, vt, u), { ...sil(1 - u), sx: 1 + 0.6 * u });
    if (u > 0) D.sil('trex', cx, dol, mix(vk * 1.35, vt, u), { ...sil(u), zrc: true, sx: 1 - 0.35 * (1 - u) });
    /* plot a kos */
    D.vrstva('pta2', 0.9, (x, w, h, m) => {
      const r = rng(8),
        y = dol;
      for (let a = -m; a < w + m; a += 64) {
        const v = 6 + r() * 12,
          gr = x.createLinearGradient(a, 0, a + 56, 0);
        gr.addColorStop(0, '#6b4632');
        gr.addColorStop(0.12, '#4a2f24');
        gr.addColorStop(1, '#281a17');
        x.fillStyle = gr;
        x.beginPath();
        x.moveTo(a, h + 40);
        x.lineTo(a, y + v);
        x.lineTo(a + 28, y - 10 + v);
        x.lineTo(a + 56, y + v);
        x.lineTo(a + 56, h + 40);
        x.fill();
      }
      x.fillStyle = '#38231c';
      x.fillRect(-m, y + 40, w + 2 * m, 18);
      x.fillStyle = 'rgba(255,214,160,0.35)';
      x.fillRect(-m, y + 40, w + 2 * m, 2);
    });
    const kx = W * (D.tel ? 0.72 : 0.755) + D.px(0.95),
      ky = dol + 3,
      rot = 0.05 * Math.sin(t * 0.9) + (Math.sin(t * 2.3) > 0.94 ? 0.07 : 0),
      wk = D.sirka('kos', vk);
    D.sil('kos', kx, ky, vk, { b1: '#262023', b2: '#0c0a0c', lem: ['#ffe2b0', 1.6, 2, 1.5], rot, zrc: true });
    /* žlutý zobák a kroužek kolem oka: samec kosa */
    const c = Math.cos(rot),
      s = Math.sin(rot),
      bod = (a, b) => [kx + a * wk * c - b * vk * s, ky + a * wk * s + b * vk * c],
      [ox, oy] = bod(-0.355, -0.915);
    D.g.fillStyle = '#f0a020';
    D.g.beginPath();
    D.g.moveTo(...bod(-0.408, -0.945));
    D.g.lineTo(...bod(-0.5, -0.985));
    D.g.lineTo(...bod(-0.405, -0.985));
    D.g.fill();
    D.K.kruh(ox, oy, vk * 0.023, '#f0a020');
    D.K.kruh(ox, oy, vk * 0.015, '#080606');
    D.K.kruh(ox - vk * 0.005, oy - vk * 0.006, vk * 0.005, '#fff');
    D.smeti(5, 24, t, { barva: '255,240,200', a: 0.5, r0: 1, r1: 3, vx: 6, vy: -4 });
    D.vineta(0.32);
    const nx = D.tel ? 18 : Math.max(28, W * 0.042);
    D.napis('DNES RÁNO, U NÁS NA ZAHRADĚ', nx, D.T + 20, D.tel ? 12 : 13.5, { barva: '#fff3cf', prost: 1.4, a: sat((t - 0.3) / 0.8), stin: 0.55 });
    D.titul('I kos je dinosaurus', nx, D.T + 20 + Math.round(Math.min(44, W * 0.05)), Math.round(Math.max(25, Math.min(46, W * 0.027))), {
      a: sat((t - 0.6) / 1),
      stin: 0.6,
    });
  },
  /* zarostlá mělčina: Acanthostega má na nohou prsty, ale žije ve vodě */
  ryba(D, t) {
    const { W, H, g } = D,
      yh = D.T + H * 0.03;
    D.vrstva('ryb0', 0.08, (x) =>
      D.spad(x, [
        [0, '#dff2c8'],
        [0.13, '#9fd8b4'],
        [0.3, '#2f8a7f'],
        [0.62, '#0f4a4c'],
        [1, '#031516'],
      ])
    );
    D.paprsky(W * 0.62 + D.px(0.2), yh - 20, 13, H * 0.86, '214,255,214', 0.42, t, 0.75, W * 0.13);
    D.vrstva('ryb1', 0.3, (x, w) => {
      for (const [u, v] of [[0.03, 0.62], [0.09, 0.5], [0.16, 0.66], [0.27, 0.42], [0.71, 0.45], [0.82, 0.6], [0.9, 0.52], [0.97, 0.68]])
        kresli(D, x, 'preslicka', u * w, H * 0.86, v * H, '#2b7b71', '#1a5d5a');
    });
    D.mlha(H * 0.62, H * 0.42, '90,180,160', 0.35, t * 7, 0.4);
    D.vrstva('ryb2', 0.65, (x, w, h, m) => {
      hreben(x, w, m, H * 0.8, H * 0.018, 17, H, '#072a2c');
      /* padlé kmeny pod vodou */
      for (const [a, b, d, tl, u] of [
        [0.02, 0.8, 0.44, 0.045, -0.13],
        [0.66, 0.83, 0.42, 0.055, 0.1],
      ]) {
        x.save();
        x.translate(a * w, b * H);
        x.rotate(u);
        const gr = x.createLinearGradient(0, 0, 0, tl * H);
        gr.addColorStop(0, '#2f6a5a');
        gr.addColorStop(0.25, '#0d3636');
        gr.addColorStop(1, '#041a1c');
        x.fillStyle = gr;
        x.beginPath();
        x.roundRect(0, 0, d * w, tl * H, tl * H * 0.45);
        x.fill();
        x.restore();
      }
      for (const [u, v] of [[0.06, 0.52], [0.93, 0.5]]) kresli(D, x, 'preslicka', u * w, H * 0.86, v * H, '#0b3f40', '#062a2c');
    });
    /* hladina zespodu */
    g.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 5; k++) {
      g.strokeStyle = `rgba(240,255,226,${0.3 - k * 0.05})`;
      g.lineWidth = 2.4 - k * 0.35;
      g.beginPath();
      for (let x = -10; x <= W + 10; x += 10) {
        const y = yh + k * 7 + Math.sin(x * 0.011 + t * 0.9 + k) * 4 + Math.sin(x * 0.027 - t * 1.3 + k * 2) * 2.4;
        x < 0 ? g.moveTo(x, y) : g.lineTo(x, y);
      }
      g.stroke();
    }
    g.globalCompositeOperation = 'source-over';
    const w0 = Math.min(W * 0.86, H * 0.95),
      v = w0 / 4.213,
      cx = W * 0.5 + D.px(0.85) + Math.sin(t * 0.35) * W * 0.012,
      cy = H * 0.575 + Math.sin(t * 0.7) * 5;
    D.nit(
      D.krivka([
        [W * 1.02, cy - H * 0.06],
        [cx + w0 * 0.32, cy - v * 0.16],
        [cx + w0 * 0.05, cy - v * 0.08],
        [cx - w0 * 0.34, cy - v * 0.02],
        [-W * 0.02, cy - H * 0.04],
      ]),
      t,
      { do_: hl(sat(t / 1.6)) }
    );
    D.plav('acantho', cx, cy, v, t, {
      b1: '#2a6f62',
      b2: '#062022',
      lem: ['#e6ffd2', 0, 2.6, 1.7],
      amp: 0.022,
      rych: 2.1,
      vln: 4.2,
    });
    D.K.kruh(cx + w0 * 0.428, cy - v * 0.2, v * 0.034, '#041012');
    D.K.kruh(cx + w0 * 0.431, cy - v * 0.215, v * 0.011, '#f4ffe6');
    D.svit(cx + w0 * 0.06, cy - v * 0.05, 26, '190,255,220', 0.7 * sat((t - 0.8) / 0.6));
    D.smeti(11, 46, t, { barva: '210,255,214', a: 0.42, r0: 1, r1: 3.6, y0: yh, y1: H * 0.86, vx: -5, vy: 3 });
    D.stitek('nohy s prsty', cx + w0 * 0.2, cy + v * 0.47, cx + w0 * (D.tel ? 0.06 : 0.27), cy + v * (D.tel ? 1.15 : 0.95), sat((t - 1.8) / 0.7), 16);
    D.vineta(0.45);
    D.zastavka('21. prosince', 'Ryba s nohama', t);
  },
  /* kambrické moře: z hloubky připlouvá jeden tvar po druhém */
  kambrium(D, t) {
    const { W, H } = D,
      yd = H * 0.8,
      m0 = Math.min(H, W * 0.8);
    D.vrstva('kam0', 0.06, (x) =>
      D.spad(x, [
        [0, '#2b8ea0'],
        [0.2, '#156a84'],
        [0.55, '#0b3551'],
        [1, '#020b16'],
      ])
    );
    D.paprsky(W * 0.4 + D.px(0.15), -20, 12, H * 0.95, '170,236,255', 0.34, t, 0.8, W * 0.15);
    D.vrstva('kam1', 0.35, (x, w, h, m) => {
      hreben(x, w, m, yd - H * 0.045, H * 0.03, 23, H, '#0b3347');
      for (const [u, v] of [[0.08, 0.2], [0.15, 0.14], [0.62, 0.16], [0.86, 0.24], [0.94, 0.16]])
        kresli(D, x, 'vauxia', u * w, yd, v * H, '#2c6f86', '#123f55');
    });
    D.mlha(yd - H * 0.05, H * 0.24, '90,170,200', 0.4, t * 7, 0.45);
    const pl = (jm, od, x0, y0, v, z, o, rych) => {
      const a = sat((t - od) / 1.1);
      if (a <= 0) return;
      const q = hl(a),
        x = W * x0 + D.px(z) + (1 - q) * W * 0.16 * (o.zrc ? 1 : -1) + (o.zrc ? -1 : 1) * t * rych,
        y = H * y0 + Math.sin(t * 0.6 + x0 * 9) * 7;
      D.plav(jm, x, y, v, t, { ...o, a: q });
      return [x, y];
    };
    const lem = ['#c9f6ff', 0, 2.2, 1.3];
    pl('pikaia', 2.2, 0.2, 0.36, m0 * 0.03, 0.4, { b1: '#4fa6b4', b2: '#1c5f78', amp: 0.05, rych: 7, vln: 8 }, 7);
    pl('pikaia', 2.6, 0.27, 0.415, m0 * 0.022, 0.38, { b1: '#438fa6', b2: '#1c5870', amp: 0.05, rych: 8, vln: 8 }, 7);
    pl('anomal', 0.5, 0.66, 0.4, m0 * 0.33, 0.7, { b1: '#a5502f', b2: '#33141c', lem: ['#ffd9a6', 0.6, 2.6, 1.6], amp: 0.028, rych: 3.2, vln: 6 }, -4);
    pl('opabinia', 3.2, 0.33, 0.55, m0 * 0.19, 0.8, { b1: '#5f7f3c', b2: '#152a24', lem: ['#e6ffb8', 0, 2.2, 1.3], amp: 0.03, rych: 4, vln: 6, zrc: true }, 5);
    D.vrstva('kam2', 0.75, (x, w, h, m) => {
      const gr = x.createLinearGradient(0, yd, 0, H);
      gr.addColorStop(0, '#17465a');
      gr.addColorStop(0.3, '#08202f');
      gr.addColorStop(1, '#010509');
      hreben(x, w, m, yd + H * 0.012, H * 0.014, 31, H, gr);
      const r = rng(3);
      for (let i = 0; i < 260; i++) {
        x.fillStyle = `rgba(150,214,230,${0.05 + r() * 0.12})`;
        const a = -m + r() * (w + 2 * m),
          q = r();
        x.beginPath();
        x.ellipse(a, yd + H * (0.03 + q * 0.16), 2 + q * 7, 1 + q * 2, 0, 0, TAU);
        x.fill();
      }
      for (const [u, v] of [[0.02, 0.34], [0.975, 0.4], [0.4, 0.13]]) kresli(D, x, 'vauxia', u * w, yd + H * 0.06, v * H, '#8a4a5a', '#2a1526');
    });
    /* trilobiti lezou po dně, wiwaxia stojí */
    for (const [od, x0, y0, v, s] of [
      [1.2, 0.18, 0.885, 0.1, 1],
      [1.6, 0.52, 0.86, 0.075, -1],
      [1.9, 0.6, 0.9, 0.09, -1],
    ]) {
      const a = hl(sat((t - od) / 0.9));
      D.sil('olenel', W * x0 + D.px(0.85) + s * t * 5, H * y0, m0 * v, {
        b1: '#d9a066',
        b2: '#54301f',
        lem: ['#ffe7c0', -0.8, 1.6, 1],
        a,
        rot: s > 0 ? 1.45 : -1.4,
        sx: 0.55,
      });
    }
    D.sil('wiwaxia', W * 0.8 + D.px(0.85), H * 0.895, m0 * 0.085, { b1: '#d6c26a', b2: '#3a3322', lem, a: hl(sat((t - 2.6) / 0.9)) });
    /* hejno rybek: jednou z nich prochází nit */
    const rx = W * (D.tel ? 0.5 : 0.47) + D.px(0.6),
      ry = H * 0.485;
    D.nit(
      D.krivka([
        [W * 1.02, H * 0.56],
        [W * 0.78, H * 0.545],
        [rx, ry],
        [W * 0.24, H * 0.47],
        [-W * 0.02, H * 0.53],
      ]),
      t,
      { do_: hl(sat(t / 1.6)) }
    );
    for (let i = 0; i < 9; i++) {
      const f = i * 2.4;
      D.plav('rybka', rx + (i ? Math.cos(f) * (30 + i * 11) : 0), ry + (i ? Math.sin(f) * (12 + i * 3.4) : 0), m0 * (i ? 0.011 : 0.015), t + f, {
        b1: i ? '#9fd6d8' : '#f2fff8',
        b2: i ? '#4f98a6' : '#a9ecd0',
        amp: 0.05,
        rych: 11,
        vln: 5,
        a: sat((t - 0.6) / 0.8),
      });
    }
    D.smeti(21, 60, t, { barva: '180,240,255', a: 0.42, r0: 1, r1: 3.8, y1: yd, vx: -4, vy: 5 });
    D.vineta(0.5);
    D.zastavka('17. prosince', 'Kambrium', t);
  },
};

/* silueta do neměnné vrstvy: plochá, přechod shora dolů */
export function kresli(D, x, jm, px, py, v, b1, b2, zrc = 0) {
  const s = v / 1000,
    w = D.sirka(jm, 1000);
  x.save();
  x.translate(px, py);
  x.scale(zrc ? -s : s, s);
  x.translate(-w / 2, 0);
  const gr = x.createLinearGradient(0, -1000, 0, 0);
  gr.addColorStop(0, b1);
  gr.addColorStop(1, b2);
  x.fillStyle = gr;
  x.fill(D.cesta(jm), 'evenodd');
  x.restore();
}
export { hreben, trava };
