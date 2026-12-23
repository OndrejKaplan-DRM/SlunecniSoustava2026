// Soustava 200 – ilustrace příběhu P16 Kulička na Václaváku (3.1), kreslené na 2D plátno jako ve V1 a Z4. Dva druhy:
// 1) průsvitná vrstva přes skutečný pohled z okna (#at-ov): dlaň na skle (F-ATO-06) a lupa se zrnkem z jader ruky;
// 2) celoobrazové scény (#at-sc): řády dolů ke atomu a atom s jádrem (atom_mikro.js, F-ATO-01), Rutherfordova laboratoř
// se zlatou fólií (atom_folie.js, F-ATO-02), atom velký jako Václavské náměstí (atom_namesti.js, F-ATO-03), kostka cukru
// a dotek zblízka (atom_dotek.js, F-ATO-04 a 05). Všechno je ilustrace (štítek „ilustrace“ ukazuje slza_hud.js). Plátno
// kreslí nejvýš 30 snímků za sekundu v poměru bodů nejvýš 1,25; když scéna kryje celý obraz, engine pod ní svět nekreslí.
import { TAU, hl, sat, kit } from './bunka_kresba.js';
import { createRuka } from './atom_ruka.js';
import { obr, prednacti } from './obrazky.js';
import { B } from '../core/sim.js';
import { createRady } from './atom_mikro.js';
import { createFolie } from './atom_folie.js';
import { createNamesti } from './atom_namesti.js';
import { createCukr, createDotek } from './atom_dotek.js';

const CSS =
  '#at-sc { inset: 0; width: 100vw; height: 100vh; z-index: 8; background: #03060e; } #at-sc.volna { pointer-events: auto; cursor: pointer; }' +
  ' #at-ov { inset: 0; width: 100vw; height: 100vh; z-index: 7; }';

function createVrstva(S) {
  const cv = document.createElement('canvas');
  cv.id = 'at-ov';
  cv.className = 'pb';
  document.body.appendChild(cv);
  const g = cv.getContext('2d'),
    R = { W: 0, H: 0 },
    K = kit(g, R),
    ruka = createRuka();
  let k = 1;
  const V = { dlan: false, zrnko: false, tZr: 0, dirty: true, posl: 0 };
  prednacti('p16_bakterie');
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
    cv.width = Math.round(w * d);
    cv.height = Math.round(h * d);
    return true;
  }
  /* kde je dlaň: vlevo od Jupiteru, prsty míří nahoru, zápěstí za dolním okrajem */
  const geo = () => {
    if (R.W < 760 && R.H > R.W) return { x: R.W * 0.36, y: R.H * 0.62, s: R.W * 0.31 }; /* telefon na výšku */
    return { x: R.W * 0.29, y: R.H * 0.66, s: Math.min(R.H * 0.30, R.W * 0.21) };
  };
  function kresli(now) {
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, R.W, R.H);
    if (J.on) jupiter(now);
    if (!V.dlan) return;
    const { x, y, s } = geo();
    ruka.kresli(g, now, x, y, s);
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
  /* lupa na dlani: zrnko ze všech jader ruky (hrana 1,2 µm) vedle bakterie (asi 2 × 0,8 µm); obrázek je široký 4,9 µm */
  function zrnko(now, x, y, s) {
    const u = hl(sat((now - V.tZr) / 900)),
      siroky = R.W > 760,
      r0 = Math.min(R.W, R.H) * (siroky ? 0.21 : 0.24),
      r = r0 * (0.6 + 0.4 * u),
      cx = siroky ? R.W * 0.62 : R.W * 0.42,
      cy = siroky ? R.H * 0.40 : R.H * 0.34,
      bx = x + 0.05 * s,
      by = y + 0.02 * s,
      im = obr('p16_bakterie');
    g.globalAlpha = u;
    /* dvě tečny od místa na dlani k lupě */
    const f = Math.atan2(by - cy, bx - cx),
      d = Math.hypot(bx - cx, by - cy),
      q = Math.acos(Math.min(1, r / d)),
      gr = g.createLinearGradient(bx, by, cx, cy);
    gr.addColorStop(0, 'rgba(255, 226, 170, 0.55)');
    gr.addColorStop(1, 'rgba(255, 226, 170, 0.04)');
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(bx, by);
    g.lineTo(cx + Math.cos(f + q) * r, cy + Math.sin(f + q) * r);
    g.arc(cx, cy, r, f + q, f - q, true);
    g.closePath();
    g.fill();
    K.zar(bx, by, 16, 'rgba(255, 220, 160, 0.9)', u);
    K.kruh(bx, by, 2.6, 'rgba(255, 246, 224, 1)');
    g.globalAlpha = u;
    g.save();
    g.beginPath();
    g.arc(cx, cy, r, 0, TAU);
    g.fillStyle = '#060a14';
    g.fill();
    g.clip();
    const w = r * 2.04,
      m = w / 4.91; /* bodů na mikrometr */
    if (im) g.drawImage(im, cx - w / 2, cy - w / 2, w, w);
    /* ztmavení k okraji a odlesk skla */
    const vg = g.createRadialGradient(cx, cy, r * 0.62, cx, cy, r);
    vg.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vg.addColorStop(1, 'rgba(0, 0, 0, 0.62)');
    g.fillStyle = vg;
    g.fillRect(cx - r, cy - r, r * 2, r * 2);
    g.restore();
    /* mosazný kroužek lupy */
    const mg = g.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    mg.addColorStop(0, '#ffe9b8');
    mg.addColorStop(0.4, '#b3823c');
    mg.addColorStop(0.7, '#6d4a1e');
    mg.addColorStop(1, '#e7bf74');
    g.strokeStyle = mg;
    g.lineWidth = Math.max(4, r * 0.035);
    g.beginPath();
    g.arc(cx, cy, r, 0, TAU);
    g.stroke();
    /* měřítko 1 µm */
    g.strokeStyle = 'rgba(255, 246, 226, 0.95)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(cx - m / 2, cy + r * 0.68);
    g.lineTo(cx + m / 2, cy + r * 0.68);
    g.stroke();
    K.text('1 µm', cx, cy + r * 0.68 + 14, 13, '#fff8e8', 'center', 600);
    K.text('zrnko z jader', cx - 0.98 * m, cy - r * 0.50, 14, '#ffe2b4', 'center', 700);
    K.text('bakterie', cx + 1.0 * m, cy - r * 0.50, 14, '#d2f7dc', 'center', 700);
    /* zvětšení proti dlani v obraze (dlaň asi 8,5 cm široká), zaokrouhlené na jednu platnou číslici, z konečné velikosti lupy */
    const zv = (((r0 * 2.04) / 4.91) * 1e6) / (s / 0.085),
      rad = Math.pow(10, Math.floor(Math.log10(zv)));
    K.textPill(`zvětšeno asi ${(Math.round(zv / rad) * rad).toLocaleString('cs-CZ')}×`, cx, cy + r + 20, 13, '#fff8e8', 'center', 500);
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
    ruka.zapni(V.dlan, rychle);
    ruka.hvezdy(on === 'hvezdy', rychle);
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
    let anim = (V.zrnko && now - V.tZr < 1000) || (V.dlan && now - V.posl >= ruka.krok(now));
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
    ruka.zapni(false);
    V.dlan = V.zrnko = J.on = false;
    V.dirty = true;
    cv.classList.remove('on');
  };
  V.stav = () => ({ dlan: V.dlan, ruka: ruka.stav(), zrnko: V.zrnko, jupiter: J.on && !!polohaJ(), jx: J.x, jy: J.y });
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
