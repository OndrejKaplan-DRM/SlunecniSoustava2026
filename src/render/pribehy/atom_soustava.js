// Soustava 200 – P16 Kulička na Václaváku: vrstva nad skutečnou Sluneční soustavou shora (konec dílu, 3.2). Jupiter označí na
// místě, kde opravdu je (S.R), dva poměry napíše titulkovým písmem (Slunce : dráha Neptunu = 1 392 700 km : 30,07 AU · 2 = 1 : 6 500,
// jádro : atom vodíku = 1 : 63 000, CODATA 2018) a na otázku „Kde tedy je?“ dráhy zhasne a nechá místo nich vyrůst elektronový
// oblak: elektron nemá dráhu, jen místa, kde ho můžeš zastihnout. Fáze: bod, slunce, jadro, oblak.
import { sat, kit, rng, TAU } from './bunka_kresba.js';
import { kresliOblak } from './oblak.js';
import { B, SUN } from '../../core/sim.js';

const FAZE = ['bod', 'slunce', 'jadro', 'oblak'];
const POMERY = [
  ['Slunce a dráha Neptunu', '1 : 6 500'],
  ['jádro a atom vodíku', '1 : 63 000'],
];

export function createSoustava(S) {
  const cv = document.createElement('canvas');
  cv.id = 'at-ov';
  cv.className = 'pb';
  cv.style.cssText = 'inset: 0; width: 100vw; height: 100vh; z-index: 7;';
  document.body.appendChild(cv);
  const g = cv.getContext('2d'),
    R = { W: 0, H: 0 },
    K = kit(g, R),
    JUP = B.findIndex((b) => b.id === 'jupiter'),
    NEP = B.findIndex((b) => b.id === 'neptune'),
    nah = rng(77);
  /* tečky oblaku: místo podle hustoty stavu 1s (podíl a₀) a okamžik, kdy blikne */
  const TECKY = Array.from({ length: 260 }, () => {
    let r;
    do r = nah() * 4;
    while (nah() > 1.85 * r * r * Math.exp(-2 * r));
    const f = nah() * TAU,
      z = nah() * 2 - 1;
    return [r * Math.sqrt(1 - z * z) * Math.cos(f), r * Math.sqrt(1 - z * z) * Math.sin(f), nah() * 6];
  });
  const V = { on: false, t: [0, 0, 0, 0], x: -1, y: -1 };
  /* f = fáze; dřívější fáze platí taky (skok na kapitolu ukáže konečný stav) */
  V.zapni = (f, rychle) => {
    const k = FAZE.indexOf(f),
      now = performance.now();
    V.on = k >= 0;
    V.t = V.t.map((t, i) => (i > k ? 0 : t || (rychle ? now - 9000 : now)));
    V.x = -1;
    cv.classList.toggle('on', V.on);
  };
  V.krok = (now) => {
    if (!V.on) return;
    const k = Math.min(window.devicePixelRatio || 1, 1.25);
    if (innerWidth !== R.W || innerHeight !== R.H) {
      R.W = innerWidth;
      R.H = innerHeight;
      cv.width = Math.round(R.W * k);
      cv.height = Math.round(R.H * k);
      V.x = -1;
    }
    const [a, p1, p2, ob] = V.t.map((t, i) => (t ? sat((now - t - (i ? 250 : 700)) / (i === 3 ? 2600 : 900)) : 0)),
      j = S.R && S.R[JUP],
      s = S.R && S.R[SUN],
      n = S.R && S.R[NEP],
      vidi = j && j.z > 0 && j.sx > 0 && j.sx < R.W && j.sy > R.H * 0.09 && j.sy < R.H * 0.91;
    /* v klidu se nekreslí znovu; oblak žije pořád */
    const klid = a >= 1 && (!V.t[1] || p1 >= 1) && (!V.t[2] || p2 >= 1) && !V.t[3];
    if (klid && vidi && Math.abs(j.sx - V.x) < 0.4 && Math.abs(j.sy - V.y) < 0.4) return;
    if (vidi && klid) ((V.x = j.sx), (V.y = j.sy));
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, R.W, R.H);
    const zhas = 1 - sat(ob * 1.8);
    if (ob > 0 && s && n) {
      const rn = Math.hypot(n.sx - s.sx, n.sy - s.sy),
        t = now / 1000,
        u = ob * ob * (3 - 2 * ob),
        /* celý atom se vejde do obrazu; dráhy při tom ustoupí do tmy */
        a0 = Math.min(rn / 1.9, R.H * 0.155, R.W * 0.2) * (1.5 - 0.5 * u);
      g.fillStyle = `rgba(1, 3, 9, ${(0.92 * u).toFixed(3)})`;
      g.fillRect(0, 0, R.W, R.H);
      kresliOblak(g, 'modry', s.sx, s.sy, a0, t, u * 0.8);
      g.globalCompositeOperation = 'lighter';
      for (const [x, y, z] of TECKY) {
        const v = (t + z) % 6;
        if (v < 0.9)
          K.zar(s.sx + x * a0, s.sy + y * a0, 9, 'rgba(205, 224, 255, 1)', u * Math.sin((v / 0.9) * Math.PI));
      }
      K.zar(s.sx, s.sy, 14, 'rgba(255, 150, 80, 0.9)', u);
      g.globalCompositeOperation = 'source-over';
      K.kruh(s.sx, s.sy, 1.6, '#fff3dc');
    }
    if (vidi && zhas > 0) {
      K.zar(j.sx, j.sy, 11, 'rgba(255, 238, 205, 0.6)', a * zhas);
      g.globalAlpha = a * zhas;
      K.kruh(j.sx, j.sy, 2.3, '#fff6e4');
      K.text('Jupiter', j.sx + 13, j.sy + 1, 15, '#fff2d8', 'left', 600);
      g.globalAlpha = 1;
    }
    /* poměry: na počítači vlevo pod sebou, na telefonu dole vedle sebe */
    const uzky = R.W < 700;
    [p1, p2].forEach((p, i) => {
      if (p <= 0 || zhas <= 0) return;
      const e = p * p * (3 - 2 * p),
        x = uzky ? R.W * (i ? 0.75 : 0.26) : R.W * 0.075,
        y = (uzky ? R.H * 0.835 : R.H * (i ? 0.56 : 0.4)) + (1 - e) * 14,
        zar = uzky ? 'center' : 'left',
        vel = uzky ? Math.min(25, R.W * 0.064) : Math.max(30, Math.min(56, R.W * 0.031));
      g.globalAlpha = e * zhas;
      K.text(POMERY[i][0], x, y - vel * 0.92, uzky ? 12.5 : Math.max(14, vel * 0.42), '#d5deee', zar, 500);
      K.titul(POMERY[i][1], x, y, vel, '#fff6e2', zar);
      g.globalAlpha = 1;
    });
  };
  return V;
}
