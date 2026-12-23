// Soustava 200 – celoobrazové ilustrace příběhu P15 Buňka, která nikdy neumřela (3.2), kreslené na 2D plátno jako ve V1:
// mikroskop na kůži (kuze_scena.js, F-ZEM-03), cesta po niti rodokmenu (bunka_cesta.js, F-ZEM-01), mladá Země a Měsíc
// (pocatek_scena.js, F-ZEM-02) a strom života (strom_zivota.js, F-SER-08). Tenhle soubor drží plátno, střídání scén
// s prolnutím přes tmu, paralaxu podle myši a předem načtené obrazy. Všechno je ilustrace (štítek ukazuje slza_hud.js).
// Plátno kreslí nejvýš 30 snímků za sekundu v poměru bodů nejvýš 1,25; když scéna kryje celý obraz, engine pod ní
// svět nekreslí (S.zakryto).
import { kit } from './bunka_kresba.js';
import { createKuze } from './kuze_scena.js';
import { createCesta } from './bunka_cesta.js';
import { createPocatek } from './pocatek_scena.js';
import { createStrom } from './strom_zivota.js';
import { uklidDio } from './dio.js';
import { prednactiPostupne, uvolni } from './obrazky.js';

/* obrazy dílu v pořadí, v jakém přijdou na řadu */
const OBRAZY =
  'bricho kuze mitoza dlan zhava lava stopy prst koule voda breh1 breh2 breh3 bunka mito archeon bakterie breh0 sinice luca ocean mesic zirkon srazka podled'
    .split(' ')
    .map((j) => 'p15_' + j);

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
    R = { W: 0, H: 0, mx: 0, my: 0 },
    K = kit(g, R);
  let k = 1,
    nacteno = false;
  /* paralaxa: poloha myši −1 až 1, dobíhá plynule */
  const mys = { x: 0, y: 0 },
    pohybMysi = (e) => {
      if (e.pointerType === 'touch') return;
      mys.x = (e.clientX / innerWidth) * 2 - 1;
      mys.y = (e.clientY / innerHeight) * 2 - 1;
    };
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
  const REZ = { kuze: createKuze, rod: createCesta, pocatek: createPocatek, strom: createStrom };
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
      window.addEventListener('pointermove', pohybMysi);
      if (!nacteno) ((nacteno = true), prednactiPostupne(OBRAZY));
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
    window.removeEventListener('pointermove', pohybMysi);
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
    R.mx += (mys.x - R.mx) * 0.06;
    R.my += (mys.y - R.my) * 0.06;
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
    window.removeEventListener('pointermove', pohybMysi);
  };
  /* konec dílu: pustit z paměti hotové vrstvy i obrazy */
  Z.konec = () => {
    Z.cisto();
    uklidDio();
    uvolni('p15_');
    nacteno = false;
  };
  return Z;
}
