// Soustava 200 – akce příběhu P02 Slunce o půlnoci (3.1): hledáček (F-NEU-01), průhledná Země (F-NEU-02), Slunce
// v neutrinech (F-NEU-03), detektory (F-NEU-04), snímek z teček (F-NEU-05), tři druhy neutrin (F-NEU-06) a odhad.
// Každá akce má rychlou podobu (rychle = skok do výsledného stavu); co vytvoří, uklidí cisto(). Čekání na posluchače
// (hledání Slunce, míření dolů, přepínač, odhad) vrací slib a má vlastní časový limit.
import { SUN } from '../core/sim.js';
import { createIlustrace } from '../render/ilustrace.js';
import { bodEnu, MISTA, MISTA_R } from '../render/ilu_zeme.js';
import { createNeutrinaHud } from './neutrina_hud.js';

const R = 6371;
const MISTA_JM = ['pod Afrikou', 'pod Tichým oceánem'];
const hladce = (u) => u * u * (3 - 2 * u);

export function createNeutrinaAkce(S, A) {
  let I = null;
  const ilu = () => I || (I = S.ilustrace = createIlustrace(S)),
    H = createNeutrinaHud(S, () => I);
  const V = { hl: null, dl: null, mir: null };
  const zvuk = (jm) => {
    try {
      A.play(jm);
    } catch (e) {
      /* bez zvuku */
    }
  };
  const slunceDolu = () => S.surf && S.surfDir(SUN);
  /* natočit pohled z povrchu na Slunce pod obzorem (plynule, nebo hned) */
  function mirNaSlunce(rychle, za = 1500) {
    const d = slunceDolu();
    if (!d || !S.surf) return;
    const q = S.surf;
    q.track = -1;
    if (rychle) {
      q.az = d.az;
      q.el = d.el;
      V.mir = null;
    } else {
      let da = d.az - q.az;
      da = Math.atan2(Math.sin(da), Math.cos(da));
      V.mir = { az0: q.az, el0: q.el, da, de: d.el - q.el, t0: performance.now(), za };
    }
    S.wake();
  }
  /* čekání na posluchače: hotovo, až splní podmínku, nebo po limitu */
  function cekej(podm, limit, potom) {
    return new Promise((ok) => {
      const t0 = performance.now(),
        w = {
          podm,
          konec() {
            V.cek = null;
            if (potom) potom();
            ok();
          },
        };
      w.limit = t0 + limit;
      V.cek = w;
    });
  }
  const X = {
    /* hledáček fotoaparátu: 1 / 0, hledej (posluchač se rozhlíží), sipka, dolu (míří pod obzor), cvak */
    hledacek(x, rychle) {
      const k = x.a[0];
      if (k === '1') return H.hledacek(true);
      if (k === '0') return H.hledacek(false);
      if (k === 'sipka') {
        const d = slunceDolu();
        return H.sipka(d ? `Slunce ${Math.round((-d.el * 180) / Math.PI)}° pod obzorem` : 'Slunce pod obzorem');
      }
      if (k === 'hledej') {
        if (rychle || !S.surf) return;
        const st = { az: S.surf.az, el: S.surf.el, sum: 0 };
        return cekej(() => {
          const q = S.surf;
          if (!q) return true;
          let da = q.az - st.az;
          da = Math.atan2(Math.sin(da), Math.cos(da));
          st.sum += Math.abs(da) + Math.abs(q.el - st.el);
          st.az = q.az;
          st.el = q.el;
          return st.sum > 1.1;
        }, 14000);
      }
      if (k === 'dolu') {
        if (rychle) return mirNaSlunce(true);
        return cekej(() => !S.surf || S.surf.el < -0.5, 11000, () => mirNaSlunce(false));
      }
      if (k === 'cvak') {
        H.cvak(rychle);
        if (!rychle) zvuk('tick');
      }
    },
    /* průhledná Země: pruhledna, cesta, mista, japonsko, 0 */
    zeme(x, rychle) {
      const k = x.a[0];
      if (k === '0') {
        if (I) I.vypni(rychle);
        H.stitkyPryc();
        H.ilustrace(false);
        return;
      }
      if (!S.surf) return;
      const I2 = ilu(),
        jeZeme = I2.druh === 'zeme';
      I2.zeme(rychle);
      H.ilustrace(true);
      const B = I2.body();
      if (k === 'pruhledna') {
        H.stitkyPryc();
        H.stitek('jádro', () => B.jadro);
        return;
      }
      if (k === 'cesta') {
        I2.kamera('vyrez', rychle ? 0 : 3400);
        I2.kos.na(1, rychle ? 0 : 1600);
        I2.ty.na(1, rychle ? 0 : 1400);
        I2.cesta.na(1, rychle ? 0 : 5600);
        H.stitkyPryc();
        H.stitek('ty', () => B.ty);
        H.stitek('jádro', () => B.jadro);
        H.stitek('Tichý oceán', () => B.vystup);
        return;
      }
      if (k === 'mista') {
        if (!jeZeme || rychle) {
          I2.kamera('vyrez', rychle ? 0 : 2600);
          I2.kos.na(1, rychle ? 0 : 1400);
          I2.ty.na(1, rychle ? 0 : 1200);
        }
        I2.mista.na(1, rychle ? 0 : 1600);
        H.stitkyPryc();
        B.mista.forEach((m, i) => H.stitek(MISTA_JM[i], () => m));
        return;
      }
      if (k === 'japonsko') {
        I2.sl.na(0, rychle ? 0 : 1800);
        I2.foto.na(0, rychle ? 0 : 1800);
        I2.cesta.na(0, rychle ? 0 : 1200);
        I2.ty.na(0, rychle ? 0 : 1200);
        I2.kos.na(1);
        I2.nadMistem(36.43, 137.31, 5200, rychle ? 0 : 4200);
        H.stitkyPryc();
        const g = I2.geo;
        H.stitek('Kamioka', () => bodEnu(g.os, 36.43, 137.31, R));
      }
    },
    /* detektor: sk (Super-Kamiokande, světla), uvnitr (tma), zablesk, sno, 0 */
    detektor(x, rychle) {
      const k = x.a[0],
        I2 = ilu();
      if (k === '0') return I2.vypni(rychle);
      H.stitkyPryc();
      H.ilustrace(true);
      if (k === 'sk' || (k !== 'sno' && I2.druh !== 'sk')) {
        I2.detektor('sk', rychle);
        if (!rychle) H.misto('Japonsko · Kamioka', 'Super-Kamiokande, kilometr pod horou Ikeno');
      }
      if (k === 'uvnitr') I2.sv.na(0.06, rychle ? 0 : 2600);
      if (k === 'zablesk') {
        I2.sv.na(0.03, rychle ? 0 : 400);
        if (!rychle) I2.zablesk();
      }
      if (k === 'sno') {
        I2.detektor('sno', rychle);
        I2.sv.na(0.5);
        if (!rychle) H.misto('Kanada · Sudbury', 'SNO, dva kilometry pod zemí');
      }
    },
    /* snímek z teček: start, noci=N, falesne, meritko, ocekavani, jeden, slabne, 0, hotovy, popisek, noc_den */
    snimek(x, rychle) {
      const k = x.a[0];
      if (k === 'start') {
        H.snimek(true);
        H.noci(0);
        return;
      }
      if (k === 'noci') {
        const n = +x.o.noci || +x.a[1] || 1;
        H.snimek(true);
        return H.noci(n, rychle ? 0 : n <= 1 ? 1700 : n <= 30 ? 2800 : 6400);
      }
      if (k === 'falesne') return H.falesne();
      if (k === 'meritko') return H.meritkoSlunce(true);
      if (k === 'ocekavani') return H.ocekavani(true);
      if (k === 'jeden') return (H.ocekavani(false), H.meritkoSlunce(false));
      if (k === 'slabne') return H.slabne(0.22, rychle);
      if (k === '0') return (H.slabne(1, rychle), H.ocekavani(false));
      if (k === 'hotovy') {
        H.hledacek(true);
        H.snimek(true);
        H.noci(500);
        H.druhy(0);
        H.tisk(true);
        H.foto(null);
        return;
      }
      if (k === 'popisek') return H.popisek(true);
      if (k === 'noc_den') return H.nocDen(true);
    },
    /* tři druhy neutrin: 1 až 3 (posluchač přepne), 0 = zpět na snímek Super-K */
    druhy(x, rychle) {
      return H.druhy(+x.a[0] || 0, !rychle);
    },
    /* odhad: den (kolik nádrž za den zachytí), vysledek, 0 */
    odhad(x, rychle) {
      const k = x.a[0];
      if (k === 'den') return H.odhad(rychle);
      if (k === 'vysledek') return void H.odhadVysledek();
      H.odhadZavri();
    },
  };
  /* Slunce v neutrinech (akce neutrina:pohled a neutrina:silna z pribeh_akce.js) */
  function slunce(k, rychle) {
    if (!I || I.druh !== 'zeme') X.zeme({ a: ['pruhledna'], o: {} }, true);
    if (k === 'pohled') {
      I.kamera('slunce', rychle ? 0 : 4600);
      I.foto.na(1, rychle ? 0 : 3000);
      I.sl.na(1, rychle ? 0 : 3000);
      I.slr.na(0.1);
      I.cesta.na(0, rychle ? 0 : 1500);
      I.ty.na(0, rychle ? 0 : 900);
      H.stitkyPryc();
    } else if (k === 'silna') I.slr.na(0.045, rychle ? 0 : 2200);
  }
  function krok(now) {
    const q = S.surf;
    if (V.mir && q) {
      const m = V.mir,
        u = hladce(Math.min(1, (now - m.t0) / m.za));
      q.track = -1;
      q.az = m.az0 + m.da * u;
      q.el = m.el0 + m.de * u;
      if (u >= 1) V.mir = null;
      S.wake();
    }
    if (V.cek && (V.cek.podm() || now > V.cek.limit)) V.cek.konec();
    H.krok(now);
  }
  function cisto() {
    V.mir = null;
    if (V.cek) V.cek.konec();
    if (I) I.vypni(true);
    H.cisto();
  }
  return {
    X,
    slunce,
    krok,
    cisto,
    ceka: () => !!V.cek || H.ceka(),
    preskoc() {
      if (V.cek) V.cek.konec();
      H.preskoc();
    },
    H,
    ilu,
    MISTA,
    MISTA_R,
  };
}
