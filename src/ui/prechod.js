// Přechod mezi oběžnou dráhou a pohledem z očí (verze 2.4). Přistání i vzlet jdou po JEDNÉ křivce: logaritmus výšky nad
// místem se mění podle smoothstepu 3. řádu přes celý rozsah od oběžné dráhy po výšku očí (vzlet je tatáž křivka pozpátku).
// Kamera oběžné dráhy a kamera na povrchu si pohled předají ve výšce hS (0,8 % poloměru, 60 m až 25 km): obě se v tu chvíli
// dívají kolmo dolů na místo a mají stejnou orientaci obrazu, takže předání není vidět. Na povrchu se pohled zvedá k obzoru
// postupně během celé spodní části sestupu – je vidět, jak se mění barva oblohy a opar (obálka atmosféry).
import { B } from '../core/sim.js';

export const T_DOWN = 4.0; /* s, přistání (oběžná dráha → oči); 2.6: z 5,5 s na 3 s (Ondřej 6. 12.); 3.0: 4 s kvůli klouzavému příletu (Ondřej 16. 12.: „snést se a chvilku klouzat“) */
export const T_UP = 2.6; /* s, vzlet (oči → oběžná dráha); 2.6: z 4,8 s úměrně přistání (Ondřej 6. 12.) */
export const EL_DOWN = (-89.5 * Math.PI) / 180;
export const FOV_ORBIT = 45; /* zorné pole kamery oběžné dráhy (engine FOV) */

/* výška očí nad zemí v km (krajina: 1,2 m na malých tělesech, jinak 1,7 m) */
export const eyeKm = (i) => (B[i].R < 50 ? 1.2 : 1.7) / 1000;
/* výška předání v km */
export const handKm = (i) => Math.max(0.06, Math.min(25, B[i].R * 0.008));
export const ease3 = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
export const smooth = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
export const lerpLog = (a, b, e) => Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * e);
/* výška nad místem (km) v čase u ∈ ⟨0, 1⟩ přistání: po logaritmu výšky, ale s vahami úseků – oběžná dráha rychleji (0,8),
   atmosférou od výšky předání do 300 m pomaleji (2,6: je vidět, jak se mění obloha a opar), poslední metry 0,6; průběh
   po dráze podle ease3 (plynulý rozjezd i dosednutí). Vzlet = altAt(1 − u). */
const W_ORB = 0.8,
  W_ATM = 2.6,
  W_LOW = 0.6,
  H_LOW = 0.3;
export function altAt(u, a0, aE, hS) {
  const L0 = Math.log(Math.max(a0, hS * 1.0001)),
    L1 = Math.log(hS),
    L2 = Math.log(Math.max(aE * 1.0001, Math.min(H_LOW, hS * 0.5))),
    L3 = Math.log(aE),
    s0 = (L0 - L1) * W_ORB,
    s1 = (L1 - L2) * W_ATM,
    s2 = (L2 - L3) * W_LOW,
    s = ease3(u) * (s0 + s1 + s2);
  if (s <= s0) return Math.exp(L0 - s / W_ORB);
  if (s <= s0 + s1) return Math.exp(L1 - (s - s0) / W_ATM);
  return Math.exp(L2 - (s - s0 - s1) / W_LOW);
}
/* čas u, kdy výška klesne na h (bisekce) */
export function uAt(h, a0, aE, hS) {
  let lo = 0,
    hi = 1;
  for (let k = 0; k < 40; k++) {
    const m = (lo + hi) / 2;
    if (altAt(m, a0, aE, hS) > h) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
}
/* jak daleko je pohled od „kolmo dolů“ (0) k cílovému směru (1) podle výšky: rychle už ve výšce několika km (obzor, obloha) */
/* 2.6: podíl zvětšení kotoučů na obloze (0 na oběžné dráze → 1 u očí) podle průběhu přechodu v čase u ∈ ⟨0, 1⟩ –
   rovnoměrně přes celé přistání (podle výšky by většina nárůstu připadla na poslední vteřinu); vzlet = 1 − u */
export const diskRamp = (u) => smooth(0.05, 0.95, u);
export function tiltAt(alt, aE, hS) {
  const t = Math.max(0, Math.min(1, Math.log(hS / Math.max(alt, aE)) / Math.log(hS / aE)));
  return 1 - Math.pow(1 - t, 4);
}
/* nejkratší rozdíl úhlů (rad) */
export const dAng = (a, b) => {
  let d = (b - a) % (2 * Math.PI);
  if (d > Math.PI) d -= 2 * Math.PI;
  if (d < -Math.PI) d += 2 * Math.PI;
  return d;
};
/* azimut (od severu k východu), kterým míří „nahoru“ obrazu kamera oběžné dráhy nad místem se svislicí n
   (engine: right = (sin yaw, 0, −cos yaw), up = right × fwd, fwd = −n) */
export function orbitUpAz(fo) {
  const n = fo.n,
    yaw = Math.atan2(n[2], n[0]),
    r = [Math.sin(yaw), 0, -Math.cos(yaw)],
    f = [-n[0], -n[1], -n[2]],
    up = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
  const ue = up[0] * fo.e[0] + up[1] * fo.e[1] + up[2] * fo.e[2],
    un = up[0] * fo.no[0] + up[1] * fo.no[1] + up[2] * fo.no[2];
  return Math.atan2(ue, un);
}
/* poloha kamery oběžné dráhy je rmax + alt od středu; místo leží ve vzdálenosti |p| – rozdíl (km) */
export const siteDrop = (i, fo, rmax) => rmax - Math.hypot(fo.p[0], fo.p[1], fo.p[2]);
