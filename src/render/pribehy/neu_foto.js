// Soustava 200 – P02 Slunce o půlnoci (3.2): snímek Slunce složený z neutrin (F-NEU-05). Tečky jsou spočítané: 22 neutrin ze
// Slunce za den (Super-Kamiokande IV), jen v noci (51,7 % doby), směr každého rozmazaný Gaussem 20° (rozlišení asi 25°
// u elektronu 10 MeV plus úhel rozptylu); falešné tečky (radioaktivita, kosmické záření) rovnoměrně, na dvě pravé jedna – odhad.
// Kreslí se do skrytého plátna a přibývají; kde jich je víc, tam se měkká světla sčítají do žáru. K tomu papírová fotografie.
import { TAU, rng, ohlas } from './bunka_kresba.js';
import { TITUL } from './dio.js';

export const ZA_DEN = 65443 / 2970 /* SK-IV: neutrin ze Slunce za den */,
  NOC = 1536 / 2970 /* podíl doby, kdy je v Kamioce Slunce pod obzorem (živá doba noc / celkem, SK-IV) */,
  ZA_NOC = ZA_DEN * NOC,
  OCEK = 5.25 / 2.336 /* kolikrát víc teček mělo být (SNO: všechny druhy / Super-K) */,
  MAX_NOCI = 500,
  POLE = 60; /* snímek ±60° kolem Slunce */
const SIG = 20 /* rozmazání směru, ° */,
  FAL = 0.5; /* falešných teček na jednu pravou v poli snímku (odhad) */

/* body snímku (podíl strany od středu): pravé (Gauss) a falešné (rovnoměrně) – spočítané jednou */
let BODY = null;
export function body() {
  if (BODY) return BODY;
  let s = 20271221;
  const r = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296,
    g = () => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(TAU * r()),
    n = Math.ceil(MAX_NOCI * ZA_NOC * OCEK),
    nf = Math.ceil(MAX_NOCI * ZA_NOC * FAL),
    P = new Float32Array(n * 2),
    F = new Float32Array(nf * 2);
  for (let k = 0; k < n; k++) {
    let x, y;
    do ((x = g() * SIG), (y = g() * SIG));
    while (Math.abs(x) > POLE || Math.abs(y) > POLE);
    P.set([0.5 + x / POLE / 2, 0.5 + y / POLE / 2], k * 2);
  }
  for (let k = 0; k < nf; k++) F.set([r(), r()], k * 2);
  return (BODY = { P, F });
}
export const pocty = (noci, nasob = 1) => {
  const B = body();
  return [
    Math.min(B.P.length / 2, Math.floor(noci * ZA_NOC * nasob)),
    Math.min(B.F.length / 2, Math.floor(noci * ZA_NOC * FAL)),
  ];
};

const bod = (r, barva, st) => {
  const c = document.createElement('canvas');
  c.width = c.height = r * 2;
  const q = c.getContext('2d'),
    gr = q.createRadialGradient(r, r, 0, r, r, r);
  for (let i = 0; i <= 8; i++) gr.addColorStop(i / 8, `rgba(${barva},${(st(i / 8) * (1 - (i / 8) ** 3)).toFixed(4)})`);
  q.fillStyle = gr;
  q.fillRect(0, 0, 2 * r, 2 * r);
  return c;
};

/* snímek jako plátno vel × vel; nastav(noci, násobek) přidá jen nové tečky */
export function createSnimek(vel = 560) {
  const c = document.createElement('canvas');
  c.width = c.height = vel;
  const q = c.getContext('2d', { willReadFrequently: false }),
    zar = bod(Math.round(vel * 0.032), '255,120,38', (u) => 0.066 * Math.exp(-u * u * 3.2)),
    jadro = bod(3, '255,226,176', (u) => 0.85 * Math.exp(-u * u * 2.4)),
    N = { c, p: 0, f: 0 };
  const cisty = () => {
    q.globalCompositeOperation = 'source-over';
    q.fillStyle = '#05060b';
    q.fillRect(0, 0, vel, vel);
    N.p = N.f = 0;
  };
  cisty();
  N.nastav = (noci, nasob = 1) => {
    const [p, f] = pocty(noci, nasob),
      B = body();
    if (p < N.p || f < N.f) cisty();
    if (p === N.p && f === N.f) return p + f;
    q.globalCompositeOperation = 'lighter';
    const kresli = (A, a, b) => {
      for (let k = a; k < b; k++) {
        const x = A[k * 2] * vel,
          y = A[k * 2 + 1] * vel;
        q.drawImage(zar, x - zar.width / 2, y - zar.width / 2);
        q.drawImage(jadro, x - 3, y - 3);
      }
    };
    kresli(B.P, N.p, p);
    kresli(B.F, N.f, f);
    N.p = p;
    N.f = f;
    return p + f;
  };
  return N;
}

/* papírová fotografie (bílý rámeček, dole místo na popisek): obsah kreslí obsah(g, strana) do čtverce v levém horním rohu */
export function fotka(D, x, y, v, rot, obsah, popisek = '', a = 1) {
  if (a <= 0) return;
  const g = D.g,
    o = v * 0.055,
    s = v - 2 * o,
    h = v * 1.2;
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.globalAlpha = a;
  const st = D.plat('fotstin', 200, 230, (q) => {
    q.shadowColor = 'rgba(0,0,0,0.75)';
    q.shadowBlur = 26;
    q.shadowOffsetY = 10;
    q.fillStyle = '#000';
    q.fillRect(40, 40, 120, 144);
  });
  g.drawImage(st, -v / 2 - (40 / 120) * v, -h / 2 - (40 / 144) * h, (200 / 120) * v, (230 / 144) * h);
  g.drawImage(
    D.plat('fotpap', 300, 360, (q) => {
      const gr = q.createLinearGradient(0, 0, 300, 360);
      gr.addColorStop(0, '#fbf7ec');
      gr.addColorStop(0.6, '#f1ebdc');
      gr.addColorStop(1, '#ddd4c1');
      q.fillStyle = gr;
      q.fillRect(0, 0, 300, 360);
      const r = rng(8);
      for (let i = 0; i < 900; i++) {
        q.fillStyle = `rgba(90,70,40,${r() * 0.05})`;
        q.fillRect(r() * 300, r() * 360, 1.4, 1.4);
      }
    }),
    -v / 2,
    -h / 2,
    v,
    h
  );
  g.save();
  g.translate(-s / 2, -h / 2 + o);
  g.beginPath();
  g.rect(0, 0, s, s);
  g.clip();
  g.fillStyle = '#05060a';
  g.fillRect(0, 0, s, s);
  obsah(g, s);
  /* lesk papíru */
  const gl = g.createLinearGradient(0, 0, s, s);
  gl.addColorStop(0, 'rgba(255,255,255,0.13)');
  gl.addColorStop(0.32, 'rgba(255,255,255,0.03)');
  gl.addColorStop(0.36, 'rgba(255,255,255,0)');
  g.fillStyle = gl;
  g.fillRect(0, 0, s, s);
  g.strokeStyle = 'rgba(0,0,0,0.35)';
  g.lineWidth = 1.2;
  g.strokeRect(0, 0, s, s);
  g.restore();
  if (popisek) {
    const R = popisek.split('|'),
      f0 = v * (R.length > 1 ? 0.075 : 0.082);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    R.forEach((t, i) => {
      const f = i ? f0 * 0.62 : f0;
      g.fillStyle = i ? '#6d5f49' : '#2a2116';
      g.font = `560 ${f}px ${TITUL}`;
      const w = g.measureText(t).width,
        z = Math.min(1, (v * 0.92) / w);
      g.save();
      g.translate(0, h / 2 - v * (R.length > 1 ? 0.152 - i * 0.075 : 0.118));
      g.scale(z, z);
      g.fillText(t, 0, 0);
      ohlas(g, t, 0, 0, g.globalAlpha, 1);
      g.restore();
    });
    g.textAlign = 'left';
    g.textBaseline = 'alphabetic';
  }
  g.restore();
}
