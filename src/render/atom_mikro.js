// Soustava 200 – P16 Kulička na Václaváku (3.1): dolů po řádech od kůže k atomu (F-SER-03 obrazem, F-ATO-01). Úrovně:
// buňky kůže (asi 0,01 mm), DNA mezi molekulami vody (šroubovice široká 2 nm, Watson a Crick 1953) a atom vodíku jako
// oblak hustoty pravděpodobnosti stavu 1s (ρ ∝ e^(−2r/a₀), průměr 2a₀ = 0,106 nm, CODATA 2018) – žádné dráhy. Fáze „jadro“:
// atom zlata z fólie s jádrem uprostřed a stopy částic alfa; dráhy jsou hyperboly odpudivé coulombovské síly (výpočet krok
// za krokem), poměr velikostí je zvětšený (skutečné jádro by bylo menší než bod obrazovky – řekne to popisek).
import { TAU, rng, hl, sat, mix } from './bunka_kresba.js';

const UROVNE = ['bunka', 'molekula', 'atom'];
const level = (f) => (f === 'obal' || f === 'jadro' ? 'atom' : UROVNE.includes(f) ? f : 'bunka');

/* jedna stopa částice alfa kolem bodového jádra: b = záměrná vzdálenost, d = nejmenší vzdálenost při čelním nárazu */
function stopa(b, d, x0, x1) {
  const o = [];
  let x = x0,
    y = b,
    vx = 1,
    vy = 0;
  const k = d / 2; /* zrychlení k/r² při jednotkové rychlosti: d = 2k */
  for (let i = 0; i < 6000 && x < x1 && x > x0 - 0.01 && Math.abs(y) < 1.6; i++) {
    const r2 = x * x + y * y,
      r = Math.sqrt(r2),
      dt = Math.max(0.0004, Math.min(0.01, r * 0.04)),
      a = k / r2;
    vx += ((a * x) / r) * dt;
    vy += ((a * y) / r) * dt;
    x += vx * dt;
    y += vy * dt;
    if (i % 2 === 0) o.push([x, y]);
  }
  return o;
}

export function createRady(K) {
  const g = K.g;
  const st = { cil: 'bunka', pred: '', tz: -10, tracks: null, body: null, bunky: null, key: '' };
  /* rozvržení: obraz mezi pruhy kina, vpravo místo pro měřítko */
  const geo = () => {
    const T = K.H * 0.09 + 16,
      B = K.H * 0.91 - 104,
      prav = K.W > 700 ? 190 : 120,
      cx = (K.W - prav) / 2 + 10,
      cy = (T + B) / 2,
      R = Math.min((K.W - prav) * 0.42, (B - T) * 0.46);
    return { T, B, cx, cy, R };
  };
  function pripravBunky() {
    const { cx, cy, R } = geo(),
      key = `${K.W}x${K.H}`;
    if (st.bunky && st.key === key) return;
    st.key = key;
    const r = rng(16),
      s = R / 3.1,
      o = [];
    for (let j = -5; j <= 5; j++)
      for (let i = -8; i <= 8; i++) {
        const x = cx + (i + (j % 2 ? 0.5 : 0)) * s * 1.02 + (r() - 0.5) * s * 0.22,
          y = cy + j * s * 0.88 + (r() - 0.5) * s * 0.2;
        const n = 9,
          v = [];
        for (let q = 0; q < n; q++) v.push(0.47 + r() * 0.09);
        o.push({ x, y, s, v, rot: r() * TAU, nr: 0.17 + r() * 0.04, ne: 0.75 + r() * 0.25, nrot: r() * TAU });
      }
    st.bunky = o;
    /* body oblaku 1s: vzdálenost ze vzorku r² e^(−2r/a) (součet tří exponenciál), směr náhodně */
    const rr = rng(1913),
      body = [];
    for (let i = 0; i < 2600; i++) {
      const u = -Math.log(rr() * rr() * rr() + 1e-9) / 2; /* r v jednotkách a₀ */
      const f = rr() * TAU,
        c = rr() * 2 - 1;
      body.push([u * Math.sqrt(1 - c * c) * Math.cos(f), u * Math.sqrt(1 - c * c) * Math.sin(f), rr()]);
    }
    st.body = body;
  }
  function bunky(a, sc, fx, fy) {
    const { cx, cy, R } = geo();
    g.save();
    g.globalAlpha = a;
    g.translate(fx, fy);
    g.scale(sc, sc);
    g.translate(-fx, -fy);
    const gr = g.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * 2.2);
    gr.addColorStop(0, '#3a1e2a');
    gr.addColorStop(1, '#14080e');
    g.fillStyle = gr;
    g.fillRect(cx - R * 4, cy - R * 4, R * 8, R * 8);
    for (const b of st.bunky) {
      g.beginPath();
      for (let q = 0; q < b.v.length; q++) {
        const f = b.rot + (q / b.v.length) * TAU,
          r = b.v[q] * b.s;
        const x = b.x + Math.cos(f) * r,
          y = b.y + Math.sin(f) * r;
        q ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.closePath();
      const cg = g.createRadialGradient(b.x - b.s * 0.15, b.y - b.s * 0.18, b.s * 0.05, b.x, b.y, b.s * 0.6);
      cg.addColorStop(0, '#f4cfc9');
      cg.addColorStop(1, '#cf8e93');
      g.fillStyle = cg;
      g.fill();
      g.strokeStyle = 'rgba(255, 232, 228, 0.55)';
      g.lineWidth = 1.4;
      g.stroke();
      K.elipsa(b.x, b.y, b.s * b.nr, b.s * b.nr * b.ne, b.nrot, '#6d4f9a');
      K.kruh(b.x + b.s * 0.04, b.y - b.s * 0.03, b.s * 0.05, '#3f2d66');
    }
    g.restore();
  }
  function dna(a, sc, fx, fy, t) {
    const { cx, cy, R } = geo();
    g.save();
    g.globalAlpha = a;
    g.translate(fx, fy);
    g.scale(sc, sc);
    g.translate(-fx, -fy);
    g.fillStyle = '#061020';
    g.fillRect(cx - R * 4, cy - R * 4, R * 8, R * 8);
    const w = R * 0.42 /* šířka šroubovice = 2 nm */,
      per = w * 1.7 /* jeden závit 3,4 nm */,
      x0 = cx - R * 1.9,
      x1 = cx + R * 1.9,
      fi = t * 0.6,
      rot = -0.32;
    /* molekuly vody kolem */
    const r = rng(2026);
    for (let i = 0; i < 70; i++) {
      const x = cx + (r() - 0.5) * R * 3.8,
        y = cy + (r() - 0.5) * R * 2.2,
        o = r() * TAU + t * (r() - 0.5) * 0.4,
        d = w * 0.075,
        vz = Math.abs((y - cy) * Math.cos(rot) - (x - cx) * Math.sin(rot));
      if (vz < w * 0.75) continue;
      K.kruh(x, y, d * 1.05, 'rgba(225, 80, 70, 0.8)');
      K.kruh(x + Math.cos(o) * d * 1.25, y + Math.sin(o) * d * 1.25, d * 0.62, 'rgba(235, 240, 255, 0.85)');
      K.kruh(
        x + Math.cos(o + 1.82) * d * 1.25,
        y + Math.sin(o + 1.82) * d * 1.25,
        d * 0.62,
        'rgba(235, 240, 255, 0.85)'
      );
    }
    g.translate(cx, cy);
    g.rotate(rot);
    g.translate(-cx, -cy);
    const BARVY = ['#e9b35a', '#6fb1e0', '#e07a7a', '#86cf8c'];
    const n = Math.ceil((x1 - x0) / (per / 10));
    const zkr = (x, f) => cy + Math.sin(((x - x0) / per) * TAU + f) * w * 0.5;
    /* příčky (páry bází) za oběma vlákny */
    for (let i = 0; i <= n; i++) {
      const x = x0 + (i * per) / 10,
        y1 = zkr(x, fi),
        y2 = zkr(x, fi + 2.4),
        c = Math.cos(((x - x0) / per) * TAU + fi + 1.2);
      g.globalAlpha = a * (0.45 + 0.4 * Math.abs(c));
      g.strokeStyle = BARVY[i % 4];
      g.lineWidth = Math.max(1.5, w * 0.06);
      g.beginPath();
      g.moveTo(x, y1);
      g.lineTo(x, (y1 + y2) / 2);
      g.stroke();
      g.strokeStyle = BARVY[(i + 2) % 4];
      g.beginPath();
      g.moveTo(x, (y1 + y2) / 2);
      g.lineTo(x, y2);
      g.stroke();
    }
    g.globalAlpha = a;
    for (const [f, barva] of [
      [fi, '#d7e6ff'],
      [fi + 2.4, '#b9cff5'],
    ]) {
      g.strokeStyle = barva;
      g.lineWidth = Math.max(3, w * 0.13);
      g.lineCap = 'round';
      g.beginPath();
      for (let x = x0; x <= x1; x += 3) {
        const y = zkr(x, f);
        x === x0 ? g.moveTo(x, y) : g.lineTo(x, y);
      }
      g.stroke();
    }
    g.restore();
  }
  function atom(a, sc, fx, fy, t, f) {
    const { cx, cy, R } = geo(),
      a0 = R / 3.4; /* oblak sahá zhruba do 3,4 a₀ (pod 0,1 % hustoty) */
    g.save();
    g.globalAlpha = a;
    g.translate(fx, fy);
    g.scale(sc, sc);
    g.translate(-fx, -fy);
    g.fillStyle = '#03060e';
    g.fillRect(cx - R * 4, cy - R * 4, R * 8, R * 8);
    /* měkká hustota ∝ e^(−2r/a₀) */
    const gr = g.createRadialGradient(cx, cy, 0, cx, cy, R * 1.05);
    for (let i = 0; i <= 10; i++) {
      const u = i / 10,
        rho = Math.exp((-2 * u * R * 1.05) / a0);
      gr.addColorStop(u, `rgba(150, 185, 255, ${(0.55 * rho).toFixed(4)})`);
    }
    g.fillStyle = gr;
    g.beginPath();
    g.arc(cx, cy, R * 1.05, 0, TAU);
    g.fill();
    /* body: kde by se elektron při měření našel (mrkají, žádná dráha) */
    const n = st.body.length,
      faze = Math.floor(t * 12);
    for (let i = 0; i < n; i++) {
      const [x, y, s] = st.body[i];
      const z = (s * 997 + faze * 0.37) % 1;
      if (z > 0.55) continue;
      g.globalAlpha = a * (0.25 + 0.5 * s);
      g.fillStyle = '#dde8ff';
      g.fillRect(cx + x * a0 - 0.8, cy + y * a0 - 0.8, 1.6, 1.6);
    }
    g.globalAlpha = a;
    if (f === 'jadro') jadro(t, cx, cy, R);
    g.restore();
  }
  function jadro(t, cx, cy, R) {
    const tf = (performance.now() - st.tf0) / 1000;
    if (!st.tracks) {
      const d = 0.02;
      st.tracks = [-0.78, -0.52, -0.31, 0.0035, 0.016, -0.12, 0.27, 0.49, 0.74].map((b, i) => ({
        b,
        p:
          Math.abs(b) < 0.06
            ? stopa(b, d, -1.7, 1.7)
            : [
                [-1.7, b],
                [1.7, b],
              ],
        t0: 0.4 + i * 0.55,
      }));
    }
    K.zar(cx, cy, 16, 'rgba(255, 200, 140, 0.85)');
    K.kruh(cx, cy, 2.6, '#ffe2b0');
    for (const s of st.tracks) {
      const u = sat((tf - s.t0) / 1.3);
      if (u <= 0) continue;
      const pts = s.p.length > 2 ? s.p : null;
      g.strokeStyle = Math.abs(s.b) < 0.06 ? 'rgba(255, 214, 120, 0.95)' : 'rgba(255, 236, 190, 0.6)';
      g.lineWidth = Math.abs(s.b) < 0.06 ? 2.2 : 1.4;
      g.beginPath();
      if (pts) {
        const m = Math.max(2, Math.floor(pts.length * u));
        for (let i = 0; i < m; i++) {
          const x = cx + pts[i][0] * R,
            y = cy + pts[i][1] * R;
          i ? g.lineTo(x, y) : g.moveTo(x, y);
        }
        g.stroke();
        const [hx, hy] = pts[m - 1];
        if (u < 1) K.zar(cx + hx * R, cy + hy * R, 9, 'rgba(255, 230, 160, 0.9)');
      } else {
        const x0 = cx - 1.7 * R,
          x = mix(x0, cx + 1.7 * R, u);
        g.moveTo(x0, cy + s.b * R);
        g.lineTo(x, cy + s.b * R);
        g.stroke();
        if (u < 1) K.zar(x, cy + s.b * R, 8, 'rgba(255, 230, 160, 0.8)');
      }
    }
  }
  const POPIS = {
    bunka: ['buňky kůže', '10 µm', 1 / 3.1],
    molekula: ['DNA a molekuly vody', '2 nm', 0.42],
    atom: ['atom vodíku', '0,1 nm', 2 / 3.4],
  };
  function popisek(f, a) {
    const { cx, B, R } = geo(),
      lv = level(f),
      p = POPIS[lv];
    if (f === 'jadro') {
      K.textPill('atom zlata z fólie · stopy částic alfa', cx, B - 6, 15, '#fff0d0', 'center', 600);
      K.textPill(
        'jádro: ve skutečnosti by bylo menší než jeden bod obrazovky',
        cx,
        B + 22,
        13,
        '#ffe2b0',
        'center',
        500
      );
      return;
    }
    g.globalAlpha = a;
    K.textPill(p[0], cx, B - 6, 16, '#fff8e8', 'center', 600);
    /* měřítko pod obrázkem */
    const L = p[2] * R,
      y = B + 20;
    g.strokeStyle = 'rgba(255,255,255,0.85)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(cx - L / 2, y);
    g.lineTo(cx + L / 2, y);
    g.moveTo(cx - L / 2, y - 5);
    g.lineTo(cx - L / 2, y + 5);
    g.moveTo(cx + L / 2, y - 5);
    g.lineTo(cx + L / 2, y + 5);
    g.stroke();
    K.text(p[1], cx + L / 2 + 10, y, 13, '#fff8e8', 'left', 600);
    if (f === 'obal') {
      const { cy } = geo();
      K.stitek('elektronový obal', cx + R * 0.52, cy - R * 0.48, cx + R * 0.95, cy - R * 0.92, a, 16);
    }
    g.globalAlpha = 1;
  }
  const kresliUroven = (lv, a, sc, fx, fy, t, f) =>
    lv === 'bunka' ? bunky(a, sc, fx, fy) : lv === 'molekula' ? dna(a, sc, fx, fy, t) : atom(a, sc, fx, fy, t, f);
  return {
    faze(f, rychle) {
      const lv = level(f),
        now = performance.now();
      if (lv !== st.cil) {
        st.pred = rychle ? '' : st.cil;
        st.cil = lv;
        st.tz = rychle ? -10 : now / 1000;
      }
      if (f === 'jadro') st.tracks = null;
      st.f = f;
      st.tf0 = rychle ? now - 20000 : now;
    },
    stav: () => ({ uroven: st.cil, faze: st.f }),
    draw(t, f) {
      pripravBunky();
      const { cx, cy } = geo(),
        z = performance.now() / 1000 - st.tz,
        u = sat(z / 1.4);
      g.fillStyle = '#03060e';
      g.fillRect(0, 0, K.W, K.H);
      if (st.pred && u < 1) {
        /* přiblížení: stará úroveň roste do bodu (jádro buňky, šroubovice) a mizí, nová vyroste z bodu */
        const e = hl(u);
        kresliUroven(st.pred, 1 - sat(e * 1.6), 1 + e * 7, cx, cy, t, f);
        kresliUroven(st.cil, sat((e - 0.35) / 0.65), mix(0.25, 1, e), cx, cy, t, f);
      } else {
        st.pred = '';
        kresliUroven(st.cil, 1, 1, cx, cy, t, f);
      }
      popisek(f, st.pred ? sat((u - 0.6) / 0.4) : 1);
    },
  };
}
