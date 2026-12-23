// Soustava 200 – celoobrazové ilustrace příběhu P14 Slza (3.1), kreslené na 2D plátno: lupa na slzu (F-VES-04: kapka →
// molekuly vody → deuterium), pec prvních minut (F-VES-01), hmotná hvězda v řezu a její výbuch, mračno s ledem (F-VES-02)
// a koloběh vody (F-VES-03). Všechno je ilustrace (štítek „ilustrace“ ukazuje slza_hud.js). Pec počítá teplotu podle
// stáří vesmíru: T = √(0,74 / t) MeV do 4 s a √(1,32 / t) MeV potom (záření s neutriny; 1 MeV = 1,16 · 10¹⁰ K).
// V peci je na sedm částic jeden neutron (poměr n/p asi 1 : 7 při vzniku deuteria), ze dvou deuterií vznikne helium,
// pár deuterií zbude – vyjde asi čtvrtina hmotnosti v heliu, jako ve skutečnosti. Plátno kreslí nejvýš 30 snímků za
// sekundu a v poměru bodů nejvýš 1,25; když scéna kryje celý obraz, engine pod ní svět nekreslí (S.zakryto).
const TAU = Math.PI * 2,
  FAZE_PEC = ['1', 'rozpinani', 'castice', 'rozbiti', 'deuterium', 'helium', 'konec', 'vysledek'],
  CAS_PEC = [1, 2, 8, 60, 180, 300, 1200, 1200] /* s od Velkého třesku, k němuž fáze pece směřuje */,
  rng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647,
  hl = (u) => u * u * (3 - 2 * u),
  sat = (u) => Math.max(0, Math.min(1, u));
export const teplotaPece = (t) => Math.sqrt((t < 4 ? 0.74 : 1.32) / t) * 1.1605e10; /* K */
const teplotaText = (T) => {
  if (T < 0.95e9) return `${Math.round(T / 1e7) * 10} milionů °C`;
  if (T < 1.95e9) {
    const x = (T / 1e9).toFixed(1).replace('.', ',');
    return x === '1,0' ? '1 miliarda °C' : `${x} miliardy °C`;
  }
  const n = Math.round(T / 1e9);
  return `${n} ${n < 5 ? 'miliardy' : 'miliard'} °C`;
};
const casText = (t) => (t < 60 ? `${Math.round(t)} s` : `${Math.round(t / 60)} min`);

export function createSlzaScena(S) {
  const cv = document.createElement('canvas');
  cv.id = 'sl-sc';
  cv.className = 'pb';
  document.body.appendChild(cv);
  if (!document.getElementById('sl-sc-css')) {
    const st = document.createElement('style');
    st.id = 'sl-sc-css';
    st.textContent = '#sl-sc { inset: 0; width: 100vw; height: 100vh; z-index: 8; background: #02060d; }';
    document.head.appendChild(st);
  }
  const g = cv.getContext('2d');
  let W = 0,
    H = 0,
    k = 1;
  const Z = { on: false, tOn: 0, dobeh: 0, posl: 0, cur: null, pred: null, tPred: 0 };
  function rozmer() {
    const d = Math.min(window.devicePixelRatio || 1, 1.25),
      w = innerWidth,
      h = innerHeight;
    if (w === W && h === H && d === k) return;
    W = w;
    H = h;
    k = d;
    cv.width = Math.round(w * d);
    cv.height = Math.round(h * d);
  }
  const m = () => Math.min(W, H);
  const kruh = (x, y, r, f) => {
    g.beginPath();
    g.arc(x, y, Math.max(0.1, r), 0, TAU);
    g.fillStyle = f;
    g.fill();
  };
  const koule = (x, y, r, c1, c2, a = 1) => {
    const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    gr.addColorStop(0, c1);
    gr.addColorStop(1, c2);
    g.globalAlpha = a;
    kruh(x, y, r, gr);
    g.globalAlpha = 1;
  };
  const text = (t, x, y, vel = 15, barva = '#f6efe0', zarovn = 'left', tucne = 500) => {
    g.font = `${tucne} ${vel}px "S200 Ikony", system-ui, sans-serif`;
    g.textAlign = zarovn;
    g.textBaseline = 'middle';
    g.fillStyle = 'rgba(0,0,0,0.55)';
    g.fillText(t, x + 1, y + 1.5);
    g.fillStyle = barva;
    g.fillText(t, x, y);
  };
  const horniOkraj = () => H * 0.09 + 44; /* pod pruhem kina a kalendářem */

  /* ===================== lupa: kapka → molekuly vody → deuterium ===================== */
  function lupa() {
    const r = rng(41),
      mol = Array.from({ length: 74 }, (_, i) =>
        i === 0
          ? { x: 0.5, y: 0.53, z: 1, a: -0.4, ph: 0 }
          : { x: r(), y: 0.12 + r() * 0.8, z: 0.45 + r() * 0.55, a: r() * TAU, ph: r() * TAU }
      ).sort((a, b) => a.z - b.z),
      hlavni = mol.find((x) => x.z === 1);
    function kapka(cx, cy, R, a) {
      g.save();
      g.globalAlpha = a;
      g.beginPath();
      g.moveTo(cx, cy - R * 1.75);
      g.bezierCurveTo(cx + R * 0.35, cy - R * 1.05, cx + R, cy - R * 0.55, cx + R, cy + R * 0.05);
      g.arc(cx, cy + R * 0.05, R, 0, Math.PI);
      g.bezierCurveTo(cx - R, cy - R * 0.55, cx - R * 0.35, cy - R * 1.05, cx, cy - R * 1.75);
      const gr = g.createRadialGradient(cx - R * 0.2, cy - R * 0.1, R * 0.1, cx, cy, R * 1.3);
      gr.addColorStop(0, 'rgba(190, 220, 255, 0.16)');
      gr.addColorStop(0.7, 'rgba(120, 170, 230, 0.10)');
      gr.addColorStop(1, 'rgba(225, 242, 255, 0.55)');
      g.fillStyle = gr;
      g.fill();
      g.strokeStyle = 'rgba(232, 244, 255, 0.6)';
      g.lineWidth = 2;
      g.stroke();
      g.beginPath();
      g.ellipse(cx - R * 0.38, cy - R * 0.32, R * 0.16, R * 0.3, -0.5, 0, TAU);
      g.fillStyle = 'rgba(255, 255, 255, 0.7)';
      g.fill();
      g.restore();
    }
    function molekula(mm, t, sc, dim, deut) {
      const x = mm.x * W + Math.sin(t * 0.31 + mm.ph) * 9 * mm.z,
        y = mm.y * H + Math.cos(t * 0.27 + mm.ph * 1.3) * 7 * mm.z,
        a = mm.a + 0.22 * Math.sin(t * 1.4 + mm.ph),
        s = sc * mm.z,
        d = 21 * s,
        al = (0.3 + 0.7 * mm.z) * dim;
      for (const sg of [-1, 1]) {
        const ah = a + sg * 0.912 /* polovina úhlu 104,5° */,
          hx = x + Math.cos(ah) * d,
          hy = y + Math.sin(ah) * d;
        if (deut && sg === 1) {
          const p = 0.5 + 0.5 * Math.sin(t * 2.4);
          g.globalAlpha = 0.55 + 0.35 * p;
          kruh(hx, hy, 22 * s, 'rgba(100, 220, 255, 0.35)');
          g.globalAlpha = 1;
          koule(hx, hy, 12.5 * s, '#eaffff', '#5fc6e6');
          deut.x = hx;
          deut.y = hy;
        } else koule(hx, hy, 10 * s, '#ffffff', '#b7c4d8', al);
      }
      koule(x, y, 17 * s, '#ff8b7a', '#a9271f', al);
    }
    return {
      draw(t, f, tf) {
        const gr = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.7);
        gr.addColorStop(0, '#0d1d3a');
        gr.addColorStop(1, '#02060d');
        g.fillStyle = gr;
        g.fillRect(0, 0, W, H);
        const R = m() * 0.17;
        if (f === 'slza') return kapka(W / 2, H * 0.56, R * (1 + 0.25 * hl(sat(tf / 9))), 1);
        const u = f === 'molekuly' ? hl(sat(tf / 1.6)) : 1,
          sc = m() / 820;
        if (u < 1) kapka(W / 2, H * 0.56, R * 1.25 * (1 + 5 * u), 1 - u);
        g.globalAlpha = u;
        const deut = f === 'deuterium' ? {} : null,
          zh = deut ? hl(sat(tf / 1.2)) : 0;
        for (const mm of mol) if (mm !== hlavni) molekula(mm, t, sc, 1 - 0.45 * zh, null);
        molekula(hlavni, t, sc * (1 + 0.35 * zh), 1, deut);
        g.globalAlpha = 1;
        if (deut && zh > 0.05) {
          /* popisek: deuterium = proton a neutron v jádře */
          const lx = deut.x + 70,
            ly = deut.y - 70;
          g.globalAlpha = zh;
          g.strokeStyle = 'rgba(200, 240, 255, 0.7)';
          g.lineWidth = 1.5;
          g.beginPath();
          g.moveTo(deut.x + 14, deut.y - 14);
          g.lineTo(lx - 6, ly + 8);
          g.stroke();
          text('deuterium', lx, ly - 4, 19, '#d9f6ff', 'left', 650);
          koule(lx + 10, ly + 22, 8, '#ffcf9e', '#d8661c');
          koule(lx + 26, ly + 22, 8, '#e9edf3', '#7c8594');
          text('proton + neutron', lx + 42, ly + 22, 14, '#e8f4ff');
          g.globalAlpha = 1;
        }
      },
    };
  }

  /* ===================== pec prvních minut ===================== */
  function pec() {
    const r = rng(7),
      N = 260,
      cast = Array.from({ length: N }, (_, i) => ({
        n: i % 7 === 3 /* jeden neutron na sedm částic */,
        qx: (r() - 0.5) * 1.9,
        qy: (r() - 0.5) * 1.9,
        ox: 0,
        oy: 0,
        vx: 0,
        vy: 0,
      })),
      neu = cast.filter((c) => c.n),
      pro = cast.filter((c) => !c.n);
    /* deuterium: každý neutron s jedním protonem; helium: dvě deuteria (2 p + 2 n); dvě deuteria zbudou */
    const D = neu.map((nn, i) => [nn, pro[i]]),
      HE = [];
    for (let i = 0; i + 1 < D.length - 2; i += 2) HE.push([D[i], D[i + 1]]);
    const st = { t: 1, t0: 1, tc: 1, fi: 0, tfi: 0, svit: [] };
    let posl = 0;
    return {
      faze(f, rychle) {
        const i = Math.max(0, FAZE_PEC.indexOf(f));
        st.t0 = rychle ? CAS_PEC[i] : st.t;
        st.tc = CAS_PEC[i];
        st.fi = i;
      },
      draw(t, f, tf) {
        const dt = Math.min(0.1, Math.max(0, t - posl));
        posl = t;
        const fi = Math.max(0, FAZE_PEC.indexOf(f)),
          u = hl(sat(tf / 2.6));
        st.t = Math.exp(Math.log(st.t0) + (Math.log(st.tc) - Math.log(st.t0)) * u);
        const T = teplotaPece(st.t),
          lt = sat((Math.log10(T) - 8.55) / 1.45) /* 0 = 350 milionů °C, 1 = 10 miliard */,
          tlum = fi >= 6 ? 0.55 + 0.45 * (1 - hl(sat(tf / 3))) : 1;
        /* záře: bílo-žlutá → oranžová → tmavě rudá, jak pec chladne */
        const c0 = [255, 236 - 70 * (1 - lt), 190 - 170 * (1 - lt)].map((x) => Math.round(x * tlum)),
          c1 = [
            Math.round((140 + 80 * lt) * tlum),
            Math.round((40 + 90 * lt) * tlum),
            Math.round((20 + 40 * lt) * tlum),
          ],
          gr = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.75);
        gr.addColorStop(0, `rgb(${c0})`);
        gr.addColorStop(1, `rgb(${c1})`);
        g.fillStyle = gr;
        g.fillRect(0, 0, W, H);
        g.fillStyle = 'rgba(0,0,0,0.5)';
        g.fillRect(0, 0, W, H);
        /* rozpínání: mřížka prostoru se natahuje všude stejně (měřítko roste s logaritmem stáří, jen pro oko) */
        const sk = 1 + 0.26 * Math.log10(st.t),
          krok = 64 * sk,
          cx = W / 2,
          cy = H / 2;
        g.strokeStyle = `rgba(255, 245, 225, ${fi === 1 ? 0.22 : 0.08})`;
        g.lineWidth = 1;
        g.beginPath();
        for (let x = cx % krok; x < W; x += krok) (g.moveTo(x, 0), g.lineTo(x, H));
        for (let y = cy % krok; y < H; y += krok) (g.moveTo(0, y), g.lineTo(W, y));
        g.stroke();
        const rych = Math.max(5, 70 * Math.sqrt(T / 1e10)) * (fi >= 6 ? 0.4 : 1),
          sc = m() / 760,
          rp = 6.4 * sc;
        for (const c of cast) {
          c.vx += (Math.random() - 0.5) * rych * 0.9 * dt * 8;
          c.vy += (Math.random() - 0.5) * rych * 0.9 * dt * 8;
          const v = Math.hypot(c.vx, c.vy);
          if (v > rych) ((c.vx *= rych / v), (c.vy *= rych / v));
          c.ox += c.vx * dt;
          c.oy += c.vy * dt;
          c.x = cx + c.qx * (W / 2) * sk + c.ox;
          c.y = cy + c.qy * (H / 2) * sk + c.oy;
          if (c.x < -20 || c.x > W + 20 || c.y < -20 || c.y > H + 20) {
            c.ox = (Math.random() - 0.5) * 40;
            c.oy = (Math.random() - 0.5) * 40;
            c.qx = ((Math.random() - 0.5) * 1.9) / sk;
            c.qy = ((Math.random() - 0.5) * 1.9) / sk;
          }
        }
        /* vazby podle fáze: deuterium od fáze „deuterium“, helium od fáze „helium“ (postupně za 3 s) */
        const nD = fi > 4 ? D.length : fi === 4 ? Math.floor(D.length * hl(sat(tf / 3))) : 0,
          nHe = fi > 5 ? HE.length : fi === 5 ? Math.floor(HE.length * hl(sat(tf / 3))) : 0,
          vazany = new Set();
        const pripni = (a, b, dx, dy) => {
          b.x = a.x + dx * rp;
          b.y = a.y + dy * rp;
          vazany.add(b);
        };
        for (let i = 0; i < nD; i++) pripni(D[i][0], D[i][1], 1.6, 0);
        for (let i = 0; i < nHe; i++) {
          const [d1, d2] = HE[i];
          pripni(d1[0], d2[0], 0, 1.6);
          pripni(d1[0], d2[1], 1.6, 1.6);
        }
        /* rozbíjení: proton s neutronem se spojí, přiletí foton (zlatá vlnka) a dvojici rozbije (záblesk) */
        if (fi === 3) {
          if (Math.random() < dt * 5 && st.svit.length < 6)
            st.svit.push({ c: neu[(Math.random() * neu.length) | 0], t, s: Math.random() < 0.5 ? -1 : 1 });
          st.svit = st.svit.filter((s) => t - s.t < 1.1);
          for (const s of st.svit) {
            const a = t - s.t,
              x = s.c.x,
              y = s.c.y,
              L = 120 * sc;
            if (a < 0.5) koule(x + rp * 1.6, y, rp, '#ffe2b8', '#e0701e'); /* chvilková dvojice */
            if (a < 0.5) {
              /* foton míří k dvojici */
              const u = a / 0.5;
              g.strokeStyle = 'rgba(255, 224, 120, 0.95)';
              g.lineWidth = 3;
              g.beginPath();
              for (let j = 0; j <= 24; j++) {
                const q = j / 24,
                  d = L * (1 - u) + L * 0.6 * (1 - q),
                  px = x + s.s * d * 0.8,
                  py = y - d * 0.6 + Math.sin(q * 14 + a * 30) * 4;
                j ? g.lineTo(px, py) : g.moveTo(px, py);
              }
              g.stroke();
            } else {
              const u = (a - 0.5) / 0.6;
              g.globalAlpha = 1 - u;
              kruh(x + rp * 0.8, y, (10 + 26 * u) * sc, 'rgba(255, 252, 235, 0.85)');
              g.globalAlpha = 1;
            }
          }
        }
        for (const c of cast) {
          kruh(c.x, c.y + rp * 0.25, rp * 1.12, 'rgba(0, 0, 0, 0.32)'); /* tmavý lem, ať částice nesplynou se září */
          c.n ? koule(c.x, c.y, rp, '#ffffff', '#8a95a6') : koule(c.x, c.y, rp, '#ffe2b8', '#e0701e');
        }
        /* teploměr a hodiny */
        const y0 = horniOkraj(),
          x0 = W * 0.06 + 16;
        text('teplota', x0, y0, 14, 'rgba(255,240,220,0.8)');
        text(teplotaText(T), x0, y0 + 24, 22, '#fff4dc', 'left', 650);
        text('od začátku', x0, y0 + 56, 14, 'rgba(255,240,220,0.8)');
        text(casText(st.t), x0, y0 + 80, 22, '#fff4dc', 'left', 650);
        /* legenda */
        const ly = y0 + 114; /* legenda pod teploměrem – dole jsou titulky */
        koule(x0 + 6, ly, rp, '#ffd2a0', '#d6651c');
        text('proton', x0 + 18, ly, 14);
        koule(x0 + 90, ly, rp, '#eef1f6', '#7d8796');
        text('neutron', x0 + 102, ly, 14);
        if (fi >= 4) {
          koule(x0 + 186, ly, rp, '#ffd2a0', '#d6651c');
          koule(x0 + 186 + rp * 1.6, ly, rp, '#eef1f6', '#7d8796');
          text('deuterium', x0 + 204, ly, 14);
        }
        if (fi >= 5) {
          const hx = x0 + 300;
          koule(hx, ly - rp * 0.8, rp, '#ffd2a0', '#d6651c');
          koule(hx + rp * 1.6, ly - rp * 0.8, rp, '#eef1f6', '#7d8796');
          koule(hx, ly + rp * 0.8, rp, '#eef1f6', '#7d8796');
          koule(hx + rp * 1.6, ly + rp * 0.8, rp, '#ffd2a0', '#d6651c');
          text('helium', hx + 18, ly, 14);
        }
        if (fi === 7) {
          /* výsledek: hmotnost po dvaceti minutách */
          const u2 = hl(sat(tf / 1.2)),
            bw = Math.min(540, W * 0.62),
            bx = W * 0.42 - bw / 2 /* vlevo od středu: vpravo nahoře je tabulka původu */,
            by = H * 0.38;
          g.globalAlpha = u2;
          g.fillStyle = 'rgba(4, 8, 18, 0.72)';
          g.beginPath();
          g.roundRect(bx - 22, by - 44, bw + 44, 178, 16);
          g.fill();
          text('po dvaceti minutách, podle hmotnosti', bx, by - 20, 15, 'rgba(240,246,255,0.85)');
          const bar = (y, podil, barva, nazev, cislo) => {
            g.fillStyle = 'rgba(255,255,255,0.1)';
            g.fillRect(bx, y, bw, 22);
            g.fillStyle = barva;
            g.fillRect(bx, y, Math.max(2, bw * podil * u2), 22);
            text(nazev, bx + 8, y + 11, 15, '#fff', 'left', 650);
            text(cislo, bx + bw - 6, y + 11, 15, '#fff', 'right', 650);
          };
          bar(by + 6, 0.753, 'rgba(70, 130, 230, 0.95)', 'vodík', 'asi 75 %');
          bar(by + 36, 0.247, 'rgba(120, 175, 245, 0.95)', 'helium', 'asi 25 %');
          bar(by + 66, 0, 'rgba(170, 205, 255, 1)', 'lithium', 'jen stopa');
          text('uhlík, kyslík, železo: nic', bx, by + 112, 15, '#ffd98a', 'left', 600);
          g.globalAlpha = 1;
        }
      },
      stari: () => st.t,
    };
  }

  /* ===================== hmotná hvězda: řez a výbuch ===================== */
  function hvezda() {
    const VR = [
        [1, '#ff8a3d', '#d8401e', 'vodík'],
        [0.5, '#ffd36a', '#f0a73a', 'helium'],
        [0.36, '#ffbe63', '#f08b2e', 'uhlík'],
        [0.26, '#ff9c45', '#e0661c', 'kyslík'],
        [0.16, '#dfe2e8', '#a8adb6', 'křemík'],
        [0.08, '#8a8f97', '#52565d', 'železo'],
      ],
      r = rng(13),
      /* vlákna skořápky jako u pozůstatků supernov (Cassiopeia A): krátké paprsky na okraji, část z nich kyslík */
      vlakna = Array.from({ length: 170 }, () => ({
        a: r() * TAU,
        r0: 0.84 + 0.14 * r(),
        l: 0.05 + 0.1 * r(),
        o: r() < 0.35,
      })),
      tros = Array.from({ length: 760 }, () => {
        const v = VR[Math.min(5, Math.floor(Math.pow(r(), 1.6) * 6))];
        const sk = r() < 0.78; /* většina trosek letí ve skořápce, zbytek vyplní vnitřek */
        return {
          a: r() * TAU,
          v: sk ? 0.78 + 0.26 * Math.sqrt(r()) : 0.15 + 0.6 * r(),
          s: 0.6 + r() * 1.6,
          c: v[1],
          o: v[3] === 'kyslík',
          d: r(),
        };
      });
    return {
      draw(t, f, tf) {
        g.fillStyle = '#03050b';
        g.fillRect(0, 0, W, H);
        const cx = W * 0.44,
          cy = H * 0.53,
          R = m() * 0.3;
        if (f !== 'vybuch') {
          const p = 1 + 0.012 * Math.sin(t * 1.7);
          const zar = g.createRadialGradient(cx, cy, R * 0.8, cx, cy, R * 1.6);
          zar.addColorStop(0, 'rgba(255, 140, 60, 0.35)');
          zar.addColorStop(1, 'rgba(255, 140, 60, 0)');
          kruh(cx, cy, R * 1.6, zar);
          VR.forEach(([rr, c1, c2]) => koule(cx, cy, R * rr * p, c1, c2));
          /* popisky slupek vpravo s čarou */
          VR.forEach(([rr, , , n], i) => {
            const ry = cy - R * 0.75 + i * R * 0.3,
              rx = cx + R * 1.25,
              bx = cx + R * rr * 0.72,
              byy = cy - R * rr * 0.5;
            g.strokeStyle = 'rgba(255, 240, 220, 0.55)';
            g.lineWidth = 1.2;
            g.beginPath();
            g.moveTo(bx, byy);
            g.lineTo(rx - 8, ry);
            g.stroke();
            text(n, rx, ry, 16, n === 'kyslík' ? '#ffcf8a' : '#f6efe0', 'left', n === 'kyslík' ? 700 : 500);
          });
          return;
        }
        /* výbuch: jádro se zhroutí (0,4 s), záblesk, rázová vlna a trosky; kyslík oranžově */
        const a = Math.max(0, tf - 0.4);
        if (tf < 0.4) {
          const s = 1 - 0.5 * (tf / 0.4);
          VR.forEach(([rr, c1, c2], i) => koule(cx, cy, R * rr * (i > 2 ? s : 1), c1, c2));
          return;
        }
        const dosah = R * (0.3 + 1.25 * (1 - Math.exp(-a / 1.7))); /* skořápka zůstane v obraze */
        g.globalCompositeOperation = 'lighter';
        for (const q of tros) {
          const rr = dosah * q.v,
            x = cx + Math.cos(q.a) * rr,
            y = cy + Math.sin(q.a) * rr * 0.92,
            al = Math.max(0.18, 1 - a / 9) * (q.o ? 1 : 0.7);
          g.globalAlpha = al;
          kruh(x, y, (q.o ? 2.1 : 1.4) * q.s, q.o ? '#ff9a3c' : q.c);
        }
        g.lineWidth = 2;
        for (const f of vlakna) {
          const r0 = dosah * f.r0,
            r1 = r0 + dosah * f.l,
            c = Math.cos(f.a),
            s = Math.sin(f.a) * 0.92;
          g.globalAlpha = Math.max(0.2, 0.9 - a / 10);
          g.strokeStyle = f.o ? '#ff9442' : '#9fb8ff';
          g.beginPath();
          g.moveTo(cx + c * r0, cy + s * r0);
          g.lineTo(cx + c * r1, cy + s * r1);
          g.stroke();
        }
        /* co zbylo z jádra: malá žhavá neutronová hvězda */
        g.globalAlpha = 1;
        kruh(cx, cy, 7, 'rgba(170, 210, 255, 0.35)');
        kruh(cx, cy, 2.6, '#e8f2ff');
        g.globalAlpha = Math.max(0, 0.5 - a / 10);
        const mlh = g.createRadialGradient(cx, cy, 0, cx, cy, dosah * 1.05);
        mlh.addColorStop(0, 'rgba(255, 150, 70, 0.0)');
        mlh.addColorStop(0.7, 'rgba(255, 140, 60, 0.35)');
        mlh.addColorStop(1, 'rgba(255, 140, 60, 0)');
        kruh(cx, cy, dosah * 1.05, mlh);
        g.globalAlpha = 1;
        g.globalCompositeOperation = 'source-over';
        if (a < 1.4) {
          g.globalAlpha = 1 - a / 1.4;
          g.fillStyle = '#fffaf0';
          g.fillRect(0, 0, W, H);
          g.globalAlpha = 1;
        }
        g.strokeStyle = `rgba(255, 240, 220, ${Math.max(0, 0.6 - a / 6)})`;
        g.lineWidth = 2.5;
        g.beginPath();
        g.arc(cx, cy, dosah * 1.08, 0, TAU);
        g.stroke();
        if (a > 2.2) {
          g.globalAlpha = sat((a - 2.2) / 1);
          const lx = Math.min(W * 0.62, cx + dosah * 0.45),
            ly = Math.max(horniOkraj() + 20, cy - dosah * 0.42);
          kruh(lx - 14, ly, 5, '#ff9a3c');
          text('kyslík do vesmíru', lx, ly, 20, '#ffcf8a', 'left', 700);
          g.globalAlpha = 1;
        }
      },
    };
  }

  /* ===================== mračno mezi hvězdami s ledem na zrnkách prachu ===================== */
  function mracno() {
    const r = rng(29),
      tw = 320,
      th = 180,
      tex = document.createElement('canvas');
    tex.width = tw;
    tex.height = th;
    /* šum mračna (hodnotový šum, 4 oktávy) – jednou při zapnutí */
    const tg = tex.getContext('2d'),
      img = tg.createImageData(tw, th),
      mriz = Array.from({ length: 4 }, (_, o) => {
        const n = 4 << o;
        return { n, v: Array.from({ length: (n + 1) * (n + 1) }, r) };
      });
    for (let y = 0; y < th; y++)
      for (let x = 0; x < tw; x++) {
        let s = 0,
          a = 0.5;
        for (const { n, v } of mriz) {
          const fx = (x / tw) * n,
            fy = (y / th) * n,
            ix = Math.floor(fx),
            iy = Math.floor(fy),
            ux = hl(fx - ix),
            uy = hl(fy - iy),
            q = (i, j) => v[(iy + j) * (n + 1) + ix + i];
          s +=
            a * (q(0, 0) * (1 - ux) * (1 - uy) + q(1, 0) * ux * (1 - uy) + q(0, 1) * (1 - ux) * uy + q(1, 1) * ux * uy);
          a *= 0.5;
        }
        const d = sat((s - 0.32) * 2.2),
          i4 = (y * tw + x) * 4;
        img.data[i4] = 46 + 30 * d;
        img.data[i4 + 1] = 36 + 24 * d;
        img.data[i4 + 2] = 40 + 18 * d;
        img.data[i4 + 3] = 255 * (0.25 + 0.7 * d);
      }
    tg.putImageData(img, 0, 0);
    const hvezdy = Array.from({ length: 140 }, () => ({ x: r(), y: r(), b: 0.3 + r() * 0.7 })),
      zrn = Array.from({ length: 24 }, (_, i) => {
        let x = 0.08 + r() * 0.84,
          y = 0.16 + r() * 0.72;
        if (x < 0.36 && (y < 0.36 || y > 0.8)) x += 0.3; /* vlevo nahoře teploměr, vlevo dole popisek */
        return {
          x,
          y,
          rr: 12 + r() * 20,
          tv: Array.from({ length: 11 }, () => 0.75 + r() * 0.45),
          a: r() * TAU,
          i,
        };
      }),
      deu = Array.from({ length: 90 }, () => ({
        z: (r() * zrn.length) | 0,
        a: r() * TAU,
        d0: 1.6 + r() * 2.2,
        t: r() * 6,
      }));
    return {
      draw(t, f, tf) {
        g.fillStyle = '#02030a';
        g.fillRect(0, 0, W, H);
        for (const h of hvezdy) kruh(h.x * W, h.y * H, 0.9 + h.b, `rgba(230, 236, 255, ${0.25 * h.b})`);
        g.imageSmoothingEnabled = true;
        g.globalAlpha = 0.95;
        g.drawImage(tex, -W * 0.05 + Math.sin(t * 0.05) * 14, -H * 0.05, W * 1.1, H * 1.1);
        g.globalAlpha = 1;
        const sc = m() / 760;
        for (const z of zrn) {
          const x = z.x * W + Math.sin(t * 0.2 + z.i) * 6,
            y = z.y * H + Math.cos(t * 0.17 + z.i) * 5,
            R = z.rr * sc;
          g.beginPath();
          z.tv.forEach((q, j) => {
            const a = z.a + (j / z.tv.length) * TAU,
              px = x + Math.cos(a) * R * q,
              py = y + Math.sin(a) * R * q;
            j ? g.lineTo(px, py) : g.moveTo(px, py);
          });
          g.closePath();
          g.fillStyle = '#1e2026';
          g.fill();
          g.strokeStyle = 'rgba(205, 238, 255, 0.75)';
          g.lineWidth = 3.2 * sc;
          g.stroke();
          z.sx = x;
          z.sy = y;
          z.sR = R;
        }
        if (f === 'deuterium') {
          /* deuterium přilétá a zachytí se v ledu */
          for (const q of deu) {
            const z = zrn[q.z],
              u = sat((tf - q.t * 0.6) / 2.2),
              d = z.sR * (1 + (q.d0 - 1) * (1 - hl(u))),
              x = z.sx + Math.cos(q.a) * d,
              y = z.sy + Math.sin(q.a) * d;
            if (tf < q.t * 0.6) continue;
            kruh(x, y, 3.2 * sc + 2, 'rgba(110, 225, 255, 0.35)');
            kruh(x, y, 2.4 * sc + 1, '#e4fbff');
          }
        }
        const y0 = horniOkraj(),
          x0 = W * 0.06 + 16;
        text('teplota v mračnu', x0, y0, 14, 'rgba(230,240,255,0.8)');
        text('−260 °C', x0, y0 + 24, 22, '#eaf6ff', 'left', 650);
        text('zrnka prachu s ledovou slupkou', x0, y0 + 56, 14, 'rgba(225,240,255,0.85)'); /* dole jsou titulky */
      },
    };
  }

  /* ===================== koloběh vody ===================== */
  function kolobeh() {
    const r = rng(53),
      kap = Array.from({ length: 46 }, () => ({ s: r(), v: 0.035 + r() * 0.03 }));
    /* uzavřená cesta: moře → výpar → mrak → vítr → déšť a sníh → řeka → moře (v poměrech obrazu) */
    const CESTA = [
      [0.12, 0.8],
      [0.2, 0.5],
      [0.34, 0.24],
      [0.56, 0.22],
      [0.72, 0.3],
      [0.74, 0.56],
      [0.66, 0.7],
      [0.44, 0.78],
      [0.24, 0.82],
    ];
    const bod = (s) => {
      const n = CESTA.length,
        f = (s % 1) * n,
        i = Math.floor(f),
        u = f - i,
        a = CESTA[i],
        b = CESTA[(i + 1) % n];
      return [(a[0] + (b[0] - a[0]) * u) * W, (a[1] + (b[1] - a[1]) * u) * H];
    };
    const sipka = (x1, y1, x2, y2, t) => {
      g.strokeStyle = 'rgba(255, 255, 255, 0.75)';
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.stroke();
      const a = Math.atan2(y2 - y1, x2 - x1);
      g.beginPath();
      g.moveTo(x2, y2);
      g.lineTo(x2 - 11 * Math.cos(a - 0.45), y2 - 11 * Math.sin(a - 0.45));
      g.lineTo(x2 - 11 * Math.cos(a + 0.45), y2 - 11 * Math.sin(a + 0.45));
      g.closePath();
      g.fillStyle = 'rgba(255, 255, 255, 0.85)';
      g.fill();
      if (t) text(t, (x1 + x2) / 2 + 10, (y1 + y2) / 2, 15, '#ffffff', 'left', 600);
    };
    return {
      draw(t, f, tf) {
        const ob = g.createLinearGradient(0, 0, 0, H);
        ob.addColorStop(0, '#7f9dbd');
        ob.addColorStop(0.65, '#c9d6e2');
        g.fillStyle = ob;
        g.fillRect(0, 0, W, H);
        /* moře vlevo, pevnina s kopci a zasněženým vrcholem vpravo, řeka */
        g.fillStyle = '#2d5f8f';
        g.fillRect(0, H * 0.79, W * 0.5, H * 0.21);
        g.beginPath();
        g.moveTo(W * 0.38, H);
        g.lineTo(W * 0.42, H * 0.8);
        g.bezierCurveTo(W * 0.55, H * 0.74, W * 0.68, H * 0.52, W * 0.8, H * 0.45);
        g.bezierCurveTo(W * 0.88, H * 0.42, W * 0.95, H * 0.5, W, H * 0.48);
        g.lineTo(W, H);
        g.closePath();
        g.fillStyle = '#4d6046';
        g.fill();
        g.beginPath();
        g.moveTo(W * 0.74, H * 0.5);
        g.bezierCurveTo(W * 0.77, H * 0.47, W * 0.8, H * 0.45, W * 0.84, H * 0.44);
        g.bezierCurveTo(W * 0.87, H * 0.45, W * 0.86, H * 0.49, W * 0.82, H * 0.5);
        g.closePath();
        g.fillStyle = '#f4f7fb';
        g.fill();
        g.strokeStyle = '#3e74a8';
        g.lineWidth = 5;
        g.beginPath();
        g.moveTo(W * 0.8, H * 0.5);
        g.bezierCurveTo(W * 0.7, H * 0.64, W * 0.58, H * 0.72, W * 0.44, H * 0.8);
        g.stroke();
        /* mrak */
        for (const [x, y, rr] of [
          [0.42, 0.22, 0.07],
          [0.5, 0.2, 0.085],
          [0.58, 0.23, 0.065],
          [0.47, 0.26, 0.06],
          [0.55, 0.27, 0.06],
        ])
          kruh(W * x + Math.sin(t * 0.3) * 6, H * y, m() * rr, 'rgba(250, 252, 255, 0.92)');
        /* déšť a sníh nad pevninou */
        g.strokeStyle = 'rgba(80, 120, 170, 0.55)';
        g.lineWidth = 1.5;
        for (let i = 0; i < 26; i++) {
          const x = W * (0.6 + (i % 13) * 0.012),
            y = H * (0.3 + ((t * 0.5 + i * 0.37) % 1) * 0.16);
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(x - 3, y + 10);
          g.stroke();
        }
        sipka(W * 0.18, H * 0.76, W * 0.3, H * 0.34, 'výpar');
        sipka(W * 0.62, H * 0.2, W * 0.74, H * 0.24, '');
        text('déšť a sníh', W * 0.76, H * 0.32, 15, '#ffffff', 'left', 600);
        text('řeka', W * 0.6, H * 0.7, 15, '#ffffff', 'left', 600);
        text('moře', W * 0.1, H * 0.88, 15, '#ffffff', 'left', 600);
        /* kapky po cestě koloběhu */
        for (const q of kap) {
          const [x, y] = bod(q.s + t * q.v);
          kruh(x, y, 3.2, 'rgba(30, 110, 200, 0.85)');
        }
      },
    };
  }

  const REZ = { lupa, pec, hvezda, mracno, kolobeh };
  Z.zapni = (rez, faze, rychle) => {
    const now = performance.now();
    if (!Z.cur || Z.cur.rez !== rez) {
      if (Z.cur && Z.on && !rychle) ((Z.pred = Z.cur), (Z.tPred = now));
      Z.cur = { rez, s: REZ[rez](), t0: now, faze: '', tf0: now };
    }
    Z.faze(faze, rychle);
    if (!Z.on) {
      Z.on = true;
      Z.tOn = rychle ? now - 2000 : now;
      cv.classList.add('on');
      document.body.classList.add('sl-scena'); /* kapka na okně patří do krajiny, ne do ilustrace */
    }
  };
  Z.faze = (f, rychle) => {
    if (!Z.cur) return;
    const now = performance.now();
    Z.cur.faze = f;
    Z.cur.tf0 = rychle ? now - 12000 : now;
    if (Z.cur.s.faze) Z.cur.s.faze(f, rychle);
  };
  Z.vypni = (rychle) => {
    if (!Z.on) return;
    Z.on = false;
    Z.pred = null;
    Z.dobeh = rychle ? 0 : performance.now() + 750;
    cv.classList.remove('on');
    document.body.classList.remove('sl-scena');
    if (rychle) Z.cur = null;
  };
  Z.kryje = () => Z.on && performance.now() - Z.tOn > 700;
  Z.rezim = () => (Z.on && Z.cur ? Z.cur.rez + ':' + Z.cur.faze : '');
  Z.stari = () => (Z.cur && Z.cur.rez === 'pec' ? Z.cur.s.stari() : 0); /* zkoušky: stáří vesmíru v peci */
  Z.krok = (now) => {
    if (!Z.on && now > Z.dobeh) {
      if (Z.cur && !Z.on) Z.cur = null;
      return;
    }
    if (now - Z.posl < 32) return;
    Z.posl = now;
    rozmer();
    g.setTransform(k, 0, 0, k, 0, 0);
    const kresli = (c, a) => {
      g.save();
      g.globalAlpha = 1;
      c.s.draw((now - c.t0) / 1000, c.faze, (now - c.tf0) / 1000);
      g.restore();
      if (a < 1) {
        g.globalAlpha = 1 - a;
        g.fillStyle = '#02060d';
        g.fillRect(0, 0, W, H);
        g.globalAlpha = 1;
      }
    };
    if (Z.pred && now - Z.tPred < 900) {
      /* prolnutí: stará scéna ztmavne, nová se rozsvítí */
      const u = (now - Z.tPred) / 900;
      if (u < 0.5) kresli(Z.pred, 1 - u * 2);
      else kresli(Z.cur, (u - 0.5) * 2);
    } else if (Z.cur) {
      Z.pred = null;
      kresli(Z.cur, 1);
    }
  };
  Z.cisto = () => {
    Z.on = false;
    Z.cur = Z.pred = null;
    Z.dobeh = 0;
    cv.classList.remove('on');
    document.body.classList.remove('sl-scena');
  };
  return Z;
}
