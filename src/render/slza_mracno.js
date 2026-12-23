// Soustava 200 – P14 Slza (3.2): voda starší než Slunce (F-VES-02). Mračno Chamaeleon I (ESA/Webb weic2303a, v jeho prachu
// Webb našel ledy), zrnka prachu, kterým narůstá led (vlastní model), těžký vodík se do ledu chytá snáz, mladá hvězda s diskem
// (HL Tauri, ALMA, ESO eso1436a) a slza, ve které je třetina až polovina vody starší než Slunce (Cleeves a kol. 2014).
import { dio } from './dio.js';
import { obr } from './obrazky.js';
import { TAU, rng, hl, sat, mix } from './bunka_kresba.js';
import { slza, uvnitr, POMER } from './slza_tvar.js';

export function createMracno(K) {
  const D = dio(K),
    r = rng(26),
    /* zrnka: poloha, hloubka, který z šesti tvarů, otáčení */
    ZR = [
      [0.3, 0.6, 0.62, 0],
      [0.66, 0.4, 0.5, 1],
      [0.52, 0.78, 0.95, 2],
      [0.86, 0.7, 0.8, 3],
      [0.12, 0.34, 1.0, 4],
      [0.44, 0.24, 1.25, 5],
      [0.82, 0.2, 1.4, 0],
      [0.02, 0.8, 1.3, 1],
      [0.97, 0.45, 1.6, 2],
      [0.24, 0.12, 1.8, 3],
      [0.6, 0.05, 1.7, 4],
    ].map(([x, y, d, k]) => ({ x, y, d, k, f: r() * TAU, w: (r() - 0.5) * 0.16 })),
    /* atomy, které na zrnka přilétají: těžký je každý čtvrtý, aby to bylo vidět (skutečný poměr ukazuje pole teček) */
    AT = Array.from({ length: 96 }, (_, i) => ({
      z: i % 3,
      tezky: i % 4 === 1,
      uh: r() * TAU,
      t0: r(),
      s: 0.7 + r() * 0.5,
    }));
  const mrazivo = (txt, a) => {
    const x = D.W - (D.tel ? 18 : Math.max(28, D.W * 0.042)),
      v = D.tel ? 21 : 34,
      y = D.T + (D.tel ? 92 : 58);
    D.napis('TEPLOTA', x, y, D.tel ? 10.5 : 12.5, { zar: 'right', a, prost: 1.4, barva: '#bfe0ff' });
    D.titul(txt, x, y + v * 0.95, v, { zar: 'right', a });
  };
  const kredit = (txt, a) =>
    D.napis(txt, D.W - (D.tel ? 14 : Math.max(26, D.W * 0.04)), D.B - (D.tel ? 14 : 18), D.tel ? 10.5 : 12, {
      zar: 'right',
      a: 0.75 * a,
      stin: 0.9,
    });

  function mracno(t, tf) {
    D.g.fillStyle = '#050a18';
    D.g.fillRect(0, 0, D.W, D.H);
    D.deska('p14_mracno', 0.12, mix(0.2, 0.56, hl(sat(tf / 7))), 0.5, mix(1.04, 1.2, sat(tf / 8)));
    D.vineta(0.4);
    D.zastavka('konec srpna', 'Mračno mezi hvězdami', tf);
    D.popis('Chamaeleon I: Webb tu v prachu našel led', D.W / 2, D.B + 6, D.tel ? 13 : 16, hl(sat((tf - 1.6) / 0.8)));
    kredit('ESA/Webb, NASA, CSA', sat((tf - 0.6) / 1));
  }
  /* uvnitř mračna: snímek zvětšený tak, že z něj zbyde jen modrá mlha */
  function mlhovina(t, a = 1) {
    const g = D.g,
      im = obr('p14_mracno');
    D.vrstva('mr0', 0.03, (x) =>
      D.spad(x, [
        [0, '#07142c'],
        [0.5, '#0f2c5c'],
        [1, '#040a18'],
      ])
    );
    if (im) {
      const c = D.plat(
          'mrm',
          96,
          54,
          (x) => {
            x.imageSmoothingQuality = 'high';
            x.drawImage(im, im.width * 0.5, im.height * 0.1, im.width * 0.42, im.height * 0.8, 0, 0, 96, 54);
          },
          1
        ),
        z = 1.25 + 0.04 * Math.sin(t * 0.2);
      g.globalAlpha = 0.72 * a;
      g.imageSmoothingQuality = 'high';
      g.drawImage(c, D.W * (0.5 - z / 2) + D.px(0.1), D.H * (0.5 - z / 2), D.W * z, D.H * z);
      g.globalAlpha = 1;
    }
    D.mlha(D.H * 0.35, D.H * 0.7, '90,150,240', 0.2 * a, t * 7, 0.2, 1.9);
    D.mlha(D.H * 0.75, D.H * 0.6, '120,170,250', 0.16 * a, -t * 11, 0.4, 1.7);
  }
  const zakl = () => Math.min(D.W, D.H) * (D.tel ? 0.46 : 0.4);
  /* zrnko; led = 0–1 kolik ledu narostlo */
  function zrnko(q, t, led, a) {
    const A = obr('p14_zrna0'),
      B = obr('p14_zrna'),
      g = D.g,
      v = zakl() / q.d,
      x = q.x * D.W + D.px(0.5 / q.d) + Math.sin(t * 0.21 + q.f) * 12,
      y = mix(D.T, D.B, q.y) + D.py(0.5 / q.d) + Math.cos(t * 0.17 + q.f) * 9;
    if (!A || !B) return [x, y, v];
    const c = A.width / 3,
      kr = (im, al) => {
        g.globalAlpha = al;
        g.drawImage(im, (q.k % 3) * c, ((q.k / 3) | 0) * c, c, c, -v / 2, -v / 2, v, v);
      };
    if (led > 0.05) D.svit(x, y, v * 0.62, '120,190,255', 0.3 * led * a);
    g.save();
    g.translate(x, y);
    g.rotate(q.f * 0.2 + t * q.w);
    kr(A, a * (1 - 0.999 * sat((led - 0.6) / 0.4)));
    kr(B, a * hl(sat(led)));
    g.restore();
    g.globalAlpha = 1;
    return [x, y, v];
  }
  /* rez 0 = roste led, 1 = chytá se deuterium */
  function zrna(t, tf, rez) {
    mlhovina(t);
    const led = rez ? 1 : sat((tf - 4.6) / 3) /* „Zrnka prachu tam obalí led“ zazní v 5,5 s */,
      P = [];
    [...ZR]
      .sort((a, b) => b.d - a.d)
      .forEach((q) => {
        const [x, y, v] = zrnko(q, t, sat(led * 1.25 - ZR.indexOf(q) * 0.02), mix(1, 0.32, sat((q.d - 0.8) / 1.1)));
        if (q.d < 1) P[ZR.indexOf(q)] = [x, y, v];
      });
    /* atomy: přiletí, bílé se většinou odrazí, modré zůstanou v ledu */
    AT.forEach((q, i) => {
      if (!P[q.z] || (!rez && q.tezky)) return;
      const [x, y, v] = P[q.z],
        T = 5.2,
        k = (tf / T + q.t0) % 1,
        kolo = Math.floor(tf / T + q.t0);
      if (tf < q.t0 * 1.5) return;
      const R0 = v * 0.29,
        uh = q.uh + kolo * 1.9,
        dal = v * 0.95,
        zust = rez ? q.tezky : i % 2 === 0,
        s = (D.tel ? 3.4 : 4.6) * q.s;
      let d,
        a,
        uh2 = uh;
      if (k < 0.42) ((d = mix(dal, R0, hl(k / 0.42))), (a = sat(k / 0.12)));
      else if (zust)
        ((d = R0 * mix(1, 0.93, sat((k - 0.42) / 0.3))), (a = 1 - sat((k - 0.86) / 0.14) * (q.tezky ? 0 : 1)));
      else {
        d = mix(R0, dal * 1.1, hl((k - 0.42) / 0.5));
        a = 1 - sat((k - 0.7) / 0.22);
        uh2 = uh + 0.55 * sat((k - 0.42) / 0.5);
      }
      const px = x + Math.cos(uh2) * d,
        py = y + Math.sin(uh2) * d;
      if (q.tezky) {
        D.svit(px, py, s * 5, '96,190,255', 0.9 * a);
        D.svit(px, py, s * 1.8, '214,240,255', a);
      } else D.svit(px, py, s * 2.1, '244,248,255', 0.85 * a);
    });
    /* chycené deuterium přibývá v ledu a svítí */
    if (rez)
      P.forEach((p, j) => {
        if (!p) return;
        const [x, y, v] = p,
          rr = rng(50 + j);
        for (let i = 0; i < 16; i++) {
          const uh = rr() * TAU,
            d = v * (0.2 + 0.085 * rr()),
            a = sat((tf - 1 - i * 0.26) / 0.5);
          D.svit(
            x + Math.cos(uh) * d,
            y + Math.sin(uh) * d,
            (D.tel ? 11 : 15) * (0.8 + 0.2 * Math.sin(t * 2 + i)),
            '96,190,255',
            0.85 * a
          );
        }
      });
    D.vineta(0.5);
    if (rez) {
      D.zastavka('v mrazivém ledu', 'Těžký vodík se chytá snáz', tf);
      D.popis(
        D.tel ? 'těžký vodík v ledu zůstane' : 'těžký vodík v ledu zůstane, obyčejný se častěji odrazí',
        D.W / 2,
        D.B + 6,
        D.tel ? 13 : 16,
        hl(sat((tf - 1.4) / 0.8))
      );
    } else D.zastavka('zrnka menší než prach v domě', 'Prach obalí led', tf);
    mrazivo('−260 °C', hl(sat((tf - 0.6) / 0.9)));
  }
  /* mladá hvězda s diskem: horko, kde by tolik těžké vody nevzniklo */
  function disk(t, tf, clanek) {
    const g = D.g;
    g.fillStyle = '#030204';
    g.fillRect(0, 0, D.W, D.H);
    const v = Math.max(D.tel ? D.H * 0.72 : D.W * 0.62, 10) * mix(1, 1.08, sat(tf / 9)),
      x = D.tel ? D.W / 2 : D.W * 0.56,
      y = mix(D.T, D.B, D.tel ? 0.44 : 0.5);
    D.kus('p14_disk', x + D.px(0.1), y, v, 1 - 0.62 * hl(sat(clanek ? tf / 1 : 0)));
    D.svit(x, y, v * (0.12 + 0.006 * Math.sin(t * 2)), '255,240,170', 0.5 * (clanek ? 0.4 : 1));
    D.vineta(0.45);
    if (!clanek) {
      D.zastavka('kolem mladého Slunce', 'Tady bylo moc teplo', tf);
      D.popis(
        D.tel
          ? 'HL Tauri: jiná mladá hvězda s diskem'
          : 'HL Tauri: jiná mladá hvězda s diskem, ze kterého vznikají planety',
        D.W / 2,
        D.B + 6,
        D.tel ? 12.5 : 16,
        hl(sat((tf - 1.4) / 0.8))
      );
      kredit('ALMA (ESO/NAOJ/NRAO)', sat((tf - 0.6) / 1));
    } else {
      const a = hl(sat((tf - 0.5) / 1)),
        yy = (D.T + D.B) / 2,
        s = D.tel ? 23 : 38;
      D.napis('SCIENCE, 2014', D.W / 2, yy - s * 1.9, D.tel ? 12 : 14.5, {
        zar: 'center',
        a,
        prost: 2.4,
        barva: '#ffd9a0',
      });
      const R = D.tel
        ? ['The ancient heritage', 'of water ice in the', 'solar system']
        : ['The ancient heritage of water ice', 'in the solar system'];
      R.forEach((q, i) =>
        D.titul(q, D.W / 2, yy - s * 0.6 + i * s * 1.15, s, { zar: 'center', a, kur: 1, barva: '#fff4e0' })
      );
      D.napis('L. Ilsedore Cleevesová a kolegové', D.W / 2, yy + s * (D.tel ? 3.1 : 2), D.tel ? 14 : 18, {
        zar: 'center',
        a: hl(sat((tf - 1.4) / 0.8)),
      });
    }
  }
  /* slza, ve které je třetina až polovina vody starší než Slunce: dole v ní svítí mračno */
  function podil(t, tf, tva) {
    D.vrstva('pod0', 0.03, (x) =>
      D.spad(x, [
        [0, '#0a1a33'],
        [0.5, '#12305a'],
        [1, '#050d1c'],
      ])
    );
    D.smeti(17, D.tel ? 24 : 46, t, { barva: '180,214,255', a: 0.3, r0: 0.8, r1: 2.6, vy: -7 });
    const u = tva ? 1 : hl(sat((tf - 1.4) / 2.6)),
      v = Math.min((D.B - D.T) * 0.86, D.W * 1.0) * (tva ? 1 + 0.16 * hl(sat(tf / 6)) : 1),
      x = D.tel ? D.W * 0.5 : D.W * mix(0.46, 0.5, tva ? hl(sat(tf / 1.4)) : 0),
      y = (D.T + D.B) / 2 + (D.tel ? 26 : 8),
      g = D.g,
      im = obr('p14_mracno');
    /* objem slzy: hladina pro třetinu a polovinu objemu (spočítaná z obrysu slzy jako rotačního tělesa) */
    const h3 = 0.2502,
      h2 = 0.1685;
    slza(D, x, y, v, {
      pruhl: 0.92,
      plny: (cx, cy, vv) => {
        const y3 = cy + h3 * vv,
          y2 = cy + h2 * vv,
          dno = cy + 0.5 * vv,
          hlad = mix(dno, y3, u);
        if (!im) return;
        const kr = (od, a) => {
          g.save();
          g.beginPath();
          g.moveTo(cx - vv, dno + 9);
          g.lineTo(cx - vv, od);
          for (let i = 0; i <= 24; i++)
            g.lineTo(cx - vv * 0.5 + (vv * i) / 24, od + Math.sin(i * 0.9 + t * 1.6) * vv * 0.004);
          g.lineTo(cx + vv, od);
          g.lineTo(cx + vv, dno + 9);
          g.closePath();
          g.clip();
          g.globalAlpha = a;
          const m = (vv * 0.9) / im.height;
          g.drawImage(im, cx - im.width * m * 0.33, cy - vv * 0.16, im.width * m, im.height * m);
          g.restore();
        };
        kr(hlad, 0.96);
        if (u > 0.98) kr(mix(y3, y2, hl(sat((tf - 4) / 1.2 + (tva ? 9 : 0)))), 0.5);
        /* hvězdy v ledu */
        const rr = rng(8);
        for (let i = 0; i < 46; i++) {
          const [px, py] = uvnitr(cx, cy, vv, 0.7 + 0.28 * rr(), 0.06 + 0.88 * rr());
          if (py > hlad)
            D.svit(px, py, (3 + 5 * rr()) * D.s, '226,240,255', u * (0.4 + 0.6 * Math.sin(t * (1 + rr()) + i) ** 2));
        }
      },
    });
    const w = v / POMER,
      s = D.tel ? 14 : 19;
    if (!tva) {
      D.stitek(
        D.tel ? 'starší než Slunce' : 'starší než Slunce: asi třetina až polovina',
        x + w * 0.3,
        y + v * 0.34,
        D.tel ? D.W * 0.56 : x + w * 0.95,
        D.tel ? y + v * 0.2 - v * 0.36 : y + v * 0.12,
        sat((tf - 3) / 0.7),
        s
      );
      if (!D.tel)
        D.stitek('mladší voda', x - w * 0.12, y - v * 0.02, x - w * 1.0, y - v * 0.14, sat((tf - 3.8) / 0.7), s - 1);
      D.zastavka('voda na Zemi', 'Třetina až polovina', tf);
    }
    D.vineta(0.42);
  }
  const F = {
    1: mracno,
    zrna: (t, tf) => zrna(t, tf, 0),
    deuterium: (t, tf) => zrna(t, tf, 1),
    disk: (t, tf) => disk(t, tf, 0),
    clanek: (t, tf) => disk(t, tf, 1),
    podil: (t, tf) => podil(t, tf, 0),
    tvoje: (t, tf) => podil(t, tf, 1),
  };
  return {
    draw: (t, f, tf) => (F[f] || mracno)(t, tf),
    stitek: (f) => (f === '1' || f === 'disk' ? 'skutečný snímek' : f === 'clanek' ? '' : 'ilustrace'),
  };
}
