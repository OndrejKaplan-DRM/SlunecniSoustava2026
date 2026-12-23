// Soustava 200 – akce příběhu P02 Slunce o půlnoci (3.2). Jména akcí = jména celoobrazových scén (render/neu_scena.js): noc
// (okno o půlnoci), zeme (cesta skrz Zemi), nadrz (Super-Kamiokande), snimek (fotka z teček), nastenka (podezřelí), koule (SNO);
// k tomu odhad:den, odhad:vysledek a druhy:1 až 3 (přístroje v neutrina_hud.js). Každá akce má rychlou podobu (skok na kapitolu)
// a úklid v cisto(). Čekání na posluchače (hledání Slunce, míření dolů, odhad, přepínač) vrací slib a má časový limit.
import { createNeutrinaHud } from './neutrina_hud.js';
import { createNeutrinaScena } from '../../render/pribehy/neu_scena.js';

/* fáze scén (stejný seznam hlídá tools/test/t_pribehy.mjs) */
export const SCENY = {
  noc: 'noc foto hledej sipka dolu cvak cerny neutrino proud skrz hotovy popisek nocden svit konec'.split(' '),
  zeme: 'pruhledna cesta cas mista pohled spojeni silna premena mista2 srazka'.split(' '),
  nadrz: 'hora cidla proud tip mijeni zablesk krouzek pocet'.split(' '),
  snimek: 'start noc n1 n30 falesne n500 je meritko nesedi ocekavani homestake pocty'.split(' '),
  nastenka: '1 slunce led svetlo neutrina polovina kdo'.split(' '),
  koule: '1 tri srovnani d0 d1 d2 d3 zmena slunce nobel'.split(' '),
};
const HLEDACEK = ['foto', 'hledej', 'sipka', 'dolu', 'cvak', 'skrz'];

/* SL = přístroje P14 (štítek „ilustrace“ je společný), veta() = kolik ms ještě zbývá do konce věty */
export function createNeutrinaAkce(S, A, SL, veta = () => 0) {
  const H = createNeutrinaHud(),
    Z = createNeutrinaScena(),
    pred = S.zakryto,
    predV = S.zakrytoVolne;
  S.zakryto = () => !!((pred && pred()) || Z.kryje()); /* engine pod celoobrazovou ilustrací svět nekreslí */
  S.zakrytoVolne = () => !!((predV && predV()) || Z.volna()); /* rozhlížení hledáčkem: příběh na posluchače počká */
  let cek = null;
  const zvuk = (jm) => {
    try {
      A.play(jm);
    } catch (e) {
      /* bez zvuku */
    }
  };
  const s = () => Z.cur && Z.cur.s;
  /* čekání na posluchače: hotovo, až splní podmínku, nebo po limitu (počítaném od konce věty) */
  const cekej = (podm, limit, potom) =>
    new Promise((ok) => {
      cek = {
        podm,
        limit: performance.now() + (veta() || 0) + limit,
        konec() {
          cek = null;
          if (potom) potom();
          ok();
        },
      };
    });
  const X = {};
  for (const jm of Object.keys(SCENY))
    X[jm] = (x, rychle) => {
      const f = x.a[0];
      if (f === '0') {
        Z.vypni(rychle);
        return SL.H.ilu(false);
      }
      Z.zapni(jm, f, rychle);
      SL.H.ilu(true, Z.stitek());
      const hl = jm === 'noc' && HLEDACEK.includes(f);
      H.hledacek(hl, f !== 'skrz');
      if (hl) H.sipka(f === 'sipka' || f === 'dolu' ? 'Slunce je 63° pod obzorem' : '');
      H.druhy(/^d\d$/.test(f) ? +f[1] : -1);
      if (jm !== 'nadrz') H.tipPryc();
      if (jm !== 'noc' || rychle) return;
      if (f === 'cvak') return (H.cvak(), zvuk('tick'));
      /* posluchač se rozhlédl aspoň o 45 stupňů */
      if (f === 'hledej') return cekej(() => !s() || s().stav().sum > 45, 10000);
      if (f === 'dolu')
        return cekej(
          () => !s() || s().stav().el < -28,
          9000,
          () => s() && s().doved && s().doved()
        );
    };
  /* tři druhy neutrin: posluchač přepne k-tý, koule se rozsvítí o jeho podíl */
  X.druhy = (x, rychle) => {
    const k = +x.a[0];
    if (rychle) return X.koule({ a: ['d' + k] }, true);
    if (!Z.rezim().startsWith('koule:d')) X.koule({ a: ['d' + (k - 1)] });
    return H.druhyPtej(k).then(() => {
      if (!Z.on) return;
      Z.faze('d' + k);
      zvuk('tick');
    });
  };
  /* kolik neutrin nádrž za den zachytí */
  X.odhad = (x, rychle) => {
    if (x.a[0] === 'den') return rychle ? undefined : H.odhad();
    H.stitekTipu(true);
  };
  return {
    X,
    H,
    Z,
    krok(now) {
      if (cek && (cek.podm() || now > cek.limit)) cek.konec();
      Z.krok(now);
      if (Z.on) SL.H.ilu(true, Z.stitek());
    },
    klik: (e) => Z.klik(e),
    cisto() {
      if (cek) cek.konec();
      H.cisto();
      Z.cisto();
    },
    konec: () => Z.konec(),
    ceka: () => !!cek || H.ceka(),
    novy: () => H.novy(),
    preskoc() {
      if (cek) cek.konec();
      H.preskoc();
    },
  };
}
