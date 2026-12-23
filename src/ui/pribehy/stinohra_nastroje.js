// Soustava 200 – stínohra (F-SLU-10, 3.2): papír, světlo a loutky. Kreslicí nástroje pro obrazy ve stinohra_obrazy.js: stěna, hory,
// tráva, vločky, loutky po snímcích a jejich obrys. Jednotky plátna 1600 × 900.
import { obr } from '../../render/pribehy/obrazky.js';
import P from '../../data/stinohra.json';

export const TAU = Math.PI * 2,
  /* papír od nejbližšího k nejvzdálenějšímu */
  T0 = '#2a0c03',
  T1 = '#5b260c',
  T2 = '#8f4d22',
  T3 = '#c08750',
  T4 = '#e2ba86';
export const hl = (u) => u * u * (3 - 2 * u),
  sat = (u) => Math.max(0, Math.min(1, u)),
  mix = (a, b, u) => a + (b - a) * u,
  nahoda = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

/* g = plátno v jednotkách 1600 × 900 (na telefonu na výšku se výřez soustředí kolem x = 800), G = { w: viditelná šířka, uz } */
export function nastroje(g, G) {
  const pom = document.createElement('canvas'),
    q = pom.getContext('2d');
  const N = {
    /* jeden snímek loutky; x = střed, y = zem, v = zvětšení listu, barva = papír (vzdálenější se obarví) */
    loutka(jm, t, x, y, v, o = {}) {
      const d = P[jm],
        im = obr('stin_' + jm);
      if (!d || !im) return;
      const f = Math.floor(((((t / d.doba + (o.f || 0)) % 1) + 1) % 1) * d.n) % d.n,
        sx = (f % d.sl) * d.w,
        sy = Math.floor(f / d.sl) * d.h,
        w = d.w * v,
        h = d.h * v,
        dy = y - (d.h - d.zem) * v;
      g.save();
      if (o.zrc) {
        g.translate(2 * x, 0);
        g.scale(-1, 1);
      }
      if (o.barva && o.barva !== T0) {
        const m = Math.min(1, G.m * v * 1.1),
          W = Math.max(1, Math.round(d.w * m)),
          H = Math.max(1, Math.round(d.h * m));
        if (pom.width < W || pom.height < H)
          ((pom.width = Math.max(pom.width, W)), (pom.height = Math.max(pom.height, H)));
        q.globalCompositeOperation = 'source-over';
        q.clearRect(0, 0, W + 1, H + 1);
        q.drawImage(im, sx, sy, d.w, d.h, 0, 0, W, H);
        q.globalCompositeOperation = 'source-in';
        q.fillStyle = o.barva;
        q.fillRect(0, 0, W, H);
        g.drawImage(pom, 0, 0, W, H, x - w / 2, dy, w, h);
      } else g.drawImage(im, sx, sy, d.w, d.h, x - w / 2, dy, w, h);
      g.restore();
    },
    /* rychlost chůze v jednotkách za sekundu, aby chodidla neklouzala */
    rychlost: (jm, v) => (P[jm] ? (P[jm].krok * v) / P[jm].doba : 0),
    /* záře stěny: uprostřed nechá světlo projít, k okrajům houstne papír */
    stena(x, y, r, sila = 1) {
      const gr = g.createRadialGradient(x, y, r * 0.12, x, y, r);
      gr.addColorStop(0, 'rgba(255, 240, 205, 0)');
      gr.addColorStop(0.45, `rgba(206, 132, 66, ${0.34 * sila})`);
      gr.addColorStop(1, `rgba(74, 28, 8, ${0.9 * sila})`);
      g.fillStyle = gr;
      g.fillRect(-900, -20, 3400, 960);
    },
    pas(barva, y, amp, seed, delka = 260, dole = 940) {
      const r = nahoda(seed),
        a = Array.from({ length: 7 }, () => [r() * TAU, (0.6 + r() * 1.3) / delka, r()]);
      g.fillStyle = barva;
      g.beginPath();
      g.moveTo(-900, dole);
      for (let x = -900; x <= 2500; x += 9) {
        let v = 0;
        a.forEach(([f, k, s], i) => (v += (Math.sin(x * k * TAU * (1 + i * 0.9) + f) * (0.5 + s)) / (1 + i * 1.25)));
        g.lineTo(x, y - v * amp * 0.5);
      }
      g.lineTo(2500, dole);
      g.fill();
    },
    /* hory s ostrými hřebeny a ledovcem (vykrojené světlo) */
    hory(barva, y, amp, seed, led) {
      const r = nahoda(seed),
        b = [];
      let x = -900;
      while (x < 2500) {
        const s = 90 + r() * 170,
          v = amp * (0.35 + 0.65 * r());
        b.push(
          [x, y - v * 0.15],
          [x + s * 0.32, y - v * 0.62],
          [x + s * 0.5, y - v],
          [x + s * 0.64, y - v * 0.72],
          [x + s * 0.8, y - v * 0.5]
        );
        x += s;
      }
      g.fillStyle = barva;
      g.beginPath();
      g.moveTo(-900, 940);
      b.forEach((p) => g.lineTo(...p));
      g.lineTo(2500, 940);
      g.fill();
      if (!led) return;
      g.fillStyle = led;
      for (let i = 2; i < b.length - 2; i += 5) {
        const [a, c] = b[i];
        g.beginPath();
        g.moveTo(a, c);
        g.lineTo(a - 17, c + 34);
        g.lineTo(a - 7, c + 27);
        g.lineTo(a - 2, c + 48);
        g.lineTo(a + 6, c + 26);
        g.lineTo(a + 14, c + 33);
        g.closePath();
        g.fill();
      }
    },
    /* smrk vystřižený z papíru: patra větví svěšených ke koncům */
    smrk(barva, x, y, h, seed) {
      const r = nahoda(seed),
        n = 11,
        L = [],
        R = [];
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1),
          w = h * (0.02 + 0.19 * Math.pow(u, 0.85)) * (0.8 + r() * 0.4),
          yy = y - h * (1 - u * 0.9);
        L.push([x - w * 0.34, yy - h * 0.022], [x - w, yy + h * 0.035 + r() * h * 0.012]);
        R.push([x + w * 0.34, yy - h * 0.022], [x + w * (0.8 + r() * 0.35), yy + h * 0.035 + r() * h * 0.012]);
      }
      g.fillStyle = barva;
      g.beginPath();
      g.moveTo(x, y - h * 1.03);
      R.forEach((p) => g.lineTo(...p));
      g.lineTo(x + h * 0.016, y - h * 0.06);
      g.lineTo(x + h * 0.02, y + 6);
      g.lineTo(x - h * 0.02, y + 6);
      g.lineTo(x - h * 0.016, y - h * 0.06);
      L.reverse().forEach((p) => g.lineTo(...p));
      g.fill();
    },
    trava(barva, x0, x1, y, h, seed, t = 0, husto = 7) {
      const r = nahoda(seed);
      g.fillStyle = barva;
      g.beginPath();
      for (let x = x0; x < x1; x += husto * (0.4 + r())) {
        const v = h * (0.35 + 0.75 * r()),
          s = (r() - 0.35) * v * 0.75 + Math.sin(t * 1.4 + x * 0.012) * v * 0.1,
          w = 1.5 + r() * 2.2;
        g.moveTo(x - w, y + 5);
        g.quadraticCurveTo(x - w * 0.4 + s * 0.3, y - v * 0.6, x + s, y - v);
        g.quadraticCurveTo(x + w * 0.9 + s * 0.3, y - v * 0.55, x + w, y + 5);
      }
      g.fill();
    },
    palma(barva, x, y, h, seed, t) {
      const r = nahoda(seed),
        nk = (r() - 0.5) * h * 0.24,
        tx = x + nk,
        ty = y - h;
      g.fillStyle = barva;
      g.beginPath();
      g.moveTo(x - h * 0.028, y + 6);
      g.quadraticCurveTo(x + nk * 0.2 - h * 0.016, y - h * 0.55, tx - h * 0.012, ty);
      g.lineTo(tx + h * 0.012, ty);
      g.quadraticCurveTo(x + nk * 0.2 + h * 0.016, y - h * 0.55, x + h * 0.03, y + 6);
      g.fill();
      for (let k = 0; k < 13; k++) {
        const a = (k / 12) * Math.PI * 1.36 - Math.PI * 1.18 + (r() - 0.5) * 0.16,
          l = h * (0.4 + r() * 0.13),
          kv = Math.sin(t * 1.1 + k) * 0.03,
          B = [];
        for (let i = 0; i <= 12; i++) {
          const u = i / 12,
            f = a + kv;
          B.push([tx + Math.cos(f) * l * u, ty + Math.sin(f) * l * u + l * 0.58 * u * u]);
        }
        g.beginPath();
        for (let i = 1; i < 12; i++) {
          const [px, py] = B[i],
            [nx, ny] = B[i + 1],
            f = Math.atan2(ny - py, nx - px),
            d = l * 0.2 * Math.sin((i / 12) * Math.PI * 0.94 + 0.12);
          for (const s of [-1, 1]) {
            g.moveTo(px, py);
            g.lineTo(px + Math.cos(f + s * 0.95) * d, py + Math.sin(f + s * 0.95) * d + d * 0.25);
            g.lineTo(nx, ny);
          }
        }
        g.fill();
        g.strokeStyle = barva;
        g.lineWidth = Math.max(1, h * 0.01);
        g.beginPath();
        B.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
        g.stroke();
      }
    },
    /* jemné papírové vločky nebo prach ve světle */
    vlocky(barva, n, seed, t, vx, vy, vel) {
      const r = nahoda(seed);
      g.fillStyle = barva;
      for (let i = 0; i < n; i++) {
        const x = (((r() * 1900 + t * vx * (0.5 + r()) + Math.sin(t + i) * 12) % 1900) + 1900) % 1900,
          y = (((r() * 900 + t * vy * (0.5 + r())) % 900) + 900) % 900,
          s = vel * (0.4 + r());
        g.beginPath();
        g.ellipse(x - 150, y, s, s * 0.6, i + t, 0, TAU);
        g.fill();
      }
    },
  };
  return N;
}
