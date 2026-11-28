// Přechod mezi oběžnou dráhou a pohledem z očí (verze 2.4). Přistání i vzlet jdou po JEDNÉ křivce: logaritmus výšky nad
// místem se mění podle smoothstepu 3. řádu přes celý rozsah od oběžné dráhy po výšku očí (vzlet je tatáž křivka pozpátku).
// Kamera oběžné dráhy a kamera na povrchu si pohled předají ve výšce hS (0,8 % poloměru, 60 m až 25 km): obě se v tu chvíli
// dívají kolmo dolů na místo a mají stejnou orientaci obrazu, takže předání není vidět. Na povrchu se pohled zvedá k obzoru
// postupně během celé spodní části sestupu – je vidět, jak se mění barva oblohy a opar (obálka atmosféry).
import { B } from '../core/sim.js';

export const T_DOWN = 4.6; /* s, přistání (oběžná dráha → oči) */
export const T_UP = 4.2; /* s, vzlet (oči → oběžná dráha) */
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
