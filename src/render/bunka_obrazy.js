// Soustava 200 – zastávky na niti rodokmenu v příběhu P15 (F-ZEM-01, 3.1): jeden obrázek na zastávku v rámečku nad nití,
// datum v kalendáři vesmíru a krátký název. Cestou zpátky lidé, druhohory a ptáci, ryba s nohama a stopy z Polska,
// kambrium a rybka bez čelistí, sněhová koule, miliarda let s devatenáctihodinovým dnem, buňka s jádrem a bakterie,
// která v ní zůstala, sinice a kyslík, LUCA; cestou dopředu tři místa, kde se nit mohla přetrhnout. Celoobrazově
// znělka „Všechno začíná“ a nit, která stoupá ke kalendáři. Všechno je ilustrace; obrázky jsou kreslené kódem.
import { TAU, rng, hl, sat, mix } from './bunka_kresba.js';

export function createZastavky(K) {
  const g = K.g,
    st = { faze: '', pred: '', t0: 0 };
  /* ---------- drobné postavy a tvary ---------- */
  const cesta = (body, uzavrit = true) => {
    g.beginPath();
    body.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    if (uzavrit) g.closePath();
  };
  function clovek(x, y, v, barva, dite = false) {
    /* stojící postava výšky v, nohy na y */
    const h = v,
      hl_ = h * (dite ? 0.17 : 0.13);
    g.fillStyle = barva;
    K.kruh(x, y - h + hl_, hl_, barva);
    g.beginPath();
    g.moveTo(x - h * 0.11, y - h + hl_ * 2.1);
    g.quadraticCurveTo(x, y - h + hl_ * 1.7, x + h * 0.11, y - h + hl_ * 2.1);
    g.lineTo(x + h * 0.09, y - h * 0.46);
    g.lineTo(x + h * 0.07, y);
    g.lineTo(x + h * 0.015, y);
    g.lineTo(x, y - h * 0.4);
    g.lineTo(x - h * 0.015, y);
    g.lineTo(x - h * 0.07, y);
    g.lineTo(x - h * 0.09, y - h * 0.46);
    g.closePath();
    g.fill();
  }
  function smrk(x, y, v, barva) {
    g.fillStyle = barva;
    for (let i = 0; i < 5; i++) {
      const y0 = y - v * (0.18 + i * 0.17),
        w = v * (0.36 - i * 0.06);
      cesta([
        [x - w, y0 + v * 0.17],
        [x, y0 - v * 0.12],
        [x + w, y0 + v * 0.17],
      ]);
      g.fill();
    }
    g.fillRect(x - v * 0.03, y - v * 0.2, v * 0.06, v * 0.2);
  }
  function bakterie(x, y, l, rot, barva = '#9fd8a8') {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.strokeStyle = 'rgba(200, 240, 210, 0.7)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(l * 0.5, 0);
    for (let i = 1; i <= 12; i++) g.lineTo(l * 0.5 + i * l * 0.08, Math.sin(i * 1.4) * l * 0.08);
    g.stroke();
    g.beginPath();
    g.roundRect(-l * 0.5, -l * 0.17, l, l * 0.34, l * 0.17);
    g.fillStyle = barva;
    g.fill();
    g.strokeStyle = 'rgba(40, 90, 60, 0.8)';
    g.lineWidth = 1.5;
    g.stroke();
    g.restore();
  }
  function kos(x, y, s) {
    /* kos na větvičce: černé tělo, oranžový zobák a kroužek kolem oka */
    g.fillStyle = '#141414';
    g.beginPath();
    g.ellipse(x, y, 34 * s, 19 * s, -0.25, 0, TAU);
    g.fill();
    K.kruh(x + 30 * s, y - 16 * s, 12 * s, '#141414');
    cesta([
      [x - 26 * s, y + 4 * s],
      [x - 70 * s, y + 22 * s],
      [x - 66 * s, y + 30 * s],
      [x - 20 * s, y + 14 * s],
    ]);
    g.fill();
    cesta([
      [x + 40 * s, y - 19 * s],
      [x + 56 * s, y - 14 * s],
      [x + 40 * s, y - 11 * s],
    ]);
    g.fillStyle = '#f2a321';
    g.fill();
    K.kruh(x + 33 * s, y - 18 * s, 3.4 * s, '#f2a321');
    K.kruh(x + 33 * s, y - 18 * s, 1.6 * s, '#111');
    g.strokeStyle = '#3a2a1a';
    g.lineWidth = 3 * s;
    g.beginPath();
    g.moveTo(x - 4 * s, y + 17 * s);
    g.lineTo(x - 2 * s, y + 30 * s);
    g.moveTo(x + 8 * s, y + 16 * s);
    g.lineTo(x + 10 * s, y + 30 * s);
    g.stroke();
  }
  function savec(x, y, s, barva = '#6b5444') {
    /* malý savec podobný rejskovi */
    g.fillStyle = barva;
    g.beginPath();
    g.ellipse(x, y, 30 * s, 15 * s, 0, 0, TAU);
    g.fill();
    g.beginPath();
    g.ellipse(x + 30 * s, y - 2 * s, 15 * s, 10 * s, 0.15, 0, TAU);
    g.fill();
    cesta([
      [x + 40 * s, y - 6 * s],
      [x + 60 * s, y + 1 * s],
      [x + 41 * s, y + 5 * s],
    ]);
    g.fill();
    K.kruh(x + 26 * s, y - 11 * s, 5 * s, barva);
    K.kruh(x + 37 * s, y - 5 * s, 2.2 * s, '#111');
    g.strokeStyle = barva;
    g.lineWidth = 3.5 * s;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x - 28 * s, y + 2 * s);
    g.quadraticCurveTo(x - 60 * s, y + 4 * s, x - 70 * s, y - 10 * s);
    g.stroke();
    g.lineWidth = 4 * s;
    for (const dx of [-16, -6, 14, 22]) {
      g.beginPath();
      g.moveTo(x + dx * s, y + 10 * s);
      g.lineTo(x + (dx + 2) * s, y + 19 * s);
      g.stroke();
    }
  }
  function trilobit(x, y, s, rot) {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.beginPath();
    g.ellipse(0, 0, 14 * s, 22 * s, 0, 0, TAU);
    g.fillStyle = '#8a7a62';
    g.fill();
    g.strokeStyle = 'rgba(40, 30, 20, 0.7)';
    g.lineWidth = 1;
    for (let i = -3; i <= 4; i++) {
      g.beginPath();
      g.moveTo(-13 * s, i * 4.5 * s);
      g.lineTo(13 * s, i * 4.5 * s);
      g.stroke();
    }
    g.beginPath();
    g.moveTo(-4.5 * s, -20 * s);
    g.lineTo(-4.5 * s, 20 * s);
    g.moveTo(4.5 * s, -20 * s);
    g.lineTo(4.5 * s, 20 * s);
    g.stroke();
    g.restore();
  }
  function rybka(x, y, s, a = 1) {
    /* rybka bez čelistí: protáhlé průsvitné tělo, ploutevní lem, oko, žaberní štěrbiny, svaly do V */
    g.globalAlpha = a;
    g.beginPath();
    g.moveTo(x - 60 * s, y);
    g.bezierCurveTo(x - 40 * s, y - 13 * s, x + 30 * s, y - 15 * s, x + 58 * s, y - 2 * s);
    g.bezierCurveTo(x + 62 * s, y + 3 * s, x + 30 * s, y + 12 * s, x - 60 * s, y);
    g.fillStyle = 'rgba(214, 228, 222, 0.78)';
    g.fill();
    g.strokeStyle = 'rgba(160, 190, 185, 0.9)';
    g.lineWidth = 1.2;
    g.stroke();
    for (let i = 0; i < 11; i++) {
      const xx = x - 34 * s + i * 7.4 * s;
      g.beginPath();
      g.moveTo(xx + 3 * s, y - 8 * s);
      g.lineTo(xx, y);
      g.lineTo(xx + 3 * s, y + 6 * s);
      g.stroke();
    }
    for (let i = 0; i < 5; i++) K.kruh(x + 30 * s - i * 3.4 * s, y + 2 * s, 1.1 * s, 'rgba(90, 110, 120, 0.8)');
    K.kruh(x + 46 * s, y - 4 * s, 2.6 * s, '#20303a');
    g.globalAlpha = 1;
  }
  function zeme(x, y, r, led = 0) {
    const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    gr.addColorStop(0, led ? '#ffffff' : '#7fb2e6');
    gr.addColorStop(1, led ? '#8aa6c2' : '#1d3f72');
    K.kruh(x, y, r, gr);
    if (led) {
      g.save();
      g.beginPath();
      g.arc(x, y, r, 0, TAU);
      g.clip();
      g.strokeStyle = 'rgba(120, 150, 185, 0.45)';
      g.lineWidth = 1.2;
      const rr = rng(717);
      for (let i = 0; i < 26; i++) {
        const a = rr() * TAU,
          d = rr() * r;
        g.beginPath();
        g.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
        g.lineTo(x + Math.cos(a + 0.4) * (d + r * 0.25), y + Math.sin(a + 0.4) * (d + r * 0.25));
        g.stroke();
      }
      g.restore();
    }
    K.zar(x, y, r * 1.25, 'rgba(160, 200, 255, 0.25)');
  }
  function bunkaJadro(x, y, r, t, mito = true) {
    /* buňka s jádrem: membrána, jádro s jadérkem, endoplazmatické síťky, mitochondrie */
    g.beginPath();
    for (let i = 0; i <= 48; i++) {
      const q = (i / 48) * TAU,
        rr = r * (1 + 0.05 * Math.sin(q * 3 + t * 0.6) + 0.03 * Math.sin(q * 7));
      i
        ? g.lineTo(x + Math.cos(q) * rr, y + Math.sin(q) * rr * 0.86)
        : g.moveTo(x + Math.cos(q) * rr, y + Math.sin(q) * rr * 0.86);
    }
    g.closePath();
    const gr = g.createRadialGradient(x, y, r * 0.1, x, y, r);
    gr.addColorStop(0, 'rgba(250, 226, 214, 0.95)');
    gr.addColorStop(1, 'rgba(232, 186, 186, 0.95)');
    g.fillStyle = gr;
    g.fill();
    g.strokeStyle = 'rgba(170, 100, 120, 0.9)';
    g.lineWidth = 2;
    g.stroke();
    g.strokeStyle = 'rgba(170, 110, 160, 0.45)';
    g.lineWidth = 1.5;
    for (let i = 0; i < 4; i++) {
      g.beginPath();
      g.ellipse(x - r * 0.12, y + r * 0.02, r * (0.42 + i * 0.07), r * (0.33 + i * 0.06), 0.2, 3.6, 5.6);
      g.stroke();
    }
    K.elipsa(x - r * 0.12, y + r * 0.02, r * 0.34, r * 0.28, 0.2, '#7a4f9e', 'rgba(70, 40, 100, 0.9)', 1.5);
    K.kruh(x - r * 0.06, y - r * 0.02, r * 0.09, '#4a2a6e');
    if (mito)
      for (const [dx, dy, a] of [
        [0.48, -0.32, 0.6],
        [0.55, 0.28, -0.4],
        [-0.55, 0.38, 0.3],
        [0.12, 0.55, 0.1],
        [-0.42, -0.45, -0.7],
      ])
        mitoch(x + dx * r, y + dy * r * 0.86, r * 0.17, a);
  }
  function mitoch(x, y, l, rot, a = 1) {
    g.save();
    g.globalAlpha = a;
    g.translate(x, y);
    g.rotate(rot);
    g.beginPath();
    g.roundRect(-l, -l * 0.48, l * 2, l * 0.96, l * 0.48);
    g.fillStyle = '#e9874f';
    g.fill();
    g.strokeStyle = '#a24a22';
    g.lineWidth = 1.2;
    g.stroke();
    g.beginPath();
    for (let i = -3; i <= 3; i++) {
      g.moveTo(i * l * 0.26, -l * 0.36);
      g.lineTo(i * l * 0.26 + l * 0.08, l * 0.1);
    }
    g.strokeStyle = 'rgba(255, 220, 190, 0.8)';
    g.stroke();
    g.restore();
  }
  function stromatolity(x0, y0, w, h, t, sinice = true) {
    const rr = rng(2430);
    for (let i = 0; i < 9; i++) {
      const x = x0 + (i + 0.3 + rr() * 0.4) * (w / 9),
        r = w * (0.035 + rr() * 0.03);
      for (let k = 5; k >= 0; k--) {
        g.beginPath();
        g.ellipse(x, y0, r * (1 - k * 0.12), r * (1.2 - k * 0.15), 0, Math.PI, TAU);
        g.fillStyle = k % 2 ? '#7c6a4a' : '#91805c';
        g.fill();
      }
      if (sinice) {
        g.beginPath();
        g.ellipse(x, y0, r * 1.02, r * 1.22, 0, Math.PI, TAU);
        g.strokeStyle = 'rgba(70, 150, 90, 0.9)';
        g.lineWidth = 3;
        g.stroke();
      }
    }
  }
  /* ---------- obrázky zastávek: (x, y, w, h) rámeček, t sekundy od začátku zastávky ---------- */
  const OBR = {
    zpet1: {
      d: 'od dneška zpátky',
      n: 'buňka z buňky',
      f(x, y, w, h, t) {
        K.pozadi('#0a1220', '#0a1220');
        const yy = y + h * 0.6,
          xs = [0.82, 0.6, 0.38, 0.16].map((u) => x + w * u);
        K.nit([
          [x + w, yy],
          [x, yy],
        ]);
        const kroky = ['kůže', 'dětství', 'miminko', 'první buňka'];
        xs.forEach((xx, i) => {
          const a = sat((t - i * 0.9) / 0.6),
            s = h / 250;
          g.globalAlpha = a;
          if (i === 0)
            for (let k = 0; k < 7; k++)
              K.elipsa(
                xx + (k % 3) * 16 * s - 16 * s,
                yy - 40 * s - Math.floor(k / 3) * 14 * s,
                9 * s,
                7 * s,
                0,
                '#e9b0bb',
                '#b3707f'
              );
          if (i === 1) clovek(xx, yy - 12 * s, 90 * s, '#e6c6b4', true);
          if (i === 2) {
            K.elipsa(xx, yy - 34 * s, 30 * s, 20 * s, 0.4, '#e9c3b0');
            K.kruh(xx + 26 * s, yy - 50 * s, 15 * s, '#e9c3b0');
          }
          if (i === 3) {
            K.koule(xx, yy - 36 * s, 24 * s, '#fff0e6', '#e2b6a6');
            K.kruh(xx - 7 * s, yy - 38 * s, 6 * s, 'rgba(120, 80, 150, 0.8)');
            K.kruh(xx + 7 * s, yy - 34 * s, 6 * s, 'rgba(120, 80, 150, 0.8)');
          }
          K.text(kroky[i], xx, yy + 26 * s, 15, '#fff8e8', 'center', 600);
          g.globalAlpha = 1;
        });
      },
    },
    rodice: {
      d: 'generace za generací',
      n: 'pořád buňka z buňky',
      f(x, y, w, h, t) {
        K.pozadi('#0a1220', '#0a1220');
        const yy = y + h * 0.58;
        const pts = [];
        for (let i = 0; i <= 9; i++) {
          const u = i / 9,
            px = x + w * (0.9 - 0.82 * Math.pow(u, 0.8)),
            py = yy - h * 0.18 * u;
          pts.push([px, py]);
        }
        K.nit(pts);
        pts.slice(1).forEach(([px, py], i) => {
          const s = (1 - i / 11) * (h / 230),
            a = sat((t - i * 0.35) / 0.5);
          g.globalAlpha = a;
          K.koule(px - 10 * s, py - 22 * s, 9 * s, '#fff0e6', '#e2a8a0');
          K.koule(px + 10 * s, py - 22 * s, 6 * s, '#e6f2ff', '#9bb5d8');
          g.globalAlpha = 1;
        });
      },
    },
    lide: {
      d: '31. prosince, 23:49',
      n: 'lidé jako ty',
      f(x, y, w, h, t) {
        const ob = g.createLinearGradient(0, y, 0, y + h);
        ob.addColorStop(0, '#2c3f66');
        ob.addColorStop(0.7, '#e7a35f');
        ob.addColorStop(1, '#f4c27a');
        g.fillStyle = ob;
        g.fillRect(x, y, w, h);
        K.zar(x + w * 0.7, y + h * 0.74, h * 0.5, 'rgba(255, 220, 150, 0.6)');
        g.fillStyle = '#1b1712';
        cesta([
          [x, y + h * 0.8],
          [x + w * 0.3, y + h * 0.76],
          [x + w * 0.6, y + h * 0.79],
          [x + w, y + h * 0.75],
          [x + w, y + h],
          [x, y + h],
        ]);
        g.fill();
        clovek(x + w * 0.44, y + h * 0.8, h * 0.42, '#1b1712');
        clovek(x + w * 0.52, y + h * 0.8, h * 0.27, '#1b1712', true);
      },
    },
    savec: {
      d: '25.–30. prosince',
      n: 'druhohory: malý savec mezi dinosaury',
      f(x, y, w, h, t) {
        K.pozadi('#1d3324', '#0f1d14');
        const s = h / 320;
        /* noha a ocas velkého dinosaura v pozadí */
        g.fillStyle = '#2c3a2a';
        cesta([
          [x + w * 0.62, y],
          [x + w * 0.78, y],
          [x + w * 0.76, y + h * 0.55],
          [x + w * 0.82, y + h * 0.86],
          [x + w * 0.6, y + h * 0.88],
          [x + w * 0.66, y + h * 0.55],
        ]);
        g.fill();
        g.beginPath();
        g.moveTo(x + w * 0.62, y + h * 0.1);
        g.quadraticCurveTo(x + w * 0.3, y + h * 0.05, x + w * 0.05, y + h * 0.3);
        g.lineWidth = h * 0.05;
        g.strokeStyle = '#2c3a2a';
        g.stroke();
        /* kapradiny */
        for (let i = 0; i < 7; i++) {
          const fx = x + w * (0.05 + i * 0.14),
            fy = y + h * 0.9;
          g.strokeStyle = '#3f6b3a';
          g.lineWidth = 2;
          for (let k = -3; k <= 3; k++) {
            g.beginPath();
            g.moveTo(fx, fy);
            g.quadraticCurveTo(fx + k * 10 * s, fy - 40 * s, fx + k * 22 * s, fy - 60 * s + Math.abs(k) * 8 * s);
            g.stroke();
          }
        }
        g.fillStyle = '#243020';
        g.fillRect(x, y + h * 0.88, w, h * 0.12);
        savec(x + w * 0.32 + Math.sin(t * 1.3) * 4, y + h * 0.82, s * 1.3);
      },
    },
    ptaci: {
      d: 'dodnes',
      n: 'větev dinosaurů, která přežila: ptáci',
      f(x, y, w, h, t) {
        K.pozadi('#a9c4d8', '#e8eff2');
        const s = h / 300;
        /* stín malého opeřeného dinosaura za kosem: hlava, krk, tělo, dlouhý ocas, dvě nohy */
        const dx = x + w * 0.08,
          dy = y + h * 0.18,
          q = h / 300;
        g.fillStyle = 'rgba(40, 60, 80, 0.28)';
        g.beginPath();
        g.moveTo(dx + 40 * q, dy + 150 * q);
        g.bezierCurveTo(dx + 90 * q, dy + 120 * q, dx + 150 * q, dy + 110 * q, dx + 190 * q, dy + 120 * q);
        g.bezierCurveTo(dx + 215 * q, dy + 90 * q, dx + 228 * q, dy + 52 * q, dx + 250 * q, dy + 40 * q);
        g.bezierCurveTo(dx + 268 * q, dy + 30 * q, dx + 292 * q, dy + 40 * q, dx + 300 * q, dy + 52 * q);
        g.lineTo(dx + 272 * q, dy + 60 * q);
        g.bezierCurveTo(dx + 252 * q, dy + 76 * q, dx + 244 * q, dy + 110 * q, dx + 232 * q, dy + 140 * q);
        g.bezierCurveTo(dx + 226 * q, dy + 168 * q, dx + 200 * q, dy + 182 * q, dx + 170 * q, dy + 180 * q);
        g.lineTo(dx + 176 * q, dy + 240 * q);
        g.lineTo(dx + 192 * q, dy + 246 * q);
        g.lineTo(dx + 162 * q, dy + 248 * q);
        g.lineTo(dx + 150 * q, dy + 182 * q);
        g.lineTo(dx + 132 * q, dy + 182 * q);
        g.lineTo(dx + 126 * q, dy + 242 * q);
        g.lineTo(dx + 140 * q, dy + 248 * q);
        g.lineTo(dx + 110 * q, dy + 250 * q);
        g.lineTo(dx + 112 * q, dy + 176 * q);
        g.bezierCurveTo(dx + 80 * q, dy + 168 * q, dx + 30 * q, dy + 170 * q, dx - 20 * q, dy + 176 * q);
        g.closePath();
        g.fill();
        K.text('dinosaurus', x + w * 0.1, y + h * 0.88, 15, '#24323f', 'left', 600);
        g.strokeStyle = '#5a4030';
        g.lineWidth = 7 * s;
        g.beginPath();
        g.moveTo(x + w * 0.55, y + h * 0.82);
        g.lineTo(x + w * 0.98, y + h * 0.74);
        g.stroke();
        kos(x + w * 0.76, y + h * 0.64 + Math.sin(t * 2) * 1.5, s * 1.2);
        K.text('kos', x + w * 0.84, y + h * 0.44, 16, '#141414', 'left', 700);
      },
    },
    ryba: {
      d: '21. prosince',
      n: 'ryba s nohama',
      f(x, y, w, h, t) {
        K.pozadi('#1f4a4e', '#0c2226');
        for (let i = 0; i < 5; i++) K.zar(x + w * (0.15 + i * 0.18), y, h * 0.6, 'rgba(160, 220, 200, 0.12)');
        for (let i = 0; i < 14; i++) {
          const px = x + w * (0.04 + i * 0.07);
          g.strokeStyle = 'rgba(70, 130, 80, 0.8)';
          g.lineWidth = 3;
          g.beginPath();
          g.moveTo(px, y + h);
          g.quadraticCurveTo(
            px + Math.sin(t + i) * 12,
            y + h * 0.6,
            px + Math.sin(t * 0.8 + i) * 18,
            y + h * (0.35 + (i % 3) * 0.08)
          );
          g.stroke();
        }
        const cx = x + w * 0.5,
          cy = y + h * 0.55,
          s = h / 300;
        g.fillStyle = '#7b8a5c';
        g.beginPath();
        g.moveTo(cx - 130 * s, cy);
        g.bezierCurveTo(cx - 90 * s, cy - 30 * s, cx + 60 * s, cy - 32 * s, cx + 120 * s, cy - 8 * s);
        g.bezierCurveTo(cx + 130 * s, cy + 4 * s, cx + 60 * s, cy + 22 * s, cx - 130 * s, cy);
        g.fill();
        g.beginPath();
        g.moveTo(cx - 128 * s, cy);
        g.quadraticCurveTo(cx - 170 * s, cy - 26 * s, cx - 175 * s, cy);
        g.quadraticCurveTo(cx - 170 * s, cy + 22 * s, cx - 128 * s, cy);
        g.fill();
        K.kruh(cx + 96 * s, cy - 14 * s, 4 * s, '#14201a');
        /* čtyři nohy s prsty */
        g.strokeStyle = '#6b7a4e';
        g.lineCap = 'round';
        for (const [lx, sm] of [
          [50, 1],
          [-60, 1],
        ]) {
          g.lineWidth = 9 * s;
          g.beginPath();
          g.moveTo(cx + lx * s, cy + 8 * s);
          g.lineTo(cx + (lx - 14) * s, cy + 40 * s);
          g.stroke();
          g.lineWidth = 2.4 * s;
          for (let d = 0; d < 8; d++) {
            g.beginPath();
            g.moveTo(cx + (lx - 14) * s, cy + 40 * s);
            g.lineTo(cx + (lx - 30 + d * 4) * s * sm, cy + 54 * s);
            g.stroke();
          }
        }
        K.textPill('nohy s prsty – ještě ve vodě', x + w * 0.06, y + h * 0.88, 15, '#e8fff4', 'left', 600);
      },
    },
    stopy: {
      d: '21. prosince',
      n: 'stopy v bahně, Polsko',
      f(x, y, w, h, t) {
        K.pozadi('#5a4836', '#3a2e22');
        const rr = rng(395);
        for (let i = 0; i < 160; i++) K.kruh(x + rr() * w, y + rr() * h, 1 + rr() * 2, 'rgba(30, 22, 14, 0.25)');
        for (let i = 0; i < 6; i++) {
          const a = sat((t - i * 0.45) / 0.4),
            px = x + w * (0.12 + i * 0.15),
            py = y + h * (0.5 + (i % 2 ? 0.12 : -0.12)),
            s = h / 300;
          g.globalAlpha = a;
          K.elipsa(px, py, 16 * s, 11 * s, 0, 'rgba(25, 18, 10, 0.75)');
          for (let d = 0; d < 5; d++)
            K.elipsa(
              px + 16 * s + Math.cos(d * 0.5 - 1) * 10 * s,
              py + Math.sin(d * 0.5 - 1) * 12 * s,
              4 * s,
              2.4 * s,
              d * 0.5 - 1,
              'rgba(25, 18, 10, 0.75)'
            );
          g.globalAlpha = 1;
        }
        K.text('asi 395 milionů let', x + w * 0.06, y + h * 0.88, 15, '#fff3dc', 'left', 600);
      },
    },
    kambrium: {
      d: '17. prosince',
      n: 'kambrium',
      f(x, y, w, h, t) {
        K.pozadi('#2a6c82', '#0e2c3a');
        const s = h / 300;
        g.fillStyle = '#4f5a48';
        g.fillRect(x, y + h * 0.82, w, h * 0.18);
        for (const [u, vh] of [
          [0.12, 0.3],
          [0.7, 0.36],
          [0.86, 0.24],
        ]) {
          g.fillStyle = '#b99c63';
          cesta([
            [x + w * u - 12 * s, y + h * 0.84],
            [x + w * u - 22 * s, y + h * (0.84 - vh)],
            [x + w * u + 22 * s, y + h * (0.84 - vh)],
            [x + w * u + 12 * s, y + h * 0.84],
          ]);
          g.fill();
        }
        trilobit(x + w * 0.34, y + h * 0.86, s, 1.4);
        trilobit(x + w * 0.55, y + h * 0.88, s * 0.8, 1.9);
        for (let i = 0; i < 3; i++)
          rybka(x + w * (0.3 + i * 0.22) + Math.sin(t * 0.7 + i) * 10, y + h * (0.3 + i * 0.12), s * 0.6);
        for (let i = 0; i < 4; i++) {
          g.strokeStyle = '#c96b8a';
          g.lineWidth = 3 * s;
          g.beginPath();
          g.moveTo(x + w * (0.44 + i * 0.03), y + h * 0.84);
          g.quadraticCurveTo(
            x + w * (0.45 + i * 0.03) + Math.sin(t + i) * 6,
            y + h * 0.74,
            x + w * (0.44 + i * 0.03),
            y + h * 0.68
          );
          g.stroke();
        }
      },
    },
    rybka: {
      d: 'kambrium',
      n: 'tvůj předek vypadal asi takhle',
      f(x, y, w, h, t) {
        K.pozadi('#1d5468', '#0b2330');
        const s = h / 160;
        rybka(x + w * 0.42, y + h * 0.48 + Math.sin(t * 1.2) * 3, s);
        /* článek prstu pro měřítko */
        g.strokeStyle = 'rgba(255, 236, 214, 0.85)';
        g.lineWidth = 2;
        g.setLineDash([6, 5]);
        g.beginPath();
        g.roundRect(x + w * 0.42 - 62 * s, y + h * 0.74, 124 * s, 36 * s, 16 * s);
        g.stroke();
        g.setLineDash([]);
        K.text('článek prstu, asi 3 cm', x + w * 0.42, y + h * 0.74 + 18 * s, 15, '#fff3e6', 'center', 600);
      },
    },
    led: {
      d: '13.–15. prosince',
      n: 'sněhová koule',
      f(x, y, w, h, t) {
        K.pozadi('#03060c', '#03060c');
        K.hvezdy(635, 70);
        zeme(x + w * 0.5, y + h * 0.52, h * 0.36, 1);
        K.text('led až k rovníku', x + w * 0.5, y + h * 0.95, 15, '#e6f0ff', 'center', 600);
      },
    },
    nuda: {
      d: '9. listopadu – 5. prosince',
      n: 'miliarda let, den asi 19 hodin',
      f(x, y, w, h, t) {
        const ob = g.createLinearGradient(0, y, 0, y + h);
        ob.addColorStop(0, '#d9b98f');
        ob.addColorStop(0.6, '#e9d2ae');
        ob.addColorStop(1, '#5d7d86');
        g.fillStyle = ob;
        g.fillRect(x, y, w, h);
        g.fillStyle = '#4e6e78';
        g.fillRect(x, y + h * 0.62, w, h * 0.38);
        stromatolity(x, y + h * 0.95, w, h, t, false);
      },
    },
    jadro: {
      d: '18. listopadu',
      n: 'buňka s jádrem',
      f(x, y, w, h, t) {
        K.pozadi('#101a2a', '#0a1220');
        bunkaJadro(x + w * 0.42, y + h * 0.5, h * 0.36, t);
        K.stitek('jádro', x + w * 0.4, y + h * 0.5, x + w * 0.16, y + h * 0.2);
        K.stitek('mitochondrie', x + w * 0.42 + h * 0.2, y + h * 0.5 - h * 0.1, x + w * 0.74, y + h * 0.16);
        bunkaJadro(x + w * 0.83, y + h * 0.66, h * 0.11, t);
        K.text('tvoje buňka', x + w * 0.83, y + h * 0.86, 14, '#fff3e6', 'center', 600);
      },
    },
    mito: {
      d: '18. listopadu',
      n: 'bakterie, která zůstala uvnitř',
      f(x, y, w, h, t) {
        K.pozadi('#101a2a', '#0a1220');
        const cx = x + w * 0.5,
          cy = y + h * 0.52,
          r = h * 0.28,
          u = hl(sat(t / 5.5));
        /* archeon s výběžky */
        g.strokeStyle = 'rgba(190, 170, 230, 0.8)';
        g.lineWidth = 5;
        g.lineCap = 'round';
        for (let i = 0; i < 9; i++) {
          const a = -1.2 + i * 0.3,
            d = r * (1.5 - 0.4 * u);
          g.beginPath();
          g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
          g.quadraticCurveTo(
            cx + Math.cos(a + 0.2) * d * 1.1,
            cy + Math.sin(a + 0.2) * d * 1.1,
            cx + Math.cos(a + 0.5 * u) * d,
            cy + Math.sin(a + 0.5 * u) * d
          );
          g.stroke();
        }
        K.koule(cx, cy, r, '#d6c8f0', '#8e7cc0');
        /* bakterie připluje a zůstane uvnitř */
        const bx = mix(cx + r * 2.3, cx + r * 0.25, u),
          by = mix(cy - r * 0.2, cy + r * 0.05, u);
        if (u < 0.98) bakterie(bx, by, r * 0.62, -0.2 + u * 0.4, '#f0a070');
        else mitoch(bx, by, r * 0.3, 0.2);
        K.text('archeon', cx - r * 1.1, cy - r * 1.05, 15, '#efe6ff', 'right', 600);
        K.text('bakterie', mix(cx + r * 2.3, cx + r * 0.9, u), cy - r * 0.62, 15, '#ffe4d0', 'left', 600);
      },
    },
    kyslik: {
      d: '28. října',
      n: 'Velká oxidační událost',
      f(x, y, w, h, t) {
        const u = hl(sat(t / 7));
        const ob = g.createLinearGradient(0, y, 0, y + h);
        ob.addColorStop(0, `rgb(${mix(196, 120, u) | 0}, ${mix(150, 170, u) | 0}, ${mix(108, 214, u) | 0})`);
        ob.addColorStop(0.6, `rgb(${mix(226, 196, u) | 0}, ${mix(196, 214, u) | 0}, ${mix(150, 228, u) | 0})`);
        ob.addColorStop(1, '#4b7d8a');
        g.fillStyle = ob;
        g.fillRect(x, y, w, h);
        g.fillStyle = 'rgba(54, 110, 122, 0.95)';
        g.fillRect(x, y + h * 0.58, w, h * 0.42);
        stromatolity(x, y + h * 0.95, w, h, t, true);
        const rr = rng(243);
        for (let i = 0; i < 34; i++) {
          const bx = x + rr() * w,
            sp = 0.3 + rr() * 0.5,
            by = y + h * (0.92 - ((t * sp * 0.12 + rr()) % 1) * 0.34);
          K.kruh(bx, by, 2 + rr() * 2.5, 'rgba(230, 250, 255, 0.75)');
        }
        K.text('sinice', x + w * 0.06, y + h * 0.66, 15, '#e8fff0', 'left', 600);
      },
    },
    luca: {
      d: '11. září',
      n: 'LUCA, poslední společný předek všeho živého',
      f(x, y, w, h, t) {
        K.pozadi('#081420', '#050b14');
        const cx = x + w * 0.5,
          cy = y + h * 0.5;
        K.zar(cx, cy, h * 0.4, 'rgba(150, 240, 200, 0.35)');
        K.koule(cx, cy, h * 0.12, '#e8fff2', '#7fcfae');
        const rr = rng(4200);
        for (let i = 0; i < 9; i++) {
          const a = rr() * TAU,
            d = h * (0.24 + rr() * 0.18);
          K.koule(
            cx + Math.cos(a) * d * 1.4,
            cy + Math.sin(a) * d,
            h * (0.035 + rr() * 0.03),
            '#c8d2d8',
            '#6c7a86',
            0.7
          );
        }
      },
    },
    vse: {
      d: 'od 11. září do dneška',
      n: 'nitě ke všemu živému',
      f(x, y, w, h, t) {
        K.pozadi('#081420', '#050b14');
        const x0 = x + w * 0.1,
          y0 = y + h * 0.5,
          u = hl(sat(t / 2.4));
        const rr = rng(77);
        for (let i = 0; i < 22; i++) {
          const yy = y + h * (0.12 + (i / 21) * 0.76),
            hl_ = i === 4 || i === 11 || i === 17;
          K.nit(
            K.bezier([x0, y0], [x0 + w * 0.3, y0], [x0 + w * 0.4, yy], [x + w * 0.84, yy], 30, u),
            hl_ ? 1 : 0.3,
            hl_ ? 1 : 0.5
          );
          rr();
        }
        K.koule(x0, y0, h * 0.05, '#e8fff2', '#7fcfae');
        const a = sat((t - 2.2) / 0.6);
        g.globalAlpha = a;
        clovek(x + w * 0.9, y + h * (0.12 + (4 / 21) * 0.76) + h * 0.06, h * 0.13, '#f0e0d0');
        smrk(x + w * 0.9, y + h * (0.12 + (11 / 21) * 0.76) + h * 0.06, h * 0.14, '#5f9a66');
        bakterie(x + w * 0.9, y + h * (0.12 + (17 / 21) * 0.76), h * 0.08, 0);
        g.globalAlpha = 1;
      },
    },
    jine: {
      d: '11. září',
      n: 'jiné mikroby: jejich nitě se přetrhly',
      f(x, y, w, h, t) {
        K.pozadi('#081420', '#050b14');
        const x0 = x + w * 0.14;
        for (let i = 0; i < 6; i++) {
          const yy = y + h * (0.15 + i * 0.14),
            konec = x0 + w * (0.18 + (i % 3) * 0.12),
            a = 1 - sat((t - 1.2 - i * 0.2) / 1.2);
          if (i === 3) continue;
          K.nit(
            [
              [x0, yy],
              [konec, yy],
            ],
            0.25 + 0.5 * a,
            0.5
          );
          K.koule(x0, yy, h * 0.035, '#c8d2d8', '#6c7a86', 0.8);
        }
        const yy = y + h * (0.15 + 3 * 0.14);
        K.nit([
          [x0, yy],
          [x + w * 0.94, yy],
        ]);
        K.koule(x0, yy, h * 0.05, '#e8fff2', '#7fcfae');
        K.text('LUCA', x0, yy - h * 0.09, 15, '#e8fff2', 'center', 700);
      },
    },
    krize_led: {
      d: '13.–15. prosince',
      n: 'nit prošla pod ledem',
      f(x, y, w, h, t) {
        K.pozadi('#03060c', '#03060c');
        K.hvezdy(636, 60);
        zeme(x + w * 0.5, y + h * 0.5, h * 0.34, 1);
        K.nit(
          K.bezier(
            [x, y + h * 0.56],
            [x + w * 0.4, y + h * 0.62],
            [x + w * 0.6, y + h * 0.4],
            [x + w, y + h * 0.46],
            40,
            hl(sat(t / 2))
          ),
          0.9,
          0.7
        );
      },
    },
    krize_perm: {
      d: '25. prosince',
      n: 'největší vymírání',
      f(x, y, w, h, t) {
        K.pozadi('#1b0f0f', '#0d0808');
        const xm = x + w * 0.5;
        for (let i = 0; i < 20; i++) {
          const yy = y + h * (0.1 + i * 0.042),
            prezije = i % 5 === 2,
            nase = i === 12,
            a = prezije ? 1 : 1 - sat((t - 0.8 - i * 0.05) / 1.4);
          K.nit(
            [
              [x, yy],
              [xm, yy],
            ],
            nase ? 1 : 0.35,
            nase ? 1 : 0.45
          );
          K.nit(
            [
              [xm, yy],
              [mix(xm, x + w, prezije ? 1 : 0.2), yy],
            ],
            (nase ? 1 : 0.35) * a,
            nase ? 1 : 0.45
          );
        }
        g.strokeStyle = 'rgba(255, 120, 80, 0.5)';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(xm, y + h * 0.06);
        g.lineTo(xm, y + h * 0.94);
        g.stroke();
        K.text('asi 4 z 5 druhů v moři', xm + 10, y + h * 0.95, 15, '#ffe0d0', 'left', 600);
      },
    },
    krize_dopad: {
      d: '30. prosince',
      n: 'dopad planetky',
      f(x, y, w, h, t) {
        K.pozadi('#05070d', '#120a08');
        K.hvezdy(66, 50);
        const r = h * 0.9;
        g.save();
        g.beginPath();
        g.arc(x + w * 0.5, y + h + r * 0.62, r, 0, TAU);
        const gr = g.createLinearGradient(0, y + h * 0.4, 0, y + h);
        gr.addColorStop(0, '#3d6a9a');
        gr.addColorStop(1, '#2a4a2e');
        g.fillStyle = gr;
        g.fill();
        g.restore();
        const u = sat(t / 1.4),
          bx = mix(x + w * 0.9, x + w * 0.42, u),
          by = mix(y + h * 0.05, y + h * 0.52, u);
        if (u < 1) {
          g.strokeStyle = 'rgba(255, 200, 140, 0.8)';
          g.lineWidth = 4;
          g.beginPath();
          g.moveTo(bx, by);
          g.lineTo(bx + w * 0.12, by - h * 0.12);
          g.stroke();
          K.kruh(bx, by, 5, '#ffe8c8');
        } else {
          const z = Math.exp(-(t - 1.4) * 1.2);
          K.zar(x + w * 0.42, y + h * 0.52, h * (0.2 + 0.5 * (1 - z)), 'rgba(255, 230, 180, 0.9)', z);
        }
        const a = sat((t - 2.6) / 0.8);
        g.globalAlpha = a;
        savec(x + w * 0.2, y + h * 0.86, h / 420, '#c9b8a4');
        kos(x + w * 0.78, y + h * 0.74, h / 460);
        g.globalAlpha = 1;
      },
    },
    prst: {
      d: 'dnes',
      n: 'zpátky v prstu',
      f(x, y, w, h, t) {
        K.pozadi('#0a1220', '#0a1220');
        const cx = x + w * 0.62,
          cy = y + h * 0.56,
          R = h * 0.34;
        g.save();
        g.beginPath();
        g.ellipse(cx, cy + R * 0.5, R * 0.62, R * 1.1, 0, 0, TAU);
        const gr = g.createRadialGradient(cx - R * 0.2, cy - R * 0.2, R * 0.1, cx, cy + R * 0.3, R * 1.2);
        gr.addColorStop(0, '#f0c7ae');
        gr.addColorStop(1, '#b97c68');
        g.fillStyle = gr;
        g.fill();
        g.clip();
        g.strokeStyle = 'rgba(120, 70, 60, 0.45)';
        g.lineWidth = 1.4;
        for (let i = 1; i < 18; i++) {
          g.beginPath();
          g.ellipse(cx, cy - R * 0.1, i * R * 0.04, i * R * 0.055, 0, 0, TAU);
          g.stroke();
        }
        g.restore();
        K.nit(K.bezier([x, y + h * 0.3], [x + w * 0.3, y + h * 0.3], [cx - R, cy], [cx, cy], 40, hl(sat(t / 1.8))));
      },
    },
  };
  /* celoobrazové fáze: znělka, nit ke kalendáři, cesta dopředu */
  function znelka(t) {
    K.pozadi('#020409', '#020409');
    const W = K.W,
      H = K.H,
      cx = W / 2,
      cy = (K.horni() + K.dolni()) / 2,
      u = sat(t / 2.6);
    K.hvezdy(13787, 160, sat((t - 2) / 2));
    K.zar(
      cx,
      cy,
      Math.min(W, H) * (0.05 + 0.6 * hl(u)),
      `rgba(255, ${mix(250, 150, u) | 0}, ${mix(230, 80, u) | 0}, 0.95)`,
      1 - 0.75 * sat((t - 2.2) / 2.5)
    );
    const rr = rng(9);
    for (let i = 0; i < 26; i++) {
      const a = sat((t - 3.2 - rr() * 3) / 0.8),
        x = rr() * W,
        y = K.horni() + rr() * (K.dolni() - K.horni()),
        r = 1.4 + rr() * 1.6;
      K.zar(x, y, r * 5, 'rgba(255, 236, 200, 0.55)', a);
      g.globalAlpha = a;
      K.kruh(x, y, r, '#fffaf0');
      g.globalAlpha = 1;
    }
    g.globalAlpha = sat((t - 0.3) / 1) * (1 - sat((t - 8) / 1.5));
    g.font = `300 ${Math.round(Math.min(W, H) * 0.06)}px "S200 Ikony", system-ui, sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#fff6e6';
    g.fillText('V š e c h n o   z a č í n á', cx, K.horni() + 40);
    g.globalAlpha = 1;
  }
  function kalendar(t) {
    K.pozadi('#050a14', '#050a14');
    const W = K.W,
      H = K.H,
      kw = Math.min(1100, W * 0.92),
      xk = W / 2 + kw / 2 - 4,
      yk = H * 0.09 - 22;
    K.nit(K.bezier([W * 0.5, H * 0.95], [W * 0.5, H * 0.5], [xk, H * 0.55], [xk, yk], 60, hl(sat(t / 1.8))));
  }
  function vpred(t) {
    K.pozadi('#050a14', '#050a14');
    const W = K.W,
      y0 = K.dolni() - 40;
    K.nit([
      [0, y0],
      [W, y0],
    ]);
    const rr = rng(5);
    for (let i = 0; i < 14; i++) {
      const x = ((rr() + t * 0.35) % 1) * W;
      K.zar(x, y0, 26, 'rgba(200, 255, 230, 0.6)');
    }
  }
  function ramecek() {
    const W = K.W,
      T = K.horni() + 18,
      B = K.dolni() - 44,
      w = W < 700 ? W - 28 : Math.min(W * 0.64, 860),
      h = Math.min(B - T, w * 0.62);
    return { x: (W - w) / 2, y: T + (B - T - h) / 2, w, h };
  }
  function zastavka(id, t) {
    const o = OBR[id];
    if (!o) return;
    const { x, y, w, h } = ramecek();
    /* nit pod rámečkem, korálek uprostřed */
    const yn = y + h + 22;
    K.nit([
      [0, yn],
      [K.W, yn],
    ]);
    K.zar(K.W / 2, yn, 22, 'rgba(220, 255, 236, 0.9)');
    g.save();
    g.beginPath();
    g.roundRect(x, y, w, h, 18);
    g.clip();
    o.f(x, y, w, h, t);
    /* popisek zastávky nahoře v rámečku */
    const gr = g.createLinearGradient(0, y, 0, y + 64);
    gr.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
    gr.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = gr;
    g.fillRect(x, y, w, 64);
    K.text(o.d.toUpperCase(), x + 18, y + 18, 12.5, '#cfeee0', 'left', 700);
    K.text(o.n, x + 18, y + 40, w < 420 ? 15 : 18, '#fffaf0', 'left', 600);
    /* příchod zastávky ze tmy */
    const a = 1 - sat(t / 0.6);
    if (a > 0) {
      g.globalAlpha = a;
      g.fillStyle = '#050a14';
      g.fillRect(x, y, w, h);
      g.globalAlpha = 1;
    }
    g.restore();
    g.strokeStyle = 'rgba(220, 240, 255, 0.28)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.roundRect(x, y, w, h, 18);
    g.stroke();
  }
  return {
    faze(f) {
      st.faze = f;
    },
    stav: () => ({ faze: st.faze, ramecek: ramecek() }),
    draw(t, f, tf) {
      if (f === 'prolog') return znelka(tf);
      if (f === 'kalendar' || f === 'zpet') return kalendar(tf);
      if (f === 'vpred') return vpred(tf);
      K.pozadi('#050a14', '#050a14');
      zastavka(f, tf);
    },
  };
}
