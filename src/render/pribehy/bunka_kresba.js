// Soustava 200 – společné kreslení 2D ilustrací příběhu P15 Buňka, která nikdy neumřela (3.1): kruh, koule, elipsa,
// popisky se stínem, světlá nit rodokmenu a okraje obrazu mezi pruhy kina. Používají bunka_scena.js, bunka_obrazy.js
// a bunka_svet.js; plátno a jeho rozměr drží správce scén (R.W, R.H v bodech CSS).
/* doběh k cíli podle času, ne podle počtu snímků: na pomalém stroji trvá stejně dlouho jako na rychlém (3.2).
   const d = dobeh(); … každý snímek d.krok(t v sekundách); x += (cil - x) * d.podil(0.045) – podíl na snímek při 30 za sekundu */
export function dobeh() {
  let t0 = null,
    dt = 1 / 30;
  return {
    krok(t) {
      dt = t0 === null || t < t0 ? 1 / 30 : Math.min(0.5, t - t0);
      t0 = t;
      return dt;
    },
    podil: (v) => 1 - Math.pow(1 - v, dt * 30),
  };
}
/* Zkouška čitelnosti (3.2): když ji t_pribeh zapne (window.__texty = []), každý text psaný do obrazu nahlásí svůj obdélník
   v bodech okna. Překryv popisků pak najde stroj, ne až oko na mřížce snímků. Bez zkoušky se nestane nic. */
export function ohlasR(g, t, x0, y0, x1, y1, px, a = g.globalAlpha, vec = 0) {
  const T = window.__texty,
    r = T && a > 0.3 && g.canvas.getBoundingClientRect();
  if (!r || !r.width) return;
  const m = g.getTransform(),
    k = r.width / g.canvas.width,
    B = [
      [x0, y0],
      [x1, y0],
      [x0, y1],
      [x1, y1],
    ].map(([x, y]) => [r.left + (m.a * x + m.c * y + m.e) * k, r.top + (m.b * x + m.d * y + m.f) * k]),
    X = B.map((b) => b[0]),
    Y = B.map((b) => b[1]);
  T.push({
    t: String(t),
    x0: Math.min(...X),
    y0: Math.min(...Y),
    x1: Math.max(...X),
    y1: Math.max(...Y),
    px: px * Math.hypot(m.c, m.d) * k,
    a,
    k: document.timeline.currentTime /* číslo snímku */,
    vec /* 1 = text patří věci v obraze (rukopis na listu, popiska fotografie), smí ho uříznout okraj */,
  });
}
/* totéž pro text právě napsaný příkazem fillText(t, x, y) – rozměr podle nastaveného písma */
export function ohlas(g, t, x, y, a, vec) {
  if (!window.__texty) return;
  const w = g.measureText(t);
  ohlasR(
    g,
    t,
    x - w.actualBoundingBoxLeft,
    y - w.actualBoundingBoxAscent,
    x + w.actualBoundingBoxRight,
    y + w.actualBoundingBoxDescent,
    parseFloat(/([\d.]+)px/.exec(g.font)[1]),
    a,
    vec
  );
}
export const TAU = Math.PI * 2,
  rng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647,
  hl = (u) => u * u * (3 - 2 * u),
  sat = (u) => Math.max(0, Math.min(1, u)),
  mix = (a, b, u) => a + (b - a) * u;

export function kit(g, R) {
  const K = {
    g,
    R /* rozměr okna a poloha myši (R.mx, R.my od −1 do 1) */,
    get W() {
      return R.W;
    },
    get H() {
      return R.H;
    },
    m: () => Math.min(R.W, R.H),
    /* obraz mezi pruhy kina: nahoře pruh s kalendářem, dole titulky */
    horni: () => R.H * 0.09 + 46,
    dolni: () => R.H * 0.91 - 96,
    kruh(x, y, r, f) {
      g.beginPath();
      g.arc(x, y, Math.max(0.1, r), 0, TAU);
      g.fillStyle = f;
      g.fill();
    },
    koule(x, y, r, c1, c2, a = 1) {
      const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.08, x, y, r);
      gr.addColorStop(0, c1);
      gr.addColorStop(1, c2);
      g.globalAlpha = a;
      K.kruh(x, y, r, gr);
      g.globalAlpha = 1;
    },
    elipsa(x, y, rx, ry, rot, fill, stroke, lw = 1) {
      g.beginPath();
      g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, TAU);
      if (fill) {
        g.fillStyle = fill;
        g.fill();
      }
      if (stroke) {
        g.strokeStyle = stroke;
        g.lineWidth = lw;
        g.stroke();
      }
    },
    zar(x, y, r, barva, a = 1) {
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, barva);
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.globalAlpha = a;
      g.fillStyle = gr;
      g.fillRect(x - r, y - r, r * 2, r * 2);
      g.globalAlpha = 1;
    },
    /* velké číslo nebo název: titulkové písmo s měkkým stínem */
    titul(t, x, y, vel = 28, barva = '#ffe9bd', zarovn = 'left') {
      g.save();
      g.font = `650 ${vel}px "S200 Titul", "S200 Ikony", Georgia, serif`;
      g.textAlign = zarovn;
      g.textBaseline = 'middle';
      g.shadowColor = 'rgba(2, 5, 14, 0.9)';
      g.shadowBlur = Math.max(6, vel * 0.42);
      g.fillStyle = barva;
      g.fillText(t, x, y);
      g.fillText(t, x, y);
      ohlas(g, t, x, y);
      g.restore();
    },
    text(t, x, y, vel = 15, barva = '#f6efe0', zarovn = 'left', tucne = 500) {
      g.font = `${tucne} ${vel}px "S200 Ikony", system-ui, sans-serif`;
      g.textAlign = zarovn;
      g.textBaseline = 'middle';
      g.fillStyle = 'rgba(0,0,0,0.6)';
      g.fillText(t, x + 1, y + 1.5);
      g.fillStyle = barva;
      g.fillText(t, x, y);
      ohlas(g, t, x, y);
    },
    /* popisek na tmavém podkladu (čitelný i na světlé kůži) */
    textPill(t, x, y, vel = 16, barva = '#fff8e8', zarovn = 'left', tucne = 600) {
      g.font = `${tucne} ${vel}px "S200 Ikony", system-ui, sans-serif`;
      const w = g.measureText(t).width;
      /* popisek nesmí vyjet z obrazu (úzký telefon): posune se dovnitř */
      let x0 = zarovn === 'center' ? x - w / 2 : zarovn === 'right' ? x - w : x;
      x0 = Math.max(12, Math.min(R.W - 12 - w, x0));
      g.fillStyle = 'rgba(8, 12, 22, 0.62)';
      g.beginPath();
      g.roundRect(x0 - 8, y - vel * 0.72, w + 16, vel * 1.44, vel * 0.5);
      g.fill();
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.fillStyle = barva;
      g.fillText(t, x0, y + 0.5);
      ohlas(g, t, x0, y + 0.5);
    },
    /* popisek s tenkou čárkou k místu v obrázku */
    stitek(t, x, y, tx, ty, a = 1, vel = 16) {
      g.globalAlpha = a;
      g.strokeStyle = 'rgba(255,250,235,0.75)';
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(tx, ty);
      g.stroke();
      K.kruh(x, y, 2.6, 'rgba(255,250,235,0.95)');
      K.textPill(t, tx + (tx >= x ? 10 : -10), ty, vel, '#fff8e8', tx >= x ? 'left' : 'right', 600);
      g.globalAlpha = 1;
    },
    pozadi(c1, c2) {
      const gr = g.createLinearGradient(0, 0, 0, R.H);
      gr.addColorStop(0, c1);
      gr.addColorStop(1, c2);
      g.fillStyle = gr;
      g.fillRect(0, 0, R.W, R.H);
    },
    /* světlá nit rodokmenu: měkká záře a tenké jádro */
    nit(body, a = 1, sila = 1) {
      if (body.length < 2) return;
      const cesta = () => {
        g.beginPath();
        g.moveTo(body[0][0], body[0][1]);
        for (let i = 1; i < body.length; i++) g.lineTo(body[i][0], body[i][1]);
      };
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.globalAlpha = 0.22 * a;
      g.strokeStyle = '#9cf2c8';
      g.lineWidth = 10 * sila;
      cesta();
      g.stroke();
      g.globalAlpha = 0.5 * a;
      g.lineWidth = 4 * sila;
      cesta();
      g.stroke();
      g.globalAlpha = a;
      g.strokeStyle = '#effff6';
      g.lineWidth = 1.6 * sila;
      cesta();
      g.stroke();
      g.globalAlpha = 1;
    },
    /* body Bézierovy křivky pro nit */
    bezier(p0, p1, p2, p3, n = 40, do_ = 1) {
      const o = [];
      for (let i = 0; i <= n; i++) {
        const u = (i / n) * do_,
          v = 1 - u;
        o.push([
          v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0],
          v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1],
        ]);
      }
      return o;
    },
    hvezdy(seed, n, a = 1) {
      const r = rng(seed);
      for (let i = 0; i < n; i++) {
        const x = r() * R.W,
          y = r() * R.H,
          s = r();
        g.globalAlpha = a * (0.25 + 0.6 * s);
        g.fillStyle = '#e8f0ff';
        g.fillRect(x, y, s > 0.9 ? 2 : 1.2, s > 0.9 ? 2 : 1.2);
      }
      g.globalAlpha = 1;
    },
  };
  return K;
}
