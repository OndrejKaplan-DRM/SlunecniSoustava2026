// Soustava 200 – P16 Kulička na Václaváku (3.1): atom vodíku zvětšený na Václavské náměstí (F-ATO-03). Plánek je ilustrace
// v měřítku (náměstí dlouhé 750 m, široké 63 m u muzea a 48 m u Můstku podle Pražské informační služby; domy kolem jen
// naznačené). Oblak elektronu má průměr 750 m (2a₀), jádro je kulička o průměru 750 m : 62 930 = 1,19 cm (poloměr protonu
// 0,8409 fm, CODATA 2018) uprostřed náměstí mezi dlažebními kostkami (asi 10 cm). Hledání: ťuknutí přiblíží desetkrát
// k místu ťuknutí, tah posouvá, při největším přiblížení ťuknutí vrátí celý plánek. Jádro zlata ve stejném měřítku asi 4 cm.
import { TAU, rng, hl, sat, mix } from './bunka_kresba.js';

const DELKA = 750,
  W_MUZ = 63,
  W_MUS = 48,
  R_JADRO = 0.0119 / 2 /* m */,
  R_ZLATO = (750 * 7e-15) / 1.3e-10 /* m: jádro 7 fm proti atomu 0,13 nm (HyperPhysics) */,
  ZMAX = 3000,
  BY = -55; /* m: střed plánku kousek k muzeu, ať se vejde muzeum i Můstek */
/* bloky domů po stranách: [od y, do y] v metrech od středu (záporně k muzeu), mezery = ulice */
const BLOKY = [
  [-440, -300],
  [-286, -170],
  [-156, -40],
  [-26, 92],
  [106, 226],
  [240, 378],
];

export function createNamesti(K) {
  const g = K.g;
  const st = { f: '1', tf0: 0, z: 1, ox: 0, oy: BY, anim: null, tah: null, hledalo: 0, posledni: 0 };
  const geo = () => {
    const T = K.H * 0.09 + 18,
      B = K.H * 0.91 - 108,
      cx = K.W * (K.W > 760 ? 0.4 : 0.5),
      cy = (T + B) / 2,
      s0 = (B - T) / 960; /* bodů na metr při z = 1: od muzea po Můstek s popisky */
    return { T, B, cx, cy, s0 };
  };
  const naObr = (x, y) => {
    const { cx, cy, s0 } = geo(),
      s = s0 * st.z;
    return [cx + (x - st.ox) * s, cy + (y - st.oy) * s];
  };
  const naSvet = (sx, sy) => {
    const { cx, cy, s0 } = geo(),
      s = s0 * st.z;
    return [st.ox + (sx - cx) / s, st.oy + (sy - cy) / s];
  };
  const sirka = (y) => mix(W_MUZ, W_MUS, sat((y + DELKA / 2) / DELKA));
  function prejdi(z, ox, oy, ms = 900) {
    st.anim = { z0: st.z, z1: z, x0: st.ox, x1: ox, y0: st.oy, y1: oy, t0: performance.now(), ms };
  }
  function krokAnim(now) {
    const a = st.anim;
    if (!a) return;
    const u = hl(sat((now - a.t0) / a.ms));
    st.z = Math.exp(mix(Math.log(a.z0), Math.log(a.z1), u));
    /* střed se posouvá tak, aby cíl plynule doputoval doprostřed i při velkém přiblížení */
    const w = (st.z - a.z0) / Math.max(1e-6, a.z1 - a.z0);
    const ww = a.z1 === a.z0 ? u : sat(w);
    st.ox = mix(a.x0, a.x1, ww);
    st.oy = mix(a.y0, a.y1, ww);
    if (u >= 1) st.anim = null;
  }
  function plan(now) {
    const { s0 } = geo(),
      s = s0 * st.z;
    g.fillStyle = '#0b0f18';
    g.fillRect(0, 0, K.W, K.H);
    /* domy po obou stranách náměstí */
    g.fillStyle = '#1c2331';
    g.strokeStyle = 'rgba(120, 140, 175, 0.35)';
    g.lineWidth = 1;
    for (const [a, b] of BLOKY)
      for (const str of [-1, 1])
        for (const [d0, d1] of [
          [0, 95],
          [109, 214],
          [228, 340],
          [354, 470],
        ]) {
          /* první řada domů lemuje náměstí, další jsou za ulicemi */
          const w0 = d0 ? W_MUZ / 2 + d0 : sirka(a) / 2 + 2,
            w1 = d0 ? W_MUZ / 2 + d0 : sirka(b) / 2 + 2,
            h0 = d1 - d0,
            o = d0 ? 6 : 0;
          /* rohy bloků trochu nepravidelně (ulice nejsou pravítkem), první řada drží čáru náměstí */
          const j = (k) => {
            const h = Math.imul((a + 1000) * 31 + d0 * 7 + str * 13 + k * 101, 2654435761) >>> 0;
            return ((h % 1000) / 1000 - 0.5) * 16;
          };
          const p = [
            naObr(str * (w0 + (d0 ? j(1) : 0)), a + o + j(2)),
            naObr(str * (w0 + h0 + j(3)), a + o + j(4)),
            naObr(str * (w1 + h0 + j(5)), b - o + j(6)),
            naObr(str * (w1 + (d0 ? j(7) : 0)), b - o + j(8)),
          ];
          g.beginPath();
          p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
          g.closePath();
          g.fill();
          g.stroke();
        }
    /* Národní muzeum nahoře za magistrálou, kopule uprostřed */
    {
      const [x0, y0] = naObr(-52, -DELKA / 2 - 118),
        [x1, y1] = naObr(52, -DELKA / 2 - 48);
      g.fillStyle = '#262c3b';
      g.fillRect(x0, y0, x1 - x0, y1 - y0);
      g.strokeRect(x0, y0, x1 - x0, y1 - y0);
      const [kx, ky] = naObr(0, -DELKA / 2 - 84);
      K.kruh(kx, ky, Math.max(2, 13 * s), '#323a4c');
    }
    /* náměstí: dlažba, uprostřed horní části zelený pás */
    const p = [
      naObr(-W_MUZ / 2, -DELKA / 2),
      naObr(W_MUZ / 2, -DELKA / 2),
      naObr(W_MUS / 2, DELKA / 2),
      naObr(-W_MUS / 2, DELKA / 2),
    ];
    g.fillStyle = '#343c4d';
    g.beginPath();
    p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.fill();
    {
      const [a, b] = [naObr(-7, -DELKA / 2 + 60), naObr(7, -20)];
      g.fillStyle = 'rgba(80, 120, 90, 0.55)';
      g.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
    }
    if (st.z >= 250) dlazba(s);
    /* oblak elektronu: průměr 750 m, střed uprostřed náměstí */
    const [cx, cy] = naObr(0, 0),
      Rk = (DELKA / 2) * s;
    if (Rk < 6000) {
      const gr = g.createRadialGradient(cx, cy, 0, cx, cy, Rk * 1.08);
      for (let i = 0; i <= 8; i++) {
        const u = i / 8;
        gr.addColorStop(u, `rgba(130, 170, 255, ${(0.5 * Math.exp(-2.6 * u)).toFixed(4)})`);
      }
      g.globalCompositeOperation = 'lighter';
      g.fillStyle = gr;
      g.beginPath();
      g.arc(cx, cy, Rk * 1.08, 0, TAU);
      g.fill();
      g.globalCompositeOperation = 'source-over';
      /* okraj oblaku jen naznačený: průměr 750 m */
      g.setLineDash([5, 7]);
      g.strokeStyle = 'rgba(170, 200, 255, 0.45)';
      g.lineWidth = 1.2;
      g.beginPath();
      g.arc(cx, cy, Rk, 0, TAU);
      g.stroke();
      g.setLineDash([]);
    } else {
      g.fillStyle = 'rgba(130, 170, 255, 0.13)';
      g.fillRect(0, 0, K.W, K.H);
    }
    kulicka(cx, cy, R_JADRO * s, '#ff8a56', '#a8361c');
    if (st.z < 3) popisky(cx, cy, Rk);
    if (st.f === 'hledej' || st.hledalo) napoveda(now, cx, cy);
  }
  function kulicka(x, y, r, c1, c2) {
    if (r < 0.5) return;
    K.zar(x + r * 0.35, y + r * 0.5, r * 1.6, 'rgba(0,0,0,0.45)');
    K.koule(x, y, r, c1, c2);
    K.kruh(x - r * 0.35, y - r * 0.4, r * 0.22, 'rgba(255,255,255,0.75)');
  }
  /* dlažební kostky asi 10 cm, jen v obraze */
  function dlazba(s) {
    const [x0, y0] = naSvet(0, 0),
      [x1, y1] = naSvet(K.W, K.H),
      k = 0.1,
      a = 1 / (1 + Math.exp(-(st.z - 420) / 70));
    g.globalAlpha = a;
    for (let j = Math.floor(y0 / k) - 1; j <= Math.ceil(y1 / k); j++)
      for (let i = Math.floor(x0 / k) - 1; i <= Math.ceil(x1 / k); i++) {
        const h = (Math.imul(i * 73856093, 1) ^ Math.imul(j, 19349663)) >>> 0,
          r1 = (h % 1000) / 1000,
          r2 = ((h >>> 10) % 1000) / 1000,
          c = 52 + Math.round(r1 * 26);
        const [sx, sy] = naObr(i * k + (j % 2 ? k / 2 : 0) + (r2 - 0.5) * 0.008, j * k + (r1 - 0.5) * 0.008);
        const d = (k - 0.008) * s;
        g.fillStyle = `rgb(${c}, ${c + 3}, ${c + 9})`;
        g.fillRect(sx - d / 2, sy - d / 2, d, d);
      }
    g.globalAlpha = 1;
  }
  function popisky(cx, cy, Rk) {
    const [mx, my] = naObr(0, -DELKA / 2 - 128),
      [bx, by] = naObr(0, DELKA / 2 + 14);
    K.textPill('Národní muzeum', mx, my, 14, '#f6ecd6', 'center', 600);
    K.textPill('Můstek', bx, by, 14, '#f6ecd6', 'center', 600);
    /* kóta 750 m podél náměstí */
    const [lx, ly0] = naObr(-W_MUZ / 2 - 120, -DELKA / 2),
      [, ly1] = naObr(-W_MUZ / 2 - 120, DELKA / 2);
    g.strokeStyle = 'rgba(255, 240, 210, 0.7)';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(lx, ly0);
    g.lineTo(lx, ly1);
    g.moveTo(lx - 6, ly0);
    g.lineTo(lx + 6, ly0);
    g.moveTo(lx - 6, ly1);
    g.lineTo(lx + 6, ly1);
    g.stroke();
    K.textPill('750 m', lx, (ly0 + ly1) / 2, 14, '#fff2d0', 'center', 700);
    if (st.f !== '1') K.stitek('oblak elektronu', cx + Rk * 0.62, cy - Rk * 0.5, cx + Rk * 0.9, cy - Rk * 0.86, 1, 14);
    if (st.f === 'kulicka' || st.f === 'zlato' || st.f === 'mrak' || st.f === 'bok')
      K.stitek('jádro (uprostřed)', cx, cy, cx + Rk * 0.42, cy + Rk * 0.3, 1, 14);
  }
  function napoveda(now, cx, cy) {
    if (st.z > 900) return;
    const r = 18 + 6 * Math.sin(now / 260);
    g.strokeStyle = 'rgba(255, 230, 170, 0.7)';
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(cx, cy, r, 0, TAU);
    g.stroke();
    K.textPill(
      st.z < 1.5 ? 'ťukni a přibliž se' : `přiblíženo ${Math.round(st.z).toLocaleString('cs-CZ')}×`,
      cx,
      cy + 40,
      14,
      '#fff2d0',
      'center',
      600
    );
  }
  /* lupa: střed náměstí zvětšený tak, aby kulička měla asi 26 bodů */
  function lupa(now) {
    const { cx: pcx, cy: pcy, T, B } = geo(),
      u = hl(sat((now - st.tf0) / 900)),
      r = Math.min(K.W, K.H) * 0.2 * (0.5 + 0.5 * u),
      vlevo = K.W > 760,
      lx = vlevo ? Math.min(K.W - r - 40, pcx + K.W * 0.3) : K.W * 0.72,
      ly = vlevo ? (T + B) / 2 : (T + B) / 2 - (DELKA / 2) * geo().s0 * 0.25,
      sl = 15 / (2 * R_JADRO); /* bodů na metr v lupě: kulička 15 bodů, kostky asi 125 bodů */
    const [jx, jy] = naObr(0, 0);
    g.globalAlpha = u;
    g.strokeStyle = 'rgba(255, 245, 225, 0.7)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(jx, jy);
    g.lineTo(lx - r * 0.9, ly + r * 0.4);
    g.stroke();
    g.save();
    g.beginPath();
    g.arc(lx, ly, r, 0, TAU);
    g.clip();
    g.fillStyle = '#1d222c';
    g.fillRect(lx - r, ly - r, r * 2, r * 2);
    const k = 0.1 * sl;
    const rr = rng(750);
    for (let j = -4; j <= 4; j++)
      for (let i = -4; i <= 4; i++) {
        const c = 54 + Math.round(rr() * 26),
          d = k * 0.92;
        g.fillStyle = `rgb(${c}, ${c + 3}, ${c + 9})`;
        g.fillRect(lx + (i + (j % 2 ? 0.5 : 0)) * k - d / 2 + k * 0.22, ly + j * k - d / 2 + k * 0.3, d, d);
      }
    g.fillStyle = 'rgba(130, 170, 255, 0.12)';
    g.fillRect(lx - r, ly - r, r * 2, r * 2);
    kulicka(lx, ly, R_JADRO * sl, '#ff8a56', '#a8361c');
    g.restore();
    g.strokeStyle = 'rgba(255, 245, 225, 0.85)';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(lx, ly, r, 0, TAU);
    g.stroke();
    K.textPill('jádro: kulička asi 1 cm', lx, ly + r + 18, 14, '#ffe2c8', 'center', 700);
    K.text(
      `zvětšeno asi ${(Math.round(sl / geo().s0 / 100) * 100).toLocaleString('cs-CZ')}×`,
      lx,
      ly + r + 38,
      12.5,
      '#e8e0d0',
      'center',
      500
    );
    g.globalAlpha = 1;
  }
  /* bok: náměstí z boku – domy asi 25 m vysoké a koule atomu, půl nad zemí a půl pod ní */
  function bok(now) {
    const { T } = geo(),
      u = hl(sat((now - st.tb) / 900)),
      w = Math.max(250, Math.min(K.W * 0.36, 360)),
      h = w * 0.62,
      x0 = K.W - w - (K.W > 760 ? 24 : (K.W - w) / 2),
      y0 = K.W > 760 ? T + 40 : K.H * 0.91 - 120 - h,
      zy = y0 + h * 0.82,
      m = (h * 0.7) / (DELKA / 2),
      zx = x0 + w / 2;
    g.globalAlpha = u;
    g.fillStyle = 'rgba(6, 10, 20, 0.86)';
    g.beginPath();
    g.roundRect(x0, y0, w, h, 14);
    g.fill();
    g.save();
    g.beginPath();
    g.roundRect(x0, y0, w, h, 14);
    g.clip();
    const gr = g.createRadialGradient(zx, zy, 0, zx, zy, (DELKA / 2) * m);
    gr.addColorStop(0, 'rgba(140, 180, 255, 0.45)');
    gr.addColorStop(1, 'rgba(140, 180, 255, 0.04)');
    g.fillStyle = gr;
    g.beginPath();
    g.arc(zx, zy, (DELKA / 2) * m, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(40, 30, 24, 0.75)';
    g.fillRect(x0, zy, w, h);
    g.fillStyle = '#8d93a3';
    const rd = rng(25);
    for (let x = zx - (DELKA / 2) * m; x < zx + (DELKA / 2) * m - 3;) {
      const sw = 3 + rd() * 5,
        vy = (18 + rd() * 14) * m;
      g.fillRect(x, zy - vy, sw, vy);
      x += sw + 1;
    }
    g.restore();
    g.strokeStyle = 'rgba(255, 245, 225, 0.5)';
    g.lineWidth = 1;
    g.beginPath();
    g.roundRect(x0, y0, w, h, 14);
    g.stroke();
    K.text('z boku', x0 + 12, y0 + 14, 12.5, '#e8e0d0', 'left', 600);
    K.text('domy asi 25 m', x0 + w - 12, zy + 14, 12.5, '#f6ecd6', 'right', 600);
    K.text('oblak sahá 375 m nad zem', zx, zy - (DELKA / 2) * m * 0.55, 12.5, '#dfe8ff', 'center', 600);
    g.globalAlpha = 1;
  }
  /* jádra ve stejném měřítku: vodík asi 1,2 cm, zlato asi 4 cm (pingpongový míček) */
  function zlato(now) {
    const u = hl(sat((now - st.tz) / 900)),
      w = Math.max(240, Math.min(K.W * 0.34, 330)),
      h = 150,
      x0 = K.W > 760 ? K.W - w - 24 : (K.W - w) / 2,
      y0 = K.W > 760 ? K.H * 0.91 - 110 - h : geo().T + 6,
      m = 1300; /* bodů na metr */
    g.globalAlpha = u;
    g.fillStyle = 'rgba(6, 10, 20, 0.86)';
    g.beginPath();
    g.roundRect(x0, y0, w, h, 14);
    g.fill();
    g.strokeStyle = 'rgba(255, 245, 225, 0.5)';
    g.stroke();
    const y = y0 + h * 0.46;
    kulicka(x0 + w * 0.27, y, R_JADRO * m, '#ff8a56', '#a8361c');
    kulicka(x0 + w * 0.68, y, R_ZLATO * m, '#ffd27a', '#b07a1c');
    K.text('vodík: asi 1 cm', x0 + w * 0.27, y0 + h - 26, 13, '#ffe2c8', 'center', 600);
    K.text('zlato: asi 4 cm', x0 + w * 0.68, y0 + h - 26, 13, '#fff0c0', 'center', 600);
    K.text('jádro na náměstí velkém jako atom', x0 + w / 2, y0 + 14, 12, '#e8e0d0', 'center', 500);
    g.globalAlpha = 1;
  }
  return {
    faze(f, rychle) {
      const now = performance.now();
      st.f = f;
      st.tf0 = rychle ? now - 5000 : now;
      if (f === '1' || f === 'kulicka') ((st.z = 1), (st.ox = 0), (st.oy = BY), (st.anim = null), (st.hledalo = 0));
      if (f === 'mrak' || f === 'zlato') {
        if (st.z > 1.01) rychle ? ((st.z = 1), (st.ox = 0), (st.oy = BY)) : prejdi(1, 0, BY, 1400);
        st.hledalo = 0;
      }
      if (f === 'bok') st.tb = rychle ? now - 5000 : now;
      if (f === 'zlato') ((st.tz = rychle ? now - 5000 : now), (st.tb = st.tb || 0));
    },
    volna: () => st.f === 'hledej',
    stav: () => ({ faze: st.f, z: st.z, ox: st.ox, oy: st.oy }),
    klik(e) {
      if (st.f !== 'hledej') return false;
      st.hledalo = 1;
      const x = e.clientX,
        y = e.clientY;
      st.tah = { x, y, x0: x, y0: y, ox: st.ox, oy: st.oy };
      const pohyb = (q) => {
        if (!st.tah) return;
        const { s0 } = geo(),
          s = s0 * st.z;
        st.anim = null;
        st.ox = st.tah.ox - (q.clientX - st.tah.x0) / s;
        st.oy = st.tah.oy - (q.clientY - st.tah.y0) / s;
      };
      const konec = (q) => {
        window.removeEventListener('pointermove', pohyb);
        window.removeEventListener('pointerup', konec);
        const t = st.tah;
        st.tah = null;
        if (!t || Math.hypot(q.clientX - t.x0, q.clientY - t.y0) > 8) return;
        /* ťuknutí: desetkrát blíž k místu ťuknutí; při největším přiblížení zpátky na celý plánek */
        if (st.z >= ZMAX * 0.99) return prejdi(1, 0, BY, 1200);
        const [wx, wy] = naSvet(q.clientX, q.clientY);
        prejdi(Math.min(ZMAX, st.z * 10), wx, wy);
      };
      window.addEventListener('pointermove', pohyb);
      window.addEventListener('pointerup', konec);
      return true;
    },
    draw(t, f) {
      const now = performance.now();
      krokAnim(now);
      plan(now);
      if (f === 'kulicka') lupa(now);
      if (f === 'bok' || (f === 'zlato' && st.tb)) bok(now);
      if (f === 'zlato') zlato(now);
    },
  };
}
