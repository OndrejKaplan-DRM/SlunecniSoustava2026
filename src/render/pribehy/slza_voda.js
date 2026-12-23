// Soustava 200 – P14 Slza (3.2): uvnitř slzy (F-VES-04). Let mezi molekulami vody (vykreslené v Blenderu v 16 natočeních,
// proporce molekuly: úhel 104,45°, van der Waalsovy poloměry), jedna molekula zblízka, počet atomů v kapce, těžký vodík
// s jádrem z protonu a neutronu a pole 6 400 vodíků s jediným těžkým.
import { obr } from './obrazky.js';
import { TAU, rng, hl, sat, mix } from './bunka_kresba.js';
import { modry, tmaVody } from './slza_pole.js';

/* 6 400 vodíků na jeden těžký (ve slze 155,76 na milion) stojí v pláni 80 × 80 */
const TEZKY = 13 * 80 + 45; /* čtrnáctá řada, vpravo od středu */

export function createVoda(D, K) {
  const r = rng(23),
    MOL = Array.from({ length: 230 }, () => ({
      x: r() * 2 - 1,
      y: r() * 2 - 1,
      z: r(),
      k: (r() * 16) | 0,
      f: r() * TAU,
      w: (r() - 0.5) * 1.3,
      a: 0.4 + r() * 0.8,
    }));
  let let_ = 0,
    posl = 0;

  /* moře molekul: let dopředu se zpomalí a molekuly se jen chvějí; tlum = ztmavení za hlavní molekulou */
  function more(t, rych, tlum = 0) {
    const g = D.g,
      im = obr('p14_voda'),
      mm = obr('p14_voda_m'),
      dt = Math.min(0.1, Math.max(0, t - posl)),
      { W, H } = D,
      cx = W / 2 + D.px(0.3),
      cy = (D.T + D.B) / 2 + D.py(0.3),
      F = Math.max(W, H) * 0.34,
      zak = Math.max(46, Math.min(W, H * 1.1) * 0.105);
    posl = t;
    let_ += dt * rych;
    tmaVody(D, 'tvm', '#0f3a63', '#072038', '#020a16');
    D.svit(cx - W * 0.2, D.T, H * 0.8, '90,170,240', 0.3);
    D.paprsky(cx - W * 0.16, D.T - H * 0.1, 7, H * 1.15, '130,200,255', 0.2, t, 0.8, 130);
    if (!im) return;
    const L = MOL.map((m) => ({ m, z: (((m.z - let_) % 1) + 1) % 1 })).sort((a, b) => b.z - a.z);
    for (const { m, z } of L) {
      const d = 0.22 + z * 2.1,
        s = (zak / d) * 1.1,
        ch = 5 * m.a,
        x = cx + ((m.x * 2.4) / d) * F + Math.sin(t * 1.9 * m.a + m.f) * ch + Math.sin(t * 5.1 + m.f * 3) * ch * 0.25,
        y = cy + ((m.y * 1.9) / d) * F + Math.cos(t * 1.7 * m.a + m.f * 2) * ch + Math.cos(t * 4.7 + m.f) * ch * 0.25;
      if (x < -s || x > W + s || y < -s || y > H + s) continue;
      const blizko = d < 0.5,
        daleko = d > 1.35,
        a = sat(z / 0.05) * sat((1 - z) / 0.16) * (blizko ? 0.8 : 1) * (1 - tlum * 0.72),
        src = blizko || daleko ? mm || im : im,
        c = src.width / 4;
      g.save();
      g.translate(x, y);
      g.rotate(m.f + t * m.w * 0.6);
      g.globalAlpha = a * mix(1, 0.42, sat((d - 0.7) / 1.5));
      g.drawImage(src, (m.k % 4) * c, ((m.k / 4) | 0) * c, c, c, -s / 2, -s / 2, s, s);
      g.restore();
    }
    g.globalAlpha = 1;
    if (tlum > 0) {
      g.fillStyle = `rgba(3,12,26,${0.42 * tlum})`;
      g.fillRect(0, 0, W, H);
    }
  }
  /* velká molekula: u = 0 obyčejná, 1 s těžkým vodíkem; vrací středy atomů */
  function velka(t, x, y, v, u, a = 1) {
    const im = obr('p14_hrdina'),
      g = D.g,
      rot = Math.sin(t * 0.5) * 0.07;
    if (!im || a <= 0) return null;
    const w = im.width / 2;
    D.svit(x, y, v * 0.85, '110,180,255', 0.35 * a);
    g.save();
    g.translate(x, y + Math.sin(t * 0.9) * v * 0.012);
    g.rotate(rot);
    g.globalAlpha = a * (1 - u);
    if (u < 1) g.drawImage(im, 0, 0, w, im.height, -v / 2, -v / 2, v, v);
    g.globalAlpha = a * (u > 0 ? Math.min(1, u * 1.6) : 0);
    if (u > 0) g.drawImage(im, w, 0, w, im.height, -v / 2, -v / 2, v, v);
    g.restore();
    g.globalAlpha = 1;
    const p = (px, py) => {
      const c = Math.cos(rot),
        s = Math.sin(rot);
      return [x + (px * c - py * s) * v, y + (px * s + py * c) * v];
    };
    return { O: p(0.03, 0.1), H1: p(-0.25, -0.02), H2: p(0.15, -0.13) };
  }
  /* jádro atomu v kroužku: bunka = pořadí v listu p14_jadra (5 × 3) */
  function jadro(x, y, rr, bunka, a, barva, nad, pod) {
    if (a <= 0) return;
    const g = D.g,
      im = obr('p14_jadra'),
      u = hl(sat(a)),
      R = rr * mix(0.4, 1, u);
    D.svit(x, y, R * 1.9, barva, 0.4 * u);
    g.globalAlpha = u;
    const gr = g.createRadialGradient(x - R * 0.3, y - R * 0.4, R * 0.1, x, y, R);
    gr.addColorStop(0, '#143250');
    gr.addColorStop(1, '#050f1e');
    g.fillStyle = gr;
    g.beginPath();
    g.arc(x, y, R, 0, TAU);
    g.fill();
    g.strokeStyle = `rgba(${barva},0.95)`;
    g.lineWidth = 2;
    g.stroke();
    if (im) {
      const c = im.width / 5,
        v = R * 2.7;
      g.drawImage(im, (bunka % 5) * c, ((bunka / 5) | 0) * c, c, c, x - v / 2, y - v / 2, v, v);
    }
    g.globalAlpha = 1;
    const s = D.tel ? 14 : 16.5;
    D.napis(nad, x, y + rr + s * 1.15, s + 1, { zar: 'center', a: u, barva: `rgb(${barva})` });
    D.napis(pod, x, y + rr + s * 2.35, s - 1, { zar: 'center', a: u });
  }
  const strana = () => (D.tel ? D.W * 0.72 : Math.min((D.B - D.T) * 0.78, D.W * 0.42)),
    misto = () => (D.tel ? { x: D.W * 0.5, y: mix(D.T, D.B, 0.36) } : { x: D.W * 0.47, y: mix(D.T, D.B, 0.53) });

  const F = {
    molekuly(t, tf) {
      more(t, 0.03 + 0.5 * (1 - hl(sat((tf - 0.6) / 3.2))));
      const druhe = tf > 2.7;
      D.vineta(0.45);
      D.zastavka('zvětšeno', druhe ? 'miliardkrát' : 'milionkrát', druhe ? tf - 2.7 + 0.35 : tf - 0.4);
    },
    trojice(t, tf) {
      const u = hl(sat(tf / 1.6)),
        { x, y } = misto(),
        v = strana();
      more(t, 0.03, u);
      const P = velka(t, mix(D.W * 0.62, x, u), y, v * mix(0.12, 1, u), 0, sat(tf / 0.5));
      if (P) {
        const s = D.tel ? 15 : 19,
          a = (d) => sat((tf - 1.7 - d) / 0.6);
        D.stitek('kyslík', ...P.O, D.tel ? x + v * 0.12 : x + v * 0.56, D.tel ? y + v * 0.6 : y + v * 0.34, a(1.1), s);
        D.stitek('vodík', ...P.H1, D.tel ? x - v * 0.2 : x - v * 0.56, D.tel ? y - v * 0.44 : y - v * 0.26, a(0), s);
        D.stitek('vodík', ...P.H2, D.tel ? x + v * 0.28 : x + v * 0.56, D.tel ? y - v * 0.5 : y - v * 0.34, a(0.4), s);
      }
      D.vineta(0.45);
      D.zastavka('dva vodíky a kyslík', 'Molekula vody', tf);
    },
    pocet(t, tf) {
      more(t, 0.09, 0.55);
      D.vineta(0.5);
      const sk = ['1', ...Array(7).fill('000')],
        rady = D.tel ? [sk.slice(0, 3), sk.slice(3, 6), sk.slice(6)] : [sk],
        v = D.tel ? 40 : Math.min(74, D.W * 0.049),
        g = D.g,
        rez = `650 ${v}px "S200 Titul", Georgia, serif`,
        y0 = (D.T + D.B) / 2 - (D.tel ? 40 : 20);
      let k = 0;
      rady.forEach((R, j) => {
        g.font = rez;
        const mez = v * 0.3,
          sir = R.map((q) => g.measureText(q).width),
          celk = sir.reduce((a, b) => a + b, 0) + mez * (R.length - 1);
        let x = D.W / 2 - celk / 2;
        R.forEach((q, i) => {
          const a = hl(sat((tf - 0.3 - k++ * 0.2) / 0.5));
          D.titul(q, x, y0 + j * v * 1.15 - (1 - a) * 10, v, { a, barva: '#eef6ff' });
          x += sir[i] + mez;
        });
      });
      D.napis('atomů v jedné kapce (asi)', D.W / 2, y0 + rady.length * v * 1.15 - v * 0.25, D.tel ? 16 : 20, {
        zar: 'center',
        a: hl(sat((tf - 2) / 0.8)),
        barva: '#bfe0ff',
      });
    },
    deuterium(t, tf) {
      const { x, y } = misto(),
        v = strana(),
        X = D.tel ? x : D.W * 0.5,
        u = hl(sat((tf - 0.5) / 1.2)),
        xx = mix(x, X, hl(sat((tf - 1.2) / 1.4)));
      more(t, 0.03, 1);
      const P = velka(t, xx, D.tel ? mix(D.T, D.B, 0.31) : y, v * (D.tel ? 0.86 : 0.94), u, 1);
      if (P) {
        const p = sat((tf - 0.5) / 1.6);
        if (p > 0 && p < 1) {
          D.g.strokeStyle = `rgba(120,200,255,${0.9 * (1 - p)})`;
          D.g.lineWidth = 2.4;
          D.g.beginPath();
          D.g.arc(P.H2[0], P.H2[1], v * mix(0.14, 0.42, hl(p)), 0, TAU);
          D.g.stroke();
        }
        D.svit(P.H2[0], P.H2[1], v * 0.3, '96,190,255', 0.5 * u);
        const a1 = sat((tf - 2.4) / 0.8),
          a2 = sat((tf - 3.1) / 0.8),
          rr = D.tel ? D.W * 0.145 : Math.min(D.W * 0.075, (D.B - D.T) * 0.155),
          N1 = D.tel ? [D.W * 0.27, mix(D.T, D.B, 0.68)] : [D.W * 0.16, mix(D.T, D.B, 0.56)],
          N2 = D.tel ? [D.W * 0.73, mix(D.T, D.B, 0.68)] : [D.W * 0.84, mix(D.T, D.B, 0.44)];
        const cara = ([ax, ay], [bx, by], a, b) => {
          if (a <= 0) return;
          const k = hl(a),
            d = Math.hypot(bx - ax, by - ay) || 1,
            ex = bx - ((bx - ax) / d) * rr,
            ey = by - ((by - ay) / d) * rr;
          D.g.strokeStyle = `rgba(${b},${0.75 * k})`;
          D.g.lineWidth = 1.4;
          D.g.beginPath();
          D.g.moveTo(ax, ay);
          D.g.lineTo(mix(ax, ex, k), mix(ay, ey, k));
          D.g.stroke();
        };
        cara(P.H1, N1, a1, '226,234,246');
        cara(P.H2, N2, a2, '120,200,255');
        jadro(...N1, rr, 0, a1, '232,238,248', 'obyčejný vodík', 'jádro: proton');
        jadro(...N2, rr, 2, a2, '130,205,255', 'těžký vodík', 'proton + neutron');
      }
      D.vineta(0.45);
      D.zastavka('vodík s těžším jádrem', 'Deuterium', tf - 3.4);
    },
    /* 6 400 vodíků na pláni až k obzoru (80 × 80), jeden z nich těžký; kamera od něj odjíždí */
    pomer(t, tf, pam = 0) {
      const { W, H, g } = D,
        ob = mix(D.T, D.B, D.tel ? 0.3 : 0.34),
        sl = 80,
        rad = 80,
        F = D.tel ? W * 1.02 : W * 0.62,
        kr = D.tel ? 0.135 : 0.17,
        na = (i, j, c = 0) => {
          const z = 1 + j * 0.115,
            x = (i - (sl - 1) / 2 + 0.24 * Math.sin(i * 12.9 + j * 4.1)) * kr;
          return [W / 2 + (x / z) * F + D.px(0.4 / z), ob + ((0.62 * F) / z) * (D.tel ? 1.32 : 0.86) + c, z];
        };
      tmaVody(D, 'tvp', '#0e3156', '#071a30', '#020812');
      D.svit(W / 2, ob, W * 0.62, '110,180,255', 0.42);
      const [mx, my, mz] = na(TEZKY % sl, (TEZKY / sl) | 0),
        zz = pam ? 1 : mix(3.4, 1, hl(sat(tf / 2.2)));
      g.save();
      g.beginPath();
      g.rect(0, 0, W, H);
      g.clip();
      g.translate(mx, my);
      g.scale(zz, zz);
      g.translate(-mx, -my);
      const c = D.plat('plan', W, H, (q) => {
        const rr = rng(3);
        for (let j = rad - 1; j >= 0; j--)
          for (let i = 0; i < sl; i++) {
            const s = rr();
            if (j * sl + i === TEZKY) continue;
            const [x, y, z] = na(i, j),
              v = (F * 0.031) / z,
              a = mix(1, 0.3, sat((z - 1) / 8)) * (0.45 + 0.5 * s);
            if (x < -20 || x > W + 20 || y > H + 20) continue;
            if (v > 2.2) {
              const gr = q.createRadialGradient(x - v * 0.3, y - v * 0.35, 0, x, y, v);
              gr.addColorStop(0, `rgba(250,253,255,${a})`);
              gr.addColorStop(0.7, `rgba(170,200,236,${a})`);
              gr.addColorStop(1, `rgba(90,130,186,${a * 0.9})`);
              q.fillStyle = gr;
            } else q.fillStyle = `rgba(214,230,250,${a})`;
            q.beginPath();
            q.arc(x, y, Math.max(0.55, v), 0, TAU);
            q.fill();
          }
      });
      g.globalAlpha = (1 - 0.74 * pam) * sat(tf / 0.6 + pam);
      g.drawImage(c, 0, 0, W, H);
      g.globalAlpha = 1;
      g.restore();
      const r1 = ((F * 0.031) / mz) * mix(1, zz, 0.7) * (1 + 1.3 * pam);
      D.svit(mx, my + r1 * 1.4, r1 * 9, '96,190,255', 0.5);
      modry(D, mx, my - pam * r1 * 0.8, r1, t, 1, pam ? 1 : sat((tf - 2) / 0.8));
      const v = D.tel ? 22 : Math.round(Math.max(24, Math.min(40, W * 0.024))),
        a = pam ? 1 : hl(sat((tf - 1.8) / 0.9)),
        y = D.T + (D.tel ? 40 : 44);
      D.titul(pam ? 'zapamatuj si ho' : 'asi 1 z 6 400', W / 2, y, v, { zar: 'center', a });
      D.napis(
        pam ? 'deuterium, těžký vodík' : 'vodíků ve tvé slze je deuterium',
        W / 2,
        y + v * 1.05,
        D.tel ? 14 : 17,
        {
          zar: 'center',
          a,
          barva: '#a9d8ff',
        }
      );
      D.vineta(0.4);
    },
    pamatuj: (t, tf) => F.pomer(t, 9 + tf, hl(sat(tf / 1.2))),
  };
  return {
    faze() {},
    draw: (t, f, tf) => F[f](t, tf),
    K,
  };
}
