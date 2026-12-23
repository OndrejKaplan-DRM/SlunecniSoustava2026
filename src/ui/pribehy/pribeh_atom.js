// Soustava 200 – akce příběhu P16 Kulička na Václaváku (3.1). Přístroje v atom_hud.js (tip prázdna, měřítko 10ⁿ), ilustrace
// v render/atom_scena.js (zimní okno s Jupiterem a dlaní, řády k atomu, zlatá fólie, náměstí, kostka cukru, dotek). Jména akcí: dlan, meritko, atom, folie, namesti, cukr, dotek, jupiter; tip:prazdno a tip:prazdno_odpoved
// obsluhuje pribeh_akce.js. Každá akce má rychlou podobu (skok na kapitolu) a úklid v cisto().
import { createAtomHud } from './atom_hud.js';
import { createAtomScena } from '../../render/pribehy/atom_scena.js';

export const AKCE_P16 = {
  DLAN: ['1', 'hvezdy', '0'],
  MERITKO: ['1', 'dlan', 'bunka', 'molekula', 'atom', 'zrnko', 'dolu14', 'nahoru', '0'],
  ATOM: ['1', 'obal', 'jadro', '0'],
  FOLIE: ['1', 'thomson', 'strelba', 'hra', 'pocitadlo', 'citat', '0'],
  NAMESTI: ['1', 'kulicka', 'hledej', 'mrak', 'bok', 'zlato', '0'],
  CUKR: ['lide', '1', 'vaha', 'neutron', '0'],
  DOTEK: ['1', 'odpor', '0'],
  JUPITER: ['1', 'dal', 'bod', 'slunce', 'jadro', 'oblak', '0'],
};

export function createAtomAkce(S, SL) {
  const H = createAtomHud(),
    Z = createAtomScena(S);
  const pred = S.zakryto,
    predV = S.zakrytoVolne;
  S.zakryto = () => !!((pred && pred()) || Z.kryje()); /* engine pod celoobrazovou ilustrací svět nekreslí */
  S.zakrytoVolne = () => !!((predV && predV()) || Z.volna()); /* hledání kuličky, dotek: posluchač si zkouší */
  let hra = null;
  const ilu = () => SL.H.ilu(Z.on, Z.on ? Z.stitek() : '');
  const scena = (rez, f, rychle) => {
      Z.zapni(rez, f, rychle);
      ilu();
    },
    zhasni = (rychle) => {
      Z.vypni(rychle);
      ilu();
    };
  /* posluchač si zkouší sám: díl počká, dokud scéna neohlásí hotovo, nebo dokud se ms milisekund nic neděje */
  const cekejNaHru = (ms, kdyz) => {
    document.body.classList.add('pb-hra');
    return new Promise((ok) => {
      let t = 0;
      const hotovo = () => {
          if (!hra) return;
          clearTimeout(t);
          hra = null;
          document.body.classList.remove('pb-hra');
          const s = Z.s();
          if (s && s.naTap) s.naTap(null);
          ok();
        },
        znovu = () => {
          clearTimeout(t);
          t = setTimeout(hotovo, ms);
        };
      hra = { hotovo };
      znovu();
      const s = Z.s();
      if (s && s.naTap)
        s.naTap((n) => {
          znovu();
          kdyz(n, hotovo);
        });
    });
  };
  const obraz = (rez) => (x, rychle) => (x.a[0] === '0' ? zhasni(rychle) : scena(rez, x.a[0], rychle));
  const X = {
    dlan(x, rychle) {
      scena('okno', { 1: 'dlan', 0: 'jupiter' }[x.a[0]] || x.a[0], rychle);
    },
    meritko(x, rychle) {
      const k = x.a[0];
      H.odpovedPryc(); /* odpověď na tip ustoupí dřív, než se vedle ruky otevře lupa */
      if (k === '0') return H.meritko(false);
      if (k === '1') return H.ukaz('dlan', rychle);
      if (k === 'dolu14') return (H.ukaz('dlan', rychle), H.usek('dolu', true));
      if (k === 'nahoru') return (H.usek('dolu', true), H.usek('nahoru', true), H.ukaz('nahoru', rychle));
      H.ukaz(k, rychle);
      if (k === 'bunka' || k === 'molekula' || k === 'atom') scena('rady', k, rychle);
      else if (k === 'zrnko') scena('okno', 'zrnko', rychle); /* lupa na dlani */
      else if (Z.rezim().startsWith('rady')) scena('okno', 'dlan', rychle);
    },
    atom(x, rychle) {
      const k = x.a[0];
      if (k === '0') return zhasni(rychle);
      scena('rady', k === '1' ? 'atom' : k, rychle);
    },
    folie(x, rychle) {
      const k = x.a[0];
      if (k === '0') return zhasni(rychle);
      scena('folie', k, rychle);
      if (k === 'hra' && !rychle) return cekejNaHru(15000, (n, h) => n >= 6 && setTimeout(h, 1500));
    },
    namesti(x, rychle) {
      obraz('namesti')(x, rychle);
      /* hledání: až kuličku najde (a 3 s si ji prohlédne), nebo 14 s bez ťuknutí */
      if (x.a[0] === 'hledej' && !rychle) return cekejNaHru(14000, (n, h) => n && setTimeout(h, 3200));
    },
    cukr(x, rychle) {
      obraz('cukr')(x, rychle);
    },
    dotek(x, rychle) {
      obraz('dotek')(x, rychle);
    },
    jupiter(x, rychle) {
      const k = x.a[0];
      const shora = /bod|slunce|jadro|oblak/.test(
        k
      ); /* celá Sluneční soustava shora: okno pryč, Jupiter jen bod, poměry, oblak */
      Z.bod.zapni(shora ? k : '', rychle);
      if (shora || k === '0') return zhasni(rychle);
      scena('okno', k === 'dal' ? 'dal' : 'jupiter', rychle);
    },
  };
  return {
    X,
    H,
    Z,
    krok(now) {
      Z.krok(now);
    },
    cisto() {
      if (hra) hra.hotovo();
      H.cisto();
      Z.cisto();
      document.body.classList.remove('pb-hra');
    },
    konec: () => Z.konec(),
    ceka: () => H.ceka() || !!hra,
    novy: () => H.novy(),
    preskoc: () => (H.preskoc(), hra && hra.hotovo()),
    klik: (e) => Z.klik(e),
  };
}
