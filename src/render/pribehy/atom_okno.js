// Soustava 200 – P16 Kulička na Václaváku: zimní okno s Jupiterem a dlaň na skle (F-ATO-06, 3.2). Totéž okno jako v P02: skutečné
// panorama zasněženého údolí s nočním světlem (tools/ilustrace/noc.py) a obloha spočítaná pro Český ráj 15. 2. 2027 ve 21:00
// světového času. JPL Horizons: Jupiter azimut 136,8°, výška 48,1°, jasnost −2,6, 653 milionů km daleko; Měsíc (osvětlený
// ze 67 %) stojí 51° nad západojihozápadem za tvými zády a svítí na sníh. Dlaň kreslí atom_ruka.js (sken skutečné ruky); lupa
// na dlani ukazuje zrnko ze všech jader ruky vedle bakterie.
import { dio } from './dio.js';
import { createPanorama } from './panorama.js';
import { createRuka } from './atom_ruka.js';
import { obr } from './obrazky.js';
import { TAU, hl, sat, mix, dobeh } from './bunka_kresba.js';

const DEG = Math.PI / 180,
  JUPITER = [136.8, 48.1];
let P = null;
const pano = () =>
  P ||
  (P = createPanorama({
    obraz: 'pano_noc',
    horni: 62,
    posun: -140,
    jd: 2461452.375,
    sirka: 50.52,
    delka: 15.22,
    vesnice: 205,
  }));
export function uklidOknoAtom() {
  if (P) P.konec();
  P = null;
}

export function createOknoAtom(K) {
  const D = dio(K),
    g = K.g,
    ruka = createRuka(),
    kam = { az: 118, el: 13 };
  const st = { tZr: 0, tJ: performance.now(), od: '', zrnko: false };
  const dob = dobeh();
  /* kde je dlaň: vlevo pod Jupiterem, prsty nahoru, zápěstí za dolním okrajem */
  const geo = () =>
    D.tel
      ? { x: D.W * 0.36, y: D.H * 0.62, s: D.W * 0.31 }
      : { x: D.W * 0.29, y: D.H * 0.66, s: Math.min(D.H * 0.3, D.W * 0.21) };
  function jupiter(t, f, tf) {
    const p = pano().bod(...JUPITER);
    if (!p) return;
    const [x, y] = p,
      j = 1 + 0.07 * Math.sin(t * 5.1) * Math.sin(t * 2.3);
    g.save();
    g.globalCompositeOperation = 'lighter';
    D.svit(x, y, 54, '255,226,176', 0.3 * j);
    D.svit(x, y, 17, '255,238,206', 0.85 * j);
    D.svit(x, y, 6, '255,252,242', 1);
    /* čtyři jemné paprsky, jak je dělá oko */
    for (const [dx, dy, l] of [
      [1, 0, 26],
      [0, 1, 21],
    ]) {
      const q = g.createLinearGradient(x - dx * l, y - dy * l, x + dx * l, y + dy * l);
      q.addColorStop(0, 'rgba(255,236,200,0)');
      q.addColorStop(0.5, `rgba(255,244,220,${0.5 * j})`);
      q.addColorStop(1, 'rgba(255,236,200,0)');
      g.strokeStyle = q;
      g.lineWidth = 1.1;
      g.beginPath();
      g.moveTo(x - dx * l, y - dy * l);
      g.lineTo(x + dx * l, y + dy * l);
      g.stroke();
    }
    g.restore();
    /* jméno a vzdálenost, dokud o Jupiteru příběh mluví */
    const a =
      f === 'jupiter'
        ? hl(sat((tf - 1.4) / 0.9))
        : f === 'dal'
          ? 1
          : 1 - hl(sat(tf / 1.2)) * (st.od === 'dal' || st.od === 'jupiter' ? 1 : 0);
    if (a <= 0.01 || (f !== 'jupiter' && f !== 'dal' && st.od !== 'dal' && st.od !== 'jupiter')) return;
    D.titul('Jupiter', x + 20, y + 6, D.tel ? 19 : 25, { a });
    const b = f === 'dal' ? hl(sat((tf - 0.5) / 0.8)) : f === 'jupiter' ? 0 : a;
    if (b > 0.01 && (f === 'dal' || st.od === 'dal'))
      D.napis('653 milionů kilometrů', x + 21, y + (D.tel ? 24 : 30), D.tel ? 13 : 16, { a: b, barva: '#ffe2b0' });
  }
  /* lupa na dlani: zrnko ze všech jader ruky (hrana 1,2 µm) vedle bakterie (asi 2 × 0,8 µm); obrázek je široký 4,9 µm */
  function zrnko(tf, { x, y, s }) {
    const u = hl(sat(tf / 0.9)),
      siroky = !D.tel,
      r0 = Math.min(D.W, D.H) * (siroky ? 0.21 : 0.29),
      r = r0 * (0.6 + 0.4 * u),
      cx = siroky ? D.W * 0.62 : D.W * 0.41,
      cy = siroky ? D.H * 0.4 : D.H * 0.335,
      bx = x + 0.05 * s,
      by = y + 0.02 * s,
      im = obr('p16_bakterie');
    /* dvě tečny od místa na dlani k lupě */
    const f = Math.atan2(by - cy, bx - cx),
      d = Math.hypot(bx - cx, by - cy),
      q = Math.acos(Math.min(1, r / d)),
      gr = g.createLinearGradient(bx, by, cx, cy);
    gr.addColorStop(0, 'rgba(255, 226, 170, 0.5)');
    gr.addColorStop(1, 'rgba(255, 226, 170, 0.04)');
    g.globalAlpha = u;
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(bx, by);
    g.lineTo(cx + Math.cos(f + q) * r, cy + Math.sin(f + q) * r);
    g.arc(cx, cy, r, f + q, f - q, true);
    g.closePath();
    g.fill();
    K.zar(bx, by, 16, 'rgba(255, 220, 160, 0.9)', u);
    K.kruh(bx, by, 2.6, 'rgba(255, 246, 224, 1)');
    g.globalAlpha = u;
    g.save();
    g.beginPath();
    g.arc(cx, cy, r, 0, TAU);
    g.fillStyle = '#060a14';
    g.fill();
    g.clip();
    const w = r * 2.04,
      m = w / 4.91; /* bodů na mikrometr */
    if (im) g.drawImage(im, cx - w / 2, cy - w / 2, w, w);
    const vg = g.createRadialGradient(cx, cy, r * 0.62, cx, cy, r);
    vg.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vg.addColorStop(1, 'rgba(0, 0, 0, 0.62)');
    g.fillStyle = vg;
    g.fillRect(cx - r, cy - r, r * 2, r * 2);
    g.restore();
    /* mosazný kroužek lupy */
    const mg = g.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    mg.addColorStop(0, '#ffe9b8');
    mg.addColorStop(0.4, '#b3823c');
    mg.addColorStop(0.7, '#6d4a1e');
    mg.addColorStop(1, '#e7bf74');
    g.strokeStyle = mg;
    g.lineWidth = Math.max(4, r * 0.035);
    g.beginPath();
    g.arc(cx, cy, r, 0, TAU);
    g.stroke();
    /* měřítko 1 µm */
    g.strokeStyle = 'rgba(255, 246, 226, 0.95)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(cx - m / 2, cy + r * 0.68);
    g.lineTo(cx + m / 2, cy + r * 0.68);
    g.stroke();
    K.text('1 µm', cx, cy + r * 0.68 + 14, 13, '#fff8e8', 'center', 600);
    K.text('zrnko z jader', cx - 0.98 * m, cy - r * 0.5, 14, '#ffe2b4', 'center', 700);
    K.text('bakterie', cx + 1.0 * m, cy - r * 0.5, 14, '#d2f7dc', 'center', 700);
    /* zvětšení proti dlani v obraze (dlaň asi 8,5 cm široká), zaokrouhlené na jednu platnou číslici, z konečné velikosti lupy */
    const zv = (((r0 * 2.04) / 4.91) * 1e6) / (s / 0.085),
      rad = Math.pow(10, Math.floor(Math.log10(zv)));
    K.textPill(
      `zvětšeno asi ${(Math.round(zv / rad) * rad).toLocaleString('cs-CZ')}×`,
      cx,
      cy + r + 20,
      13,
      '#fff8e8',
      'center',
      500
    );
    g.globalAlpha = 1;
  }
  const RUKA = { dlan: 1, hvezdy: 1, zrnko: 1 };
  let faze = '';
  return {
    faze(f, rychle) {
      st.od = faze;
      faze = f;
      if (!st.od && !rychle && f === 'jupiter') Object.assign(kam, { az: 118, el: 13 });
      else if (!st.od || rychle) Object.assign(kam, { az: D.tel ? 131 : 128, el: 25 });
      ruka.zapni(!!RUKA[f], rychle);
      ruka.hvezdy(f === 'hvezdy', rychle);
    },
    stitek: (f) => (RUKA[f] ? 'skutečná krajina i obloha, ruka je ilustrace' : 'skutečná krajina, obloha spočítaná'),
    stav: () => ({ faze, ruka: ruka.stav(), jupiter: P ? P.bod(...JUPITER) : null }),
    draw(t, f, tf) {
      const p = pano(),
        k = Math.min(window.devicePixelRatio || 1, 1.25),
        c = D.tel ? 131 : 128;
      /* pohled se od zasněžených stromů zvedne k Jupiteru a pak už jen dýchá */
      dob.krok(t);
      kam.az += (c - kam.az) * dob.podil(0.028);
      kam.el += (25 - kam.el) * dob.podil(0.028);
      p.jas = 1.55;
      p.gama = 0.93;
      p.mlecna = 0.3;
      p.hvezdy = 0.85;
      p.kam.az = (kam.az + 0.25 * Math.sin(t * 0.17) - (K.R.mx || 0) * 1.1) * DEG;
      p.kam.el = (kam.el + 0.16 * Math.sin(t * 0.23) - (K.R.my || 0) * 0.6) * DEG;
      p.kam.fov = (D.tel ? 66 : mix(66, 70, sat(t / 6))) * DEG;
      const im = p.kresli(D.W, D.H, t, k);
      if (im) g.drawImage(im, 0, 0, D.W, D.H);
      jupiter(t, f, tf);
      if (RUKA[f]) {
        const G = geo();
        ruka.kresli(g, performance.now(), G.x, G.y, G.s);
        if (f === 'zrnko') zrnko(tf, G);
      }
      D.vineta(0.35);
    },
  };
}
