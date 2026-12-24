// P16, háček na konci kapitoly o kostce cukru: otáčející se neutronová hvězda (pulsar). Všechno se počítá v prostoru a promítá:
// siločáry dipólu r = L·sin²θ, osa pole skloněná k ose otáčení o 38°, dva svazky, které jako maják míjejí diváka, a horké skvrny
// na pólech. Skvrny jsou vidět i kousek za okrajem kotouče: světlo ohýbá gravitace hvězdy (přibližný vzorec Beloborodov 2002 pro
// 1,4 hmotnosti Slunce a poloměr 12 km). Barvy a jas svazků jsou ilustrace, skutečný svazek je vidět, jen když míří na nás.
import { TAU, rng, sat, hl } from './bunka_kresba.js';

const U = 4.135 / 12 /* Schwarzschildův poloměr ku poloměru hvězdy */,
  SKLON = 0.66 /* osa pole proti ose otáčení, 38° */,
  POHLED = 1.12 /* osa otáčení proti směru k divákovi, 64° */,
  NAKLON = -0.34 /* pootočení celého obrazu */,
  CARY = [];
for (const [L, n] of [
  [1.75, 9],
  [2.6, 11],
  [4, 12],
  [6.4, 10],
])
  for (let k = 0; k < n; k++) CARY.push([L, ((k + (L % 1)) / n) * TAU]);
const JISKRY = (() => {
  const r = rng(1967);
  return Array.from({ length: 90 }, () => [r(), r() * TAU, Math.sqrt(r()), r(), r() < 0.5 ? -1 : 1]);
})();

const nas = (a, k, b, l) => [a[0] * k + b[0] * l, a[1] * k + b[1] * l, a[2] * k + b[2] * l],
  skal = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  vek = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  jedn = (a) => nas(a, 1 / Math.hypot(...a), a, 0);
/* osy: x doprava, y nahoru, z k divákovi */
const OTAC = [Math.sin(POHLED) * Math.sin(NAKLON), Math.sin(POHLED) * Math.cos(NAKLON), Math.cos(POHLED)],
  E1 = jedn(vek(OTAC, [0, 0, 1])),
  E2 = vek(OTAC, E1);

/* cx, cy, R = střed a poloměr hvězdy; D = délka, kam až svazky svítí; kreslí se přičítáním na tmavé pozadí */
export function pulsar(K, cx, cy, R, D, now, a) {
  const g = K.g,
    f = now / 540,
    m = nas(OTAC, Math.cos(SKLON), nas(E1, Math.cos(f), E2, Math.sin(f)), Math.sin(SKLON)),
    p = jedn(nas(OTAC, 1, m, -skal(OTAC, m))),
    q = vek(m, p),
    X = (v) => cx + v[0] * R,
    Y = (v) => cy - v[1] * R;
  g.save();
  g.globalCompositeOperation = 'lighter';
  /* záře okolí */
  K.zar(cx, cy, R * 7, 'rgba(52, 92, 200, 0.42)', a);
  g.globalCompositeOperation = 'lighter';

  const svazek = (s) => {
    const d = nas(m, s, m, 0),
      b = Math.hypot(d[0], d[1]),
      fi = Math.atan2(-d[1], d[0]),
      /* delší cesta svazkem = víc světla; k divákovi míří jasněji než od něj */
      sila = (0.34 + 0.66 * sat((d[2] + 0.75) / 1.6) ** 2) * Math.min(1.5, 0.75 / Math.max(0.35, b)),
      dl = D * (0.25 + 0.75 * b);
    g.save();
    g.translate(cx, cy);
    g.rotate(fi);
    /* začíná plynule na horké skvrně, jinak je na kotouči vidět rovná hrana */
    const x0 = R * 0.86 * b,
      gr = g.createLinearGradient(x0, 0, dl, 0);
    gr.addColorStop(0, 'rgba(180, 210, 255, 0)');
    gr.addColorStop(Math.min(0.09, (R * 0.3) / dl), 'rgba(206, 226, 255, 0.95)');
    gr.addColorStop(0.12, 'rgba(150, 190, 255, 0.6)');
    gr.addColorStop(0.36, 'rgba(104, 150, 255, 0.24)');
    gr.addColorStop(1, 'rgba(70, 110, 240, 0)');
    g.fillStyle = gr;
    /* měkký kužel: vrstvy různé šířky dají dohromady plynulý úbytek ke krajům */
    for (let j = 1; j <= 14; j++) {
      const w = Math.tan(0.013 * j + 0.0009 * j * j) * (1 / Math.max(0.45, b));
      g.globalAlpha = a * sila * 0.115 * Math.exp(-((j / 8.5) ** 2));
      g.beginPath();
      g.moveTo(x0, -R * 0.045 * j ** 0.6);
      g.lineTo(dl, -w * dl);
      g.lineTo(dl, w * dl);
      g.lineTo(x0, R * 0.045 * j ** 0.6);
      g.fill();
    }
    g.restore();
    /* částice, které podél osy odlétají */
    g.fillStyle = '#d6e6ff';
    for (const [u0, fj, w, r2, sj] of JISKRY) {
      if (sj !== s) continue;
      const u = (u0 + now / 2600) % 1,
        r = 1.05 + u * u * 9,
        o = 0.09 * w * r,
        v = nas(nas(d, r, p, o * Math.cos(fj)), 1, q, o * Math.sin(fj));
      if (v[2] < 0 && v[0] * v[0] + v[1] * v[1] < 1) continue;
      g.globalAlpha = a * Math.sin(Math.PI * Math.min(1, u * 1.25)) * (0.25 + 0.6 * r2) * (0.5 + 0.5 * sila);
      const vel = 1 + r2 * 1.1;
      g.fillRect(X(v) - vel / 2, Y(v) - vel / 2, vel, vel);
    }
  };
  /* siločáry: zadní polovina před hvězdou slabší, přední po hvězdě */
  const silocary = (vpredu) => {
    const barva = g.createRadialGradient(cx, cy, R, cx, cy, R * 6.2);
    barva.addColorStop(0, 'rgba(176, 208, 255, 1)');
    barva.addColorStop(0.3, 'rgba(122, 160, 255, 0.78)');
    barva.addColorStop(0.7, 'rgba(120, 118, 240, 0.4)');
    barva.addColorStop(1, 'rgba(110, 90, 220, 0)');
    g.strokeStyle = barva;
    g.lineJoin = 'round';
    const cesta = new Path2D();
    for (const [L, fk] of CARY) {
      const c = Math.cos(fk),
        s = Math.sin(fk),
        t0 = Math.asin(Math.sqrt(1 / L));
      let kreslim = false,
        minuly = null;
      for (let i = 0; i <= 44; i++) {
        const th = t0 + (i / 44) * (Math.PI - 2 * t0),
          r = L * Math.sin(th) ** 2,
          v = nas(nas(m, r * Math.cos(th), p, r * Math.sin(th) * c), 1, q, r * Math.sin(th) * s),
          skryty = v[2] < 0 && v[0] * v[0] + v[1] * v[1] < 0.985;
        if (v[2] >= 0 !== vpredu || skryty) {
          /* dotáhnout až k místu, kde čára přechází dozadu (jinak by v ní zůstala mezera) */
          if (kreslim && !skryty) cesta.lineTo(X(v), Y(v));
          kreslim = false;
          minuly = skryty ? null : v;
          continue;
        }
        if (!kreslim) minuly ? cesta.moveTo(X(minuly), Y(minuly)) : cesta.moveTo(X(v), Y(v));
        cesta.lineTo(X(v), Y(v));
        kreslim = true;
      }
    }
    for (const [w, al] of [
      [R * 0.075, 0.07],
      [R * 0.028, 0.13],
      [Math.max(0.8, R * 0.01), 0.5],
    ]) {
      g.lineWidth = w;
      g.globalAlpha = a * al * (vpredu ? 1 : 0.5);
      g.stroke(cesta);
    }
  };
  const vzadu = m[2] > 0 ? -1 : 1;
  svazek(vzadu);
  silocary(false);

  K.zar(cx, cy, R * 2.1, 'rgba(150, 188, 255, 0.95)', a);
  /* hvězda: zadní vrstvy zakryje, vlastní světlo má u okraje modřejší */
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = a;
  const te = g.createRadialGradient(cx - R * 0.12, cy - R * 0.14, R * 0.05, cx, cy, R);
  te.addColorStop(0, '#8fb2fb');
  te.addColorStop(0.5, '#7ba2f7');
  te.addColorStop(0.84, '#5a84ea');
  te.addColorStop(1, '#3a5fc8');
  K.kruh(cx, cy, R, te);
  g.save();
  g.beginPath();
  g.arc(cx, cy, R, 0, TAU);
  g.clip();
  g.globalCompositeOperation = 'lighter';
  for (const s of [-1, 1]) {
    const cp = s * m[2],
      ca = 1 - (1 - cp) * (1 - U);
    if (ca <= 0.01) continue;
    const sa = Math.sqrt(1 - ca * ca),
      b = Math.hypot(m[0], m[1]) || 1,
      x = cx + ((s * m[0]) / b) * sa * R,
      y = cy - ((s * m[1]) / b) * sa * R;
    g.save();
    g.translate(x, y);
    g.rotate(Math.atan2(-s * m[1], s * m[0]));
    g.scale(Math.max(0.12, ca), 1);
    K.zar(0, 0, R * 0.66, 'rgba(140, 180, 255, 0.7)', a);
    g.globalCompositeOperation = 'lighter';
    K.zar(0, 0, R * 0.3, 'rgba(255, 255, 255, 1)', a);
    K.kruh(0, 0, R * 0.1, '#ffffff');
    g.restore();
  }
  g.restore();
  g.globalCompositeOperation = 'lighter';
  /* tenká záře na okraji a měkký závoj kolem */
  g.globalAlpha = a * 0.75;
  g.lineWidth = Math.max(1, R * 0.018);
  g.strokeStyle = '#dbe8ff';
  g.beginPath();
  g.arc(cx, cy, R, 0, TAU);
  g.stroke();
  silocary(true);
  svazek(-vzadu);
  /* svazek míjí diváka: záblesk majáku */
  const zab = hl(sat((Math.abs(m[2]) - 0.72) / 0.2)),
    s = m[2] > 0 ? 1 : -1;
  if (zab > 0.01) {
    const x = cx + s * m[0] * R,
      y = cy - s * m[1] * R;
    K.zar(x, y, R * 3.4, 'rgba(170, 200, 255, 0.7)', a * zab * 0.7);
    K.zar(x, y, R * 0.62, 'rgba(255, 255, 255, 1)', a * zab);
  }
  g.restore();
  g.globalAlpha = 1;
}
