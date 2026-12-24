// Soustava 200 – P16 Kulička na Václaváku: Rutherfordova laboratoř v Manchesteru 1909 (F-ATO-02, 3.2). Přístroj je vykreslený
// předem (tools/ilustrace/predmety.py) podle učebnicového nákresu: olověný blok se zdrojem částic alfa, zlatá fólie v rámečku
// a kolem ní kruhové stínítko ze sirníku zinečnatého, na které se míří mikroskopem (Geiger a Marsden 1909). Částice a záblesky
// kreslí aplikace přesně do prostoru přístroje (matice kamery v data/ilustrace.json). Rozptyl: skoro všechny částice projdou
// s odchylkou kolem jednoho stupně; ve zlaté fólii tlusté 0,00004 cm se asi jedna z 20 000 stočí v průměru o 90° (Rutherford
// 1911) – počítadlo proto ukáže při 20 000 částicích jednu velkou odchylku. Posluchač střílí sám (fáze „hra“).
import { TED } from '../../core/hlas_ted.js';
import { TAU, rng, hl, sat, mix } from './bunka_kresba.js';
import { obr, prednacti, kryj } from './obrazky.js';
import D from '../../data/ilustrace.json';

const ZS = 0.34 /* výška svazku nad deskou */,
  RS = 0.965 /* poloměr stínítka */,
  XZ = -1.44; /* ústí zdroje */

export function createFolie(K) {
  const g = K.g;
  const st = {
    f: '1',
    tf0: 0,
    cast: [],
    zab: [],
    tapy: 0,
    naTap: null,
    poc: null,
    vel: null,
    r: rng(1909),
    thomson: 0,
  };
  const vysku = () => K.H > K.W * 1.1,
    V = (jm) => (vysku() ? jm + '_v' : jm),
    jev = () => ({ y: K.H * 0.09, h: K.H * 0.82 });
  prednacti(V('p16_lab'), 'p16_thomson', 'p16_papir0', 'p16_papir1', 'p16_granat', 'p16_navrat');
  let P = null; /* bod přístroje → plátno */
  /* úhel rozptylu ve stupních: skoro vždy kolem 1° (mnoho drobných odchylek), velký jen u velké odchylky */
  const maly = () => {
    const r = st.r,
      u = r() + r() + r() - 1.5;
    return u * 1.6;
  };
  function vystrel(uhel, rychlost = 1) {
    st.cast.push({
      x: XZ,
      dy: (st.r() - 0.5) * 0.05,
      dz: (st.r() - 0.5) * 0.05,
      l: 0,
      ph: 0,
      uh: uhel,
      v: rychlost,
      t: performance.now(),
    });
  }
  const zablesk = (uhel, sila = 1, velky = false, dz = 0) =>
    st.zab.push({ uh: uhel, dz, t: performance.now(), s: sila, velky });
  function krokCastic(now, dt) {
    for (const c of st.cast) {
      const d = 1.7 * c.v * dt;
      if (c.ph === 0) {
        c.x += d;
        if (c.x >= 0) ((c.l = c.x), (c.x = 0), (c.ph = 1));
      } else {
        c.l += d;
        if (c.l >= RS) {
          c.hot = true;
          zablesk(c.uh, 1, Math.abs(c.uh) > 30, c.dz);
        }
      }
    }
    st.cast = st.cast.filter((c) => !c.hot && now - c.t < 6000);
    st.zab = st.zab.filter((z) => now - z.t < (z.velky ? 60000 : 900));
  }
  const misto = (c, zp = 0) => {
    /* poloha částice (zp = o kolik zpátky po dráze) */
    const l = c.ph ? c.l - zp : 0;
    if (c.ph && l > 0) {
      const a = (c.uh * Math.PI) / 180;
      return P(Math.cos(a) * l, Math.sin(a) * l + c.dy * (1 - l), ZS + c.dz);
    }
    return P(Math.max(XZ, (c.ph ? 0 : c.x) - (c.ph ? zp - c.l : zp)), c.dy, ZS + c.dz);
  };
  function laborator(now, ztm) {
    const im = obr(V('p16_lab')),
      d = D[V('p16_lab')],
      { y, h } = jev();
    if (!im || !d) return ((P = null), false);
    const Q = kryj(g, im, 0, y, K.W, h);
    P = (X, Y, Z) => {
      const q = d.m.map((a) => a[0] * X + a[1] * Y + a[2] * Z + a[3]);
      return [Q.x((q[0] / q[3] + 1) / 2), Q.y((1 - q[1] / q[3]) / 2)];
    };
    if (ztm > 0) {
      g.fillStyle = `rgba(3, 5, 10, ${ztm})`;
      g.fillRect(0, y, K.W, h);
    }
    return true;
  }
  function castice(now) {
    const m = K.m() / 700;
    g.save();
    g.globalCompositeOperation = 'lighter';
    /* svazek: slabá čára od zdroje ke fólii, když se střílí */
    if (st.f !== '1' && st.f !== 'thomson') {
      const a = P(XZ, 0, ZS),
        b = P(0, 0, ZS);
      g.lineCap = 'round';
      for (const [w, c] of [
        [7 * m, 'rgba(130, 255, 180, 0.07)'],
        [1.4, 'rgba(170, 255, 205, 0.20)'],
      ]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(...a);
        g.lineTo(...b);
        g.stroke();
      }
    }
    for (const c of st.cast) {
      const [x, yy] = misto(c);
      /* ohon částice slábne dozadu */
      g.lineCap = 'round';
      for (let k = 0; k < 5; k++) {
        g.strokeStyle = `rgba(255, 226, 150, ${0.34 * (1 - k / 5)})`;
        g.lineWidth = 2.2 * m;
        g.beginPath();
        g.moveTo(...misto(c, k * 0.035));
        g.lineTo(...misto(c, (k + 1) * 0.035));
        g.stroke();
      }
      K.zar(x, yy, 10 * m, 'rgba(255, 232, 160, 0.95)');
      K.kruh(x, yy, 1.8 * m, '#fff8e2');
    }
    for (const z of st.zab) {
      const a = (z.uh * Math.PI) / 180,
        [x, yy] = P(Math.cos(a) * RS, Math.sin(a) * RS, ZS + z.dz),
        u = (now - z.t) / 900,
        al = z.velky ? Math.max(0.6, 1 - u * 0.25) : Math.max(0, 1 - u) ** 1.6;
      K.zar(x, yy, (z.velky ? 62 : 34) * m, 'rgba(70, 255, 140, 0.75)', al * z.s);
      K.zar(x, yy, (z.velky ? 18 : 9) * m, 'rgba(210, 255, 225, 1)', al * z.s);
    }
    g.restore();
    const vz = st.zab.find((z) => z.velky);
    if (vz) {
      const a = (vz.uh * Math.PI) / 180,
        [x, yy] = P(Math.cos(a) * RS, Math.sin(a) * RS, ZS);
      g.strokeStyle = 'rgba(255, 240, 200, 0.85)';
      g.lineWidth = 1.6;
      g.beginPath();
      g.arc(x, yy, 19 + 3 * Math.sin(now / 240), 0, TAU);
      g.stroke();
    }
    if (st.vel && st.f !== 'citat') {
      const a = (st.velUh * Math.PI) / 180,
        [x, yy] = P(Math.cos(a) * RS, Math.sin(a) * RS, ZS);
      K.stitek('tahle se vrátila zpátky', x, yy - 20, x + 26, yy - (vysku() ? 74 : 58), 1, 15.5);
    }
  }
  function popisky(now, a) {
    const v = vysku() ? 13.5 : 15,
      q = (t, X, Y, Z, dx, dy) => {
        const [x, y] = P(X, Y, Z);
        K.stitek(t, x, y, x + dx, y + dy, a, v);
      };
    q('zdroj částic v olovu', -1.7, -0.1, 0.52, 12, vysku() ? -70 : -64);
    q('zlatá fólie', 0.0, 0.04, ZS + 0.16, 34, vysku() ? -104 : -86);
    q('stínítko se záblesky', Math.cos(-0.95) * RS, Math.sin(-0.95) * RS, 0.3, vysku() ? 10 : 62, vysku() ? 84 : 46);
    if (!vysku()) q('mikroskop', 1.45, 0, ZS + 0.06, 20, -62);
    if (st.f === 'hra' && st.tapy === 0) {
      const [x, y] = P(XZ, 0, ZS),
        p = 0.5 + 0.5 * Math.sin(now / 260);
      g.strokeStyle = `rgba(150, 255, 190, ${0.4 + 0.5 * p})`;
      g.lineWidth = 2;
      g.beginPath();
      g.arc(x, y, 20 + 9 * p, 0, TAU);
      g.stroke();
    }
  }
  /* Thomsonův atom (1904): kladná hmota a v ní elektrony, jako rozinky v těstě */
  function thomson(now) {
    const im = obr('p16_thomson'),
      { y } = jev(),
      u = hl(sat((now - st.thomson) / 900)),
      r = Math.min(K.W, K.H) * (vysku() ? 0.15 : 0.12),
      x = vysku() ? Math.max(r + 26, 106) : K.W * 0.115 /* na telefonu se musí vejít i popisek pod atomem */,
      yy = y + r + (vysku() ? 26 : 34);
    if (!im) return;
    g.globalAlpha = u;
    K.zar(x, yy, r * 1.7, 'rgba(255, 130, 110, 0.28)', u);
    g.save();
    g.globalAlpha = u;
    g.translate(x, yy);
    g.rotate(Math.sin(now / 5200) * 0.12);
    g.drawImage(im, -r * 1.17, -r * 1.17, r * 2.34, r * 2.34);
    g.restore();
    g.globalAlpha = u;
    K.text('Thomsonův atom, 1904', x, yy + r + 20, 14.5, '#fff3d8', 'center', 700);
    K.text('kladná hmota, v ní elektrony', x, yy + r + 39, 13, '#e8dcc4', 'center', 500);
    g.globalAlpha = 1;
  }
  function pocitadlo(now) {
    const p = st.poc,
      { y, h } = jev();
    if (!p) return;
    const u = Math.min(1, (now - p.t0) / p.za),
      n = Math.round(20000 * hl(u));
    if (!p.velky && n >= 12800) {
      p.velky = true;
      st.vel = 'zpet';
      st.velUh = 128;
      vystrel(128, 1.4);
    }
    const x = vysku() ? K.W / 2 : K.W * 0.115,
      yy = vysku() ? y + h - 172 : y + h * 0.6;
    K.titul(n.toLocaleString('cs-CZ'), x, yy - 4, vysku() ? 36 : 46, '#ffe9bd', 'center');
    K.text('vystřelených částic (zrychleně)', x, yy + 27, 13, '#e8dcc4', 'center', 500);
  }
  /* „jako kdybyste vystřelili patnáctipalcový granát na hedvábný papír a on se vrátil a zasáhl vás“: papír na šňůře a střela
     z tools/ilustrace/citat.py (stejná kamera), střela letí po ose x, papír se prohne a střela se vrátí k divákovi */
  function granat(now) {
    const { y, h } = jev(),
      t = (now - st.tf0) / 1000,
      d = D.p16_papir0,
      i0 = obr('p16_papir0'),
      i1 = obr('p16_papir1'),
      im = obr('p16_granat');
    if (!i0 || !d) return;
    /* děj drží s hlasem (časy slov v nahrávce dlouhé 10,64 s): „vystřelili“ 3,4 s, „papír“ 6,7 s, „vrátil“ 7,8 s, „zasáhl vás“ 9,6 s */
    const q0 = st.kuk,
      T0 = 3.3 * q0,
      T = 6.7 * q0 /* náraz */,
      DR = 1.05 * q0 /* jak dlouho papír střelu drží */,
      TV = 9.6 * q0 /* zásah do obrazovky */,
      u = t - T,
      vas = t - TV,
      a = hl(sat(t / 0.8)),
      v = vysku(),
      zv = 1.02 + 0.03 * hl(sat(t / 9)),
      otres =
        vas > 0 && vas < 0.9
          ? Math.sin(vas * 64) * 26 * (0.9 - vas) ** 2
          : u > 0 && u < 0.5
            ? Math.sin(u * 60) * 5 * (0.5 - u)
            : 0;
    g.save();
    g.beginPath();
    g.rect(0, y, K.W, h);
    g.clip();
    g.translate(otres, otres * 0.55);
    /* na výšku se obraz nevejde celý: leží uprostřed v tmě, ať je vidět i let střely, a jeho okraje se do tmy rozplynou */
    const M = K.W * 1.62 * zv,
      Hh = (M * i0.height) / i0.width,
      x0 = K.W * 0.5 - 0.6 * M,
      y0 = y + h * 0.4 - Hh / 2;
    if (v) {
      g.fillStyle = '#020408';
      g.fillRect(0, y, K.W, h);
    }
    const obraz = (im, al) => {
      g.globalAlpha = al;
      if (!v) return kryj(g, im, 0, y, K.W, h, 0.5, 0.5, zv);
      g.drawImage(im, x0, y0, M, Hh);
      return { x: (p) => x0 + p * M, y: (p) => y0 + p * Hh, m: M };
    };
    const Q = obraz(i0, a);
    /* prohnutí: náraz, doznívající kmitání; v klidu papír jen dýchá */
    const pr =
      u < 0 ? 0 : u < 0.12 ? u / 0.12 : u < DR ? 1 : Math.exp(-(u - DR) * 1.9) * (0.5 + 0.5 * Math.cos((u - DR) * 8));
    if (i1 && pr > 0.01) obraz(i1, a * pr);
    if (v) {
      g.globalAlpha = 1;
      for (const [k0, k1] of [
        [y0 - 1, y0 + Hh * 0.13],
        [y0 + Hh + 1, y0 + Hh * 0.8],
      ]) {
        const gr = g.createLinearGradient(0, k0, 0, k1);
        gr.addColorStop(0, 'rgba(2, 4, 8, 1)');
        gr.addColorStop(1, 'rgba(2, 4, 8, 0)');
        g.fillStyle = gr;
        g.fillRect(0, Math.min(k0, k1), K.W, Math.abs(k1 - k0));
      }
    }
    const bod = (X, Y, Z) => {
      const q = d.m.map((r) => r[0] * X + r[1] * Y + r[2] * Z + r[3]);
      return [Q.x((q[0] / q[3] + 1) / 2), Q.y((1 - q[1] / q[3]) / 2), q[3]];
    };
    /* špička střely na ose x: přílet, zaboření do papíru, návrat k divákovi (blíž ke kameře a trochu k zemi) */
    const X =
        u < 0
          ? mix(-5.6, 0, sat((t - T0) / (T - T0)) ** 1.15)
          : 0.42 * Math.sin(Math.min(1, u / (DR * 0.6)) * (Math.PI / 2)),
      Y = 0,
      Z = 1.42;
    if (im && t > T0 && X > -7.5 && u < DR) {
      const [cx, cy, cw] = bod(-1.0 - 0.725, 0, 1.42),
        kresli = (dx, al) => {
          const [px, py, pw] = bod(X - 0.725 + dx, Y, Z),
            s = cw / Math.max(0.4, pw),
            W = Q.m * s,
            H2 = (Q.m * im.height * s) / im.width;
          if (pw < 0.45) return;
          g.save();
          g.globalAlpha = a * al;
          g.translate(px, py);
          g.drawImage(im, ((Q.x(0) - cx) / Q.m) * W, ((Q.y(0) - cy) / Q.m) * W, W, H2);
          g.restore();
        };
      /* rozmazání pohybem: dva slabší předchozí obrazy */
      if (u < 0) (kresli(-0.5, 0.18), kresli(-0.25, 0.34));
      kresli(0, 1);
      if (u > 0 && u < 0.3) {
        const [nx, ny] = bod(0, 0, 1.42);
        K.zar(nx, ny, K.m() * 0.3, 'rgba(255, 214, 150, 0.7)', a * (1 - u / 0.3));
      }
    }
    g.restore();
    const b = hl(sat((t - 0.7) / 1)),
      x = v ? K.W / 2 : K.W * 0.22,
      yy = v ? y + h * 0.4 + Hh * 0.62 : y + h * 0.3;
    g.globalAlpha = b;
    K.titul('Ernest Rutherford', x, yy, v ? 25 : 38, '#ffe9bd', 'center');
    g.globalAlpha = b * 0.92;
    K.text('přednáška v Cambridgi, 1936', x, yy + (v ? 26 : 36), v ? 14 : 17, '#f6ecd6', 'center', 500);
    g.globalAlpha = 1;
    if (u >= DR && vas < 0.02) navrat(sat((u - DR) / (TV - T - DR)) ** 1.3, Q, bod, a);
    if (vas > -0.03 && vas < 1.2) {
      /* zásah: obraz na okamžik zbělá a pohasne */
      g.globalAlpha = 1;
      g.fillStyle = `rgba(255, 240, 214, ${(0.85 * Math.exp(-Math.max(0, vas) * 14)).toFixed(3)})`;
      g.fillRect(0, y, K.W, h);
      g.fillStyle = `rgba(2, 4, 8, ${(0.8 * sat(vas / 0.08) * Math.exp(-Math.max(0, vas - 0.1) * 3.4)).toFixed(3)})`;
      g.fillRect(0, y, K.W, h);
    }
  }
  /* návrat střely „a on se vrátil a zasáhl vás“: výřezy z tools/ilustrace/citat.py navrat; mezi snímky se posouvá a zvětšuje
     podle skutečné dráhy (stejný vzorec jako ve skriptu), takže je pohyb plynulý */
  function navrat(s, Q, bod, a) {
    const im = obr('p16_navrat'),
      d = D.p16_navrat;
    if (!im || !d) return;
    const kde = (s) => bod(-0.3 - 2.83 * s, -4.08 * s, 1.42 + 0.1 * s + 0.22 * Math.sin(Math.PI * s)),
      N = d.r.length,
      f = s * (N - 1),
      i = Math.min(N - 2, Math.floor(f)),
      [x, y, w] = kde(s),
      snimek = (k, al) => {
        const [sx, sy, sw, sh, dx, dy] = d.r[k],
          [xk, yk, wk] = kde(k / (N - 1)),
          m = wk / w,
          j = (Q.m / d.W) * m;
        g.globalAlpha = a * al;
        g.drawImage(im, sx, sy, sw, sh, x + (Q.x(dx / d.W) - xk) * m, y + (Q.y(dy / d.H) - yk) * m, sw * j, sh * j);
      };
    snimek(i, 1);
    /* prolnutí jen krátce uprostřed mezi snímky, jinak by špička byla dvakrát */
    if (f - i > 0.3) snimek(i + 1, hl(sat((f - i - 0.3) / 0.4)));
    g.globalAlpha = 1;
  }
  let posl = 0;
  return {
    faze(f, rychle) {
      const now = performance.now();
      st.f = f;
      st.kuk = f === 'citat' && TED.ms ? TED.ms / 10640 : 1;
      st.tf0 = rychle ? now - (f === 'citat' ? 12000 : 6000) : now;
      if (f === 'thomson') st.thomson = rychle ? now - 5000 : now;
      if (f === '1') ((st.thomson = 0), (st.vel = null), (st.zab = []), (st.cast = []));
      if (f === 'pocitadlo') {
        st.poc = { t0: rychle ? now - 9000 : now, za: 4800, velky: false };
        if (rychle) ((st.vel = 'zpet'), (st.velUh = 128), zablesk(128, 1, true));
      }
      if (f === 'hra') st.tapy = 0;
    },
    volna: () => st.f === 'hra',
    klik(e) {
      if (st.f !== 'hra') return false;
      for (let i = 0; i < 5; i++) setTimeout(() => vystrel(maly(), 1), i * 90);
      st.tapy++;
      if (st.naTap) st.naTap(st.tapy);
      return true;
    },
    naTap(f) {
      st.naTap = f;
    },
    stav: () => ({ faze: st.f, tapy: st.tapy, zablesku: st.zab.length, velky: !!st.vel }),
    draw(t, f, tf) {
      const now = performance.now(),
        dt = Math.min(0.1, posl ? (now - posl) / 1000 : 0.03);
      posl = now;
      /* proud částic podle fáze */
      if (f === 'strelba' && st.r() < dt * 5) vystrel(maly());
      if (f === 'hra' && tf > 5 && st.tapy === 0 && st.r() < dt * 3)
        vystrel(maly()); /* nikdo neklepe: střílí to samo */
      if (f === 'pocitadlo' && st.poc && now - st.poc.t0 < st.poc.za)
        for (let i = 0; i < 3; i++) if (st.r() < dt * 22) vystrel(maly(), 1.6);
      krokCastic(now, dt);
      g.fillStyle = '#05070d';
      g.fillRect(0, 0, K.W, K.H);
      const cit = f === 'citat' ? hl(sat((now - st.tf0) / 900)) : 0;
      if (cit >= 1) return granat(now);
      if (!laborator(now, cit)) return;
      if (cit < 1) castice(now);
      if (!cit) popisky(now, st.f === 'pocitadlo' ? 0.0 : hl(sat((t - 0.8) / 0.9)));
      if (st.thomson && f !== 'pocitadlo' && !cit) thomson(now);
      if (f === 'pocitadlo') pocitadlo(now);
      if (cit) granat(now);
    },
  };
}
