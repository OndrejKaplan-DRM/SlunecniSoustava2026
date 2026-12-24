// Soustava 200 – P02 Slunce o půlnoci (3.2): zimní okno o půlnoci (F-NEU-01). Skutečné panorama zasněženého údolí s nočním
// světlem (tools/ilustrace/noc.py) a obloha spočítaná pro Český ráj 21. 12. 2027 ve 22:57 světového času: v okně je Orion a
// Sirius, Slunce stojí 62,9° pod obzorem na severu (JPL Horizons). Posluchač se rozhlíží hledáčkem a namíří ho i skrz podlahu;
// odtud ze Slunce stoupají neutrina a projdou podlahou, fotoaparátem i střechou.
import { dio } from './dio.js';
import { createPanorama } from './panorama.js';
import { createSnimek, fotka } from './neu_foto.js';
import { hl, sat, mix, rng, dobeh } from './bunka_kresba.js';

const DEG = Math.PI / 180;
export const SLUNCE = { az: 359.9, el: -62.9 };
/* panorama drží mezi scénami celého dílu */
let P = null,
  S0 = null;
const pano = () =>
  P ||
  (P = createPanorama({
    obraz: 'pano_noc',
    horni: 62,
    posun: -140,
    jd: 2461761.4563,
    sirka: 50.52,
    delka: 15.22,
    vesnice: 205,
  }));
export const hotovySnimek = () => {
  if (!S0) (S0 = createSnimek(560)).nastav(500);
  return S0.c;
};
export function uklidOkno() {
  if (P) P.konec();
  P = S0 = null;
}
/* směr letu neutrin: od Slunce pod obzorem nahoru */
const LET = [
  -Math.sin(SLUNCE.az * DEG) * Math.cos(SLUNCE.el * DEG),
  -Math.cos(SLUNCE.az * DEG) * Math.cos(SLUNCE.el * DEG),
  -Math.sin(SLUNCE.el * DEG),
];
const VYS = 1.55; /* oko nad sněhem, m */
/* pohledy: [azimut, výška, svislé zorné pole] */
const POHLED = {
  noc: [200, 19, 60],
  foto: [200, 19, 60],
  hledej: [200, 19, 60],
  sipka: [203, 6, 62],
  dolu: [SLUNCE.az, SLUNCE.el, 60],
  cvak: [SLUNCE.az, SLUNCE.el, 60],
  cerny: [SLUNCE.az, SLUNCE.el, 60],
  neutrino: [330, -30, 64],
  proud: [212, 8, 70],
  skrz: [205, 6, 66],
  hotovy: [203, 14, 60],
  popisek: [203, 14, 60],
  nocden: [203, 14, 60],
  svit: [206, 10, 68],
  konec: [196, 26, 58],
};

export function createOknoNoc(K) {
  const D = dio(K),
    st = { od: null, t0: 0, volno: false, sum: 0, kam: null };
  const letici = (() => {
    const r = rng(12);
    return Array.from({ length: 420 }, () => {
      const f = r() * 6.283,
        d = 1.6 + 26 * r() ** 1.5;
      return { x: Math.cos(f) * d, y: Math.sin(f) * d, f: r(), v: 0.8 + 0.5 * r(), j: 0.35 + 0.65 * r() };
    });
  })();
  /* jedna stopa: úsečka délky d kolem bodu [x, y, z] ve směru letu */
  function stopa(x, y, z, d, a, sila) {
    const g = D.g,
      A = P.bod3([x - LET[0] * d, y - LET[1] * d, z - LET[2] * d]),
      B = P.bod3([x, y, z]);
    if (A[2] < 0.3 || B[2] < 0.3 || a <= 0.004) return;
    if (Math.max(A[0], B[0]) < 0 || Math.min(A[0], B[0]) > D.W) return;
    const w = Math.max(0.7, Math.min(7, (sila * 9) / B[2])),
      gr = g.createLinearGradient(A[0], A[1], B[0], B[1]);
    gr.addColorStop(0, 'rgba(120,190,255,0)');
    gr.addColorStop(0.75, `rgba(150,208,255,${(0.55 * a).toFixed(3)})`);
    gr.addColorStop(1, `rgba(236,248,255,${a.toFixed(3)})`);
    g.strokeStyle = gr;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(A[0], A[1]);
    g.lineTo(B[0], B[1]);
    g.stroke();
    D.svit(B[0], B[1], 3 + w * 3.2, '190,226,255', a * 0.9);
  }
  /* proud: kolik (0–1), pod zemí jsou stopy slabší, ale nic je nezastaví */
  function proud(t, kolik) {
    const g = D.g,
      n = Math.round(letici.length * kolik * (D.tel ? 0.7 : 1));
    g.globalCompositeOperation = 'lighter';
    g.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const q = letici[i],
        u = (q.f + t * 0.36 * q.v) % 1,
        s = mix(-9, 15, u),
        z = s * LET[2] - VYS,
        kraj = sat(u / 0.12) * sat((1 - u) / 0.2);
      stopa(q.x + LET[0] * s, q.y + LET[1] * s, z, 1.5, kraj * q.j * (z < -VYS ? 0.34 : 0.95), 1);
    }
    g.globalCompositeOperation = 'source-over';
  }
  function jedno(t, x, y, za) {
    const s = mix(-8, 26, sat(t / za)),
      g = D.g;
    if (t < 0 || t > za) return;
    g.globalCompositeOperation = 'lighter';
    g.lineCap = 'round';
    stopa(x + LET[0] * s, y + LET[1] * s, s * LET[2] - VYS, 5.5, 1, 2.4);
    g.globalCompositeOperation = 'source-over';
  }
  const kam = { az: 206, el: 6, fov: 54 };
  const dob = dobeh();
  return {
    faze(f, rychle) {
      const c = POHLED[f] || POHLED.noc;
      st.volno = f === 'hledej' || f === 'dolu';
      st.sum = 0;
      if (st.od === null && !rychle && f === 'noc') Object.assign(kam, { az: 208, el: 5, fov: 50 });
      else if (st.od === null || rychle) Object.assign(kam, { az: c[0], el: c[1], fov: c[2] });
      let da = (((c[0] - kam.az) % 360) + 540) % 360;
      st.kam = { a0: kam.az, da: da - 180, e0: kam.el, e1: c[1], f0: kam.fov, f1: c[2] };
      st.t0 = performance.now();
      st.za = { noc: 9000, dolu: 1e9, hledej: 1e9, cvak: 900, neutrino: 2600, proud: 4200 }[f] || 2600;
      if (f === 'hledej' || f === 'dolu') st.kam = null;
      st.od = f;
    },
    volna: () => st.volno,
    /* tah myší nebo prstem otáčí hledáčkem */
    klik(e) {
      st.tah = [e.clientX, e.clientY];
      const pohyb = (q) => {
          if (!st.tah) return;
          const m = kam.fov / D.H,
            da = -(q.clientX - st.tah[0]) * m * 1.25,
            de = (q.clientY - st.tah[1]) * m * 1.25;
          st.tah = [q.clientX, q.clientY];
          st.kam = null;
          st.rucne = performance.now();
          kam.az = (kam.az + da + 360) % 360;
          kam.el = Math.max(-80, Math.min(75, kam.el + de));
          st.sum += Math.abs(da) + Math.abs(de);
        },
        konec = () => {
          st.tah = null;
          window.removeEventListener('pointermove', pohyb);
          window.removeEventListener('pointerup', konec);
          window.removeEventListener('pointercancel', konec);
        };
      window.addEventListener('pointermove', pohyb);
      window.addEventListener('pointerup', konec);
      window.addEventListener('pointercancel', konec);
      return true;
    },
    /* pro řízení příběhu: kolik stupňů už posluchač obešel, kam míří; doveď = pohled se sám stočí ke Slunci */
    stav: () => ({ sum: st.sum, el: kam.el, az: kam.az }),
    doved(za = 1700) {
      const da = (((SLUNCE.az - kam.az) % 360) + 540) % 360;
      st.kam = { a0: kam.az, da: da - 180, e0: kam.el, e1: SLUNCE.el, f0: kam.fov, f1: 60 };
      st.t0 = performance.now();
      st.za = za;
    },
    draw(t, f, tf) {
      const p = pano(),
        g = D.g,
        dt = dob.krok(t),
        now = performance.now();
      if (st.kam) {
        const u = hl(sat((now - st.t0) / st.za)),
          q = st.kam;
        kam.az = q.a0 + q.da * u;
        kam.el = mix(q.e0, q.e1, u);
        kam.fov = mix(q.f0, q.f1, u);
      } else if (f === 'hledej' && now - (st.rucne || 0) > 2600 && tf > 2.4) {
        /* nikdo se nerozhlíží: hledáček se pomalu porozhlédne sám */
        kam.az = (kam.az + 9.6 * dt * Math.cos((tf - 2.4) * 0.55) + 360) % 360;
        kam.el += (17 - kam.el) * dob.podil(0.02);
      }
      const kl = f === 'hledej' || f === 'dolu' || f === 'cvak' ? 0.3 : 1;
      p.kam.az = (kam.az + Math.sin(t * 0.11) * 0.7 * kl - (K.R.mx || 0) * 1.2) * DEG;
      p.kam.el = (kam.el + Math.sin(t * 0.083) * 0.35 * kl + (K.R.my || 0) * -0.7) * DEG;
      p.kam.fov = (D.tel ? Math.min(74, kam.fov * 1.12) : kam.fov) * DEG;
      const c = p.kresli(D.W, D.H, t, Math.min(window.devicePixelRatio || 1, 1.25));
      if (c) g.drawImage(c, 0, 0, D.W, D.H);
      else {
        g.fillStyle = '#060a16';
        g.fillRect(0, 0, D.W, D.H);
      }
      const v = Math.min((D.B - D.T) * 0.56, D.W * (D.tel ? 0.56 : 0.3)),
        cerna = (q, s) => {
          q.fillStyle = '#030304';
          q.fillRect(0, 0, s, s);
        },
        mista = D.tel ? [D.W * 0.5, D.T + v * 0.86] : [D.W * 0.76, (D.T + D.B) / 2 - 4];
      if (f === 'noc') {
        meteor(tf - 3.4);
        D.zastavka('21. prosince', 'Půlnoc u okna', tf - 0.8 > 5.2 ? Math.max(0, 6.4 - tf) : tf - 0.6);
      }
      if (f === 'cvak' || f === 'cerny' || f === 'neutrino' || f === 'proud') {
        /* z fotoaparátu vyjede snímek: černý */
        const od = f === 'cvak' ? tf - 0.25 : 9,
          u = hl(sat(od / 0.95)),
          pryc = f === 'proud' ? hl(sat(tf / 1.1)) : 0,
          bl = f === 'cerny' ? hl(sat(tf / 1.4)) : f === 'cvak' ? 0 : 1,
          [x, y] = mista;
        if (pryc < 1)
          fotka(
            D,
            mix(x, D.W * (D.tel ? 0.5 : 0.7), bl),
            mix(D.H + v, y, u) + pryc * (D.H - y + v),
            v * (1 + 0.1 * bl),
            mix(0.16, -0.045, u),
            cerna,
            'půlnoc, skrz podlahu',
            1
          );
      }
      if (f === 'neutrino') {
        jedno(tf - 0.4, -1.4, 1.6, 2.1);
        jedno(tf - 1.6, 1.1, 2.6, 1.9);
        jedno(tf - 2.5, -2.6, 0.8, 1.9);
        const a = hl(sat((tf - 2.9) / 0.7));
        D.titul('neutrino', D.W * (D.tel ? 0.5 : 0.29), mix(D.T, D.B, D.tel ? 0.78 : 0.46), D.tel ? 38 : 60, {
          zar: 'center',
          a,
        });
        if (tf > 3.2) proud(t, 0.16 * hl(sat((tf - 3.2) / 2)));
      }
      if (f === 'proud') proud(t, mix(0.16, 1, hl(sat(tf / 3))));
      if (f === 'skrz') proud(t, 0.6);
      if (f === 'svit') proud(t, 0.75 * hl(sat(tf / 2)));
      if (f === 'konec') {
        proud(t, 0.75 * (1 - 0.7 * hl(sat(tf / 6))));
        meteor(tf - 4.4);
      }
      if (f === 'hotovy' || f === 'popisek' || f === 'nocden') {
        const u = f === 'hotovy' ? hl(sat((tf - 1.2) / 1.3)) : 1,
          dv = f === 'nocden' ? hl(sat((tf - 1.4) / 1)) : 0,
          V = v * (D.tel ? 1.1 : 1.22),
          im = hotovySnimek(),
          obsah = (jas) => (q, s) => {
            q.globalAlpha = 1;
            q.drawImage(im, 0, 0, s, s);
            if (jas < 1) {
              q.fillStyle = `rgba(4,5,9,${1 - jas})`;
              q.fillRect(0, 0, s, s);
            }
          },
          x1 = D.tel ? D.W * 0.5 : mix(D.W * 0.5, D.W * 0.31, dv),
          y1 = D.tel ? mix(D.T + V * 0.78, D.T + V * 0.62, dv) : (D.T + D.B) / 2 - 6,
          V1 = D.tel ? mix(V, V * 0.82, dv) : mix(V, V * 0.92, dv);
        fotka(
          D,
          x1,
          mix(D.H + V, y1, u),
          V1,
          mix(0.12, -0.02, u),
          obsah(1),
          f === 'hotovy' ? '' : f === 'nocden' ? 'v noci' : 'Slunce o půlnoci|500 nocí, skrz podlahu',
          1
        );
        if (dv > 0) {
          const x2 = D.tel ? D.W * 0.5 : mix(D.W * 1.2, D.W * 0.69, dv),
            y2 = D.tel ? mix(D.H + V, y1 + V1 * 1.26, dv) : y1;
          fotka(D, x2, y2, V1, 0.03, obsah(0.9), 've dne', dv);
          const a = hl(sat((tf - 2.6) / 0.7)),
            X = D.tel ? D.W * 0.5 : D.W * 0.5,
            Y = D.tel ? y1 + V1 * 0.64 : y1 - V1 * 0.1;
          D.titul('+3 %', X, Y, D.tel ? 30 : 46, { zar: 'center', a, barva: '#ffe3a8' });
          if (!D.tel) D.napis('jasnější v noci', X, Y + 38, 15.5, { zar: 'center', a, barva: '#cfe4ff' });
        }
      }
      D.vineta(0.42);
      return c;
    },
    stitek: (f) => (/proud|skrz|neutrino|svit|konec/.test(f) ? 'ilustrace' : 'skutečná krajina'),
  };
  /* občas přeletí meteor (kolem 22. prosince bývají v maximu Ursidy) */
  function meteor(s) {
    if (s < 0 || s > 0.8) return;
    const u = s / 0.8,
      g = D.g,
      [x0, y0, x1, y1] = [D.W * 0.62, D.H * 0.16, D.W * 0.75, D.H * 0.33],
      X = mix(x0, x1, u),
      Y = mix(y0, y1, u),
      k = Math.max(0, u - 0.4),
      gr = g.createLinearGradient(mix(x0, x1, k), mix(y0, y1, k), X, Y),
      a = Math.sin(Math.PI * u);
    gr.addColorStop(0, 'rgba(200,226,255,0)');
    gr.addColorStop(1, `rgba(240,250,255,${0.85 * a})`);
    g.strokeStyle = gr;
    g.lineWidth = 1.8;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(mix(x0, x1, k), mix(y0, y1, k));
    g.lineTo(X, Y);
    g.stroke();
    D.svit(X, Y, 8, '236,246,255', a);
  }
}
