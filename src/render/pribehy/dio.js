// Soustava 200 – dioráma (3.2): kreslicí sada pro velké obrazy příběhů složené z vrstev. Siluety PhyloPic
// (src/data/siluety.json) a chodící postavy (dist/obr/stin_*.webp) s obrysovým světlem, vykreslené desky (dist/obr/),
// mlha, sloupy světla, částice, světlá nit s pulzy a titulek zastávky. Vrstvy se posouvají podle myši a při příjezdu
// kamery (paralaxa). Co se nemění, drží sklad skrytých pláten s pevným stropem paměti.
import SIL from '../../data/siluety.json';
import DI from '../../data/ilustrace.json';
import LOUTKY from '../../data/stinohra.json';
import { obr, kryj } from './obrazky.js';
import { TAU, rng, hl, sat, mix, ohlasR } from './bunka_kresba.js';

export const TITUL = '"S200 Titul", "S200 Ikony", Georgia, serif';
const RADKOVE = '"S200 Ikony", system-ui, sans-serif';
const STROP = 34e6; /* bodů ve skladu (asi 130 MB) */
const sklad = new Map();
let plocha = 0;

/* skryté plátno podle klíče; fn vrátí false, když ještě chybí obrázek (pak se neukládá) */
function plat(key, w, h, k, fn) {
  let c = sklad.get(key);
  if (c) {
    sklad.delete(key);
    sklad.set(key, c);
    return c;
  }
  c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w * k));
  c.height = Math.max(1, Math.ceil(h * k));
  const x = c.getContext('2d');
  x.scale(k, k);
  if (fn(x, w, h) === false) return c;
  sklad.set(key, c);
  plocha += c.width * c.height;
  for (const [n, s] of sklad) {
    if (plocha <= STROP || n === key) break;
    sklad.delete(n);
    plocha -= s.width * s.height;
    s.width = s.height = 1;
  }
  return c;
}
export function uklidDio() {
  for (const c of sklad.values()) c.width = c.height = 1;
  sklad.clear();
  plocha = 0;
}
const cesty = {};
const cesta = (jm) => cesty[jm] || (cesty[jm] = new Path2D(SIL[jm].d));

/* bezešvý šum do mlhy a zrna */
let SUM = null;
function sum() {
  if (SUM) return SUM;
  const W = 512,
    H = 128,
    r = rng(77),
    o = new Float32Array(W * H);
  for (let okt = 0, a = 1; okt < 6; okt++, a *= 0.56) {
    const nx = 4 << okt,
      ny = 2 << okt,
      m = Array.from({ length: nx * (ny + 1) }, r);
    for (let y = 0; y < H; y++) {
      const v = (y / H) * ny,
        j = Math.floor(v),
        fv = hl(v - j);
      for (let x = 0; x < W; x++) {
        const u = (x / W) * nx,
          i = Math.floor(u),
          fu = hl(u - i),
          i1 = (i + 1) % nx;
        o[y * W + x] +=
          a * mix(mix(m[j * nx + i], m[j * nx + i1], fu), mix(m[(j + 1) * nx + i], m[(j + 1) * nx + i1], fu), fv);
      }
    }
  }
  let a = 9,
    b = -9;
  for (const v of o) ((a = Math.min(a, v)), (b = Math.max(b, v)));
  return (SUM = { W, H, d: o.map((v) => (v - a) / (b - a)) });
}

export function dio(K) {
  const g = K.g,
    R = K.R,
    kk = () => Math.min(window.devicePixelRatio || 1, 1.25);
  const D = {
    g,
    K,
    kam: 0 /* posun kamery při příjezdu, podíl šířky */,
    get W() {
      return R.W;
    },
    get H() {
      return R.H;
    },
    get T() {
      return K.horni();
    },
    get B() {
      return K.dolni();
    },
    get tel() {
      return R.W < 700 && R.H > R.W;
    },
    /* jednotka velikosti: 1 = okno 900 bodů vysoké */
    get s() {
      return Math.min(R.H / 900, R.W / (R.W < 700 ? 560 : 1150));
    },
    /* vodorovný posun vrstvy v hloubce d (0 = nekonečno, 1 = popředí) */
    px: (d) => D.kam * R.W * d + (R.mx || 0) * -16 * d,
    py: (d) => (R.my || 0) * -8 * d,
    plat: (key, w, h, fn, k = kk()) => plat(`${key}|${w | 0}x${h | 0}|${k}`, w, h, k, fn),
    /* celoobrazová neměnná vrstva s rezervou po stranách */
    vrstva(key, d, fn, a = 1) {
      const m = Math.ceil(R.W * 0.075),
        c = D.plat('v|' + key, R.W + 2 * m, R.H + 24, (x, w, h) => {
          x.translate(m, 12);
          return fn(x, R.W, R.H, m);
        });
      g.globalAlpha = a;
      g.drawImage(c, -m + D.px(d), -12 + D.py(d), R.W + 2 * m, R.H + 24);
      g.globalAlpha = 1;
    },
    /* svislý přechod přes celý obraz včetně rezervy */
    spad(x, zast, m = 200) {
      const gr = x.createLinearGradient(0, 0, 0, R.H);
      zast.forEach(([u, c]) => gr.addColorStop(u, c));
      x.fillStyle = gr;
      x.fillRect(-m, -40, R.W + 2 * m, R.H + 80);
    },
    /* vykreslená deska přes celý obraz; vrací převod bodů desky na plátno */
    deska(jm, d = 0.25, fx = 0.5, fy = 0.5, zv = 1.08, a = 1) {
      const im = obr(jm);
      if (!im || a <= 0) return null;
      g.globalAlpha = a;
      const M = R.W * 0.05,
        q = kryj(g, im, D.px(d) - M, D.py(d) - 12, R.W + 2 * M, R.H + 24, fx, fy, zv);
      g.globalAlpha = 1;
      return q;
    },
    /* výřez desky q, ve kterém se něco hýbe: arch snímků s měkkým okrajem (tools/ilustrace/zabal_pas.py), jeden oběh za `obeh` s */
    pohyb(jm, q, t, obeh) {
      const im = obr(jm),
        d = DI[jm];
      if (!im || !d || !q) return;
      const f = (((t / obeh) % 1) + 1) % 1,
        i = Math.floor(f * d.n),
        x = q.x(d.v[0]),
        y = q.y(d.v[1]),
        w = q.x(d.v[2]) - x,
        h = q.y(d.v[3]) - y;
      for (const [k, a] of [
        [i, 1],
        [(i + 1) % d.n, f * d.n - i],
      ]) {
        g.globalAlpha = a;
        g.drawImage(im, (k % d.sl) * d.w, Math.floor(k / d.sl) * d.h, d.w, d.h, x, y, w, h);
      }
      g.globalAlpha = 1;
    },
    /* totéž, ale jednorázový pohyb: u = 0 první snímek, 1 poslední (zvíře zvedne hlavu) */
    krok(jm, q, u) {
      const im = obr(jm),
        d = DI[jm];
      if (!im || !d || !q) return;
      const f = sat(u) * (d.n - 1),
        i = Math.min(d.n - 2, Math.floor(f)),
        k = f - i < 0.5 ? i : i + 1,
        x = q.x(d.v[0]),
        y = q.y(d.v[1]);
      g.drawImage(im, (k % d.sl) * d.w, Math.floor(k / d.sl) * d.h, d.w, d.h, x, y, q.x(d.v[2]) - x, q.y(d.v[3]) - y);
    },
    /* obrázek do zadaného obdélníku */
    obraz(jm, x, y, w, h, a = 1) {
      const im = obr(jm);
      if (!im || a <= 0) return;
      g.globalAlpha = a;
      g.drawImage(im, x, y, w, h);
      g.globalAlpha = 1;
    },
    /* obrázek na střed (planety, buňky), v = šířka */
    kus(jm, x, y, v, a = 1, rot = 0) {
      const im = obr(jm);
      if (!im || a <= 0) return;
      const h = (v * im.naturalHeight) / im.naturalWidth;
      g.save();
      g.globalAlpha = a;
      g.translate(x, y);
      if (rot) g.rotate(rot);
      g.drawImage(im, -v / 2, -h / 2, v, h);
      g.restore();
    },
    /* měkké světlo ze skladu (rychlejší než přechod v každém snímku); barva 'r,g,b' */
    svit(x, y, r, barva = '156,242,200', a = 1, op = 'lighter') {
      if (a <= 0.004 || r <= 0) return;
      const c = plat('svit|' + barva, 128, 128, 1, (q) => {
        const gr = q.createRadialGradient(64, 64, 0, 64, 64, 64);
        for (let i = 0; i <= 10; i++) {
          const u = i / 10;
          gr.addColorStop(u, `rgba(${barva},${(Math.exp(-u * u * 4.6) * (1 - u) ** 0.5).toFixed(4)})`);
        }
        q.fillStyle = gr;
        q.fillRect(0, 0, 128, 128);
      });
      g.globalAlpha = Math.min(1, a);
      g.globalCompositeOperation = op;
      g.drawImage(c, x - r, y - r, r * 2, r * 2);
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = 1;
    },
    /* hvězda jako na snímku Webbova dalekohledu: jádro, měkká záře a šest paprsků, které slábnou do ztracena (r = dosah) */
    hvezda(x, y, r, barva = '200,216,255', a = 1) {
      if (a <= 0.004 || r <= 0) return;
      const c = plat('hvezda|' + barva, 256, 256, 1, (q) => {
        const im = q.createImageData(256, 256),
          B_ = barva.split(',').map(Number),
          OSY = [
            [Math.PI / 6, 1],
            [Math.PI / 2, 1],
            [(5 * Math.PI) / 6, 1],
            [0, 0.42],
          ].map(([f, s]) => [Math.cos(f), Math.sin(f), s]);
        for (let j = 0, i = 0; j < 256; j++)
          for (let k = 0; k < 256; k++, i += 4) {
            const u = (k - 127.5) / 127.5,
              w = (j - 127.5) / 127.5,
              r2 = u * u + w * w,
              okraj = sat(1 - Math.sqrt(r2)),
              jadro = 1.7 * Math.exp(-r2 / 0.0011),
              zare = (0.34 / (1 + r2 / 0.0022)) * okraj + 0.05 * okraj ** 3;
            let p = 0;
            for (const [cu, cw, s] of OSY) {
              const d = Math.abs(u * cw - w * cu),
                l = Math.abs(u * cu + w * cw);
              p += s * Math.exp(-((d / (0.0095 - 0.004 * l)) ** 2)) * Math.exp(-l / 0.21) * okraj;
            }
            const b = sat(jadro + 0.55 * p),
              t = zare + 0.75 * p,
              m = [0, 1, 2].map((n) => 255 * b + B_[n] * t),
              v = Math.max(...m, 1);
            im.data.set([...m.map((n) => (255 * n) / v), Math.min(255, v)], i);
          }
        q.putImageData(im, 0, 0);
      });
      g.globalAlpha = Math.min(1, a);
      g.globalCompositeOperation = 'lighter';
      g.drawImage(c, x - r, y - r, r * 2, r * 2);
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = 1;
    },
    /* plátno siluety: v = výška, b1/b2 barva nahoře a dole, lem = [barva, dx, dy, síla] obrysové světlo z jedné strany */
    silPlat(jm, v, o = {}) {
      const w = (SIL[jm].w * v) / 1000,
        p = 6;
      const c = D.plat(
        `sil|${jm}|${o.b1}|${o.b2}|${o.lem}|${o.zrc ? 1 : 0}`,
        w + 2 * p,
        v + 2 * p,
        (q) => {
          const s = v / 1000;
          q.translate(p + (o.zrc ? w : 0), p + v);
          q.scale(o.zrc ? -s : s, s);
          const P = cesta(jm),
            gr = q.createLinearGradient(0, -1000, 0, 0);
          gr.addColorStop(0, o.b1 || '#000');
          gr.addColorStop(1, o.b2 || o.b1 || '#000');
          q.fillStyle = gr;
          q.fill(P, 'evenodd');
          if (!o.lem) return;
          const [bl, dx, dy, tl] = o.lem;
          q.clip(P, 'evenodd');
          q.translate(((o.zrc ? -1 : 1) * dx) / s, dy / s);
          q.strokeStyle = bl;
          q.lineJoin = 'round';
          for (const [l, a] of [
            [5, 0.16],
            [2.6, 0.3],
            [1.1, 0.9],
          ]) {
            q.lineWidth = (tl * l) / s;
            q.globalAlpha = a;
            q.stroke(P);
          }
        },
        kk() / (o.mek || 1)
      );
      return { c, w, p };
    },
    /* silueta stojící na bodě [x, y] */
    sil(jm, x, y, v, o = {}) {
      const { c, w, p } = D.silPlat(jm, v, o);
      g.save();
      g.translate(x, y);
      if (o.rot) g.rotate(o.rot);
      if (o.sx || o.sy) g.scale(o.sx || 1, o.sy || 1);
      g.globalAlpha = o.a ?? 1;
      if (o.op) g.globalCompositeOperation = o.op;
      g.drawImage(c, -w / 2 - p, -v - p, w + 2 * p, v + 2 * p);
      g.restore();
    },
    /* plovoucí silueta: tělo se vlní ve svislých proužcích, ocas víc než hlava; [x, y] = střed těla */
    plav(jm, x, y, v, t, o = {}) {
      const { c, w, p } = D.silPlat(jm, v, o),
        n = Math.max(12, Math.min(64, Math.round(w / 7))),
        cw = w + 2 * p,
        ch = v + 2 * p,
        A = (o.amp ?? 0.05) * w,
        hl0 = o.zrc ? 0 : 1; /* kde je hlava: vpravo, zrcadlená vlevo */
      g.save();
      g.translate(x, y);
      if (o.rot) g.rotate(o.rot);
      g.globalAlpha = o.a ?? 1;
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n,
          d = Math.abs(u - hl0),
          dy = A * (0.12 + d * d) * Math.sin(d * (o.vln ?? 5) - t * (o.rych ?? 4));
        g.drawImage(
          c,
          (i / n) * c.width,
          0,
          c.width / n,
          c.height,
          -cw / 2 + (i / n) * cw,
          -ch / 2 + dy,
          cw / n + 0.6,
          ch
        );
      }
      g.restore();
    },
    sirka: (jm, v) => (SIL[jm].w * v) / 1000,
    cesta,
    /* chodící postava ze stínohry přebarvená do obrazu; v = výška celého snímku */
    loutka(jm, x, y, v, t, o = {}) {
      const L = LOUTKY[jm],
        im = obr('stin_' + jm);
      if (!im) return;
      const rad = Math.ceil(L.n / L.sl),
        fw = im.naturalWidth / L.sl,
        fh = im.naturalHeight / rad,
        c = plat(`lou|${jm}|${o.b}|${o.plna ? 1 : 0}`, im.naturalWidth, im.naturalHeight, 1, (q) => {
          for (let k = o.plna ? 4 : 1; k--;) q.drawImage(im, 0, 0); /* plná: zacelí papírové spáry loutky */
          if (!o.b) return;
          q.globalCompositeOperation = 'source-in';
          q.fillStyle = o.b;
          q.fillRect(0, 0, im.naturalWidth, im.naturalHeight);
        }),
        i = L.n > 1 ? Math.floor((((t / L.doba) % 1) + 1) * L.n) % L.n : 0,
        s = v / L.h;
      g.save();
      g.globalAlpha = o.a ?? 1;
      g.translate(x, y);
      g.scale(o.zrc ? -1 : 1, 1);
      g.drawImage(
        c,
        (i % L.sl) * fw,
        Math.floor(i / L.sl) * fh,
        fw,
        fh,
        (-L.w * s) / 2,
        -v + (L.zem || 0) * s,
        L.w * s,
        v
      );
      g.restore();
    },
    /* pás mlhy ze šumu; barva 'r,g,b' */
    mlha(y, v, barva, a, posun = 0, d = 0.5, sir = 1.6) {
      const c = plat('mlha|' + barva, 512, 128, 1, (q) => {
        const { W, H, d: n } = sum(),
          im = q.createImageData(W, H),
          b = barva.split(',').map(Number);
        for (let i = 0; i < W * H; i++) {
          const h = Math.floor(i / W) / H,
            okr = Math.sin(Math.PI * h) ** 1.4;
          im.data.set([b[0], b[1], b[2], 255 * okr * Math.max(0, n[i] * 1.5 - 0.42)], i * 4);
        }
        q.putImageData(im, 0, 0);
      });
      const w = R.W * sir;
      let x = ((((posun + D.px(d)) % w) + w) % w) - w;
      g.globalAlpha = a;
      for (; x < R.W; x += w) g.drawImage(c, x, y - v / 2 + D.py(d), w + 1, v);
      g.globalAlpha = 1;
    },
    /* sloupy světla od zdroje [x, y] dolů */
    paprsky(x, y, n, delka, barva, a, t, rozptyl = 0.9, sirka = 90, smer = Math.PI / 2) {
      const c = plat('sloup|' + barva, 64, 256, 1, (q) => {
        const im = q.createImageData(64, 256),
          b = barva.split(',').map(Number);
        for (let j = 0; j < 256; j++)
          for (let i = 0; i < 64; i++) {
            const u = (i - 31.5) / (9 + 20 * (j / 255)),
              v = Math.exp(-u * u) * Math.min(1, j / 16) * (1 - j / 255) ** 1.3;
            im.data.set([b[0], b[1], b[2], v * 255], (j * 64 + i) * 4);
          }
        q.putImageData(im, 0, 0);
      });
      const r = rng(31);
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < n; i++) {
        const f = r() * TAU,
          u = (i + 0.5) / n - 0.5 + (r() - 0.5) * 0.12,
          w = sirka * (0.5 + r());
        g.save();
        g.translate(x + u * sirka * 3, y);
        g.rotate(smer - Math.PI / 2 - u * rozptyl + Math.sin(t * 0.13 + f) * 0.02);
        g.globalAlpha = a * (0.45 + 0.55 * Math.sin(t * (0.21 + r() * 0.25) + f) ** 2);
        g.drawImage(c, -w / 2, 0, w, delka * (0.7 + r() * 0.5));
        g.restore();
      }
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = 1;
    },
    /* poletující částice (plankton, prach, sníh, popel): hloubka dělá velikost, jas i paralaxu */
    smeti(sd, n, t, o) {
      const r = rng(sd),
        { y0 = 0, y1 = R.H, vx = 0, vy = 0, r0 = 1, r1 = 4, barva = '220,240,255', a = 0.6, kyv = 8, op } = o,
        h = y1 - y0;
      for (let i = 0; i < n; i++) {
        const z = 0.25 + 0.75 * r() ** 1.6,
          f = r() * TAU,
          x = r() * R.W * 1.2 + vx * z * t + Math.sin(t * 0.5 + f) * kyv * z + D.px(z * 1.4),
          y = r() * h + vy * z * t + Math.cos(t * 0.37 + f) * kyv * 0.5 * z,
          w = R.W * 1.2;
        D.svit(
          (((x % w) + w) % w) - R.W * 0.1,
          y0 + (((y % h) + h) % h),
          mix(r0, r1, z) * 2.2,
          barva,
          a * z * (0.7 + 0.3 * Math.sin(t * 1.1 + f)),
          op
        );
      }
    },
    /* hladká křivka přes body */
    krivka(P, n = 14) {
      const o = [];
      for (let i = 0; i < P.length - 1; i++) {
        const a = P[Math.max(0, i - 1)],
          b = P[i],
          c = P[i + 1],
          d = P[Math.min(P.length - 1, i + 2)];
        for (let k = 0; k < n; k++) {
          const u = k / n,
            q = [];
          for (const e of [0, 1])
            q.push(
              0.5 *
                (2 * b[e] +
                  (c[e] - a[e]) * u +
                  (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * u * u +
                  (3 * b[e] - a[e] - 3 * c[e] + d[e]) * u * u * u)
            );
          o.push(q);
        }
      }
      o.push(P[P.length - 1]);
      return o;
    },
    /* světlá nit: záře ve třech tloušťkách, tenké jádro a pulzy, které po ní běží */
    nit(B0, t, o = {}) {
      const { a = 1, sila = 1, do_ = 1, pulz = 1, barva = '156,242,200', rych = 150 } = o;
      if (B0.length < 2 || a <= 0) return null;
      const s = [0];
      for (let i = 1; i < B0.length; i++)
        s.push(s[i - 1] + Math.hypot(B0[i][0] - B0[i - 1][0], B0[i][1] - B0[i - 1][1]));
      const L = s[s.length - 1] * do_,
        na = (d) => {
          let i = 1;
          while (i < s.length - 1 && s[i] < d) i++;
          const u = sat((d - s[i - 1]) / (s[i] - s[i - 1] || 1));
          return [mix(B0[i - 1][0], B0[i][0], u), mix(B0[i - 1][1], B0[i][1], u)];
        };
      g.beginPath();
      g.moveTo(B0[0][0], B0[0][1]);
      for (let i = 1; i < B0.length && s[i] < L; i++) g.lineTo(B0[i][0], B0[i][1]);
      const kon = na(L);
      g.lineTo(kon[0], kon[1]);
      g.lineCap = g.lineJoin = 'round';
      g.globalCompositeOperation = 'lighter';
      g.strokeStyle = `rgb(${barva})`;
      for (const [w, q] of [
        [22, 0.05],
        [12, 0.09],
        [5.5, 0.24],
        [2.6, 0.55],
      ]) {
        g.lineWidth = w * sila;
        g.globalAlpha = q * a;
        g.stroke();
      }
      g.globalCompositeOperation = 'source-over';
      g.strokeStyle = '#f4fff9';
      g.lineWidth = 1.3 * sila;
      g.globalAlpha = 0.95 * a;
      g.stroke();
      g.globalAlpha = 1;
      if (pulz) {
        const d = 190;
        for (let q = (((t * rych) % d) + d) % d; q < L; q += d) {
          const [x, y] = na(q);
          D.svit(x, y, 13 * sila, '214,255,236', 0.85 * a * pulz);
        }
      }
      return { kon, na, L };
    },
    /* nápis se stínem ze skladu; vrací šířku */
    napis(txt, x, y, vel, o = {}) {
      const { barva = '#fff8ea', rez = `600 ${vel}px ${RADKOVE}`, zar = 'left', a = 1, prost = 0, stin = 0.75 } = o;
      if (a <= 0) return 0;
      g.font = rez;
      if ('letterSpacing' in g) g.letterSpacing = prost + 'px';
      const w = Math.ceil(g.measureText(txt).width) + 2,
        h = vel * 1.7,
        p = Math.ceil(vel * 0.6);
      if ('letterSpacing' in g) g.letterSpacing = '0px';
      const c = D.plat(`t|${txt}|${rez}|${barva}|${prost}|${stin}`, w + 2 * p, h + 2 * p, (q) => {
        q.font = rez;
        if ('letterSpacing' in q) q.letterSpacing = prost + 'px';
        q.textBaseline = 'middle';
        q.fillStyle = barva;
        q.shadowColor = `rgba(0,4,12,${stin})`;
        q.shadowBlur = vel * 0.42 * kk();
        q.fillText(txt, p, p + h / 2);
        q.shadowBlur = vel * 0.1 * kk();
        q.fillText(txt, p, p + h / 2);
        return document.fonts ? document.fonts.check(rez, txt) : true;
      });
      let x0 = zar === 'center' ? x - w / 2 : zar === 'right' ? x - w : x;
      x0 = Math.max(10, Math.min(R.W - 10 - w, x0));
      g.globalAlpha = a;
      g.drawImage(c, x0 - p, y - h / 2 - p, w + 2 * p, h + 2 * p);
      ohlasR(g, txt, x0, y - vel * 0.42, x0 + w, y + vel * 0.44, vel);
      g.globalAlpha = 1;
      return w;
    },
    titul: (txt, x, y, vel, o = {}) =>
      D.napis(txt, x, y, vel, { rez: `${o.kur ? 'italic 420' : o.tuc || 650} ${vel}px ${TITUL}`, ...o }),
    /* titulek zastávky vlevo nahoře: datum na kalendáři a velký název */
    zastavka(kdy, nazev, t, stin = 1) {
      const x = D.tel ? 18 : Math.max(28, R.W * 0.042),
        y = D.T + (D.tel ? 14 : 22),
        u = hl(sat((t - 0.35) / 0.9)),
        v = D.tel ? 25 : Math.round(Math.max(27, Math.min(46, R.W * 0.027)));
      /* měkký stín pod titulkem, aby byl čitelný i na světlém obrazu */
      const c = plat('stin', 128, 64, 1, (q) => {
        q.scale(1, 0.5);
        const gr = q.createRadialGradient(64, 64, 0, 64, 64, 64);
        for (let i = 0; i <= 8; i++)
          gr.addColorStop(i / 8, `rgba(2,8,16,${(0.62 * Math.exp(-((i / 8) ** 2) * 3.4) * (1 - i / 8)).toFixed(3)})`);
        q.fillStyle = gr;
        q.fillRect(0, 0, 128, 128);
      });
      g.font = `650 ${v}px ${TITUL}`;
      const sw = Math.max(130, g.measureText(nazev).width);
      g.globalAlpha = u * stin;
      g.drawImage(c, x - sw * 0.38 - 30, y - v * 1.7, sw * 1.76 + 60, v * 5.2);
      g.globalAlpha = 1;
      D.napis(kdy.toUpperCase(), x, y - (1 - u) * 6, D.tel ? 12 : 13.5, { barva: '#b6f5d6', prost: 1.6, a: u });
      D.titul(nazev, x - 1, y + v * 0.95 + (1 - hl(sat((t - 0.55) / 1))) * 10, v, { a: hl(sat((t - 0.55) / 1)) });
      return y + v * 1.6;
    },
    /* popisek s čárkou k místu v obraze */
    stitek(txt, x, y, tx, ty, a = 1, vel = 15) {
      if (a <= 0) return;
      const u = hl(sat(a)),
        ex = mix(x, tx, u),
        ey = mix(y, ty, u);
      g.globalAlpha = u * 0.8;
      g.strokeStyle = '#fff8e6';
      g.lineWidth = 1.1;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(ex, ey);
      g.stroke();
      g.globalAlpha = 1;
      D.svit(x, y, 9, '255,248,226', u * 0.9);
      const vp = tx >= x;
      g.font = `600 ${vel}px ${RADKOVE}`;
      const w = g.measureText(txt).width;
      let x0 = vp ? tx + 9 : tx - 9 - w;
      x0 = Math.max(16, Math.min(R.W - 16 - w, x0));
      g.globalAlpha = u * 0.5;
      g.fillStyle = '#04101a';
      g.beginPath();
      g.roundRect(x0 - 9, ty - vel * 0.86, w + 18, vel * 1.72, vel * 0.5);
      g.fill();
      g.globalAlpha = 1;
      D.napis(txt, x0, ty, vel, { a: u });
    },
    /* vysvětlivka na tmavém proužku, čitelná i na sněhu a v záři */
    popis(txt, x, y, vel = 16, a = 1, o = {}) {
      if (a <= 0) return;
      g.font = `600 ${vel}px ${RADKOVE}`;
      const w = Math.min(g.measureText(txt).width, R.W - 36),
        zar = o.zar || 'center',
        x0 = Math.max(18, Math.min(R.W - 18 - w, zar === 'center' ? x - w / 2 : zar === 'right' ? x - w : x));
      g.globalAlpha = 0.46 * a;
      g.fillStyle = '#04101a';
      g.beginPath();
      g.roundRect(x0 - 13, y - vel * 0.95, w + 26, vel * 1.9, vel * 0.7);
      g.fill();
      g.globalAlpha = 1;
      D.napis(txt, x0, y, vel, { a, barva: o.barva, stin: 0.35 });
    },
    /* ztmavení okrajů, aby oko zůstalo uprostřed */
    vineta(a = 0.55) {
      const c = D.plat('vineta', 320, 180, (q) => {
        const gr = q.createRadialGradient(160, 90, 60, 160, 90, 190);
        gr.addColorStop(0, 'rgba(0,3,10,0)');
        gr.addColorStop(1, 'rgba(0,3,10,1)');
        q.fillStyle = gr;
        q.fillRect(0, 0, 320, 180);
      });
      g.globalAlpha = a;
      g.drawImage(c, 0, 0, R.W, R.H);
      g.globalAlpha = 1;
    },
  };
  return D;
}
