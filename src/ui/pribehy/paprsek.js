// P01 Slunce nespěchá: let po paprsku mezi Zemí a Sluncem (F-SLU-01). Kamera letí kousek nad spojnicí obou těles, aby dráhy Venuše
// a Merkuru míjela jako obruče; t = kolik vteřin letí světlo ze Země, h = kam se dívá (0 zpátky na Zemi, 1 dopředu na Slunce).
// Otočka mezi oběma směry je plynulá: těleso, kolem kterého kamera počítá polohu, se vymění, až když je druhé uprostřed obrazu.
import { P, shape, SUN, EARTH } from '../../core/sim.js';
import { createVrstvaPaprsku } from '../../render/pribehy/paprsek_vrstva.js';

const C_KM = 299792.458;
const hladce = (u) => u * u * u * (u * (6 * u - 15) + 10);
const sat = (u) => Math.max(0, Math.min(1, u));

export function createPaprsek(S, H, V) {
  const cam = { t: 0, h: 0 },
    vr = createVrstvaPaprsku(S);
  let drahy = 0 /* dráhy aplikace, které let vypnul */,
    mluvi = '',
    doma = false;
  /* doba letu světla z povrchu Slunce k Zemi v daný den */
  const AU_T = () =>
    (Math.hypot(P[EARTH * 3] - P[SUN * 3], P[EARTH * 3 + 1] - P[SUN * 3 + 1], P[EARTH * 3 + 2] - P[SUN * 3 + 2]) -
      shape[SUN].rmax) /
    C_KM;
  function na(t, h) {
    const c = S.cam,
      K = AU_T(),
      Re = shape[EARTH].rmax,
      Rs = shape[SUN].rmax,
      [y, p] = S.smerKeSlunci(EARTH),
      doSl = Math.max(0, K - t) * C_KM,
      /* výška nad paprskem: u obou těles skoro nic, uprostřed cesty desítky milionů kilometrů */
      L = Math.min(0.28 * t * Math.min(1, t / 60) * C_KM, 0.2 * (doSl + Rs)),
      a1 = Math.asin(L / (Re + t * C_KM)),
      a2 = Math.asin(L / (Rs + doSl)),
      uSlunce = h > 0.999 || (t > K / 2 && h > 0);
    if (uSlunce) {
      if (S.focus !== SUN) S.jump(SUN);
      c.yaw = y + Math.PI;
      c.pitch = -p + a2;
      c.alt = c.altT = Math.max(Rs * 0.002, doSl);
      c.ly = Math.PI * (1 - h);
      c.lp = -(a1 + a2) * (1 - h);
    } else {
      if (S.focus !== EARTH) S.jump(EARTH);
      c.yaw = y;
      c.pitch = p + a1;
      c.alt = c.altT = Math.max(Re * 0.05, t * C_KM);
      c.ly = Math.PI * h;
      c.lp = -(a1 + a2) * h;
    }
    cam.t = t;
    cam.h = h;
    S.wake();
  }
  /* o.h = [odkud, kam] pohled, o.ot = kdy se otáčí (podíl letu), o.v = [[ms, t], …] body cesty, které mají sedět s hlasem */
  function letet(a, b, za, o, rychle, konec) {
    cam.t = a;
    mluvi = o.obruce && rychle ? 'dráha Merkuru' : o.mesic ? 'dráha Měsíce' : '';
    doma = o.h[1] < o.h[0];
    S.naklon(0, true);
    if (rychle) {
      na(b, o.h[1]);
      H.hodiny(b);
      V.let = null;
      if (konec) konec();
      return;
    }
    V.let = { ...o, a, b, t0: performance.now(), za, konec };
    H.hodinyPodle(() => cam.t);
  }
  /* poloha podle bodů [čas v ms, t]: mezi nimi hladce v logaritmu vzdálenosti */
  function podleBodu(B, ms) {
    let i = 0;
    while (i < B.length - 2 && ms > B[i + 1][0]) i++;
    const lg = (j) => Math.log(B[j][1]),
      sk = (j) => (lg(j + 1) - lg(j)) / (B[j + 1][0] - B[j][0]),
      sm = (j) => (j <= 0 || j >= B.length - 1 ? 0 : (2 * sk(j - 1) * sk(j)) / (sk(j - 1) + sk(j))),
      d = B[i + 1][0] - B[i][0],
      u = sat((ms - B[i][0]) / d),
      u2 = u * u,
      u3 = u2 * u;
    return Math.exp(
      (2 * u3 - 3 * u2 + 1) * lg(i) +
        (u3 - 2 * u2 + u) * d * sm(i) +
        (3 * u2 - 2 * u3) * lg(i + 1) +
        (u3 - u2) * d * sm(i + 1)
    );
  }
  function krok(now) {
    const L = V.let,
      u = Math.min(1, (now - L.t0) / L.za),
      e = hladce(u);
    let t;
    if (L.ven) {
      /* výstup z povrchu: zrna klesají pod kameru, pohled se od obzoru sklopí dolů */
      const Rs = shape[SUN].rmax;
      t = AU_T() - (Rs * Math.exp(Math.log(0.0045) + (Math.log(0.3) - Math.log(0.0045)) * u * u * (3 - 2 * u))) / C_KM;
    } else if (L.v) t = podleBodu(L.v, now - L.t0);
    else if (L.kSlunci) {
      /* přílet ke Slunci: logaritmicky podle vzdálenosti od povrchu */
      const k = AU_T(),
        d0 = k - L.a,
        d1 = Math.max(1e-3, k - L.b);
      t = k - Math.exp(Math.log(d0) + (Math.log(d1) - Math.log(d0)) * e);
    } else {
      const a = Math.max(0.02, L.a),
        b = Math.max(0.02, L.b),
        lg = Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * e),
        q = b < a ? sat((e - 0.35) / 0.6) : 1,
        w = q * q * (3 - 2 * q);
      /* cesta domů: nejdřív rovnoměrně (hodiny odpočítávají minuty), ke konci logaritmicky (Země plynule roste) */
      t = (1 - w) * (a + (b - a) * e) + w * lg;
    }
    const o = L.ot || [0, 1],
      q = sat((u - o[0]) / (o[1] - o[0]));
    na(t, L.h[0] + (L.h[1] - L.h[0]) * hladce(q));
    if (L.obruce) {
      /* popisek obruče drží s hlasem: [od, do] Venuše, od kdy Merkur */
      const c = now - L.t0,
        [v0, v1, m0] = L.obruce;
      mluvi = c > m0 ? 'dráha Merkuru' : c > v0 && c < v1 ? 'dráha Venuše' : '';
    }
    if (u >= 1) {
      mluvi = '';
      V.let = null;
      if (L.konec) L.konec();
    }
  }
  /* každý snímek: let a vrstva s obručemi; dráhy aplikace se po dobu letu nekreslí */
  function snimek(now) {
    if (V.let) krok(now);
    vr.krok(now, cam.t, cam.h, AU_T(), mluvi, doma);
    if (vr.on && S.orbMode) [drahy, S.orbMode] = [S.orbMode, 0];
    else if (!vr.on && drahy) [S.orbMode, drahy] = [drahy, 0];
  }
  function cisto() {
    cam.t = cam.h = 0;
    mluvi = '';
    vr.zhasni();
    if (drahy) [S.orbMode, drahy] = [drahy, 0];
  }
  return { AU_T, cam, na, letet, snimek, cisto };
}
