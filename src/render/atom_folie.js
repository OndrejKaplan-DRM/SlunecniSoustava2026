// Soustava 200 – P16 Kulička na Václaváku (3.1): Rutherfordova laboratoř v Manchesteru 1909 (F-ATO-02). Zdroj částic alfa
// v olověném bloku, zlatá fólie a kolem ní kruhové stínítko ze sirníku zinečnatého, na kterém každá částice blikne (ilustrace
// v duchu učebnicového nákresu; Geiger a Marsden 1909 se dívali mikroskopem na stínítko). Rozptyl: skoro všechny částice
// projdou s odchylkou kolem jednoho stupně; ve zlaté fólii tlusté 0,00004 cm se asi jedna z 20 000 stočí v průměru o 90°
// (Rutherford 1911) – počítadlo proto ukáže při 20 000 částicích jednu velkou odchylku. Posluchač střílí sám (fáze „hra“).
import { TAU, rng, hl } from './bunka_kresba.js';

export function createFolie(K) {
  const g = K.g;
  const st = {
    f: '1',
    tf0: 0,
    cast: [],
    zab: [],
    tapy: 0,
    naTap: null,
    poc: null,
    vel: null,
    r: rng(1909),
    thomson: false,
  };
  const geo = () => {
    const T = K.H * 0.09 + 16,
      B = K.H * 0.91 - 104,
      prav = K.W > 700 ? 40 : 10,
      cx = (K.W - prav) / 2 + 30,
      cy = (T + B) / 2 + 6,
      R = Math.min((K.W - prav) * 0.3, (B - T) * 0.43);
    return { T, B, cx, cy, R, zx: cx - R * 1.5, Rr: R * 0.92 };
  };
  /* úhel rozptylu ve stupních: skoro vždy kolem 1° (mnoho drobných odchylek), velký jen u velké odchylky */
  const maly = () => {
    const r = st.r,
      u = r() + r() + r() - 1.5;
    return u * 1.6;
  };
  function vystrel(uhel, rychlost = 1) {
    const { zx, cy } = geo();
    st.cast.push({ x: zx + 18, y: cy + (st.r() - 0.5) * 3, ph: 0, uh: uhel, v: rychlost, t: performance.now() });
  }
  const zablesk = (uhel, sila = 1, velky = false) => st.zab.push({ uh: uhel, t: performance.now(), s: sila, velky });
  function krokCastic(now, dt) {
    const { cx, cy, Rr } = geo(),
      v = Rr * 1.9; /* bodů za sekundu */
    for (const c of st.cast) {
      const d = v * c.v * dt;
      if (c.ph === 0) {
        c.x += d;
        if (c.x >= cx) ((c.x = cx), (c.ph = 1), (c.l = 0));
      } else {
        c.l += d;
        if (c.l >= Rr) {
          c.hot = true;
          zablesk(c.uh, 1, Math.abs(c.uh) > 30);
        }
      }
    }
    st.cast = st.cast.filter((c) => !c.hot && now - c.t < 6000);
    st.zab = st.zab.filter((z) => now - z.t < (z.velky ? 60000 : 900));
  }
  function laborator(t) {
    const { cx, cy, R, zx, Rr } = geo();
    K.pozadi('#070a10', '#0d0f16');
    /* stínítko: kruh kolem fólie (otvor pro svazek vlevo) */
    g.strokeStyle = 'rgba(150, 190, 160, 0.32)';
    g.lineWidth = Math.max(5, R * 0.05);
    g.beginPath();
    g.arc(cx, cy, Rr, Math.PI + 0.12, Math.PI - 0.12 + TAU);
    g.stroke();
    g.strokeStyle = 'rgba(200, 240, 210, 0.18)';
    g.lineWidth = 1;
    g.beginPath();
    g.arc(cx, cy, Rr - R * 0.035, Math.PI + 0.12, Math.PI - 0.12 + TAU);
    g.stroke();
    /* mikroskop na stínítku vpravo */
    g.save();
    g.translate(cx + Rr + R * 0.04, cy);
    g.fillStyle = '#4a4f5a';
    g.fillRect(0, -R * 0.06, R * 0.32, R * 0.12);
    g.fillStyle = '#2c3038';
    g.fillRect(R * 0.32, -R * 0.085, R * 0.08, R * 0.17);
    g.restore();
    /* olověný blok se zdrojem a štěrbinou */
    g.fillStyle = '#5b5f66';
    g.fillRect(zx - R * 0.32, cy - R * 0.2, R * 0.34, R * 0.4);
    g.fillStyle = '#3d4046';
    g.fillRect(zx - R * 0.32, cy - R * 0.2, R * 0.34, R * 0.05);
    g.fillStyle = '#161616';
    g.fillRect(zx, cy - R * 0.012, R * 0.06, R * 0.024);
    K.zar(zx - R * 0.08, cy, R * 0.1, 'rgba(120, 255, 170, 0.35)');
    /* zlatá fólie v držáku */
    g.fillStyle = '#3a3226';
    g.fillRect(cx - R * 0.03, cy - R * 0.36, R * 0.06, R * 0.05);
    g.fillRect(cx - R * 0.03, cy + R * 0.31, R * 0.06, R * 0.05);
    const fg = g.createLinearGradient(0, cy - R * 0.31, 0, cy + R * 0.31);
    fg.addColorStop(0, '#f6d58a');
    fg.addColorStop(0.5, '#d9a73a');
    fg.addColorStop(1, '#f2cf7d');
    g.fillStyle = fg;
    g.fillRect(cx - 1.5, cy - R * 0.31, 3, R * 0.62);
    K.zar(cx, cy, R * 0.18, 'rgba(255, 210, 120, 0.12)');
    /* popisky */
    K.stitek('zdroj (radioaktivní látka)', zx - R * 0.16, cy + R * 0.2, zx - R * 0.06, cy + R * 0.62, 1, 14);
    K.stitek('zlatá fólie', cx, cy - R * 0.33, cx + R * 0.32, cy - R * 0.62, 1, 14);
    K.stitek('stínítko', cx + Rr * 0.71, cy + Rr * 0.71, cx + Rr * 0.95, cy + Rr * 0.98, 1, 14);
    /* svazek: slabá čára ke fólii, když se střílí */
    if (st.f !== '1' && st.f !== 'thomson') {
      g.strokeStyle = 'rgba(180, 255, 200, 0.12)';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(zx + R * 0.06, cy);
      g.lineTo(cx, cy);
      g.stroke();
    }
    /* částice */
    for (const c of st.cast) {
      let x, y;
      if (c.ph === 0) ((x = c.x), (y = c.y));
      else {
        const a = (c.uh * Math.PI) / 180;
        x = cx + Math.cos(a) * c.l;
        y = cy - Math.sin(a) * c.l;
      }
      K.zar(x, y, 7, 'rgba(255, 236, 170, 0.9)');
      K.kruh(x, y, 1.6, '#fff6d8');
    }
    /* záblesky na stínítku */
    const now = performance.now();
    for (const z of st.zab) {
      const a = (z.uh * Math.PI) / 180,
        x = cx + Math.cos(a) * Rr,
        y = cy - Math.sin(a) * Rr,
        u = (now - z.t) / 900,
        al = z.velky ? Math.max(0.55, 1 - u * 0.3) : Math.max(0, 1 - u);
      K.zar(x, y, z.velky ? 22 : 12, `rgba(140, 255, 170, ${0.9 * al * z.s})`);
      K.kruh(x, y, z.velky ? 3 : 1.8, `rgba(225, 255, 230, ${al})`);
      if (z.velky) {
        g.strokeStyle = `rgba(255, 240, 200, ${0.8 * al})`;
        g.lineWidth = 1.6;
        g.beginPath();
        g.arc(x, y, 16 + 3 * Math.sin(now / 240), 0, TAU);
        g.stroke();
      }
    }
    if (st.vel)
      K.textPill(
        'tahle se vrátila zpátky',
        cx + Math.cos((st.velUh * Math.PI) / 180) * Rr * 1.05,
        cy - Math.sin((st.velUh * Math.PI) / 180) * Rr * 1.12,
        14,
        '#fff2c8',
        'center',
        700
      );
  }
  /* malý obrázek Thomsonova atomu (1904): kladná hmota a v ní rozptýlené elektrony */
  function thomson() {
    const { T } = geo(),
      r = Math.min(K.W, K.H) * 0.085,
      x = Math.max(r + 24, K.W * 0.14, 100) /* popisek pod ním musí zůstat v obraze i na telefonu */,
      y = T + r + 30,
      rr = rng(1904);
    K.koule(x, y, r, '#f5b8a8', '#b86a6a', 0.92);
    for (let i = 0; i < 14; i++) {
      const f = rr() * TAU,
        d = Math.sqrt(rr()) * r * 0.78;
      K.kruh(x + Math.cos(f) * d, y + Math.sin(f) * d, Math.max(2, r * 0.07), '#4f7fe0');
    }
    K.textPill('Thomsonův atom (1904)', x, y + r + 18, 13.5, '#fff8e8', 'center', 600);
    K.text('kladná hmota, v ní elektrony', x, y + r + 38, 12.5, '#e8e0d0', 'center', 500);
  }
  function pocitadlo(now) {
    const p = st.poc,
      { cx, B } = geo();
    if (!p) return;
    const u = Math.min(1, (now - p.t0) / p.za),
      n = Math.round(20000 * hl(u));
    if (!p.velky && n >= 12800) {
      p.velky = true;
      st.vel = 'zpet';
      st.velUh = 128;
      vystrel(128, 1.4);
    }
    K.textPill(`vystřeleno ${n.toLocaleString('cs-CZ')}`, cx, B - 4, 17, '#fff8e8', 'center', 700);
    K.text('zrychleně', cx, B + 20, 12.5, '#d8d0c0', 'center', 500);
  }
  let posl = 0;
  return {
    faze(f, rychle) {
      const now = performance.now();
      st.f = f;
      st.tf0 = now;
      if (f === 'thomson') st.thomson = true;
      if (f === '1') ((st.thomson = false), (st.vel = null), (st.zab = []), (st.cast = []));
      if (f === 'pocitadlo') {
        st.poc = { t0: rychle ? now - 9000 : now, za: 4800, velky: false };
        if (rychle) ((st.vel = 'zpet'), (st.velUh = 128), zablesk(128, 1, true));
      }
      if (f === 'hra') st.tapy = 0;
    },
    volna: () => st.f === 'hra',
    klik(e) {
      if (st.f !== 'hra') return false;
      for (let i = 0; i < 5; i++) setTimeout(() => vystrel(maly(), 1), i * 90);
      st.tapy++;
      if (st.naTap) st.naTap(st.tapy);
      return true;
    },
    naTap(f) {
      st.naTap = f;
    },
    stav: () => ({ faze: st.f, tapy: st.tapy, zablesku: st.zab.length, velky: !!st.vel }),
    draw(t, f, tf) {
      const now = performance.now(),
        dt = Math.min(0.1, posl ? (now - posl) / 1000 : 0.03);
      posl = now;
      /* proud částic podle fáze */
      if (f === 'strelba' && st.r() < dt * 5) vystrel(maly());
      if (f === 'hra' && tf > 5 && st.tapy === 0 && st.r() < dt * 3)
        vystrel(maly()); /* nikdo neklepe: střílí to samo */
      if (f === 'pocitadlo' && st.poc && now - st.poc.t0 < st.poc.za)
        for (let i = 0; i < 3; i++) if (st.r() < dt * 22) vystrel(maly(), 1.6);
      krokCastic(now, dt);
      laborator(t);
      if (st.thomson) thomson();
      if (f === 'pocitadlo') pocitadlo(now);
      if (f === 'citat') {
        const { cx, B } = geo();
        K.textPill('Ernest Rutherford, přednáška v Cambridgi, 1936', cx, B + 8, 14, '#f6ecd6', 'center', 600);
      }
    },
  };
}
