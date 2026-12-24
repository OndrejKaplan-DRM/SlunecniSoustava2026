// Soustava 200 – P14 Slza (3.2): odkud je kyslík. Hmotná hvězda v řezu (vlastní model, slupky zvětšené), galaxie
// JADES-GS-z14-0 s kyslíkem (snímek Webbova dalekohledu a ALMA, ESO eso2507a), umírající hvězda WR 124 (ESA/Webb weic2307a)
// a Cassiopeia A, zbytek hvězdy, která vybuchla asi před 340 lety (ESA/Webb weic2330a; v růžových uzlících je i kyslík).
// Z uzlíků ve skutečné poloze (src/data/ilustrace.json casa_uzly) se na konci kapitoly sesype světlo do slzy.
import { dio } from './dio.js';
import { obr } from './obrazky.js';
import { TAU, rng, hl, sat, mix } from './bunka_kresba.js';
import DATA from '../../data/ilustrace.json';
import { hvezdy } from './cesta_spol.js';
import { slza, uvnitr } from './slza_tvar.js';

const GAL = [0.72077, 0.50062] /* galaxie v p14_pole */,
  GAL2 = [0.55357, 0.48571] /* tatáž v p14_pole2 */,
  POL = 0.3601 / 1.5; /* kolikrát je p14_pole2 podrobnější */

export function createHvezda(K) {
  const D = dio(K);
  const tma = (jm, A = '#170d1c', B = '#0a0712', C = '#020106') =>
    D.vrstva(jm, 0.03, (x) =>
      D.spad(x, [
        [0, B],
        [0.45, A],
        [1, C],
      ])
    );
  /* malý údaj o snímku v rohu nad pruhem kina */
  const kredit = (txt, a, vlevo) =>
    D.napis(
      txt,
      vlevo ? 14 : D.W - (D.tel ? 14 : Math.max(26, D.W * 0.04)),
      vlevo ? D.H * 0.91 - 18 : D.B - (D.tel ? 14 : 18),
      D.tel ? 11.5 : 12,
      {
        zar: vlevo ? 'left' : 'right',
        a: 0.75 * a,
        stin: 0.9,
      }
    );

  function rez(t, tf) {
    tma('hv1');
    hvezdy(D, t, 23, Math.round(D.W * 0.2), 0.04, 0.8);
    const M = DATA.p14_hvezda || {},
      u = hl(sat(tf / 1.6)),
      v = D.tel ? D.W * 1.04 : Math.min((D.B - D.T) * 1.02, D.W * 0.56),
      x = D.tel ? D.W * 0.5 : D.W * 0.58,
      y = D.tel ? mix(D.T, D.B, 0.4) : mix(D.T, D.B, 0.52),
      z = v * mix(0.72, 1, u),
      g = D.g;
    D.svit(x, y, z * (0.82 + 0.015 * Math.sin(t * 1.3)), '255,120,40', 0.75 * u);
    D.kus('p14_hvezda', x, y, z, u);
    D.svit(...bod(M.zelezo || [0.5, 0.5]), z * 0.16, '200,226,255', 0.6 * u * (0.9 + 0.1 * Math.sin(t * 2.2)));
    function bod([a, b]) {
      return [x + (a - 0.5) * z, y + (b - 0.5) * z];
    }
    const L = [
        ['vodik', 'vodík'],
        ['helium', 'helium'],
        ['uhlik', 'uhlík'],
        ['kyslik', 'kyslík'],
        ['kremik', 'křemík'],
        ['zelezo', 'železo'],
      ],
      lx = D.tel ? 0 : x - z * 0.56,
      s = D.tel ? 13.5 : 17;
    L.forEach(([k, jm], i) => {
      if (!M[k]) return;
      const a = sat((tf - 1.2 - i * 0.28) / 0.6),
        [bx, by] = bod(M[k]),
        hlav = k === 'kyslik';
      if (hlav && a > 0) {
        D.svit(bx, by, z * 0.09, '255,190,150', 0.9 * a * (0.75 + 0.25 * Math.sin(t * 3)));
        g.strokeStyle = `rgba(255,236,214,${0.95 * a})`;
        g.lineWidth = 2;
        g.beginPath();
        g.arc(bx, by, z * 0.034 * (1 + 0.1 * Math.sin(t * 3)), 0, TAU);
        g.stroke();
      }
      if (D.tel) {
        const sl = i % 3,
          rd = (i / 3) | 0;
        D.stitek(jm, bx, by, D.W * (0.12 + 0.3 * sl), y + z * 0.5 + 18 + rd * 34, a, hlav ? s + 3 : s);
      } else D.stitek(jm, bx, by, lx, mix(D.T, D.B, 0.32) + i * (D.B - D.T) * 0.098, a, hlav ? s + 6 : s);
    });
    D.vineta(0.4);
    D.zastavka('miliony let vaření', 'Uvnitř velké hvězdy', tf);
    D.popis(
      'slupky jsou proti skutečnosti zvětšené',
      D.W * (D.tel ? 0.5 : 0.58),
      D.B + 8,
      D.tel ? 12 : 14,
      hl(sat((tf - 3) / 1))
    );
  }

  /* pole galaxií: najet na tu, ve které je kyslík */
  function galaxie(t, tf) {
    const A = obr('p14_pole'),
      B = obr('p14_pole2'),
      g = D.g;
    g.fillStyle = '#04040a';
    g.fillRect(0, 0, D.W, D.H);
    if (!A) return;
    const u = hl(sat((tf - 2) / 4.2)),
      s0 = Math.max(D.W / A.width, D.H / A.height) * 1.03,
      z = mix(1, D.tel ? 5.2 : 6.4, u ** 1.4),
      /* na začátku celé pole, na konci galaxie vlevo od středu a okénko vedle ní */
      cx = mix((D.W - A.width * s0) * (D.tel ? 0.86 : 0.5) + GAL[0] * A.width * s0, D.W * (D.tel ? 0.5 : 0.36), u),
      cy = mix((D.H - A.height * s0) / 2 + GAL[1] * A.height * s0, mix(D.T, D.B, D.tel ? 0.28 : 0.54), u),
      s = s0 * z,
      p = sat((z - 2.2) / 1.6);
    g.drawImage(A, cx - GAL[0] * A.width * s, cy - GAL[1] * A.height * s, A.width * s, A.height * s);
    if (B && p > 0) {
      const q = s * POL,
        c = D.plat(
          'pole2',
          B.width / 2,
          B.height / 2,
          (x, w, h) => {
            /* měkké okraje, aby podrobný výřez splynul se širokým polem */
            x.drawImage(B, 0, 0, w, h);
            x.globalCompositeOperation = 'destination-in';
            for (const [x0, y0, x1, y1] of [
              [0, 0, w, 0],
              [0, 0, 0, h],
            ]) {
              const gr = x.createLinearGradient(x0, y0, x1, y1);
              gr.addColorStop(0, 'rgba(0,0,0,0)');
              gr.addColorStop(0.14, '#000');
              gr.addColorStop(0.86, '#000');
              gr.addColorStop(1, 'rgba(0,0,0,0)');
              x.fillStyle = gr;
              x.fillRect(0, 0, w, h);
            }
          },
          2
        );
      g.globalAlpha = p;
      g.drawImage(c, cx - GAL2[0] * B.width * q, cy - GAL2[1] * B.height * q, B.width * q, B.height * q);
      g.globalAlpha = 1;
    }
    const a = sat((tf - 5.4) / 0.7),
      r = (D.tel ? 22 : 30) * mix(2.2, 1, hl(a));
    if (a > 0) {
      g.strokeStyle = `rgba(150,205,255,${0.95 * a})`;
      g.lineWidth = 1.8;
      g.beginPath();
      g.arc(cx, cy, r, 0, TAU);
      g.stroke();
    }
    /* okénko: záře kyslíku naměřená soustavou ALMA */
    const e = hl(sat((tf - 6) / 1)),
      C = obr('p14_kyslik');
    if (C && e > 0) {
      const w = (D.tel ? D.W * 0.62 : Math.min((D.B - D.T) * 0.46, D.W * 0.27)) * mix(0.3, 1, e),
        x = D.tel ? D.W / 2 : mix(cx, D.W * 0.72, e),
        y = D.tel ? mix(cy, mix(D.T, D.B, 0.66), e) : mix(cy, mix(D.T, D.B, 0.5), e);
      g.strokeStyle = `rgba(150,205,255,${0.7 * e})`;
      g.lineWidth = 1.3;
      g.beginPath();
      if (D.tel) {
        g.moveTo(cx - r, cy);
        g.lineTo(x - w / 2, y - w / 2);
        g.moveTo(cx + r, cy);
        g.lineTo(x + w / 2, y - w / 2);
      } else {
        g.moveTo(cx, cy - r);
        g.lineTo(x - w / 2, y - w / 2);
        g.moveTo(cx, cy + r);
        g.lineTo(x - w / 2, y + w / 2);
      }
      g.stroke();
      g.save();
      g.globalAlpha = e;
      g.beginPath();
      g.roundRect(x - w / 2, y - w / 2, w, w, 10);
      g.fillStyle = '#04102a';
      g.fill();
      g.clip();
      g.drawImage(C, x - w / 2, y - w / 2, w, w);
      g.restore();
      g.globalAlpha = e;
      g.strokeStyle = 'rgba(170,215,255,0.9)';
      g.lineWidth = 1.6;
      g.beginPath();
      g.roundRect(x - w / 2, y - w / 2, w, w, 10);
      g.stroke();
      g.globalAlpha = 1;
      const v = D.tel ? 15 : 19;
      D.napis('září tu kyslík', x, y + w / 2 - v * 1.1, v, { zar: 'center', a: sat((tf - 7) / 0.6) });
      D.napis('galaxie JADES-GS-z14-0', x, y + w / 2 + v * 1.2, v - 3, {
        zar: 'center',
        a: 0.85 * sat((tf - 7.3) / 0.6),
      });
    }
    D.vineta(0.35);
    D.zastavka('8. ledna', 'První kyslík, který vidíme', tf - 1.2);
    kredit('ESO/ALMA, Webb (NASA, ESA, CSA)', sat((tf - 1) / 1));
  }

  /* skutečný snímek přes celý obraz se středem [u, v] uprostřed; vrací převod */
  function snimek(jm, u, v, zv, a = 1, sx = D.W / 2, sy = (D.T + D.B) / 2) {
    const im = obr(jm);
    if (!im) return null;
    const m = Math.max(D.W / im.width, D.H / im.height) * zv,
      x = sx - u * im.width * m + D.px(0.15),
      y = sy - v * im.height * m + D.py(0.15);
    D.g.globalAlpha = a;
    D.g.drawImage(im, x, y, im.width * m, im.height * m);
    D.g.globalAlpha = 1;
    return { x: (p) => x + p * im.width * m, y: (p) => y + p * im.height * m, m };
  }
  const casa = (t, zv, a) => snimek('p14_casa', 0.47, 0.455, (D.tel ? 0.92 : 0.74) * zv, a);

  /* hvězda žije (0–6 s), zhroutí se (6–7), vybuchne (7+) a zůstane po ní mračno */
  function vybuch(t, tf) {
    const g = D.g,
      cx = D.W / 2,
      cy = (D.T + D.B) / 2,
      zhr = sat((tf - 5.9) / 1) /* zhroucení */,
      vyb = tf - 6.95;
    g.fillStyle = '#04040a';
    g.fillRect(0, 0, D.W, D.H);
    if (vyb < 1.2) {
      const z = (D.tel ? 1.0 : 0.86) * mix(1, 1.1, sat(tf / 6)) * (1 - 0.34 * hl(zhr));
      snimek('p14_wr124', 0.516, 0.506, z, 1 - 0.85 * hl(zhr) - (vyb > 0 ? 0.15 : 0), cx, cy);
      D.svit(cx, cy, Math.min(D.W, D.H) * mix(0.1, 0.2, zhr), '235,244,255', 0.5 + 0.5 * zhr);
    }
    if (vyb > 0) {
      const e = hl(sat(vyb / 3.4));
      casa(t, mix(0.18, 1, e ** 0.7), sat(vyb / 1.6));
      /* záblesk: jen kolem hvězdy, ne přes celý obraz */
      D.svit(
        cx,
        cy,
        Math.min(D.W, D.H) * mix(0.35, 1.15, sat(vyb / 1.1)),
        '255,244,224',
        1 * (1 - sat(vyb / 1.7)) ** 1.5
      );
      D.svit(cx, cy, Math.min(D.W, D.H) * 0.2, '255,255,255', (1 - sat(vyb / 0.9)) ** 1.2);
      /* rázová vlna: měkký prstenec, uvnitř dosvit */
      const c = D.plat(
        'vlna',
        256,
        256,
        (x) => {
          const gr = x.createRadialGradient(128, 128, 0, 128, 128, 128);
          for (let i = 0; i <= 90; i++) {
            const w = i / 90,
              e_ =
                Math.exp(-(((w - 0.86) / 0.035) ** 2)) +
                0.34 * Math.exp(-(((w - 0.8) / 0.1) ** 2)) * (w < 0.86 ? 1 : 0);
            gr.addColorStop(w, `rgba(255,206,186,${Math.min(1, e_).toFixed(3)})`);
          }
          x.fillStyle = gr;
          x.fillRect(0, 0, 256, 256);
        },
        2
      );
      for (const [d, s] of [[0, 0.8]]) {
        const q = sat((vyb - d) / 2.1);
        if (q <= 0 || q >= 1) continue;
        const R = mix(10, Math.max(D.W, D.H) * 0.78, 1 - (1 - q) ** 2);
        g.globalCompositeOperation = 'lighter';
        g.globalAlpha = s * (1 - q) ** 1.3;
        g.drawImage(c, cx - R, cy - R * 0.97, 2 * R, 1.94 * R);
        g.globalCompositeOperation = 'source-over';
        g.globalAlpha = 1;
      }
    }
    D.vineta(0.4);
    if (vyb < 0) {
      D.zastavka('jen deset milionů let', 'Hvězda, která umírá', tf);
      D.popis(
        'WR 124: třicetkrát těžší než Slunce',
        cx,
        D.B + 6,
        D.tel ? 13 : 16,
        hl(sat((tf - 1.4) / 0.8)) * (1 - zhr)
      );
    } else D.zastavka('zbytek hvězdy', 'Cassiopeia A', vyb - 1.4);
    kredit('ESA/Webb, NASA, CSA, STScI', sat((tf - 0.6) / 1));
  }
  function kyslik(t, tf, klid = 0) {
    const g = D.g;
    g.fillStyle = '#04040a';
    g.fillRect(0, 0, D.W, D.H);
    const q = casa(t, 1 + 0.05 * sat(tf / 9) + 0.05 * klid, 1);
    if (!q) return null;
    /* uzlíky plynu z nitra hvězdy se postupně rozzáří */
    (DATA.casa_uzly || []).forEach(([u, v], i) => {
      const a = sat((tf - 0.5 - ((i * 7) % 40) * 0.05) / 0.6);
      D.svit(q.x(u), q.y(v), (13 + 5 * Math.sin(t * 2.4 + i * 1.7)) * D.s, '255,140,110', 0.62 * a);
    });
    return q;
  }
  function kyslikVen(t, tf) {
    const q = kyslik(t, tf);
    D.vineta(0.4);
    D.zastavka('zbytek hvězdy', 'Cassiopeia A', 9);
    if (q) {
      const [u, v] = [0.735, 0.44],
        s = D.tel ? 14 : 18;
      D.stitek(
        D.tel ? 'je v nich i kyslík' : 'uzlíky z nitra hvězdy: i kyslík',
        q.x(D.tel ? 0.6 : u),
        q.y(D.tel ? 0.29 : v),
        D.tel ? D.W * 0.5 : q.x(u) + 46,
        D.tel ? D.T + 120 : q.y(v) - D.H * 0.13,
        sat((tf - 0.9) / 0.7),
        s
      );
      D.popis(
        'vybuchla asi před 340 lety (z pohledu ze Země)',
        D.W / 2,
        D.B + 6,
        D.tel ? 13 : 16,
        hl(sat((tf - 2.4) / 0.8))
      );
    }
    kredit('ESA/Webb, NASA, CSA, STScI', 1);
  }
  /* světlo z uzlíků se sesype do slzy a zbytek hvězdy v ní zůstane, vzhůru nohama jako v každé kapce */
  const KAM = Array.from({ length: 170 }, () => [0, 0]);
  {
    const r = rng(31);
    for (const k of KAM) ((k[0] = 0.12 + 0.86 * r() ** 0.7), (k[1] = 0.06 + 0.88 * r()));
  }
  function doSlzy(t, tf) {
    const u = hl(sat((tf - 0.4) / 2.6)),
      q = kyslik(t, 9, 1),
      g = D.g;
    g.fillStyle = `rgba(4,4,10,${0.6 * hl(sat((tf - 1.2) / 2.4))})`;
    g.fillRect(0, 0, D.W, D.H);
    if (!q) return;
    const v = Math.min((D.B - D.T) * 0.76, D.W * 1.1) * mix(0.94, 1, hl(sat((tf - 2.2) / 5))),
      x = D.W / 2,
      y = (D.T + D.B) / 2 - (D.tel ? 10 : 6);
    (DATA.casa_uzly || []).forEach(([a, b], i) => {
      const [kx, ky] = uvnitr(x, y, v, KAM[i][0], KAM[i][1]),
        w = hl(sat((tf - 0.3 - ((i * 13) % 50) * 0.03) / 2.1)),
        ax = q.x(a),
        ay = q.y(b),
        ob = Math.sin(Math.PI * w) * 0.12 * (i % 2 ? 1 : -1),
        px = mix(ax, kx, w) + (ky - ay) * ob,
        py = mix(ay, ky, w) - (kx - ax) * ob;
      D.svit(
        px,
        py,
        (11 + 3 * Math.sin(t * 2 + i)) * D.s * mix(1, 0.8, w),
        '255,150,120',
        0.95 * (1 - 0.55 * hl(sat((tf - 3.2) / 1.6)))
      );
    });
    slza(D, x, y, v, { a: hl(sat((tf - 2.2) / 1.8)), jm: 'p14_slza_casa' });
    void u;
    D.vineta(0.45);
  }
  /* hvězdě těžký vodík nezbude, všechen ho spálí: modrá světla padají do žáru a zhasínají */
  function spali(t, tf) {
    tma('hv1');
    hvezdy(D, t, 23, Math.round(D.W * 0.2), 0.04, 0.8);
    const v = D.tel ? D.W * 1.04 : Math.min((D.B - D.T) * 0.98, D.W * 0.52),
      x = D.W / 2,
      y = mix(D.T, D.B, D.tel ? 0.44 : 0.52),
      rr = rng(17);
    D.svit(x, y, v * (0.84 + 0.015 * Math.sin(t * 1.3)), '255,120,40', 0.75);
    D.kus('p14_hvezda', x, y, v, 1);
    for (let i = 0; i < 26; i++) {
      const T = 2.6 + rr() * 1.4,
        k = ((tf + rr() * T) % T) / T,
        uh = rr() * TAU + k * 0.9,
        d = v * mix(0.92, 0.13, k ** 1.5),
        px = x + Math.cos(uh) * d,
        py = y + Math.sin(uh) * d * 0.94,
        zh = sat((k - 0.72) / 0.28);
      if (tf < T * 0.2 && k > 0.6) continue;
      D.svit(px, py, 17 * D.s + 3, '96,190,255', 0.95 * sat(k / 0.12) * (1 - zh));
      D.svit(px, py, 6 * D.s + 1.5, '220,242,255', sat(k / 0.12) * (1 - zh));
      if (zh > 0) D.svit(px, py, v * 0.09 * (0.4 + zh), '255,246,214', 0.9 * Math.sin(Math.PI * zh));
    }
    D.vineta(0.4);
    /* i Slunce deuterium na chvíli vyrobí (první krok v P01), ale asi za vteřinu ho spálí: ven se žádné nedostane */
    D.zastavka('hvězdám žádné nezbude', 'Deuterium jen spálí', tf);
    D.popis(
      'i ve Slunci vzniká, ale asi za vteřinu shoří',
      D.W / 2,
      D.B + 6,
      D.tel ? 13 : 16,
      hl(sat((tf - 1.2) / 0.8))
    );
  }
  /* táž Cassiopeia A bez popisků: vpravo svítí tabulka původu */
  const tvuj = (t, tf) => {
    kyslik(t, 9 + tf);
    D.vineta(0.4);
    kredit('ESA/Webb, NASA, CSA, STScI', 1, D.tel); // na telefonu je nad ním tabulka původu
  };
  const F = { 1: rez, galaxie, vybuch, kyslik: kyslikVen, tvuj, slza: doSlzy, spali };
  return {
    draw: (t, f, tf) => (F[f] || rez)(t, tf),
    stitek: (f) => (['1', 'slza', 'spali'].includes(f) ? 'ilustrace' : 'skutečný snímek'),
  };
}
