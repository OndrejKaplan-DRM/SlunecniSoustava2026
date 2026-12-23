// Soustava 200 – stínohra (F-SLU-10, 3.2): dějiny lidí jako papírové stíny před zářící stěnou, zatímco světlo bloudí Sluncem.
// Plátno s násobením přes pohled pod ním: čím dál od diváka, tím světlejší papír. Loutky mají skutečný pohyb lidského těla
// (tools/postavy/stinohra_p01.py: tělo MakeHuman CC0, pohyb CMU mocap), mamut je silueta z PhyloPic (Kamil S. Jaron, CC0)
// rozpohybovaná po kloubech (zvirata.py), ruce s Věstonickou venuší jsou vykreslené předem (venuse.py, blender_ruce.py; tvar
// podle fotografií originálu v Moravském zemském muzeu: výška 111 mm, šířka 43 mm). Galileo promítá obraz Slunce na papír
// (tak kreslil skvrny roku 1612; do Slunce se dalekohledem nikdy nedívá přímo). Krajiny, stromy, loďky a místnost kreslí kód.
import { obr, prednacti } from '../../render/pribehy/obrazky.js';
import P from '../../data/stinohra.json';

const CSS = `
#pb-stin { inset: 0; width: 100%; height: 100%; z-index: 55; mix-blend-mode: multiply; opacity: 0; transition: opacity 1.1s; }
#pb-stin.on { opacity: 1; }
`;
const TAU = Math.PI * 2,
  /* papír od nejbližšího k nejvzdálenějšímu */
  T0 = '#2a0c03',
  T1 = '#5b260c',
  T2 = '#8f4d22',
  T3 = '#c08750',
  T4 = '#e2ba86';
const hl = (u) => u * u * (3 - 2 * u),
  sat = (u) => Math.max(0, Math.min(1, u)),
  mix = (a, b, u) => a + (b - a) * u,
  nahoda = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const SOSKA = 8;

/* g = plátno v jednotkách 1600 × 900 (na telefonu na výšku se výřez soustředí kolem x = 800), G = { w: viditelná šířka, uz } */
function nastroje(g, G) {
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

/* ---------- šest obrazů; t = sekundy od začátku ---------- */
const SCENY = {
  /* 160 000 let: doba ledová, dva neandertálci se plíží k mamutům */
  neandertalec(g, N, G, t) {
    N.stena(1010, 470, 1150);
    const p = Math.sin(t * 0.12) * 14 + t * 3;
    g.save();
    g.translate(-p * 0.25, 0);
    N.hory(T4, 560, 250, 7, '#fff3dc');
    g.restore();
    g.save();
    g.translate(-p * 0.5, 0);
    N.hory(T3, 610, 150, 21);
    const v2 = 0.34;
    for (const [x, f] of [
      [1240, 0.2],
      [1390, 0.6],
      [1500, 0.05],
    ])
      N.loutka('mamut', t * 0.8, x - t * N.rychlost('mamut', v2) * 0.8, 632, v2 * (1 - f * 0.3), {
        barva: T3,
        f,
        zrc: P.mamut && P.mamut.vpravo,
      });
    N.pas(T2, 640, 26, 5, 420);
    for (const [x, h] of [
      [150, 120],
      [215, 86],
      [1475, 130],
      [1560, 92],
      [560, 60],
    ])
      N.smrk(T2, x, 646, h, x);
    g.restore();
    const vm = G.uz ? 0.62 : 0.98,
      xm = G.uz ? 868 : 1060;
    N.loutka('mamut', t * 0.9, xm - t * N.rychlost('mamut', vm) * 0.9, 742, vm, {
      barva: T1,
      zrc: P.mamut && P.mamut.vpravo,
    });
    N.pas(T1, 738, 20, 12, 520);
    N.trava(T1, -200, 1800, 742, 30, 3, t, 11);
    N.pas(T0, 806, 26, 31, 640);
    const vl = G.uz ? 0.5 : 0.8,
      x1 = G.uz ? 700 : 470,
      rl = 0.55;
    N.loutka('lovec2', t * rl, x1 - (G.uz ? 96 : 250) + t * N.rychlost('lovec2', vl) * rl * 0.5, 812, vl, { f: 0.4 });
    N.loutka('lovec1', t * rl, x1 + t * N.rychlost('lovec1', vl) * rl * 0.5, 820, vl);
    N.trava(T0, -200, 1800, 822, 58, 9, t, 6);
    g.fillStyle = T0;
    g.fillRect(-900, 818, 3400, 130);
    N.vlocky('rgba(120, 66, 30, 0.55)', 90, 4, t, -46, 34, 3.4);
  },
  /* 45 000 let: skupina lidí jde po hřebeni, vzadu stádo sobů */
  lide(g, N, G, t) {
    N.stena(820, 400, 1150, 0.9);
    N.hory(T4, 600, 190, 15, '#fff3dc');
    N.pas(T3, 610, 46, 8, 560);
    for (let k = 0; k < 9; k++) {
      const x = 1500 - k * 118 - t * 9 + (k % 3) * 22;
      sob(g, T3, x, 604 + (k % 3) * 9, 0.62 - (k % 3) * 0.05, t * 1.5 + k, k);
    }
    N.pas(T2, 668, 30, 19, 700);
    for (const [x, h] of [
      [90, 170],
      [170, 120],
      [1400, 150],
      [1490, 205],
      [1570, 140],
    ])
      N.smrk(T2, x, 676, h, x + 3);
    /* hřeben, po kterém jdou */
    const hr = (x) => 742 - 26 * Math.sin((x - 100) / 480) - 9 * Math.sin(x / 170);
    g.fillStyle = T0;
    g.beginPath();
    g.moveTo(-900, 940);
    for (let x = -900; x <= 2500; x += 10) g.lineTo(x, hr(x));
    g.lineTo(2500, 940);
    g.fill();
    N.trava(T0, -200, 1800, 752, 26, 14, t, 8);
    const m = G.uz ? 0.52 : 0.82,
      ry = 0.72,
      x0 = (G.uz ? 905 : 1010) - 20;
    for (const [jm, dx, k, f] of [
      ['muz', 0, 1, 0],
      ['zena', -205, 1.12, 0.3],
      ['dite', -330, 0.98, 0.1],
      ['stary', -505, 1.12, 0.55],
      ['divka', -650, 1.0, 0.8],
    ]) {
      const v = m * k,
        x = x0 + dx * (G.uz ? 0.56 : 1) + t * N.rychlost('zena', m) * ry * 0.45;
      if (G.uz && jm === 'divka') continue;
      N.loutka(jm, t * ry, x, hr(x) + 7, v, { f });
    }
    N.vlocky('rgba(120, 66, 30, 0.4)', 40, 6, t, -30, 16, 2.6);
  },
  /* 29 000 let: ruce tvarují z hroudy hlíny Věstonickou venuši, za nimi oheň */
  venuse(g, N, G, t) {
    const m = 0.5 + 0.5 * Math.sin(t * 7.3) * Math.sin(t * 3.1 + 1);
    N.stena(800, 420 + m * 8, 900 + m * 40, 1.02);
    /* oblouk jeskyně */
    g.fillStyle = T0;
    g.beginPath();
    g.rect(-900, -20, 3400, 980);
    const r = nahoda(29);
    g.moveTo(800 - 760, 960);
    const vl = Array.from({ length: 6 }, (_, i) => [r() * TAU, 3 + i * 4.7 + r() * 2, 0.03 / (1 + i * 0.55)]);
    for (let i = 0; i <= 180; i++) {
      const f = Math.PI + (i / 180) * Math.PI;
      let k = 1;
      for (const [q, c, v] of vl) k += Math.sin(f * c + q) * v;
      g.lineTo(800 + Math.cos(f) * 760 * k * (G.uz ? 0.6 : 1), 560 + Math.sin(f) * 500 * k);
    }
    g.lineTo(800 + 760, 960);
    g.closePath();
    g.fill('evenodd');
    /* proměna hroudy v sošku: osm vykreslených stavů se prolíná */
    const u = sat((t - 0.5) / 4.2) * (SOSKA - 1),
      i = Math.min(SOSKA - 2, Math.floor(u)),
      a = hl(sat((u - i) * 1.25)),
      w = (G.uz ? 640 : 860) * 1.786 /* záběr 56 mm: předloktí sahají až za okraj světla */,
      h = w * 0.86,
      z = 1 + Math.min(0.1, t * 0.012);
    g.save();
    g.translate(800, 470 + Math.sin(t * 1.3) * 3);
    g.scale(z, z);
    for (const [k, al] of [
      [i, 1],
      [i + 1, a],
    ]) {
      const im = obr('stin_soska' + k);
      if (!im || al <= 0) continue;
      g.globalAlpha = al;
      g.drawImage(im, -w / 2, -h / 2, w, h);
    }
    g.restore();
    g.globalAlpha = 1;
    N.vlocky('rgba(70, 26, 8, 0.7)', 26, 9, t, 6, -70, 2.6);
  },
  /* 4 500 let: rampa, dělníci táhnou kvádr na saních, za nimi dvě hotové pyramidy, Nil a loďky */
  pyramidy(g, N, G, t) {
    N.stena(1060, 330, 1200, 0.92);
    const pyr = (b1, b2, x, y, s, v, hot = 1) => {
      /* světlá a stinná stěna, stupně vrstev */
      const n = Math.max(8, Math.round(v / 13)),
        k = Math.round(n * hot);
      for (let i = 0; i < k; i++) {
        const a = 1 - i / n,
          c = 1 - (i + 1) / n,
          y0 = y - (i / n) * v,
          y1 = y - ((i + 1) / n) * v - 0.6,
          d = (s * 0.004 * (n - i)) / n;
        g.fillStyle = b1;
        g.beginPath();
        g.moveTo(x - s * a, y0);
        g.lineTo(x - s * a + d, y1);
        g.lineTo(x + s * 0.24 * a, y1);
        g.lineTo(x + s * 0.24 * a, y0);
        g.fill();
        g.fillStyle = b2;
        g.beginPath();
        g.moveTo(x + s * 0.24 * a, y0);
        g.lineTo(x + s * 0.24 * a, y1);
        g.lineTo(x + s * a - d, y1);
        g.lineTo(x + s * a, y0);
        g.fill();
        void c;
      }
    };
    pyr('#dcb07c', T3, G.uz ? 660 : 420, 640, 210, 262);
    pyr('#d2a26c', '#b57c48', G.uz ? 980 : 1330, 652, 260, 320);
    N.pas(T3, 655, 9, 4, 700);
    /* Nil: vodorovné proužky světla a loďky s čtvercovou plachtou */
    g.fillStyle = '#e8c492';
    g.fillRect(-900, 662, 3400, 26);
    g.fillStyle = T3;
    for (let k = 0; k < 40; k++)
      g.fillRect(((k * 137 + t * 10) % 2000) - 200, 664 + (k % 6) * 4, 40 + (k % 5) * 16, 1.4);
    lodka(g, T2, ((300 + t * 9) % 2000) - 100, 681, 0.62, t);
    lodka(g, T2, ((1000 + t * 7) % 2000) - 100, 685, 0.8, t + 2);
    N.pas(T2, 700, 12, 9, 800);
    for (const [x, h] of [
      [40, 190],
      [120, 150],
      [1490, 210],
      [1570, 165],
      [660, 120],
    ])
      N.palma(T2, x, 706, h, x, t);
    /* rampa stoupá zleva doprava */
    const s = G.uz ? 0.1 : 0.13,
      ry = (x) => 806 - (x - 200) * s;
    g.fillStyle = T0;
    g.beginPath();
    g.moveTo(-900, 950);
    g.lineTo(-900, ry(-900) + 60);
    g.lineTo(-900, 822);
    g.lineTo(120, 814);
    g.lineTo(2500, ry(2500));
    g.lineTo(2500, 950);
    g.fill();
    const v = G.uz ? 0.5 : 0.72,
      rv = 0.62,
      jd = t * N.rychlost('tahac1', v) * rv * 0.55,
      x0 = (G.uz ? 742 : 640) + jd,
      roz = G.uz ? 74 : 112;
    /* kvádr na saních, lano a šest mužů */
    const kx = x0 - (G.uz ? 170 : 300),
      ky = ry(kx),
      uh = -Math.atan(s),
      kv = G.uz ? 0.62 : 1;
    g.save();
    g.translate(kx, ky);
    g.rotate(uh);
    g.scale(kv, kv);
    g.beginPath();
    g.moveTo(-150, -6);
    g.lineTo(118, -6);
    g.quadraticCurveTo(150, -8, 162, -34);
    g.lineTo(172, -30);
    g.quadraticCurveTo(160, 4, 122, 6);
    g.lineTo(-150, 6);
    g.fill();
    for (const x of [-120, -40, 40, 100]) g.fillRect(x, -20, 16, 18);
    g.fillRect(-134, -128, 236, 110);
    /* provazy a hrany kvádru jako prořezané světlo */
    g.strokeStyle = 'rgba(255, 206, 130, 0.75)';
    g.lineWidth = 2;
    g.beginPath();
    for (const x of [-84, 52]) {
      g.moveTo(x, -128);
      g.lineTo(x, -18);
    }
    g.moveTo(-134, -72);
    g.lineTo(102, -72);
    g.stroke();
    g.restore();
    const n = G.uz ? 4 : 6,
      body = [];
    for (let i = n - 1; i >= 0; i--) {
      const jm = i % 2 ? 'tahac2' : 'tahac1',
        x = x0 + i * roz;
      N.loutka(jm, t * rv, x, ry(x) + 7, v, { f: i * 0.23 });
      const d = P[jm];
      if (d)
        body.push([
          x + (((P.tahac1.lano || [285, 129])[0] - d.w / 2) * v) / 1,
          ry(x) + 7 - (d.h - d.zem - (P.tahac1.lano || [285, 129])[1]) * v,
        ]);
    }
    body.reverse();
    g.strokeStyle = T0;
    g.lineWidth = G.uz ? 3 : 4.5;
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(kx + 160 * kv, ky - 40 * kv - 160 * kv * s);
    body.forEach((b, i) => {
      const [px, py] = i ? body[i - 1] : [kx + 160 * kv, ky - 40 * kv - 160 * kv * s];
      g.quadraticCurveTo((px + b[0]) / 2, (py + b[1]) / 2 + 5, b[0], b[1]);
    });
    g.stroke();
    if (!G.uz) N.loutka('dozorce', 0, 250, ry(250) + 5, 0.74);
    N.vlocky('rgba(120, 66, 30, 0.4)', 40, 12, t, 60, 5, 2.2);
  },
  /* 1612: tmavá místnost, paprsek z okna jde dalekohledem na papír, Galileo obkresluje skvrny */
  galileo(g, N, G, t) {
    const o = G.uz ? 0.62 : 1,
      X = (x) => 800 + (x - (G.uz ? 1080 : 800)) * o,
      Y = (y) => 470 + (y - 470) * (G.uz ? 0.74 : 1);
    /* pokoj: papír přes celý obraz, světlo z něj vykrojí okno, paprsek a obraz Slunce */
    const c = N.pokoj || (N.pokoj = document.createElement('canvas')),
      q = c.getContext('2d'),
      m = 0.5;
    if (c.width !== 1700) ((c.width = 1700), (c.height = 460));
    q.setTransform(m, 0, 0, m, 850 - 800 * m, 0);
    q.globalCompositeOperation = 'source-over';
    q.fillStyle = '#4a1c08';
    q.fillRect(-900, 0, 3400, 920);
    const zd = q.createRadialGradient(X(1010), Y(420), 60, X(1010), Y(420), 1000);
    zd.addColorStop(0, 'rgba(126, 66, 28, 0.9)');
    zd.addColorStop(1, 'rgba(42, 12, 3, 0.95)');
    q.fillStyle = zd;
    q.fillRect(-900, 0, 3400, 920);
    q.globalCompositeOperation = 'destination-out';
    /* okno se šesti tabulkami; okenice nechá projít jen paprsek k dalekohledu */
    q.fillStyle = 'rgba(0, 0, 0, 0.96)';
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 3; j++) q.fillRect(X(118 + i * 92), Y(96 + j * 98), 80 * o, 86 * (G.uz ? 0.74 : 1));
    /* paprsek: od okna k dalekohledu, za okulárem se rozšiřuje na papír */
    const pas = (b, a) => {
      q.fillStyle = `rgba(0, 0, 0, ${a})`;
      q.beginPath();
      b.forEach(([x, y], i) => (i ? q.lineTo(X(x), Y(y)) : q.moveTo(X(x), Y(y))));
      q.fill();
    };
    pas(
      [
        [250, 190],
        [250, 250],
        [560, 352],
        [566, 334],
      ],
      0.3
    );
    pas(
      [
        [754, 397],
        [752, 409],
        [1010, 566],
        [1046, 432],
      ],
      0.26
    );
    /* obraz Slunce na papíře */
    const sx = X(1030),
      sy = Y(500),
      sr = 76 * (G.uz ? 0.68 : 1);
    q.fillStyle = 'rgba(0, 0, 0, 0.5)';
    q.save();
    q.translate(sx, sy);
    q.rotate(0.1);
    q.scale(G.uz ? 0.68 : 1, G.uz ? 0.68 : 1);
    q.fillRect(-104, -128, 208, 256);
    q.restore();
    q.fillStyle = 'rgba(0, 0, 0, 1)';
    q.beginPath();
    q.ellipse(sx, sy, sr, sr, 0, 0, TAU);
    q.fill();
    q.globalCompositeOperation = 'source-over';
    /* skvrny přibývají, jak je Galileo kreslí */
    const sk = [
      [-0.3, -0.24, 0.085],
      [-0.18, -0.2, 0.05],
      [0.26, 0.16, 0.1],
      [0.4, 0.2, 0.055],
      [0.33, 0.27, 0.035],
      [-0.05, 0.42, 0.045],
    ];
    sk.forEach(([x, y, r], i) => {
      const a = sat((t - 0.8 - i * 0.75) / 0.6);
      if (a <= 0) return;
      q.fillStyle = `rgba(120, 58, 20, ${0.55 * a})`;
      q.beginPath();
      q.ellipse(sx + x * sr, sy + y * sr, r * sr * 1.7, r * sr * 1.45, 0.3, 0, TAU);
      q.fill();
      q.fillStyle = `rgba(42, 12, 3, ${0.95 * a})`;
      q.beginPath();
      q.ellipse(sx + x * sr, sy + y * sr, r * sr * 0.8, r * sr * 0.7, 0.3, 0, TAU);
      q.fill();
    });
    g.drawImage(c, 0, 0, 1700, 460, 800 - 850 / m, 0, 1700 / m, 460 / m);
    /* prach v paprsku */
    const r = nahoda(12);
    g.fillStyle = 'rgba(120, 60, 24, 0.55)';
    for (let i = 0; i < 46; i++) {
      const u = r(),
        x = mix(760, 1030, u),
        s = mix(6, 62, u),
        y = mix(402, 500, u) + (r() * 2 - 1) * s + Math.sin(t * 0.7 + i) * 5;
      g.beginPath();
      g.arc(X(x), Y(y), 1.1 + r() * 1.4, 0, TAU);
      g.fill();
    }
    g.fillStyle = T0;
    g.strokeStyle = T0;
    /* dalekohled na stativu */
    g.save();
    g.translate(X(658), Y(372));
    g.scale(G.uz ? 0.72 : 1, G.uz ? 0.72 : 1);
    g.rotate(0.355);
    g.fillRect(-118, -13, 150, 26);
    g.fillRect(-126, -17, 14, 34);
    g.fillRect(24, -10, 66, 20);
    g.fillRect(-46, -16, 9, 32);
    g.fillRect(84, -13, 14, 26);
    g.restore();
    g.lineCap = 'round';
    g.lineWidth = 9 * (G.uz ? 0.72 : 1);
    g.beginPath();
    for (const x of [588, 662, 738]) {
      g.moveTo(X(660), Y(384));
      g.lineTo(X(x), Y(x === 662 ? 790 : 800));
    }
    g.stroke();
    /* nakloněná deska s papírem na stojanu */
    g.lineWidth = 8 * (G.uz ? 0.72 : 1);
    g.beginPath();
    g.moveTo(X(1016), Y(636));
    g.lineTo(X(1000), Y(800));
    g.moveTo(X(1050), Y(636));
    g.lineTo(X(1082), Y(800));
    g.stroke();
    g.save();
    g.translate(sx, sy);
    g.rotate(0.1);
    const pk = G.uz ? 0.68 : 1;
    g.lineWidth = 7 * pk;
    g.strokeRect(-112 * pk, -136 * pk, 224 * pk, 272 * pk);
    g.restore();
    /* podlaha, stůl s glóbem a knihami */
    g.fillRect(-900, Y(796), 3400, 300);
    g.fillRect(X(240), Y(640), 270 * o, 16);
    g.fillRect(X(262), Y(650), 14, 160);
    g.fillRect(X(476), Y(650), 14, 160);
    knihy(g, X(262), Y(640), o);
    armila(g, X(418), Y(560), 62 * (G.uz ? 0.7 : 1), t);
    N.loutka('galileo', t * 0.004, X(1206), Y(806), G.uz ? 0.68 : 0.98, {
      zrc: true,
      f: (Math.sin(t * 2.2) * 0.5 + 0.5) * 0.9,
    });
  },
  /* před chvílí: máma zvedá miminko k obličeji */
  dite(g, N, G, t) {
    N.stena(800, 400, 1050, 0.95);
    const im = obr('stin_narozeni'),
      d = P.narozeni;
    if (!im || !d) return;
    const f = Math.floor(((t / 4.6) % 1) * d.n) % d.n,
      v = (G.uz ? 1.15 : 1.72) * (1 + Math.min(0.08, t * 0.012)),
      w = d.w * v,
      h = d.h * v;
    g.drawImage(
      im,
      (f % d.sl) * d.w,
      Math.floor(f / d.sl) * d.h,
      d.w,
      d.h,
      800 - w * 0.5,
      (G.uz ? 90 : 34) - h * 0.1,
      w,
      h
    );
    N.vlocky('rgba(150, 88, 44, 0.35)', 34, 20, t, 7, -13, 2.4);
  },
};

/* sob: tělo, nohy v kroku a paroží (kreslené, malé v dálce) */
function sob(g, barva, x, y, v, t, k) {
  g.save();
  g.translate(x, y);
  g.scale(-v, v);
  g.fillStyle = g.strokeStyle = barva;
  g.lineCap = g.lineJoin = 'round';
  g.beginPath();
  g.ellipse(0, -58, 40, 17, 0.04, 0, TAU);
  g.fill();
  g.beginPath();
  g.moveTo(24, -70);
  g.quadraticCurveTo(50, -78, 56, -98);
  g.lineTo(68, -102);
  g.lineTo(86, -88);
  g.lineTo(82, -82);
  g.lineTo(66, -84);
  g.quadraticCurveTo(58, -52, 30, -46);
  g.fill();
  g.lineWidth = 4;
  for (const [px, f] of [
    [-28, 0],
    [-20, 3.1],
    [24, 1.6],
    [32, 4.7],
  ]) {
    const a = Math.sin(t * 2 + f + k) * 9;
    g.beginPath();
    g.moveTo(px, -50);
    g.lineTo(px + a * 0.5, -26);
    g.lineTo(px + a - 2, 0);
    g.stroke();
  }
  if (k % 3) {
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(60, -102);
    g.quadraticCurveTo(36, -124, 48, -152);
    g.moveTo(47, -122);
    g.lineTo(62, -130);
    g.moveTo(44, -136);
    g.lineTo(58, -148);
    g.moveTo(64, -102);
    g.quadraticCurveTo(76, -112, 82, -122);
    g.stroke();
  }
  g.restore();
}
/* loďka z rákosu se čtvercovou plachtou */
function lodka(g, barva, x, y, v, t) {
  g.save();
  g.translate(x, y + Math.sin(t * 1.4) * 1.5);
  g.scale(v, v);
  g.fillStyle = g.strokeStyle = barva;
  g.beginPath();
  g.moveTo(-66, -22);
  g.quadraticCurveTo(-46, 2, 0, 3);
  g.quadraticCurveTo(50, 2, 74, -30);
  g.quadraticCurveTo(48, -10, 0, -9);
  g.quadraticCurveTo(-44, -10, -66, -22);
  g.fill();
  g.lineWidth = 2.6;
  g.beginPath();
  g.moveTo(6, -8);
  g.lineTo(6, -86);
  g.stroke();
  g.beginPath();
  g.moveTo(-20, -82);
  g.quadraticCurveTo(8, -76, 34, -82);
  g.quadraticCurveTo(44, -50, 34, -24);
  g.quadraticCurveTo(8, -18, -20, -24);
  g.quadraticCurveTo(-10, -52, -20, -82);
  g.fill();
  g.fillRect(-36, -22, 5, 15);
  g.beginPath();
  g.arc(-33.5, -26, 4, 0, TAU);
  g.fill();
  g.restore();
}
function knihy(g, x, y, o) {
  g.save();
  g.translate(x, y);
  g.scale(o, o);
  for (const [px, w, h] of [
    [0, 92, 15],
    [6, 80, 12],
    [2, 86, 17],
  ]) {
    g.translate(0, -h - 1.5);
    g.fillRect(px, 0, w, h);
  }
  g.restore();
}
/* armilární sféra: kruhy, které se pomalu otáčejí */
function armila(g, x, y, r, t) {
  g.save();
  g.translate(x, y);
  g.lineWidth = r * 0.075;
  g.beginPath();
  g.arc(0, 0, r, 0, TAU);
  g.stroke();
  g.lineWidth = r * 0.05;
  for (const [a, k] of [
    [0.41, 0.3],
    [-0.41, 0.24],
    [0.05, 0.42],
  ]) {
    g.beginPath();
    g.ellipse(0, 0, r * 0.96, r * Math.abs(k + 0.12 * Math.sin(t * 0.5 + a * 6)), a, 0, TAU);
    g.stroke();
  }
  g.beginPath();
  g.arc(0, 0, r * 0.13, 0, TAU);
  g.fill();
  g.lineWidth = r * 0.06;
  g.beginPath();
  g.moveTo(0, r);
  g.lineTo(0, r * 1.2);
  g.stroke();
  g.fillRect(-r * 0.4, r * 1.19, r * 0.8, r * 0.1);
  g.restore();
}

/* listy a obrázky, které obrazy potřebují (načtou se se začátkem příběhu) */
const LISTY = [...Object.keys(P).map((k) => 'stin_' + k), ...Array.from({ length: SOSKA }, (_, k) => 'stin_soska' + k)];

export { SCENY };
export function createStinohra() {
  const st = document.createElement('style');
  st.textContent = CSS;
  document.head.appendChild(st);
  const cv = document.createElement('canvas');
  cv.id = 'pb-stin';
  cv.className = 'pb';
  document.body.appendChild(cv);
  const g = cv.getContext('2d'),
    G = { m: 1, uz: false, w: 1600 };
  let N = null,
    je = null,
    t0 = 0,
    posl = 0,
    raf = 0,
    cas = 0;
  function snimek(now) {
    raf = 0;
    if (!je) return;
    raf = requestAnimationFrame(snimek);
    if (now - posl < 38) return;
    posl = now;
    const d = Math.min(window.devicePixelRatio || 1, 1.25),
      W = Math.round(innerWidth * d),
      H = Math.round(innerHeight * d);
    if (cv.width !== W || cv.height !== H) ((cv.width = W), (cv.height = H));
    /* výřez: na šířku se obraz 1600 × 900 vyplní, na výšku zůstane výška a soustředí se střed */
    G.m = Math.max(W / 1600, H / 900);
    G.w = W / G.m;
    G.uz = G.w < 900;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, W, H);
    const t = (now - t0) / 1000,
      u = hl(sat(t / 1.5));
    g.setTransform(G.m, 0, 0, G.m, W / 2 - 800 * G.m, H - 900 * G.m);
    /* příchod: jeviště se zvedne zespodu, jako když loutkář vystrčí loutky */
    g.translate(800, 900);
    g.rotate((1 - u) * 0.022);
    g.translate(-800, -900 + (1 - u) * 120);
    SCENY[je](g, N, G, t);
    /* zadní okraj plátna: měkké ztmavení po stranách */
    g.setTransform(1, 0, 0, 1, 0, 0);
    const v = g.createRadialGradient(W / 2, H * 0.46, Math.min(W, H) * 0.45, W / 2, H * 0.5, Math.hypot(W, H) * 0.56);
    v.addColorStop(0, 'rgba(42, 12, 3, 0)');
    v.addColorStop(1, 'rgba(42, 12, 3, 0.72)');
    g.fillStyle = v;
    g.fillRect(0, 0, W, H);
  }
  const O = {
    /* načte listy předem (volá se na začátku příběhu P01) */
    nacti: () => prednacti(...LISTY),
    ukaz(jm, rychle) {
      clearTimeout(cas);
      if (!jm || jm === '0') {
        cv.classList.remove('on');
        document.body.classList.remove('pb-stin');
        cas = setTimeout(() => (je = null), rychle ? 0 : 1200);
        if (rychle) je = null;
        return;
      }
      if (!SCENY[jm]) throw new Error('stínohra: neznámý obraz ' + jm);
      O.nacti();
      N = N || nastroje(g, G);
      const vloz = () => {
        je = jm;
        t0 = performance.now() - (rychle ? 6000 : 0);
        posl = 0;
        cv.classList.add('on');
        document.body.classList.add('pb-stin'); /* titulek leží na tmavé zemi stínohry */
        if (!raf) raf = requestAnimationFrame(snimek);
      };
      if (je && !rychle) {
        cv.classList.remove('on');
        cas = setTimeout(vloz, 620);
      } else vloz();
    },
    stav: () => je,
    prvek: cv,
  };
  return O;
}
