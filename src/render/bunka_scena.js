// Soustava 200 – celoobrazové ilustrace příběhu P15 Buňka, která nikdy neumřela (3.1), kreslené na 2D plátno jako ve V1:
// mikroskop na kůži (F-ZEM-03: konečky prstu → řez kůží → odumřelé šupinky, spodní vrstva, buňka, která se dělí, cesta
// buňky nahoru), zastávky na niti rodokmenu (F-ZEM-01, bunka_obrazy.js), mladá Země a Měsíc (F-ZEM-02) a strom života
// (F-SER-08, oboje bunka_svet.js). Všechno je ilustrace (štítek „ilustrace“ ukazuje slza_hud.js). Plátno kreslí nejvýš
// 30 snímků za sekundu v poměru bodů nejvýš 1,25; když scéna kryje celý obraz, engine pod ní svět nekreslí (S.zakryto).
// Řez kůží (pokožka nahoře, škára dole) se kreslí jednou do skrytého plátna, za snímek jen to, co se hýbe.
import { TAU, rng, hl, sat, mix, kit } from './bunka_kresba.js';
import { createZastavky } from './bunka_obrazy.js';
import { createPocatek, createStrom } from './bunka_svet.js';

/* buňka, která se dělí: časy fází v sekundách od začátku dělení */
const DEL = { chrom: 1.0, rovnik: 2.0, rozchod: 3.2, zaskrceni: 4.6, zar: 6.2 };

function kuze(K) {
  const g = K.g;
  let L = null; /* rozvržení řezu pro danou velikost okna */
  let bg = null,
    bgKey = '';
  const st = { faze: '1', tf0: 0, delT0: -1, rozdeleno: false, nitT0: -1 };
  function rozvrh() {
    const W = K.W,
      H = K.H,
      T = K.horni(),
      B = H * 0.92,
      h = B - T,
      s = Math.max(0.8, Math.min(W, H) / 520),
      r = rng(1855);
    const yPov = T + h * 0.05,
      yRoh = yPov + h * 0.15 /* spodek odumřelé vrstvy */,
      yBm0 = yRoh + h * 0.36 /* bazální membrána, průměrná výška */,
      A = h * 0.035,
      lam = W * 0.3,
      yb = (x) => yBm0 + A * Math.sin((x / lam) * TAU + 0.7);
    const supinky = [];
    for (let rad = 0; rad < 9; rad++) {
      const y = yPov + ((yRoh - yPov) * (rad + 0.5)) / 9;
      for (let x = -40 * s + r() * 30 * s; x < W + 40 * s;) {
        const d = (58 + r() * 40) * s;
        supinky.push({
          x: x + d / 2,
          y: y + (r() - 0.5) * 3 * s,
          rx: d / 2,
          ry: (3.2 + r() * 1.6) * s,
          rot: (r() - 0.5) * 0.08,
        });
        x += d * (0.82 + r() * 0.12);
      }
    }
    const bunky = [];
    const rh = 30 * s;
    for (let y = yRoh + rh * 0.55, rad = 0; y < yBm0 - A - rh * 0.7; y += rh * 0.86, rad++) {
      const u = (y - yRoh) / (yBm0 - yRoh); /* 0 nahoře (zrnitá vrstva), 1 dole */
      for (let x = (rad % 2) * 17 * s - 10 * s; x < W + 30 * s; x += (32 + r() * 6) * s)
        bunky.push({
          x: x + (r() - 0.5) * 5 * s,
          y: y + (r() - 0.5) * 5 * s,
          rx: (15 + r() * 3) * s * (1 + (1 - u) * 0.25),
          ry: (12 + r() * 2) * s * (0.62 + u * 0.38),
          rot: (r() - 0.5) * 0.5,
          u,
          zrna: u < 0.28 ? 5 + Math.floor(r() * 6) : 0,
          sd: r() * 1000,
        });
    }
    const baz = [];
    for (let x = 8 * s; x < W; x += 21 * s) {
      const y = yb(x),
        sl = Math.atan2(yb(x + 2) - yb(x - 2), 4);
      baz.push({ x, y: y - 13 * s, rot: sl + Math.PI / 2, rx: 14 * s, ry: 9.5 * s });
    }
    /* buňka, která se dělí: nejblíž 56 % šířky */
    let iDel = 0;
    baz.forEach((b, i) => Math.abs(b.x - W * 0.56) < Math.abs(baz[iDel].x - W * 0.56) && (iDel = i));
    const vlakna = [];
    for (let i = 0; i < 46; i++) {
      const x = r() * W,
        y = yBm0 + A + 14 * s + r() * (B - yBm0 - A),
        d = (70 + r() * 120) * s;
      vlakna.push({ x, y, d, a: (r() - 0.5) * 0.7, f: r() * TAU });
    }
    return { W, H, T, B, h, s, yPov, yRoh, yBm0, A, yb, supinky, bunky, baz, iDel, vlakna, xKap: W * 0.27 };
  }
  function kresliPozadi() {
    const k = Math.min(window.devicePixelRatio || 1, 1.25);
    if (!bg) bg = document.createElement('canvas');
    bg.width = Math.round(L.W * k);
    bg.height = Math.round(L.H * k);
    const c = bg.getContext('2d');
    c.setTransform(k, 0, 0, k, 0, 0);
    const { W, H, s, yPov, yRoh, yBm0, A, yb } = L;
    const ob = c.createLinearGradient(0, 0, 0, H);
    ob.addColorStop(0, '#060b16');
    ob.addColorStop(1, '#0c1424');
    c.fillStyle = ob;
    c.fillRect(0, 0, W, H);
    /* škára */
    c.beginPath();
    c.moveTo(0, yb(0));
    for (let x = 0; x <= W; x += 6) c.lineTo(x, yb(x));
    c.lineTo(W, H);
    c.lineTo(0, H);
    c.closePath();
    const gd = c.createLinearGradient(0, yBm0, 0, H);
    gd.addColorStop(0, '#f4d2cf');
    gd.addColorStop(1, '#e9bcbc');
    c.fillStyle = gd;
    c.fill();
    c.save();
    c.clip();
    c.lineCap = 'round';
    for (const v of L.vlakna) {
      c.strokeStyle = 'rgba(214, 150, 156, 0.45)';
      c.lineWidth = 2.2 * s;
      c.beginPath();
      for (let i = 0; i <= 14; i++) {
        const u = i / 14,
          x = v.x + Math.cos(v.a) * v.d * (u - 0.5),
          y = v.y + Math.sin(v.a) * v.d * (u - 0.5) + Math.sin(u * 9 + v.f) * 3.5 * s;
        i ? c.lineTo(x, y) : c.moveTo(x, y);
      }
      c.stroke();
    }
    /* vlásečnice do výběžku škáry */
    const xk = L.xKap,
      yk = yb(xk) + 10 * s,
      hk = 120 * s;
    c.strokeStyle = 'rgba(196, 60, 70, 0.85)';
    c.lineWidth = 9 * s;
    c.beginPath();
    c.moveTo(xk - 16 * s, yk + hk);
    c.bezierCurveTo(xk - 16 * s, yk, xk + 16 * s, yk, xk + 16 * s, yk + hk);
    c.stroke();
    c.strokeStyle = 'rgba(244, 140, 140, 0.7)';
    c.lineWidth = 3 * s;
    c.stroke();
    c.restore();
    /* pokožka: spodní tmavší, výš světlejší */
    c.beginPath();
    c.moveTo(0, yPov);
    c.lineTo(W, yPov);
    c.lineTo(W, yb(W));
    for (let x = W; x >= 0; x -= 6) c.lineTo(x, yb(x));
    c.closePath();
    const ge = c.createLinearGradient(0, yPov, 0, yBm0);
    ge.addColorStop(0, '#e9cbbd');
    ge.addColorStop(0.3, '#eec2c2');
    ge.addColorStop(1, '#e3a7b4');
    c.fillStyle = ge;
    c.fill();
    c.save();
    c.clip();
    for (const b of L.bunky) {
      c.beginPath();
      c.ellipse(b.x, b.y, b.rx, b.ry, b.rot, 0, TAU);
      c.fillStyle = `rgb(${mix(240, 232, b.u) | 0}, ${mix(200, 168, b.u) | 0}, ${mix(196, 182, b.u) | 0})`;
      c.fill();
      c.strokeStyle = 'rgba(176, 106, 124, 0.55)';
      c.lineWidth = 1.3;
      c.stroke();
      c.beginPath();
      c.ellipse(b.x, b.y, b.rx * 0.36, b.ry * 0.5, b.rot, 0, TAU);
      c.fillStyle = `rgba(104, 72, 140, ${0.55 + b.u * 0.35})`;
      c.fill();
      if (b.zrna) {
        const rr = rng(b.sd | 1);
        c.fillStyle = 'rgba(96, 52, 98, 0.75)';
        for (let i = 0; i < b.zrna; i++)
          c.fillRect(b.x + (rr() - 0.5) * b.rx * 1.3, b.y + (rr() - 0.5) * b.ry * 1.2, 2.2 * s, 2.2 * s);
      }
    }
    L.baz.forEach((b, i) => {
      if (i === L.iDel) return;
      bunkaBaz(c, b.x, b.y, b.rx, b.ry, b.rot, s, 1);
    });
    c.restore();
    /* odumřelá vrstva: ploché šupinky bez jader */
    for (const f of L.supinky) {
      c.beginPath();
      c.ellipse(f.x, f.y, f.rx, f.ry, f.rot, 0, TAU);
      c.fillStyle = 'rgba(238, 214, 198, 0.96)';
      c.fill();
      c.strokeStyle = 'rgba(196, 160, 146, 0.8)';
      c.lineWidth = 1;
      c.stroke();
    }
    /* bazální membrána */
    c.strokeStyle = 'rgba(150, 74, 108, 0.7)';
    c.lineWidth = 2 * s;
    c.beginPath();
    for (let x = 0; x <= W; x += 6) x ? c.lineTo(x, yb(x)) : c.moveTo(x, yb(x));
    c.stroke();
    bgKey = L.W + 'x' + L.H;
  }
  function bunkaBaz(c, x, y, rx, ry, rot, s, a) {
    c.globalAlpha = a;
    c.beginPath();
    c.ellipse(x, y, rx, ry, rot, 0, TAU);
    c.fillStyle = '#e59cae';
    c.fill();
    c.strokeStyle = 'rgba(160, 84, 110, 0.7)';
    c.lineWidth = 1.3;
    c.stroke();
    c.beginPath();
    c.ellipse(x, y, rx * 0.5, ry * 0.55, rot, 0, TAU);
    c.fillStyle = '#583487';
    c.fill();
    c.globalAlpha = 1;
  }
  /* buňka, která se dělí: chromozomy, rovník, rozchod, zaškrcení, dvě buňky */
  function deleni(td) {
    const b = L.baz[L.iDel],
      s = L.s,
      osa = b.rot - Math.PI / 2 /* dělí se podél membrány */,
      ux = Math.cos(osa),
      uy = Math.sin(osa);
    if (td < DEL.rozchod || td < 0) {
      const rr = 1 + 0.12 * hl(sat(td / DEL.chrom));
      g.beginPath();
      g.ellipse(b.x, b.y, b.rx * rr, b.ry * rr * 1.05, b.rot, 0, TAU);
      g.fillStyle = '#e8a3b5';
      g.fill();
      g.strokeStyle = 'rgba(160, 84, 110, 0.75)';
      g.lineWidth = 1.4;
      g.stroke();
    }
    const tyc = (cx, cy, n, roz) => {
      g.strokeStyle = '#4b2378';
      g.lineWidth = 2.6 * s;
      g.lineCap = 'round';
      for (let i = 0; i < n; i++) {
        const p = (i - (n - 1) / 2) * 3.4 * s,
          x = cx - uy * p + ux * roz,
          y = cy + ux * p + uy * roz,
          a = osa + Math.sin(i * 2.3) * 0.5;
        g.beginPath();
        g.moveTo(x - Math.cos(a) * 3.2 * s, y - Math.sin(a) * 3.2 * s);
        g.lineTo(x + Math.cos(a) * 3.2 * s, y + Math.sin(a) * 3.2 * s);
        g.stroke();
      }
    };
    if (td < 0) {
      K.elipsa(b.x, b.y, b.rx * 0.5, b.ry * 0.55, b.rot, '#583487');
      return;
    }
    if (td < DEL.chrom) {
      const u = td / DEL.chrom;
      K.elipsa(b.x, b.y, b.rx * 0.5, b.ry * 0.55, b.rot, `rgba(88, 52, 135, ${1 - u * 0.7})`);
      tyc(b.x, b.y, 6, 0);
    } else if (td < DEL.rovnik) {
      g.strokeStyle = 'rgba(120, 80, 160, 0.35)';
      g.lineWidth = 1;
      for (let i = -2; i <= 2; i++) {
        g.beginPath();
        g.moveTo(b.x - ux * b.rx * 0.9, b.y - uy * b.rx * 0.9);
        g.quadraticCurveTo(b.x - uy * i * 4 * s, b.y + ux * i * 4 * s, b.x + ux * b.rx * 0.9, b.y + uy * b.rx * 0.9);
        g.stroke();
      }
      tyc(b.x, b.y, 6, 0);
    } else if (td < DEL.rozchod) {
      const u = hl((td - DEL.rovnik) / (DEL.rozchod - DEL.rovnik));
      tyc(b.x, b.y, 6, -u * b.rx * 0.62);
      tyc(b.x, b.y, 6, u * b.rx * 0.62);
    } else {
      const u = hl(sat((td - DEL.rozchod) / (DEL.zaskrceni - DEL.rozchod))),
        d = b.ry * (0.35 + 0.45 * u); /* polovina vzdálenosti nových buněk podél membrány */
      for (const z of [-1, 1]) {
        const x = b.x + ux * d * z,
          y = b.y + uy * d * z,
          rxn = b.rx * (1.02 - 0.06 * u),
          ryn = b.ry * (0.9 - 0.25 * u);
        g.beginPath();
        g.ellipse(x, y, rxn, ryn, b.rot, 0, TAU);
        g.fillStyle = '#e8a3b5';
        g.fill();
        g.strokeStyle = 'rgba(160, 84, 110, 0.75)';
        g.lineWidth = 1.4;
        g.stroke();
        if (u < 0.6) tyc(x, y, 6, 0);
        else K.elipsa(x, y, rxn * 0.46 * sat((u - 0.4) * 1.7), ryn * 0.52, b.rot, '#583487');
      }
      /* obě nové buňky krátce posvítí stejnou barvou */
      if (td > DEL.zaskrceni) {
        const a = Math.sin(sat((td - DEL.zaskrceni) / (DEL.zar - DEL.zaskrceni)) * Math.PI);
        if (a > 0.01)
          for (const z of [-1, 1])
            K.zar(b.x + ux * d * z, b.y + uy * d * z, b.rx * 2.2, 'rgba(170, 255, 210, 0.75)', a);
      }
    }
  }
  /* konečky prstu s rýhami: úvod mikroskopu */
  function prst(a, zoom) {
    const W = K.W,
      H = K.H,
      cx = W * 0.5,
      cy = H * 0.56,
      R = Math.min(W, H) * 0.3 * zoom;
    g.globalAlpha = a;
    g.save();
    g.beginPath();
    g.ellipse(cx, cy + R * 0.55, R * 0.78, R * 1.25, 0, 0, TAU);
    const gr = g.createRadialGradient(cx - R * 0.2, cy - R * 0.2, R * 0.1, cx, cy + R * 0.3, R * 1.3);
    gr.addColorStop(0, '#f0c7ae');
    gr.addColorStop(1, '#b97c68');
    g.fillStyle = gr;
    g.fill();
    g.clip();
    g.strokeStyle = 'rgba(120, 70, 60, 0.45)';
    g.lineWidth = Math.max(1.4, R * 0.012);
    for (let i = 1; i < 34; i++) {
      const rr = i * R * 0.034;
      g.beginPath();
      for (let k = 0; k <= 64; k++) {
        const q = (k / 64) * TAU,
          w = 1 + 0.05 * Math.sin(q * 3 + i * 0.6),
          x = cx + Math.cos(q) * rr * 0.78 * w,
          y = cy + Math.sin(q) * rr * 1.08 * w - rr * 0.18;
        k ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.stroke();
    }
    g.restore();
    /* kroužek mikroskopu */
    g.strokeStyle = 'rgba(220, 245, 255, 0.85)';
    g.lineWidth = 2.5;
    g.beginPath();
    g.arc(cx, cy, R * 0.22, 0, TAU);
    g.stroke();
    g.globalAlpha = 1;
  }
  return {
    faze(f, rychle) {
      const now = performance.now();
      st.faze = f;
      if (f === 'deleni') {
        st.delT0 = rychle ? now - 60000 : now;
        st.rozdeleno = true;
      }
      if (f === '1') st.delT0 = -1;
      if (f === 'nit') st.nitT0 = rychle ? now - 60000 : now;
    },
    rozdeleno: () => st.rozdeleno && st.delT0 >= 0,
    draw(t, f, tf) {
      if (!L || L.W !== K.W || L.H !== K.H) L = rozvrh();
      if (bgKey !== L.W + 'x' + L.H) kresliPozadi();
      const now = performance.now(),
        s = L.s;
      /* úvod: konečky prstu, pak přiblížení do řezu */
      const uvod = f === '1' ? sat((tf - 1.8) / 0.9) : 1;
      if (uvod < 1) {
        K.pozadi('#060b16', '#0c1424');
        prst(1 - uvod, 1 + uvod * 2.5);
      }
      if (uvod > 0) {
        g.globalAlpha = uvod;
        g.drawImage(bg, 0, 0, L.W, L.H);
        g.globalAlpha = 1;
        deleni(st.delT0 >= 0 ? (now - st.delT0) / 1000 : -1);
      }
      if (uvod <= 0) return;
      g.globalAlpha = uvod;
      const b = L.baz[L.iDel];
      if (f === '1' && tf > 2.6) {
        K.stitek('pokožka', L.W * 0.8, L.yRoh + 40 * s, L.W * 0.86, L.yRoh + 14 * s, sat((tf - 2.6) / 0.6));
        K.stitek('škára', L.W * 0.8, L.yBm0 + 80 * s, L.W * 0.86, L.yBm0 + 56 * s, sat((tf - 3) / 0.6));
      }
      if (f === 'povrch') {
        const a = sat(tf / 0.8);
        K.zar(L.W * 0.5, (L.yPov + L.yRoh) / 2, L.W * 0.5, 'rgba(255, 244, 210, 0.22)', a);
        /* jedna šupinka se odloupne */
        const u = (tf % 4.5) / 4.5,
          x = L.W * 0.36,
          y = L.yPov - u * 46 * s;
        g.save();
        g.translate(x, y);
        g.rotate(-0.25 * u);
        g.globalAlpha = a * (1 - hl(sat((u - 0.6) / 0.4)));
        K.elipsa(0, 0, 36 * s, 3.6 * s, 0, 'rgba(240, 218, 202, 0.98)', 'rgba(196, 160, 146, 0.9)', 1);
        g.restore();
        g.globalAlpha = uvod;
        K.stitek('odumřelé buňky', L.W * 0.62, L.yPov + 18 * s, L.W * 0.7, L.yPov - 22 * s, a);
      }
      if (f === 'spodni') {
        const a = sat(tf / 0.8);
        g.globalAlpha = a * 0.8;
        g.strokeStyle = 'rgba(190, 255, 225, 0.8)';
        g.lineWidth = 3;
        g.beginPath();
        for (let x = 0; x <= L.W; x += 8) x ? g.lineTo(x, L.yb(x) - 26 * s) : g.moveTo(x, L.yb(x) - 26 * s);
        g.stroke();
        g.globalAlpha = uvod;
        K.stitek(
          'spodní vrstva: buňky se tu dělí',
          L.W * 0.2,
          L.yb(L.W * 0.2) - 30 * s,
          L.W * 0.27,
          L.yRoh + 60 * s,
          a
        );
      }
      if (st.delT0 >= 0 && f !== 'obnova' && f !== 'povrch') {
        /* buňka, která se dělí, zůstane označená, dokud se nezmění obraz */
        g.strokeStyle = 'rgba(190, 255, 225, 0.9)';
        g.lineWidth = 2;
        g.setLineDash([6, 6]);
        g.beginPath();
        g.arc(b.x, b.y, b.rx * 2.4, 0, TAU);
        g.stroke();
        g.setLineDash([]);
        if ((now - st.delT0) / 1000 > DEL.zar) K.zar(b.x, b.y, b.rx * 2.2, 'rgba(170, 255, 210, 0.35)');
      }
      if (f === 'obnova') {
        /* jedna buňka putuje ze spodní vrstvy nahoru, ztratí jádro a nahoře se odloupne */
        const u = (tf % 6.5) / 6.5,
          x = L.W * 0.7,
          y0 = L.yb(x) - 26 * s,
          y = mix(y0, L.yPov + 4 * s, hl(u)),
          pl = hl(sat((u - 0.45) / 0.45)),
          rx = mix(15, 34, pl) * s,
          ry = mix(12, 3.5, pl) * s;
        K.zar(x, y, 60 * s, 'rgba(170, 255, 210, 0.5)', sat(tf / 0.6));
        K.elipsa(
          x,
          y - (u > 0.92 ? (u - 0.92) * 300 * s : 0),
          rx,
          ry,
          0,
          'rgba(240, 206, 200, 1)',
          'rgba(150, 90, 110, 0.9)',
          1.4
        );
        if (u < 0.72) K.elipsa(x, y, rx * 0.36, ry * 0.5, 0, `rgba(88, 52, 135, ${1 - sat((u - 0.4) / 0.32)})`);
        const xa = L.W * 0.84;
        g.strokeStyle = 'rgba(255, 248, 230, 0.8)';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(xa, y0);
        g.lineTo(xa, L.yPov + 8 * s);
        g.stroke();
        g.beginPath();
        g.moveTo(xa - 7, L.yPov + 20 * s);
        g.lineTo(xa, L.yPov + 8 * s);
        g.lineTo(xa + 7, L.yPov + 20 * s);
        g.stroke();
        K.textPill('asi měsíc', xa + 14, (y0 + L.yPov) / 2, 17, '#fff8e8', 'left', 700);
      }
      if (f === 'nit') {
        /* z nové buňky vede nit ven z obrazu, k dnešku na kalendáři */
        const u = hl(sat((now - st.nitT0) / 1600)),
          x0 = b.x,
          y0 = b.y;
        K.nit(
          K.bezier([x0, y0], [x0 + 60, y0 - L.h * 0.35], [L.W * 0.88, L.T + 80], [L.W * 0.97, L.T - 30], 48, u),
          uvod
        );
      }
      g.globalAlpha = 1;
    },
  };
}

export function createBunkaScena(S) {
  const cv = document.createElement('canvas');
  cv.id = 'bk-sc';
  cv.className = 'pb';
  document.body.appendChild(cv);
  if (!document.getElementById('bk-sc-css')) {
    const st = document.createElement('style');
    st.id = 'bk-sc-css';
    st.textContent =
      '#bk-sc { inset: 0; width: 100vw; height: 100vh; z-index: 8; background: #02060d; } #bk-sc.volna { pointer-events: auto; cursor: grab; }';
    document.head.appendChild(st);
  }
  const g = cv.getContext('2d'),
    R = { W: 0, H: 0 },
    K = kit(g, R);
  let k = 1;
  const Z = { on: false, tOn: 0, dobeh: 0, posl: 0, cur: null, pred: null, tPred: 0 };
  function rozmer() {
    const d = Math.min(window.devicePixelRatio || 1, 1.25),
      w = innerWidth,
      h = innerHeight;
    if (w === R.W && h === R.H && d === k) return;
    R.W = w;
    R.H = h;
    k = d;
    cv.width = Math.round(w * d);
    cv.height = Math.round(h * d);
  }
  const REZ = { kuze, rod: createZastavky, pocatek: createPocatek, strom: createStrom };
  Z.zapni = (rez, faze, rychle) => {
    const now = performance.now();
    if (!Z.cur || Z.cur.rez !== rez) {
      if (Z.cur && Z.on && !rychle) ((Z.pred = Z.cur), (Z.tPred = now));
      Z.cur = { rez, s: REZ[rez](K), t0: now, faze: '', tf0: now };
    }
    Z.faze(faze, rychle);
    if (!Z.on) {
      Z.on = true;
      Z.tOn = rychle ? now - 2000 : now;
      cv.classList.add('on');
      document.body.classList.add('sl-scena');
    }
    cv.classList.toggle('volna', Z.volna());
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
    cv.classList.remove('on', 'volna');
    document.body.classList.remove('sl-scena');
    if (rychle) Z.cur = null;
  };
  Z.kryje = () => Z.on && performance.now() - Z.tOn > 700;
  /* strom života jde otáčet tahem a ťukat na konce větví: posluchač si zkouší, příběh na něj počká */
  Z.volna = () => !!(Z.on && Z.cur && Z.cur.s.volna && Z.cur.s.volna());
  Z.klik = (e) => !!(Z.volna() && Z.cur.s.klik && Z.cur.s.klik(e));
  Z.rezim = () => (Z.on && Z.cur ? Z.cur.rez + ':' + Z.cur.faze : '');
  Z.stav = () => (Z.cur && Z.cur.s.stav ? Z.cur.s.stav() : null); /* zkoušky */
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
        g.fillRect(0, 0, R.W, R.H);
        g.globalAlpha = 1;
      }
    };
    if (Z.pred && now - Z.tPred < 900) {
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
    cv.classList.remove('on', 'volna');
    document.body.classList.remove('sl-scena');
  };
  return Z;
}
