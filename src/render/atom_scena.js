// Soustava 200 – ilustrace příběhu P16 Kulička na Václaváku (3.1), kreslené na 2D plátno jako ve V1 a Z4. Dva druhy:
// 1) průsvitná vrstva přes skutečný pohled z okna (#at-ov): dlaň na skle (F-ATO-06) a lupa se zrnkem z jader ruky;
// 2) celoobrazové scény (#at-sc): řády dolů ke atomu a atom s jádrem (atom_mikro.js, F-ATO-01), Rutherfordova laboratoř
// se zlatou fólií (atom_folie.js, F-ATO-02), atom velký jako Václavské náměstí (atom_namesti.js, F-ATO-03), kostka cukru
// a dotek zblízka (atom_dotek.js, F-ATO-04 a 05). Všechno je ilustrace (štítek „ilustrace“ ukazuje slza_hud.js). Plátno
// kreslí nejvýš 30 snímků za sekundu v poměru bodů nejvýš 1,25; když scéna kryje celý obraz, engine pod ní svět nekreslí.
import { TAU, hl, sat, kit } from './bunka_kresba.js';
import { B } from '../core/sim.js';
import { createRady } from './atom_mikro.js';
import { createFolie } from './atom_folie.js';
import { createNamesti } from './atom_namesti.js';
import { createCukr, createDotek } from './atom_dotek.js';

const CSS =
  '#at-sc { inset: 0; width: 100vw; height: 100vh; z-index: 8; background: #03060e; } #at-sc.volna { pointer-events: auto; cursor: pointer; }' +
  ' #at-ov { inset: 0; width: 100vw; height: 100vh; z-index: 7; }';

/* dlaň (pravá ruka zezadu, palec vlevo) v jednotkách šířky dlaně; prsty: [x kořene, délka, šířka, sklon°] */
const PRSTY = [
  [-0.37, 0.92, 0.215, -7],
  [-0.12, 1.02, 0.225, -1.5],
  [0.13, 0.95, 0.215, 4],
  [0.36, 0.74, 0.19, 11],
];
function cestaDlane(g, x, y, s) {
  /* x, y = střed dlaně; s = šířka dlaně v bodech. Tvar jako sjednocení: dlaň, zápěstí, prsty, palec */
  const P = (u, v) => [x + u * s, y + v * s];
  g.beginPath();
  /* dlaň a zápěstí jako jeden obrys (dolů až za okraj obrazu) */
  const a = [
    P(-0.5, -0.42),
    P(0.49, -0.4),
    P(0.52, 0.08),
    P(0.44, 0.46),
    P(0.36, 0.7),
    P(0.38, 3),
    P(-0.4, 3),
    P(-0.42, 0.7),
    P(-0.5, 0.42),
    P(-0.55, 0.0),
  ];
  g.moveTo(...a[0]);
  for (let i = 1; i < a.length; i++) {
    const p = a[i],
      q = a[i - 1];
    g.quadraticCurveTo(q[0], q[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
  }
  g.closePath();
  const prst = (bx, by, d, w, uhel) => {
    /* prst se ke špičce zužuje (na 80 %) a končí oblým bříškem */
    const c = Math.cos((uhel * Math.PI) / 180),
      sn = Math.sin((uhel * Math.PI) / 180),
      T = (u, v) => [bx + (u * c - v * sn) * s, by + (u * sn + v * c) * s],
      wt = w * 0.4,
      r = wt;
    g.moveTo(...T(-w / 2, 0.14));
    g.lineTo(...T(-w / 2, -d * 0.45));
    g.quadraticCurveTo(...T(-w * 0.47, -d + r * 1.2), ...T(-wt, -d + r));
    g.quadraticCurveTo(...T(-wt * 0.9, -d - r * 0.05), ...T(0, -d - r * 0.02));
    g.quadraticCurveTo(...T(wt * 0.9, -d - r * 0.05), ...T(wt, -d + r));
    g.quadraticCurveTo(...T(w * 0.47, -d + r * 1.2), ...T(w / 2, -d * 0.45));
    g.lineTo(...T(w / 2, 0.14));
    g.closePath();
  };
  for (const [u, d, w, uh] of PRSTY) prst(...P(u, -0.36), d, w, uh);
  /* palec: od spodku dlaně šikmo doleva nahoru */
  prst(...P(-0.42, 0.28), 0.78, 0.25, -48);
}
/* poduška na skle: místa, kde se kůže skla dotýká (bříška prstů, bříško palce, polštářky dlaně) */
function podusky(x, y, s) {
  const o = [];
  for (const [u, d, w, uh] of PRSTY) {
    const r = (uh * Math.PI) / 180,
      bx = x + u * s,
      by = y - 0.36 * s,
      k = d - w * 0.62;
    o.push([bx + Math.sin(r) * k * s, by - Math.cos(r) * k * s, w * 0.36 * s, w * 0.5 * s, r]);
  }
  const rp = (-48 * Math.PI) / 180,
    kp = 0.62;
  o.push([x - 0.42 * s + Math.sin(rp) * kp * s, y + 0.28 * s - Math.cos(rp) * kp * s, 0.09 * s, 0.13 * s, rp]);
  o.push([x - 0.02 * s, y - 0.2 * s, 0.4 * s, 0.13 * s, 0], [x + 0.08 * s, y + 0.25 * s, 0.3 * s, 0.22 * s, 0.2]);
  return o;
}

function createVrstva(S) {
  const cv = document.createElement('canvas');
  cv.id = 'at-ov';
  cv.className = 'pb';
  document.body.appendChild(cv);
  const g = cv.getContext('2d'),
    R = { W: 0, H: 0 },
    K = kit(g, R),
    mask = document.createElement('canvas'),
    mg = mask.getContext('2d');
  let k = 1;
  const V = { dlan: false, zrnko: false, tZr: 0, dirty: true, posl: 0 };
  /* Jupiter na obloze: poloha ze stejného výpočtu jako v aplikaci (S.R), v kině ji jinak nic nekreslí */
  const J = { on: false, bod: false, t0: 0, i: B.findIndex((b) => b.id === 'jupiter'), x: -1, y: -1 };
  function rozmer() {
    const d = Math.min(window.devicePixelRatio || 1, 1.25),
      w = innerWidth,
      h = innerHeight;
    if (w === R.W && h === R.H && d === k) return false;
    R.W = w;
    R.H = h;
    k = d;
    cv.width = mask.width = Math.round(w * d);
    cv.height = mask.height = Math.round(h * d);
    return true;
  }
  /* kde je dlaň: vlevo od Jupiteru, prsty míří nahoru, zápěstí za dolním okrajem */
  const geo = () => {
    const m = Math.min(R.W, R.H),
      s = Math.min(m * 0.34, R.W * 0.25);
    return { x: Math.max(s * 0.9, R.W * 0.3), y: R.H * 0.68, s };
  };
  function kresli(now) {
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, R.W, R.H);
    if (J.on) jupiter(now);
    if (!V.dlan) return;
    const { x, y, s } = geo();
    /* tvar ruky do masky (neprůhledně), pak jedním tahem přes obraz: překryvy prstů nezhoustnou */
    mg.setTransform(k, 0, 0, k, 0, 0);
    mg.clearRect(0, 0, R.W, R.H);
    mg.fillStyle = '#fff';
    cestaDlane(mg, x, y, s);
    mg.fill('nonzero');
    mg.globalCompositeOperation = 'source-in';
    const gr = mg.createLinearGradient(0, y - s * 1.5, 0, R.H);
    gr.addColorStop(0, 'rgba(255, 214, 186, 1)');
    gr.addColorStop(1, 'rgba(196, 150, 128, 1)');
    mg.fillStyle = gr;
    mg.fillRect(0, 0, R.W, R.H);
    mg.globalCompositeOperation = 'source-over';
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    /* záře okraje (pokojové světlo prosvítá kolem prstů) */
    g.filter = `blur(${Math.round(6 * k)}px)`;
    g.globalAlpha = 0.16;
    g.drawImage(mask, 0, 0);
    g.filter = 'none';
    g.globalAlpha = 0.24;
    g.drawImage(mask, 0, 0);
    g.restore();
    /* polštářky přitisknuté ke sklu: světlejší, s jemnou mlhou dechu skla kolem */
    for (const [px, py, rx, ry, rot] of podusky(x, y, s)) {
      const gr2 = g.createRadialGradient(px, py, 0, px, py, Math.max(rx, ry) * 1.25);
      gr2.addColorStop(0, 'rgba(255, 250, 245, 0.32)');
      gr2.addColorStop(0.7, 'rgba(255, 246, 238, 0.12)');
      gr2.addColorStop(1, 'rgba(255, 246, 238, 0)');
      g.save();
      g.translate(px, py);
      g.rotate(rot);
      g.scale(1, ry / Math.max(rx, ry));
      g.translate(-px, -py);
      g.fillStyle = gr2;
      g.beginPath();
      g.arc(px, py, Math.max(rx, ry) * 1.25, 0, TAU);
      g.fill();
      g.restore();
    }
    if (V.zrnko) zrnko(now, x, y, s);
  }
  function polohaJ() {
    const r = J.i >= 0 && S.R && S.R[J.i];
    if (!r || r.z <= 0 || (!S.surf && !J.bod) || r.sx < 0 || r.sx > R.W || r.sy < R.H * 0.09 || r.sy > R.H * 0.91)
      return null;
    return [r.sx, r.sy];
  }
  function jupiter(now) {
    const p = polohaJ();
    if (!p) return;
    const [x, y] = p,
      a = J.bod ? 1 : 1 - sat((now - J.t0 - 9000) / 1500);
    K.zar(x, y, 11, 'rgba(255, 238, 205, 0.55)');
    K.kruh(x, y, 2.3, '#fff6e4');
    if (a > 0.01) {
      g.globalAlpha = a;
      K.text('Jupiter', x + 13, y + 1, 14, '#fff2d8', 'left', 600);
      g.globalAlpha = 1;
    }
  }
  /* lupa na dlani: zrnko ze všech jader ruky (hrana 1,2 µm) vedle bakterie (asi 2 × 0,8 µm), měřítko 1 µm */
  function zrnko(now, x, y, s) {
    const u = hl(sat((now - V.tZr) / 900)),
      r = Math.min(R.W, R.H) * 0.16 * (0.6 + 0.4 * u),
      siroky = R.W > 760,
      cx = siroky ? R.W - 250 - r : R.W * 0.36,
      cy = siroky ? R.H * 0.44 : R.H * 0.42,
      bx = x + 0.05 * s,
      by = y + 0.02 * s;
    g.globalAlpha = u;
    g.strokeStyle = 'rgba(255, 250, 235, 0.7)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(bx, by);
    g.lineTo(cx - r * Math.cos(0.5), cy + r * Math.sin(0.5));
    g.stroke();
    K.kruh(bx, by, 3, 'rgba(255, 236, 190, 0.95)');
    K.zar(bx, by, 14, 'rgba(255, 220, 160, 0.8)');
    g.save();
    g.beginPath();
    g.arc(cx, cy, r, 0, TAU);
    g.fillStyle = '#060a14';
    g.fill();
    g.clip();
    const m = r / 2.9; /* bodů na mikrometr */
    /* zrnko: kostička z jader, hrana 1,22 µm, žhne */
    const zx = cx - r * 0.45,
      zy = cy + r * 0.05,
      h = 1.22 * m;
    K.zar(zx, zy, h * 1.6, 'rgba(255, 190, 120, 0.55)');
    g.fillStyle = '#ffd9a0';
    g.fillRect(zx - h / 2, zy - h / 2, h, h);
    g.fillStyle = 'rgba(255, 255, 255, 0.35)';
    g.fillRect(zx - h / 2, zy - h / 2, h, h * 0.22);
    /* bakterie (střevní tyčinka): asi 2 µm dlouhá a 0,8 µm široká */
    const tx = cx + r * 0.45,
      ty = cy + r * 0.05;
    g.save();
    g.translate(tx, ty);
    g.rotate(-0.35);
    g.fillStyle = 'rgba(150, 220, 170, 0.9)';
    g.beginPath();
    g.roundRect(-m, -0.4 * m, 2 * m, 0.8 * m, 0.4 * m);
    g.fill();
    g.strokeStyle = 'rgba(210, 255, 220, 0.6)';
    g.lineWidth = 1;
    g.beginPath();
    for (let i = 0; i < 3; i++) {
      g.moveTo(m * 0.95, (i - 1) * 0.15 * m);
      g.bezierCurveTo(m * 1.4, (i - 1.5) * 0.4 * m, m * 1.7, (i - 0.5) * 0.4 * m, m * 2.2, (i - 1) * 0.3 * m);
    }
    g.stroke();
    g.restore();
    g.restore();
    g.strokeStyle = 'rgba(255, 250, 235, 0.75)';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(cx, cy, r, 0, TAU);
    g.stroke();
    /* měřítko 1 µm */
    g.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(cx - m / 2, cy + r * 0.62);
    g.lineTo(cx + m / 2, cy + r * 0.62);
    g.stroke();
    K.text('1 µm', cx, cy + r * 0.62 + 13, 12.5, '#fff8e8', 'center', 600);
    K.text('zrnko', zx, cy - r * 0.64, 12.5, '#ffe7c0', 'center', 700);
    K.text('z jader ruky', zx, cy - r * 0.64 + 14, 12, '#ffe7c0', 'center', 500);
    K.text('bakterie', tx, cy - r * 0.64, 12.5, '#d8ffe2', 'center', 700);
    /* zvětšení proti dlani v obraze (dlaň asi 8,5 cm široká), zaokrouhlené na jednu platnou číslici */
    const zv =
        (((Math.min(R.W, R.H) * 0.16) / 2.9) * 1e6) / (s / 0.085) /* z konečné velikosti lupy, ať číslo neskáče */,
      rad = Math.pow(10, Math.floor(Math.log10(zv)));
    K.textPill(
      `zvětšeno asi ${(Math.round(zv / rad) * rad).toLocaleString('cs-CZ')}×`,
      cx,
      cy + r + 16,
      12.5,
      '#fff8e8',
      'center',
      500
    );
    g.globalAlpha = 1;
  }
  const ukaz = () => cv.classList.toggle('on', V.dlan || J.on);
  V.jupiter = (k) => {
    J.on = k !== '0';
    J.bod = k === 'bod';
    J.t0 = performance.now();
    V.dirty = true;
    ukaz();
  };
  V.zapni = (on, rychle) => {
    V.dlan = !!on;
    if (!on) V.zrnko = false;
    ukaz();
    V.dirty = true;
    if (rychle) cv.style.transition = 'none';
    else cv.style.transition = '';
  };
  V.zrnkoNa = (on, rychle) => {
    V.zrnko = !!on;
    V.tZr = performance.now() - (rychle ? 2000 : 0);
    V.dirty = true;
  };
  V.krok = (now) => {
    const zm = rozmer();
    if (!V.dlan && !J.on && !V.dirty) return;
    let anim = V.zrnko && now - V.tZr < 1000;
    if (J.on) {
      const p = polohaJ() || [-1, -1];
      if (Math.abs(p[0] - J.x) > 0.4 || Math.abs(p[1] - J.y) > 0.4) ((J.x = p[0]), (J.y = p[1]), (anim = true));
      if (!J.bod && now - J.t0 < 11000) anim = true;
    }
    if (!zm && !V.dirty && !anim) return;
    if (now - V.posl < 32) return;
    V.posl = now;
    V.dirty = false;
    kresli(now);
  };
  V.cisto = () => {
    V.dlan = V.zrnko = J.on = false;
    V.dirty = true;
    cv.classList.remove('on');
  };
  V.stav = () => ({ dlan: V.dlan, zrnko: V.zrnko, jupiter: J.on && !!polohaJ(), jx: J.x, jy: J.y });
  return V;
}

export function createAtomScena(S) {
  const cv = document.createElement('canvas');
  cv.id = 'at-sc';
  cv.className = 'pb';
  document.body.appendChild(cv);
  if (!document.getElementById('at-sc-css')) {
    const st = document.createElement('style');
    st.id = 'at-sc-css';
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  const g = cv.getContext('2d'),
    R = { W: 0, H: 0 },
    K = kit(g, R);
  let k = 1;
  const Z = { on: false, tOn: 0, dobeh: 0, posl: 0, cur: null, pred: null, tPred: 0, S };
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
  const REZ = { rady: createRady, folie: createFolie, namesti: createNamesti, cukr: createCukr, dotek: createDotek };
  Z.vrstva = createVrstva(S);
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
    cv.classList.toggle('volna', Z.volna());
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
  /* scéna, ve které si posluchač zkouší (hledání kuličky, dotek, střelba): klik dostane scéna */
  Z.volna = () => !!(Z.on && Z.cur && Z.cur.s.volna && Z.cur.s.volna());
  Z.klik = (e) => !!(Z.on && Z.cur && Z.cur.s.klik && Z.cur.s.klik(e));
  Z.rezim = () => (Z.on && Z.cur ? Z.cur.rez + ':' + Z.cur.faze : '');
  Z.stav = () => (Z.cur && Z.cur.s.stav ? Z.cur.s.stav() : null); /* zkoušky */
  Z.s = () => Z.cur && Z.cur.s;
  Z.krok = (now) => {
    Z.vrstva.krok(now);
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
        g.fillStyle = '#03060e';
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
    Z.vrstva.cisto();
  };
  return Z;
}
