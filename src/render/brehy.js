// Soustava 200 – kde u vody přistát (3.3): na Zemi podle skutečného pobřeží (pobrezi.js), na Titanu a Io podle jezer z jezera.js.
// Kdo míří do vody nebo těsně k ní, dosedne na pláž; na širém moři na skalisku, na zamrzlé vodě na ledu. Tvar břehu dělá breh.js.
import { BREHY } from '../data/jezera.js';
import { nactiPobrezi, pobreziJe, vzdBrehu, druhVody, dovnitr, najdiBreh, okoliBrehu } from './pobrezi.js';
import { jezeraTelesa } from './jezera.js';
import { createBreh, zamrzla } from './breh.js';
import { denRoku, kgAt } from './stromy.js';
import { zastavenost } from './budovy.js';
const DEG = Math.PI / 180,
  U_VODY = 260 /* m: blíž než tolik se místo bere jako břeh */,
  cs = (km) => km.toLocaleString('cs-CZ', { maximumFractionDigits: km < 10 ? 1 : 0 });
export { nactiPobrezi, pobreziJe };

/** T(i) = těleso { id, R }, jd() = čas, moreMapy(la, lo) = je v mapě Země v místě moře? (záloha, když se data o pobřeží nenačtou) */
export function createBrehy({ T, jd, moreMapy }) {
  const zeme = (i) => T(i).id === 'earth',
    jezera = (i) => (zeme(i) ? null : jezeraTelesa(T(i).id, T(i).R)),
    /* vzdálenost od břehu a směr na souš pro těleso; null = voda tu není nebo chybějí data */
    zdroj = (i) => (zeme(i) ? (pobreziJe() ? { vzd: vzdBrehu, dovnitr } : null) : jezera(i));
  const naSous = (Z, la, lo) => Z.dovnitr(la, lo, 1.2) || Z.dovnitr(la, lo, 4);
  /* je voda v místě pod ledem? (jen Země) */
  const zamrzle = (q) =>
    zeme(q.i) &&
    pobreziJe() &&
    zamrzla(
      q.lat,
      ((((q.lon + 180) % 360) + 360) % 360) - 180,
      kgAt(q.lat, q.lon),
      druhVody(q.lat * DEG, q.lon * DEG) === 'jezero',
      denRoku(jd(), q.lat)
    );

  function mimoZemi(i, lat, lon) {
    const J = jezera(i);
    if (!J) return null;
    const la = lat * DEG,
      lo = lon * DEG,
      d = J.vzd(la, lo);
    if (d > 2500) return null;
    const n = J.najdi(lat, lon, 1200),
      jm = J.jmeno(la, lo),
      lava = BREHY[T(i).id].voda === 'lava';
    if (!n) return null;
    const co = lava
      ? `🌋 Přistáváš na okraji lávového jezera (${jm})`
      : `🌊 Přistáváš na břehu moře z metanu a etanu (${jm})`;
    return {
      lat: n.lat,
      lon: n.lon,
      breh: 1,
      msg: d > 0 || n.km < 1 ? `${co}.` : `${co}, asi ${cs(n.km)} km od místa, kam jsi mířil.`,
    };
  }
  /** Kam opravdu dosednout: { lat, lon, msg, breh | ostrov, utes } nebo null (přesně tam, kam se míří). */
  function adjust(i, lat, lon, utes) {
    if (!zeme(i)) return mimoZemi(i, lat, lon);
    if (!pobreziJe()) return null;
    if (utes) {
      const u = najdiBreh(lat, lon, 25);
      return u && { lat: u.lat, lon: u.lon, utes, breh: 1 };
    }
    const d = vzdBrehu(lat * DEG, lon * DEG);
    /* v zástavbě se stojí na náměstí, na ledu na ledu */
    if (d > 2500 || (d > 0 && zastavenost(lat, lon) > 0.3) || (d < 0 && zamrzle({ i, lat, lon }))) return null;
    const n = najdiBreh(lat, lon, 25),
      co = druhVody(lat * DEG, lon * DEG) === 'jezero' ? 'jezera' : 'moře';
    if (n)
      return {
        lat: n.lat,
        lon: n.lon,
        breh: 1,
        msg:
          d > 0 || n.km < 1
            ? `🌊 Přistáváš na břehu ${co}.`
            : `🌊 Tady by sis stoupl do vody – přistáváš na nejbližším břehu ${co}, asi ${cs(n.km)} km odtud.`,
      };
    if (d > 0) return null;
    const v = najdiBreh(lat, lon, 1600);
    return {
      lat,
      lon,
      ostrov: 1,
      msg: `🌊 Uprostřed ${co}: stojíš na malém skalisku nad hladinou.${v ? ` Nejbližší pevnina je asi ${cs(Math.round(v.km))} km odtud.` : ''}`,
    };
  }
  /** Směr k vodě v místě těsně u břehu (azimut, rad), jinde null. */
  function kVode(i, lat, lon) {
    const Z = zdroj(i);
    if (!Z || Math.abs(Z.vzd(lat * DEG, lon * DEG)) >= U_VODY) return null;
    const s = naSous(Z, lat * DEG, lon * DEG);
    return s ? Math.atan2(-s[0], -s[1]) : null;
  }
  /** Zástavba v místě; u vody se bere kus ve vnitrozemí (bod mapy světel tam zčásti leží v tmavém moři). */
  function urb(q) {
    const u = zastavenost(q.lat, q.lon),
      s = kVode(q.i, q.lat, q.lon) === null ? null : naSous({ dovnitr }, q.lat * DEG, q.lon * DEG);
    if (!s) return Math.max(0, u);
    return Math.max(0, u, zastavenost(q.lat + (s[1] * 4) / 111, q.lon + (s[0] * 4) / 111 / Math.cos(q.lat * DEG)));
  }
  /** Břeh kolem místa (breh.js) nebo null; kdo je zadaný přímo do vody nebo těsně k ní, stojí na pláži nebo na skalisku. */
  const sklad = new Map();
  function misto(q, seed, kg) {
    const Z = zdroj(q.i);
    if (!zeme(q.i) && (!Z || Z.vzd(q.lat * DEG, q.lon * DEG) > 60000)) return null;
    const led = zamrzle(q),
      kl = [q.i, q.lat.toFixed(5), q.lon.toFixed(5), kg, q.utes || 0, Z ? 1 : 0, led ? 1 : 0].join('|');
    if (sklad.has(kl)) return sklad.get(kl);
    const la = q.lat * DEG,
      lo = q.lon * DEG;
    let o;
    if (!Z) o = { vzd: (a, c) => (moreMapy(a, c) ? -4000 : 4000), smer: null, ostrov: moreMapy(la, lo) };
    else {
      const d = Z.vzd(la, lo),
        blizko = Math.abs(d) < U_VODY,
        jine = zeme(q.i) ? null : BREHY[T(q.i).id];
      o = {
        vzd: Z.vzd,
        smer: naSous(Z, la, lo),
        clen: jine ? jine.clen : okoliBrehu(q.lat, q.lon).clenitost,
        jezero: jine ? jine.jezero : druhVody(la, lo) === 'jezero',
        plaz: blizko && !q.utes,
        ostrov: !blizko && d < 0 && !led,
        led,
        utes: blizko ? q.utes || 0 : 0,
        latky: jine,
        lava: !!jine && jine.voda === 'lava',
      };
    }
    const b = createBreh({ ...o, lat: q.lat, lon: q.lon, seed, kg });
    b.dovnitr = Z ? Z.dovnitr : () => null;
    if (sklad.size > 6) sklad.clear();
    sklad.set(kl, b);
    return b;
  }
  return { adjust, kVode, urb, misto, zamrzle };
}
