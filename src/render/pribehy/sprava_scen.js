// Soustava 200 – správce celoobrazových ilustrací příběhů (3.2): jedno 2D plátno přes celý obraz, střídání scén s prolnutím
// přes tmu, paralaxa podle myši, předem načtené obrazy a úklid paměti. Scéna je funkce (K) → { draw(t, fáze, tf), faze?, volna?,
// klik?, stav? }; t = sekundy od otevření scény, tf = sekundy od začátku fáze. Plátno kreslí nejvýš 30 snímků za sekundu
// v poměru bodů nejvýš 1,25; když scéna kryje celý obraz, engine pod ní svět nekreslí (S.zakryto → Z.kryje).
import { kit, dobeh } from './bunka_kresba.js';
import { uklidDio } from './dio.js';
import { prednactiPostupne, uvolni } from './obrazky.js';
import { posyp } from './zrno.js';

/* id = id plátna, REZ = { jméno: továrna scény }, obrazy = jména bez předpony v pořadí, v jakém přijdou na řadu (s dvojtečkou
   na začátku celé jméno), uklid = co ještě pustit z paměti na konci příběhu (panorama) */
export function createSprava({ id, REZ, predpona, obrazy = [], uklid }) {
  const cv = document.createElement('canvas');
  cv.id = id;
  cv.className = 'pb pb-scena';
  document.body.appendChild(cv);
  if (!document.getElementById('pb-scena-css')) {
    const st = document.createElement('style');
    st.id = 'pb-scena-css';
    st.textContent =
      '.pb-scena { inset: 0; width: 100vw; height: 100vh; z-index: 8; background: #02060d; } .pb-scena.volna { pointer-events: auto; cursor: grab; }';
    document.head.appendChild(st);
  }
  const g = cv.getContext('2d'),
    R = { W: 0, H: 0, mx: 0, my: 0 },
    K = kit(g, R);
  let k = 1,
    nacteno = false;
  /* paralaxa: poloha myši −1 až 1, dobíhá plynule */
  const dMysi = dobeh();
  const mys = { x: 0, y: 0 },
    pohybMysi = (e) => {
      if (e.pointerType === 'touch') return;
      mys.x = (e.clientX / innerWidth) * 2 - 1;
      mys.y = (e.clientY / innerHeight) * 2 - 1;
    };
  const Z = { on: false, tOn: 0, dobeh: 0, posl: 0, cur: null, pred: null, tPred: 0, K };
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
  const sklid = () => {
    cv.classList.remove('on', 'volna');
    document.body.classList.remove('sl-scena');
    window.removeEventListener('pointermove', pohybMysi);
  };
  Z.zapni = (rez, faze, rychle) => {
    const now = performance.now();
    if (!Z.cur || Z.cur.rez !== rez) {
      if (Z.cur && Z.on && !rychle) ((Z.pred = Z.cur), (Z.tPred = now));
      Z.cur = { rez, s: REZ[rez](K), t0: rychle ? now - 12000 : now, faze: '', tf0: now };
    }
    Z.faze(faze, rychle);
    if (!Z.on) {
      Z.on = true;
      Z.tOn = rychle ? now - 2000 : now;
      cv.classList.add('on');
      document.body.classList.add('sl-scena'); /* kapka na okně patří do krajiny, ne do ilustrace */
      window.addEventListener('pointermove', pohybMysi);
      if (!nacteno)
        ((nacteno = true), prednactiPostupne(obrazy.map((j) => (j[0] === ':' ? j.slice(1) : predpona + j))));
    }
    cv.classList.toggle('volna', Z.volna());
  };
  Z.faze = (f, rychle) => {
    if (!Z.cur) return;
    const now = performance.now();
    Z.cur.faze = f;
    Z.cur.tf0 = rychle ? now - 12000 : now;
    if (Z.cur.s.faze) Z.cur.s.faze(f, rychle, (now - Z.cur.t0) / 1000);
  };
  Z.vypni = (rychle) => {
    if (!Z.on) return;
    Z.on = false;
    Z.pred = null;
    Z.dobeh = rychle ? 0 : performance.now() + 750;
    sklid();
    if (rychle) Z.cur = null;
  };
  Z.kryje = () => Z.on && performance.now() - Z.tOn > 700;
  /* scéna, které jde sahat (tah, ťuknutí): posluchač si zkouší, příběh na něj počká */
  Z.volna = () => !!(Z.on && Z.cur && Z.cur.s.volna && Z.cur.s.volna());
  Z.klik = (e) => !!(Z.volna() && Z.cur.s.klik && Z.cur.s.klik(e));
  Z.rezim = () => (Z.on && Z.cur ? Z.cur.rez + ':' + Z.cur.faze : '');
  /* štítek scény: „ilustrace“, nebo „skutečný snímek“; '' = žádný */
  Z.stitek = () =>
    Z.cur && Z.cur.s.stitek ? Z.cur.s.stitek(Z.cur.faze, (performance.now() - Z.cur.tf0) / 1000) : 'ilustrace';
  Z.stav = () => (Z.cur && Z.cur.s.stav ? Z.cur.s.stav() : null); /* zkoušky */
  Z.krok = (now) => {
    if (!Z.on && now > Z.dobeh) {
      if (Z.cur && !Z.on) Z.cur = null;
      return;
    }
    if (now - Z.posl < 32) return;
    Z.posl = now;
    rozmer();
    dMysi.krok(now / 1000);
    R.mx += (mys.x - R.mx) * dMysi.podil(0.06);
    R.my += (mys.y - R.my) * dMysi.podil(0.06);
    g.setTransform(k, 0, 0, k, 0, 0);
    const kresli = (c, a) => {
      g.save();
      g.globalAlpha = 1;
      c.s.draw((now - c.t0) / 1000, c.faze, (now - c.tf0) / 1000);
      g.restore();
      posyp(g);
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
    sklid();
  };
  /* konec dílu: pustit z paměti hotové vrstvy i obrazy */
  Z.konec = () => {
    Z.cisto();
    if (uklid) uklid();
    uklidDio();
    uvolni(predpona);
    for (const j of obrazy) if (j[0] === ':') uvolni(j.slice(1)); /* půjčené z jiného příběhu */
    nacteno = false;
  };
  return Z;
}
