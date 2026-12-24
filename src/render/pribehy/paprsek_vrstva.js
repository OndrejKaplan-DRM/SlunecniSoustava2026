// P01 Slunce nespěchá: vrstva nad letem po paprsku (F-SLU-01). Kreslí skutečné dráhy Měsíce, Venuše a Merkuru jako obruče, kterými
// foton prolétá (body dráhy ze simulace, promítnuté kamerou aplikace, bližší část silnější), a jmenovky těles, která jsou z té dálky
// jen tečky. Popisek dráhy stojí tam, kde ji paprsek protne.
import { kit, sat } from './bunka_kresba.js';
import { P, SUN, EARTH, MOON, idx, orbitSamples } from '../../core/sim.js';

const C_KM = 299792.458,
  N = 220,
  OBRUCE = [
    { i: MOON, kolem: EARTH, jm: 'dráha Měsíce', b: '205, 218, 240', od: 0.9, do: 14 },
    { i: idx.get('venus'), kolem: SUN, jm: 'dráha Venuše', b: '255, 222, 164', od: 9, do: 1e9 },
    { i: idx.get('mercury'), kolem: SUN, jm: 'dráha Merkuru', b: '242, 190, 140', od: 9, do: 1e9 },
  ];

export function createVrstvaPaprsku(S) {
  const cv = document.createElement('canvas');
  cv.id = 'pb-obr';
  cv.className = 'pb';
  cv.style.cssText = 'inset: 0; width: 100vw; height: 100vh; z-index: 7;';
  document.body.appendChild(cv);
  const g = cv.getContext('2d'),
    R = { W: 0, H: 0 },
    K = kit(g, R),
    V = { on: false, a: 0, mluvi: '', sila: {}, minule: 0 };
  let jd = 0;

  function body() {
    if (Math.abs(S.jd - jd) < 1e-3) return;
    jd = S.jd;
    for (const o of OBRUCE) orbitSamples(o.i, jd, N, (o.p = o.p || new Float64Array((N + 1) * 3)));
  }
  /* bod v prostoru (km) → [x, y na plátně, hloubka ve světelných vteřinách] */
  function promitni(c, x, y, z) {
    const X = x - S.camPos[0],
      Y = y - S.camPos[1],
      Z = z - S.camPos[2],
      { fwd: f, right: r, up: u, F } = c,
      h = X * f.x + Y * f.y + Z * f.z;
    return [X * r.x + Y * r.y + Z * r.z, X * u.x + Y * u.y + Z * u.z, h, F];
  }
  const plocha = ([x, y, h, F]) => [R.W / 2 + (x / h) * F, R.H / 2 - (y / h) * F];

  function obruc(c, o, a) {
    const s = o.kolem * 3,
      zn = 0.02 * C_KM * (o.i === MOON ? 1 : 60),
      bliz = o.i === MOON ? 1.4 : 130,
      sila = V.sila[o.jm] || 0,
      useky = [];
    /* úseky dráhy na plátně: [x0, y0, x1, y1, blízkost]; úsek přes rovinu těsně před kamerou se v ní přesně uřízne */
    let min = null;
    for (let k = 0; k <= N; k++) {
      const q = promitni(c, P[s] + o.p[k * 3], P[s + 1] + o.p[k * 3 + 1], P[s + 2] + o.p[k * 3 + 2]);
      if (min && (min[2] > zn || q[2] > zn)) {
        let A = min,
          Z = q;
        if (A[2] < zn || Z[2] < zn) {
          const u = (zn - A[2]) / (Z[2] - A[2]),
            m = [A[0] + (Z[0] - A[0]) * u, A[1] + (Z[1] - A[1]) * u, zn, Z[3]];
          if (A[2] < zn) A = m;
          else Z = m;
        }
        const [x0, y0] = plocha(A),
          [x1, y1] = plocha(Z);
        if (Math.max(x0, x1) > -40 && Math.min(x0, x1) < R.W + 40 && Math.min(y0, y1) < R.H + 40)
          useky.push([x0, y0, x1, y1, bliz / Math.max(1e-3, (A[2] + Z[2]) / 2 / C_KM)]);
      }
      min = q;
    }
    g.strokeStyle = `rgb(${o.b})`;
    const kresli = (sirka, al) => {
      for (const [x0, y0, x1, y1, bl] of useky) {
        g.lineWidth = sirka * Math.min(3.4, 0.75 + 0.55 * bl);
        g.globalAlpha = al * Math.min(1, 0.42 + 0.3 * bl);
        g.beginPath();
        g.moveTo(x0, y0);
        g.lineTo(x1, y1);
        g.stroke();
      }
    };
    g.globalCompositeOperation = 'lighter';
    kresli(9, a * (0.012 + 0.03 * sila));
    kresli(5, a * (0.02 + 0.05 * sila));
    kresli(2.4, a * (0.05 + 0.14 * sila));
    kresli(1.05, a * (0.42 + 0.58 * sila));
    g.globalCompositeOperation = 'source-over';
    /* kde paprsek dráhu protne: bod dráhy se stejnou délkou, jakou má kamera */
    if (sila < 0.02) return;
    const ph = Math.atan2(S.camPos[2] - P[s + 2], S.camPos[0] - P[s]);
    let nej = 9,
      kn = 0;
    for (let k = 0; k <= N; k++) {
      const d = Math.abs(
        Math.atan2(
          Math.sin(Math.atan2(o.p[k * 3 + 2], o.p[k * 3]) - ph),
          Math.cos(Math.atan2(o.p[k * 3 + 2], o.p[k * 3]) - ph)
        )
      );
      if (d < nej) ((nej = d), (kn = k));
    }
    const q = promitni(c, P[s] + o.p[kn * 3], P[s + 1] + o.p[kn * 3 + 1], P[s + 2] + o.p[kn * 3 + 2]),
      tel = R.W < 700,
      dole = R.H * 0.8;
    let [x, y] = q[2] > zn ? plocha(q) : [R.W / 2, 1e9];
    x = Math.max(R.W * 0.2, Math.min(R.W * 0.62, x));
    y = Math.max(R.H * (tel ? 0.225 : 0.17), Math.min(dole, y));
    g.globalAlpha = a * sila;
    K.titul(o.jm, x + 18, y - 20, tel ? 19 : 27, '#fff3d8');
    g.globalAlpha = 1;
  }
  function jmenovka(i, jm, a, r = 9) {
    const b = S.R && S.R[i];
    if (!b || !(b.z > 0) || b.sx < 0 || b.sx > R.W || b.sy < R.H * 0.1 || b.sy > R.H * 0.9) return;
    if (b.pr > 26) return;
    const v = a * (1 - sat((b.pr - 12) / 14)),
      q = Math.max(r, b.pr + 6);
    g.globalAlpha = 0.75 * v;
    g.strokeStyle = '#ffeccc';
    g.lineWidth = 1.2;
    g.beginPath();
    g.arc(b.sx, b.sy, q, 0, 6.2832);
    g.stroke();
    g.globalAlpha = v;
    K.text(jm, b.sx + q + 8, b.sy + 1, R.W < 700 ? 13.5 : 15, '#fff2d8', 'left', 600);
    g.globalAlpha = 1;
  }

  /* Slunce z dálky oslňuje: měkká záře a krátké paprsky kolem kotouče; zblízka ustoupí skutečnému povrchu */
  function slunce(now) {
    const b = S.R && S.R[SUN];
    if (!b || !(b.z > 0) || b.sx < -200 || b.sx > R.W + 200) return;
    const a = V.a * (1 - sat((b.pr - 34) / 70)),
      m = Math.min(R.W, R.H),
      r = m * (0.13 + 0.004 * b.pr);
    if (a < 0.01) return;
    g.globalCompositeOperation = 'lighter';
    K.zar(b.sx, b.sy, r * 1.9, 'rgba(255, 176, 92, 0.34)', a);
    K.zar(b.sx, b.sy, r * 0.62, 'rgba(255, 222, 168, 0.7)', a);
    K.zar(b.sx, b.sy, b.pr + r * 0.16, 'rgba(255, 250, 236, 1)', a);
    g.save();
    g.translate(b.sx, b.sy);
    for (let k = 0; k < 6; k++) {
      const l = r * (1.1 + 0.12 * Math.sin(now / 900 + k * 2.1)) * [1, 0.4, 0.66, 0.34, 0.8, 0.45][k],
        gr = g.createLinearGradient(-l, 0, l, 0);
      gr.addColorStop(0, 'rgba(255, 214, 150, 0)');
      gr.addColorStop(0.5, 'rgba(255, 238, 206, 0.34)');
      gr.addColorStop(1, 'rgba(255, 214, 150, 0)');
      g.rotate([0.21, 0.55, 0.38, 0.62, 0.47, 0.5][k]);
      g.globalAlpha = a;
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(-l, 0);
      g.lineTo(0, -1.3);
      g.lineTo(l, 0);
      g.lineTo(0, 1.3);
      g.fill();
    }
    g.restore();
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
  }

  /* t = vteřiny světla od Země, h = kam se kamera dívá, doma = letí k Zemi, mluvi = o které dráze je řeč */
  V.krok = (now, t, h, K0, mluvi, doma) => {
    const chci = t > 0.9 && t < K0 * 0.985 ? 1 : 0,
      dt = Math.min(0.1, (now - V.minule) / 1000 || 0);
    V.minule = now;
    V.a += (chci - V.a) * (1 - Math.exp(-dt * 5));
    if (V.a < 0.01 && !chci) {
      if (V.on) cv.classList.toggle('on', (V.on = false));
      return;
    }
    if (!V.on) cv.classList.toggle('on', (V.on = true));
    const k = Math.min(window.devicePixelRatio || 1, 1.5);
    if (innerWidth !== R.W || innerHeight !== R.H) {
      R.W = innerWidth;
      R.H = innerHeight;
      cv.width = Math.round(R.W * k);
      cv.height = Math.round(R.H * k);
    }
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, R.W, R.H);
    body();
    const c0 = S.camVec(),
      c = { fwd: c0.fwd, right: c0.right, up: c0.up, F: (c0.F * R.H) / c0.H };
    slunce(now);
    for (const o of OBRUCE) {
      const cil = mluvi === o.jm ? 1 : 0;
      V.sila[o.jm] = (V.sila[o.jm] || 0) + (cil - (V.sila[o.jm] || 0)) * (1 - Math.exp(-dt * 7));
      const a = V.a * sat((t - o.od) / (o.od * 0.7)) * (1 - sat((t - o.do * 0.6) / (o.do * 0.4)));
      if (a > 0.01) obruc(c, o, a);
    }
    if (h < 0.5) {
      jmenovka(EARTH, 'Země', V.a * sat((t - 4) / 4));
      if (t < 14) jmenovka(MOON, 'Měsíc', V.a * (1 - sat((t - 8) / 6)));
    }
    if (h > 0.5 || doma) {
      jmenovka(OBRUCE[1].i, 'Venuše', V.a * sat((t - 20) / 30), 7);
      jmenovka(OBRUCE[2].i, 'Merkur', V.a * sat((t - 20) / 30), 7);
    }
  };
  V.zhasni = () => {
    V.a = 0;
    V.sila = {};
    if (V.on) cv.classList.toggle('on', (V.on = false));
  };
  return V;
}
