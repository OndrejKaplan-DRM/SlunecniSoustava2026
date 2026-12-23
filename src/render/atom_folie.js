// Soustava 200 – P16 Kulička na Václaváku: Rutherfordova laboratoř v Manchesteru 1909 (F-ATO-02, 3.2). Přístroj je vykreslený
// předem (tools/ilustrace/predmety.py) podle učebnicového nákresu: olověný blok se zdrojem částic alfa, zlatá fólie v rámečku
// a kolem ní kruhové stínítko ze sirníku zinečnatého, na které se míří mikroskopem (Geiger a Marsden 1909). Částice a záblesky
// kreslí aplikace přesně do prostoru přístroje (matice kamery v data/ilustrace.json). Rozptyl: skoro všechny částice projdou
// s odchylkou kolem jednoho stupně; ve zlaté fólii tlusté 0,00004 cm se asi jedna z 20 000 stočí v průměru o 90° (Rutherford
// 1911) – počítadlo proto ukáže při 20 000 částicích jednu velkou odchylku. Posluchač střílí sám (fáze „hra“).
import { TAU, rng, hl, sat, mix } from './bunka_kresba.js';
import { obr, prednacti, kryj } from './obrazky.js';
import D from '../data/ilustrace.json';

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
  prednacti(V('p16_lab'), 'p16_thomson');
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
    q('stínítko: bliká', Math.cos(-0.95) * RS, Math.sin(-0.95) * RS, 0.3, vysku() ? 10 : 62, vysku() ? 84 : 46);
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
      x = vysku() ? r + 26 : K.W * 0.115,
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
    K.text(n.toLocaleString('cs-CZ'), x, yy, vysku() ? 30 : 36, '#ffe9bd', 'center', 700);
    K.text('vystřelených částic (zrychleně)', x, yy + 27, 13, '#e8dcc4', 'center', 500);
  }
  /* „jako kdybyste vystřelili patnáctipalcový granát na hedvábný papír a on se vrátil“ */
  function granat(now) {
    const { y, h } = jev(),
      t = (now - st.tf0) / 1000,
      cx = K.W * (vysku() ? 0.66 : 0.62),
      cy = y + h * 0.43,
      vp = h * (vysku() ? 0.22 : 0.3),
      T = 2.2 /* náraz */,
      u = t - T,
      a = hl(sat(t / 0.8)),
      /* papír se prohne a zase narovná */
      pr = u < 0 ? 0 : 0.34 * vp * Math.exp(-u * 1.5) * Math.cos(u * 6.5) + (u < 0.3 ? 0 : 0),
      L = vp * 0.92;
    const xs =
      u < 0
        ? mix(-L * 1.4, cx - L * 0.5, Math.pow(sat(t / T), 1.0))
        : cx - L * 0.5 + (u < 0.22 ? Math.sin((u / 0.22) * Math.PI) * vp * 0.1 : -(u - 0.22) * K.W * 0.42);
    /* papír: jemná svislá látka s prosvítajícím světlem */
    g.save();
    g.globalAlpha = a;
    const w = vp * 0.16;
    for (let i = 0; i < 26; i++) {
      const q = i / 25,
        yy = cy - vp + q * 2 * vp,
        b = pr * Math.exp(-Math.pow((q - 0.5) * 4.2, 2)) + Math.sin(q * 9 + now / 700) * vp * 0.008;
      const gr = g.createLinearGradient(cx + b - w, 0, cx + b + w, 0);
      gr.addColorStop(0, 'rgba(255, 246, 230, 0)');
      gr.addColorStop(0.44, 'rgba(255, 246, 230, 0.10)');
      gr.addColorStop(0.5, 'rgba(255, 250, 240, 0.86)');
      gr.addColorStop(0.56, 'rgba(255, 246, 230, 0.10)');
      gr.addColorStop(1, 'rgba(255, 246, 230, 0)');
      g.fillStyle = gr;
      g.fillRect(cx + b - w, yy, w * 2, (2 * vp) / 25 + 0.7);
    }
    /* granát: silueta se světlem na horní hraně; vrací se zadkem napřed */
    g.translate(xs, cy);
    if (u > 0.22) g.rotate(-Math.min(0.5, (u - 0.22) * 0.35));
    const r = L * 0.235,
      tvar = () => {
        g.beginPath();
        g.moveTo(-L / 2, -r * 0.92);
        g.lineTo(L * 0.08, -r);
        g.bezierCurveTo(L * 0.3, -r * 0.94, L * 0.42, -r * 0.42, L / 2, 0);
        g.bezierCurveTo(L * 0.42, r * 0.42, L * 0.3, r * 0.94, L * 0.08, r);
        g.lineTo(-L / 2, r * 0.92);
        g.closePath();
      };
    const gr = g.createLinearGradient(0, -r, 0, r);
    gr.addColorStop(0, '#fff0cc');
    gr.addColorStop(0.1, '#c08a48');
    gr.addColorStop(0.45, '#5a3a1e');
    gr.addColorStop(0.8, '#1f140c');
    gr.addColorStop(1, '#6f86b8');
    g.fillStyle = gr;
    tvar();
    g.fill();
    for (const x of [-0.4, -0.33]) {
      g.fillStyle = 'rgba(255, 190, 110, 0.75)';
      g.fillRect(L * x, -r * 0.97, L * 0.028, r * 1.94);
    }
    g.restore();
    g.globalAlpha = a;
    K.text(
      'Ernest Rutherford, přednáška v Cambridgi, 1936',
      K.W / 2,
      y + 34,
      vysku() ? 13 : 15,
      '#f6ecd6',
      'center',
      600
    );
    g.globalAlpha = 1;
  }
  let posl = 0;
  return {
    faze(f, rychle) {
      const now = performance.now();
      st.f = f;
      st.tf0 = rychle ? now - 6000 : now;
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
      if (!laborator(now, cit * 0.84)) return;
      if (cit < 1) castice(now);
      if (!cit) popisky(now, st.f === 'pocitadlo' ? 0.0 : hl(sat((t - 0.8) / 0.9)));
      if (st.thomson && f !== 'pocitadlo' && !cit) thomson(now);
      if (f === 'pocitadlo') pocitadlo(now);
      if (cit) granat(now);
    },
  };
}
