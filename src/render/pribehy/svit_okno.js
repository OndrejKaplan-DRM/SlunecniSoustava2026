// Soustava 200 – P01 Slunce nespěchá (3.2): okno, u kterého příběh začíná i končí (F-SLU-01, F-NEU-01). Krajina je skutečné
// svítání nad loukou v mlze (panorama Poly Haven „Spruit Sunrise“, CC0; tools/ilustrace/foto.py), noc je tatáž krajina
// přesvícená hvězdným světlem a nad ní spočítané nebe pro Český ráj 24. 5. 2027. Fotony letí od Slunce k posluchači, neutrina
// také – a o půlnoci šikmo ze země, protože Slunce je 18,7° pod severním obzorem (dolní kulminace).
import { dio } from './dio.js';
import { createPanorama } from './panorama.js';
import { obr } from './obrazky.js';
import { hl, sat, mix, rng, dobeh } from './bunka_kresba.js';

const DEG = Math.PI / 180,
  SL = { x: 0.5904, y: 0.4599 } /* Slunce v obraze p01_svit (změřeno) */,
  ZORNE = 74 * DEG /* vodorovné zorné pole obrazu */,
  AZ = 68 /* kam se okno dívá, ° */,
  STRED_EL = 5.5,
  VYS = 1.6,
  /* směr letu neutrin o půlnoci v soustavě pohledu (vpravo, nahoru, dopředu): od Slunce 18,7° pod severem k jihu a vzhůru */
  NOC = [Math.cos(22 * DEG) * Math.cos(18.7 * DEG), Math.sin(18.7 * DEG), Math.cos(112 * DEG) * Math.cos(18.7 * DEG)];
let P = null;
const nebe = () =>
  P || (P = createPanorama({ obraz: 'pano_nic', horni: 90, posun: 0, jd: 2461549.4563, sirka: 50.52, delka: 15.22 }));
export function uklidSvit() {
  if (P) P.konec();
  P = null;
}

export function createSvit(K) {
  const D = dio(K);
  const T = (() => {
    const r = rng(24);
    return Array.from({ length: 460 }, () => ({
      a: (r() - 0.5) * 2,
      b: (r() - 0.5) * 2,
      f: r(),
      v: 0.75 + 0.5 * r(),
      j: 0.4 + 0.6 * r(),
    }));
  })();
  let q = null,
    F = 1; /* ohnisková délka v bodech obrazovky */
  const st = { zv: 1.05 };
  const dob = dobeh();
  function krajina(t, zv, noc) {
    /* střed záběru: na telefonu Slunce doprostřed */
    const fx = D.tel ? SL.x : 0.53,
      fy = 0.5,
      z = zv + 0.004 * Math.sin(t * 0.13);
    if (noc < 1) {
      q = D.deska('p01_svit', 0.16, fx, fy, z, 1) || q;
      if (q && noc === 0) {
        /* Slunce dýchá a mlha se převaluje */
        const x = q.x(SL.x),
          y = q.y(SL.y),
          u = 0.5 + 0.5 * Math.sin(t * 0.7);
        D.svit(x, y, q.m * 0.085, '255,236,190', 0.1 + 0.07 * u);
        D.mlha(q.y(0.66), D.H * 0.13, '255,236,196', 0.13, t * 9, 0.3);
        D.mlha(q.y(0.72), D.H * 0.1, '255,226,170', 0.1, -t * 14, 0.5);
      }
    }
    if (noc === 1)
      q = D.deska('p01_noc', 0.16, fx, fy, z, 1) || q; /* jen poloha; přes ni přijde nebe a krajina znovu */
    if (!q) return;
    F = q.m / 2 / Math.tan(ZORNE / 2);
    if (noc > 0) {
      const g = D.g,
        p = nebe(),
        k = Math.min(window.devicePixelRatio || 1, 1.25);
      /* hvězdy ve stejné perspektivě jako obraz krajiny */
      p.kam.az = AZ * DEG + Math.atan((D.W / 2 - q.x(0.5)) / F);
      p.kam.el = STRED_EL * DEG - Math.atan((D.H / 2 - q.y(0.5)) / F);
      p.kam.fov = 2 * Math.atan(D.H / 2 / F);
      const c = p.kresli(D.W, D.H, t, k);
      g.globalAlpha = noc;
      if (c) g.drawImage(c, 0, 0, D.W, D.H);
      g.globalAlpha = 1;
      D.deska('p01_noc', 0.16, fx, fy, z, noc);
      D.mlha(q.y(0.66), D.H * 0.13, '120,150,210', 0.1 * noc, t * 6, 0.3);
    }
  }
  /* jedna letící částice: b = posunutí stranou (m), s = kde na dráze je (m, 0 = u posluchače), d = délka stopy */
  function stopa(v, A, s, d, a, barva, w0) {
    const pr = (k) => {
        const p = [A[0] + v[0] * k, A[1] + v[1] * k, A[2] + v[2] * k];
        return [D.W / 2 + (F * p[0]) / Math.max(p[2], 0.05), D.H / 2 - (F * p[1]) / Math.max(p[2], 0.05), p[2], p[1]];
      },
      X = pr(s - d),
      Y = pr(s);
    if (X[2] < 0.35 || Y[2] < 0.35 || a <= 0.004) return;
    if (Math.max(X[0], Y[0]) < -40 || Math.min(X[0], Y[0]) > D.W + 40) return;
    const g = D.g,
      w = Math.max(0.7, Math.min(6.5, (w0 * 7) / Y[2])),
      dal = Math.min(1, 15 / Y[2]) ** 1.7,
      gr = g.createLinearGradient(X[0], X[1], Y[0], Y[1]);
    gr.addColorStop(0, `rgba(${barva},0)`);
    gr.addColorStop(1, `rgba(${barva},${(a * dal).toFixed(3)})`);
    g.strokeStyle = gr;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(X[0], X[1]);
    g.lineTo(Y[0], Y[1]);
    g.stroke();
    D.svit(Y[0], Y[1], 1.6 + w * 3.4, barva, a * dal);
  }
  /* směr od Slunce v obraze k posluchači */
  const odSlunce = () => {
    const x = (q.x(SL.x) - D.W / 2) / F,
      y = -(q.y(SL.y) - D.H / 2) / F,
      l = Math.hypot(x, y, 1);
    return [-x / l, -y / l, -1 / l];
  };
  function proud(t, kolik, v, barva, sir, smer = 1) {
    const g = D.g,
      n = Math.round(T.length * kolik * (D.tel ? 0.7 : 1)),
      /* dva směry kolmé k letu */
      e1 = [v[2], 0, -v[0]],
      l1 = Math.hypot(...e1) || 1,
      a1 = e1.map((c) => c / l1),
      a2 = [a1[1] * v[2] - a1[2] * v[1], a1[2] * v[0] - a1[0] * v[2], a1[0] * v[1] - a1[1] * v[0]];
    g.globalCompositeOperation = 'lighter';
    g.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const o = T[i],
        u = (((o.f + smer * t * 0.42 * o.v) % 1) + 1) % 1,
        dal = noc_ ? 16 : 0,
        A = [0, 1, 2].map((k) => a1[k] * o.a * sir + a2[k] * o.b * sir * 0.6 + (k === 2 ? dal : 0)),
        s = mix(noc_ ? -26 : -46, noc_ ? 26 : 0, u),
        y = A[1] + v[1] * s,
        kraj = sat(u / 0.14) * sat((1 - u) / 0.1);
      stopa(v, A, s, (noc_ ? 1.8 : 6 * u + 0.6) * smer, kraj * o.j * (y < -VYS && noc_ ? 0.34 : 1), barva, 1);
    }
    g.globalCompositeOperation = 'source-over';
  }
  let noc_ = false;
  /* jeden foton: vyletí od Slunce, přiblíží se a rozplyne se na tváři */
  function foton(s) {
    if (s < 0 || s > 2.6 || !q) return;
    const g = D.g,
      x0 = q.x(SL.x),
      y0 = q.y(SL.y),
      x1 = D.W * 0.5,
      y1 = D.H * 0.72,
      u = sat(s / 1.25) ** 2.4,
      x = mix(x0, x1, u),
      y = mix(y0, y1, u);
    g.globalCompositeOperation = 'lighter';
    if (s < 1.25) {
      const k = Math.max(0, u - 0.16 - 0.2 * u),
        gr = g.createLinearGradient(mix(x0, x1, k), mix(y0, y1, k), x, y);
      gr.addColorStop(0, 'rgba(255,214,120,0)');
      gr.addColorStop(1, 'rgba(255,248,220,1)');
      g.strokeStyle = gr;
      g.lineWidth = 1.5 + 7 * u;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(mix(x0, x1, k), mix(y0, y1, k));
      g.lineTo(x, y);
      g.stroke();
      D.svit(x, y, 10 + 60 * u, '255,226,150', 1);
      D.svit(x, y, 5 + 20 * u, '255,255,255', 1);
    } else {
      const w = s - 1.25,
        a = Math.exp(-w * 2.6);
      D.svit(x1, y1, 90 + 420 * hl(sat(w / 0.9)), '255,220,140', 0.85 * a);
      D.svit(x1, y1, 60 * a, '255,255,255', a);
      for (let i = 0; i < 3; i++) {
        const r = (w * 330 + 26) * (1 - i * 0.22);
        g.strokeStyle = `rgba(255,236,180,${0.5 * a * (1 - i * 0.25)})`;
        g.lineWidth = 2;
        g.beginPath();
        g.ellipse(x1, y1, r, r * 0.55, 0, 0, Math.PI * 2);
        g.stroke();
      }
    }
    g.globalCompositeOperation = 'source-over';
  }
  /* palec proti ranní mlze: nehtem (asi 1 cm²) proletí za vteřinu 65 miliard neutrin a nic je nezastaví */
  function palec(t, tf) {
    const g = D.g,
      im = obr('p01_palec');
    D.deska('p01_svit_m', 0.1, 0.55, 0.5, 1.15, 1);
    g.fillStyle = 'rgba(16,20,38,0.5)';
    g.fillRect(0, 0, D.W, D.H);
    /* obraz ruky má uříznuté prsty nahoře a hřbet vpravo: oba okraje leží za hranou obrazu */
    const zv = 1 + 0.03 * hl(sat(tf / 7)),
      M = (D.tel ? D.W * 1.68 : Math.max(D.W * 0.6, (D.H - D.T) * 1.02)) * zv,
      x0 = D.tel ? D.W * 0.3 - M * 0.15 : D.W * 1.004 - M,
      y0 = D.H * 0.09 - (D.tel ? 6 : 14) - (zv - 1) * M * 0.2,
      v = im ? (M * im.height) / im.width : M;
    if (im) D.obraz('p01_palec', x0, y0, M, v);
    const nx = x0 + 0.15 * M,
      ny = y0 + 0.2075 * v,
      a = 0.055 * M,
      b = 0.078 * M,
      sklon = -20 * DEG;
    /* na telefonu je text přes hřbet ruky: ztmavit spodek */
    if (D.tel) {
      const gr = g.createLinearGradient(0, D.B - 330, 0, D.B - 60);
      gr.addColorStop(0, 'rgba(10,8,18,0)');
      gr.addColorStop(1, 'rgba(10,8,18,0.72)');
      g.fillStyle = gr;
      g.fillRect(0, D.B - 330, D.W, D.H);
    }
    g.globalCompositeOperation = 'lighter';
    g.lineCap = 'round';
    const jiskra = (o, y, sir, sila) => {
      const u = (o.f + t * 0.5 * o.v) % 1,
        x = mix(-0.08, 1.12, u) * D.W,
        yy = y + (u - 0.5) * D.H * 0.2,
        al = o.j * sat(u / 0.1) * sat((1 - u) / 0.1) * sila;
      g.strokeStyle = `rgba(150,208,255,${(0.5 * al).toFixed(3)})`;
      g.lineWidth = sir;
      g.beginPath();
      g.moveTo(x - 40, yy - 40 * ((0.2 * D.H) / (1.2 * D.W)));
      g.lineTo(x, yy);
      g.stroke();
      D.svit(x, yy, 3 + 3 * sir, '200,232,255', al);
    };
    for (let i = 0; i < (D.tel ? 70 : 130); i++) jiskra(T[i], D.H * (0.5 + 0.55 * T[i].b), 1.1, 0.7);
    /* hustý svazek, který míří právě na nehet */
    const kde = ((nx / D.W + 0.08) / 1.2 - 0.5) * D.H * 0.2;
    for (let i = 0; i < (D.tel ? 26 : 44); i++) jiskra(T[200 + i], ny - kde + T[200 + i].b * b * 0.9, 1.5, 1);
    g.globalCompositeOperation = 'source-over';
    const k = hl(sat((tf - 0.7) / 0.9));
    g.strokeStyle = `rgba(207,232,255,${0.95 * k})`;
    g.lineWidth = 2;
    g.setLineDash([7, 6]);
    g.lineDashOffset = -t * 9;
    g.beginPath();
    g.ellipse(nx, ny, a * (1.5 - 0.5 * k), b * (1.5 - 0.5 * k), sklon, 0, Math.PI * 2);
    g.stroke();
    g.setLineDash([]);
    D.napis('nehet: asi 1 cm²', nx - (D.tel ? 0 : a * 1.5), ny - (D.tel ? b * 1.3 + 8 : 0), D.tel ? 13 : 16, {
      zar: D.tel ? 'center' : 'right',
      a: hl(sat((tf - 1.1) / 0.6)),
      barva: '#cfe8ff',
    });
    const X = D.tel ? D.W / 2 : D.W * 0.21,
      Y = D.tel ? D.B - 92 : D.T + (D.B - D.T) * 0.6;
    D.titul('65 000 000 000', X, Y, D.tel ? 36 : Math.min(62, D.W * 0.044), {
      zar: 'center',
      a: hl(sat((tf - 1.6) / 0.8)),
    });
    D.napis('neutrin proletí za jedinou vteřinu', X, Y + (D.tel ? 31 : 48), D.tel ? 14.5 : 18.5, {
      zar: 'center',
      a: hl(sat((tf - 2.2) / 0.7)),
      barva: '#cfe8ff',
    });
    D.napis('nehtem na tvém palci', X, Y + (D.tel ? 52 : 75), D.tel ? 14.5 : 18.5, {
      zar: 'center',
      a: hl(sat((tf - 2.6) / 0.7)),
      barva: '#cfe8ff',
    });
    D.vineta(0.4);
  }
  return {
    draw(t, f, tf) {
      if (f === 'palec') return palec(t, tf);
      const g = D.g,
        noc = f === 'pulnoc' ? hl(sat((tf - 0.5) / 2.6)) : f === 'konec' ? 1 : 0,
        cil =
          f === 'cesta' ? 1.05 + 0.1 * hl(sat(tf / 6)) : f === 'pozpatku' ? 1.12 + 2.6 * sat(tf / 1.7) ** 2.6 : 1.05;
      dob.krok(t);
      st.zv += (cil - st.zv) * (f === 'pozpatku' ? 1 : dob.podil(0.05));
      krajina(t, st.zv, noc);
      if (!q) return;
      if (f === 'rano') D.zastavka('24. května', 'Ráno u okna', tf - 0.8, 0.5);
      /* clona se přivře, aby byly jednotlivé částice proti světlu vidět */
      const clona =
        {
          foton: 0.3,
          dopad: 0.3,
          domu: 0.24,
          miliardy: 0.5,
          cesta: 0.5 * (1 - hl(sat(tf / 3))),
          neutrina: 0.52 * hl(sat((tf - 1.4) / 1.6)),
        }[f] || 0;
      if (clona > 0) {
        const a = clona * (f === 'miliardy' ? 1 : hl(sat(tf / 0.9))),
          x = q.x(SL.x),
          y = q.y(SL.y),
          gr = g.createRadialGradient(x, y, q.m * 0.03, x, y, q.m * 0.26);
        for (const [k, c] of [
          [0, 0],
          [0.22, 0.16],
          [0.55, 0.72],
          [1, 1],
        ])
          gr.addColorStop(k, `rgba(22,18,34,${(a * c).toFixed(3)})`);
        g.fillStyle = gr;
        g.fillRect(0, 0, D.W, D.H);
      }
      noc_ = false;
      if (f === 'foton' || f === 'dopad' || f === 'domu') foton(tf - (f === 'domu' ? 1.3 : f === 'dopad' ? 0.5 : 0.35));
      if (f === 'miliardy') proud(t, hl(sat(tf / 1.6)), odSlunce(), '255,226,150', 7);
      if (f === 'cesta') proud(t, 0.16 * (1 - hl(sat(tf / 3))), odSlunce(), '255,226,150', 7);
      if (f === 'neutrina') proud(t, hl(sat((tf - 2.4) / 2)), odSlunce(), '168,214,255', 8);
      if (f === 'pozpatku') {
        proud(t, 0.8, odSlunce(), '255,226,150', 7, -2.4);
        const a = sat((tf - 0.7) / 0.9) ** 1.6;
        D.svit(q.x(SL.x), q.y(SL.y), D.W * (0.3 + 0.9 * a), '255,248,226', Math.min(1, 0.4 + a));
        g.fillStyle = `rgba(255,250,236,${a})`;
        g.fillRect(0, 0, D.W, D.H);
      }
      if (f === 'pulnoc' || f === 'konec') {
        noc_ = true;
        proud(t, (f === 'konec' ? 0.45 : 1) * hl(sat((tf - (f === 'konec' ? -9 : 2)) / 2)), NOC, '168,214,255', 15);
      }
      D.vineta(0.32);
    },
    stitek: (f) =>
      /miliardy|neutrina|palec|pulnoc|konec|foton|dopad/.test(f)
        ? 'skutečná krajina, částice jsou ilustrace'
        : 'skutečná krajina',
  };
}
