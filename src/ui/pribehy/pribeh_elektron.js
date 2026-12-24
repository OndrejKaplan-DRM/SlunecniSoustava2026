// Soustava 200 – akce příběhu P17 Elektron není kulička (3.2). Přístroje v elektron_hud.js (tip se čtyřmi obrázky, filtr H-alfa),
// ilustrace v render/pribehy/elektron_scena.js. Jména akcí: orion, spektro, balmer, pad, sterbiny, struna, zeptej, skok32, halfa;
// tip:elektron a tip:elektron_odpoved obsluhuje pribeh_akce.js. Každá akce má rychlou podobu (skok na kapitolu) a úklid v cisto().
import { SUN, shape } from '../../core/sim.js';
import { createElektronHud } from './elektron_hud.js';
import { createElektronScena } from '../../render/pribehy/elektron_scena.js';
import { createHra } from './hra.js';

/* fáze scén (stejný seznam hlídá tools/test/t_pribehy.mjs) */
export const AKCE_P17 = {
  ORION: '1 pas mlhovina foto podpis 0'.split(' '),
  SPEKTRO: '1 svicka trubice hra vodik mlhovina shoda slunce 0'.split(' '),
  BALMER: '1 cary pravidlo hra pata hvezdy 0'.split(' '),
  PAD: '1 hra svit spirala hodiny duha konec 0'.split(' '),
  STERBINY: 'otec syn 1 hra pocitadlo pruhy japonsko oba 0'.split(' '),
  STRUNA: '1 hra tri pul atom hladiny nic dno 0'.split(' '),
  ZEPTEJ: 'atom 1 hra deset tisic oblak namesti snimek kudy 0'.split(' '),
  SKOK32: '1 foton cislo 0'.split(' '),
  HALFA: 'hra protuberance 0'.split(' '),
};
const HRA = {
  /* scéna:fáze → [ms bez ťuknutí, ms po prvním ťuknutí, kolik stačí, jak dlouho pak ještě nechat dívat] */
  'stul:hra': [12000, 9000, 1, 1500],
  'balmer:hra': [15000, 8000, 3, 2600],
  'pad:hra': [10000, 9000, 1, 1800],
  'sterbiny:hra': [12000, 5000, 5, 1500],
  'struna:hra': [12000, 6000, 3, 2400],
  'zeptej:hra': [12000, 9000, 1, 1300],
  'zeptej:deset': [13000, 6000, 9, 1100],
};

export function createElektronAkce(S, A, SL) {
  const H = createElektronHud(),
    Z = createElektronScena(),
    hra = createHra(() => Z.s());
  const pred = S.zakryto,
    predV = S.zakrytoVolne;
  S.zakryto = () => !!((pred && pred()) || Z.kryje()); /* engine pod celoobrazovou ilustrací svět nekreslí */
  S.zakrytoVolne = () => !!((predV && predV()) || Z.volna());
  let filtr = false;
  const ilu = () => SL.H.ilu(Z.on, Z.on ? Z.stitek() : '');
  /* Slunce zpátky ve viditelném světle, jakmile se od něj odchází */
  let drahy = 0; /* dráhy planet, než je schoval pohled na Slunce */
  const bezFiltru = () => {
    H.filtrPryc();
    if (drahy) [S.orbMode, drahy] = [drahy, 0];
    if (!filtr) return;
    filtr = false;
    S.setSunMode(0);
  };
  function scena(rez, f, rychle) {
    bezFiltru();
    H.odpovedPryc();
    if (f === '0') {
      Z.vypni(rychle);
      return ilu();
    }
    Z.zapni(rez, f, rychle);
    ilu();
    if (rez === 'struna' && Z.s().naZvuk) Z.s().naZvuk((n) => A.struna && A.struna(110 * n));
    const c = HRA[rez + ':' + f];
    if (!c || rychle) return;
    const [ms, ms2, dost, dival] = c;
    return hra.cekej(
      ms,
      (n, hotovo) => n >= dost && setTimeout(hotovo, dival),
      (s) => s.dohraj && s.dohraj(),
      ms2
    );
  }
  const obraz = (rez) => (x, rychle) => scena(rez, x.a[0], rychle);
  const X = {
    orion: obraz('okno'),
    spektro: (x, rychle) => scena(x.a[0] === 'slunce' ? 'slunce' : 'stul', x.a[0], rychle),
    balmer: obraz('balmer'),
    pad: obraz('pad'),
    sterbiny: obraz('sterbiny'),
    struna: obraz('struna'),
    zeptej: (x, rychle) => scena(x.a[0] === 'atom' ? 'okno' : 'zeptej', x.a[0], rychle),
    /* o chvíli později přijde filtr H-alfa: skutečné snímky Slunce se stáhnou už teď */
    skok32: (x, rychle) => (S.filtrPredem(1), scena('skok', x.a[0], rychle)),
    /* Slunce z aplikace: nejdřív viditelné světlo, potom filtr, který propustí jen 656 nm; protuberance je skutečný snímek */
    halfa(x, rychle) {
      const k = x.a[0];
      H.odpovedPryc();
      if (k === 'protuberance') {
        Z.zapni('protuberance', k, rychle);
        return ilu();
      }
      Z.vypni(rychle);
      ilu();
      if (k === '0') return bezFiltru();
      /* celý kotouč i s protuberancemi mezi pruhy kina, bez čar drah za ním */
      const alt = S.celeAlt(SUN, shape[SUN].rmax * 2.9);
      if (S.orbMode) [drahy, S.orbMode] = [S.orbMode, 0];
      if (S.focus !== SUN) S.jump(SUN);
      S.autoRot = false;
      S.cam.alt = S.cam.altT = alt;
      S.naklon(0, true);
      S.wake();
      const zapni = () => {
        filtr = true;
        S.setSunMode(1);
        try {
          A.play('sun_halpha');
        } catch (e) {
          /* bez zvuku */
        }
      };
      S.setSunMode(0);
      filtr = false;
      if (rychle) return zapni();
      /* po zapnutí nechat chvíli dívat: skutečné protuberance kolem celého okraje, kamera se pomalu přiblíží */
      return H.filtr().then(() => {
        zapni();
        S.cam.altT = alt * 0.8;
        return new Promise((ok) => setTimeout(ok, 5200));
      });
    },
  };
  return {
    X,
    H,
    Z,
    krok: (now) => Z.krok(now),
    cisto() {
      hra.hotovo();
      H.cisto();
      Z.cisto();
      bezFiltru();
      document.body.classList.remove('pb-hra');
    },
    konec: () => Z.konec(),
    ceka: () => H.ceka() || !!hra.ceka,
    novy: () => H.novy(),
    preskoc: () => (H.preskoc(), hra.hotovo()),
    klik: (e) => Z.klik(e),
  };
}
