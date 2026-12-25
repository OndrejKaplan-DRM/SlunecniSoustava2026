// Pohled z povrchu s krajinou a oblohou (verze 2.2).
// Pořadí kreslení (render): 1) scéna (hvězdy, Slunce, tělesa) do pomocného obrazu; 2) obloha: rozptyl světla v atmosféře
// (shader SKY_FS ve čtvrtinovém rozlišení: jas oblohy L a propustnost T pro každý směr); 3) složení: scéna × T (zeslabení
// a zčervenání u obzoru, lom světla zvedne Slunce a hvězdy u obzoru) + L, hvězdy mizí podle jasu oblohy; 4) krajina
// (render/teren.js) přes to, osvětlená Sluncem (barva po průchodu atmosférou, stíny), světlem oblohy a světlem mateřské
// planety (popel), se vzdušnou perspektivou z téže oblohy. Expozice se přizpůsobí světlu jako oko (poledne, soumrak, noc).
// Tělesa bez atmosféry: obloha černá, jen krajina. Venuše a Titan pod oblaky: zatažená obloha bez Slunce a hvězd.
import * as THREE from 'three';
import { B, P, SUN, par, kids, AU, MOON, EARTH, basis } from '../core/sim.js';
import { AS } from '../core/asset.js';
import { ATM, ATM_NAD, OVERCAST, OBRI, krajinaMista, KR } from '../data/krajiny.js';
import { skyDir, sunAt, hemi, groundExt, ssa, PSI, psiData } from './atmo.js';
import { buildTeren, buildTerenGen, buildTrees, seedOf, biome, fbm, svit } from './teren.js';
import { buildRocks, naBrehu, nearRocks, rockGeos, rockMat, typKamenu, usadit, zem } from './kameny.js';
import { createTrava } from './trava.js';
import { createOblaka } from './oblaka.js';
import {
  PRSTENCE_GLSL,
  maPrstence,
  prstenceGeo,
  prstenceKryti,
  prstenceNastav,
  prstencePas,
  prstencePropust,
  prstenceSvit,
  prstenceUniformy,
  prstenceZar,
} from './prstence.js';
import { denRoku, buildStromy, stromyPatch, stromyTex, nactiKoppen, kgAt, obdobi, snih, travaBarva } from './stromy.js';
import { buildBudovy, nactiSvetla, zastavenost, mestoKruh, ZADNE } from './budovy.js';
import { buildMobiliar, mobiliarPatch } from './mobiliar.js';
import { createBlizke, strom3dPatch } from './stromy3d.js';
import { pudaTex, silaPudy, PUDA_NORM } from './puda.js';
import { nactiDuny, dunyJsou, ergV, duna } from './duny.js';
import {
  FA,
  ULICE_PARS,
  ULICE_BARVA,
  ULICE_NORM,
  budovyPatch,
  nactiFasady,
  nastavUlice,
  nastavVecer,
  sviti,
} from './fasady.js';
import { TONE, TON } from './tonovani.js';
import { nactiPobrezi, pobreziJe, vzdBrehu, druhVody, dovnitr, najdiBreh, okoliBrehu } from './pobrezi.js';
import { createBreh, zamrzla } from './breh.js';
import {
  VO,
  VH,
  LOM_VS,
  LOM,
  VODA_VS,
  VODA_PARS,
  VODA_ZAC,
  VODA_HLOUBKA,
  VODA_LATKA,
  VODA_SVETLO,
  HLADINA_VS_PARS,
  HLADINA_VS,
  HLADINA_PARS,
  HLADINA_SVETLO,
  createVoda,
} from './voda.js';
import { createObraz } from './obraz.js';
import {
  PO,
  nactiPovrchy,
  nastavLatky,
  LATKA_PARS,
  LATKA_NORM,
  LATKA_SVETLO,
  KAMEN_BARVA,
  PUDA_BARVA,
  STIN_PARS,
  SVETLA,
  skenyJsou,
} from './povrchy.js';
import HI_IDS from '../data/hi.json';
import DEM from '../data/dem.json';
const DEG = Math.PI / 180,
  RS = 696000;
const VS = `in vec3 position; out vec2 vUv; void main(){ vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const SKY_FS = `precision highp float;
in vec2 vUv;
layout(location = 0) out vec4 oL;
layout(location = 1) out vec4 oT;
uniform vec3 uRt, uUp, uFw, uS, uBR, uBM, uAM, uOZ, uAB, uG, uOcC;
uniform vec2 uTan;
uniform float uPR, uTop, uH0, uHR, uHM, uMode, uOcGlow, uPre, uVr, uDif, uPsi;
uniform sampler2D tPsi;
const int NS = 20, NL = 6;
const float PI = 3.14159265;
vec2 sph(vec3 o, vec3 d, float r){ float b = dot(o, d), c = dot(o, o) - r * r, D = b * b - c; if (D < 0.0) return vec2(1e9, -1e9); float s = sqrt(D); return vec2(-b - s, -b + s); }
vec3 dens(float h){ return vec3(exp(-h / uHR), exp(-h / uHM), max(0.0, 1.0 - abs(h - 25.0) / 15.0)); }
vec3 ext(vec3 d){ return uBR * (1.0 - uVr) * d.x + (uBM * (1.0 - uVr) + uAM) * d.y + uOZ * d.z + uAB * d.x; }
/* část kroku mimo stín planety (stejně jako v atmo.js) */
float osvit(vec3 p, vec3 d, float du){
  float ps = dot(p, uS);
  if (ps > 0.0) return 1.0;
  vec3 q = p - ps * uS;
  float r = length(q);
  return clamp(0.5 + (r - uPR) / max(0.5, abs(dot(d, q)) / r * du), 0.0, 1.0);
}
vec3 sunT(vec3 p){
  float L = max(0.0, sph(p, uS, uPR + uTop).y), dt = L / float(NL);
  vec3 od = vec3(0.0), z = vec3(0.0);
  for (int j = 0; j < NL; j++){ vec3 x = p + uS * ((float(j) + 0.5) * dt), dn = dens(max(0.0, length(x) - uPR)); od += ext(dn) * dt; z += (uBR * dn.x + uBM * dn.y) * dt; }
  z *= (1.0 - uVr) * uDif; /* Uran a Neptun: rozptýlené světlo ubývá pomalu (atmo.js) */
  return exp(z - od) / (1.0 + z);
}
/* světlo po druhém a dalších rozptylech: tabulka Ψ (řádky odmocnina výšky, sloupce výška Slunce v daném místě; atmo.js) */
vec3 psi(vec3 p, float h){
  float e = asin(clamp(dot(p, uS) / length(p), -1.0, 1.0)), x = e >= 0.0 ? 0.5 + 0.5 * sqrt(e / 1.5707963) : 0.5 - 0.5 * sqrt(min(1.0, -e / ${PSI.EM}));
  return exp2(textureLod(tPsi, vec2((x * ${PSI.NE - 1}.0 + 0.5) / ${PSI.NE}.0, (sqrt(h / uTop) * ${PSI.NH - 1}.0 + 0.5) / ${PSI.NH}.0), 0.0).rgb);
}
void main(){
  #ifdef KUPOLE
  /* 3.3: celá polokoule pro odraz ve vodě (voda.js): vodorovně azimut od severu k východu, svisle odmocnina výšky */
  float el = vUv.y * vUv.y * 1.5707963, az = (vUv.x - 0.5) * 6.2831853;
  vec3 d = vec3(sin(az) * cos(el), cos(az) * cos(el), sin(el));
  #else
  vec2 nd = vUv * 2.0 - 1.0;
  vec3 d = normalize(uFw + nd.x * uTan.x * uRt + nd.y * uTan.y * uUp);
  #endif
  float mu = dot(d, uS);
  if (uMode > 1.5) {
    /* zataženo (Venuše, Titan pod oblaky): rovnoměrná záře, nahoře o něco jasnější, směrem ke Slunci světlejší skvrna */
    float z = max(d.z, 0.0);
    oL = vec4(uPre * uOcC * (0.72 + 0.28 * sqrt(z)) * (1.0 + uOcGlow * exp((mu - 1.0) * 5.0)), 1.0);
    oT = vec4(0.0, 0.0, 0.0, 1.0);
    return;
  }
  if (d.z < 0.0005) { vec2 h = normalize(d.xy + vec2(1e-7)); d = normalize(vec3(h, 0.0005)); mu = dot(d, uS); }
  vec3 o = vec3(0.0, 0.0, uPR + uH0);
  float tm = max(0.0, sph(o, d, uPR + uTop).y);
  float pr = 3.0 / (16.0 * PI) * (1.0 + mu * mu);
  vec3 g2 = uG * uG, pm = 3.0 / (8.0 * PI) * (1.0 - g2) * (1.0 + mu * mu) / ((2.0 + g2) * pow(1.0 + g2 - 2.0 * uG * mu, vec3(1.5)));
  vec3 od = vec3(0.0), L = vec3(0.0);
  for (int i = 0; i < NS; i++){
    float a = float(i) / float(NS), b = float(i + 1) / float(NS), u0 = tm * a * a, u1 = tm * b * b, u = 0.5 * (u0 + u1), du = u1 - u0;
    vec3 x = o + d * u;
    float h = max(0.0, length(x) - uPR), lit = osvit(x, d, du);
    vec3 dn = dens(h), e = ext(dn), T = exp(-(od + e * du * 0.5)) * du;
    if (lit > 0.0) L += T * sunT(x) * (uBR * dn.x * pr + uBM * dn.y * pm) * lit;
    if (uPsi > 0.5) L += T * psi(x, h) * (uBR * dn.x + uBM * dn.y);
    od += e * du;
  }
  /* jas se ukládá už vynásobený expozicí: v noci je fyzikální jas ~10⁻⁹ a poloviční přesnost obrazu by dala proužky */
  oL = vec4(L * uPre, 1.0);
  oT = vec4(exp(-od), 1.0);
}`;
const COMP_FS = `precision highp float;
in vec2 vUv;
out vec4 oC;
uniform sampler2D tScene, tL, tT;
uniform vec3 uRt, uUp, uFw, uMs, uNG;
uniform vec2 uTan;
uniform float uExp, uRefK, uMask, uOpq, uSat, uSunR, uSunB, uFov, uMoR, uMoA;
uniform vec3 uS, uMo, uMoC;
uniform vec4 uAur;
${TONE}
${PRSTENCE_GLSL}
void main(){
  vec2 nd = vUv * 2.0 - 1.0;
  vec3 d = normalize(uFw + nd.x * uTan.x * uRt + nd.y * uTan.y * uUp), dTrue = d;
  vec2 uv = vUv;
  if (uRefK > 0.0) {
    /* lom světla (Bennett 1982): těleso vidíme výš, než skutečně je; z obrazu bereme bod o lom níž */
    float ea = degrees(asin(clamp(d.z, -1.0, 1.0)));
    if (ea > -2.0) {
      float e1 = max(ea, -1.0), r = uRefK * radians(1.0 / 60.0) / tan(radians(e1 + 7.31 / (e1 + 4.4)));
      vec2 hz = normalize(d.xy + vec2(1e-7));
      float et = radians(ea) - r;
      vec3 dt = vec3(hz * cos(et), sin(et));
      float z = dot(dt, uFw);
      if (z > 1e-3) uv = vec2(dot(dt, uRt) / z / uTan.x, dot(dt, uUp) / z / uTan.y) * 0.5 + 0.5;
      dTrue = dt;
    }
  }
  /* 3.2: oblouk prstenců Saturnu – za vzduchem, před hvězdami a měsíci */
  float px = 2.0 * uTan.y * abs(dFdy(vUv.y));
  vec4 rg = uRgK.z > 0.0 && dTrue.z > -0.02 ? prstence(dTrue, px) : vec4(0.0);
  vec3 s = pow(texture(tScene, uv).rgb, vec3(2.2)) * (1.0 - rg.a);
  vec3 Tt = texture(tT, vUv).rgb;
  vec3 Lr = texture(tL, vUv).rgb + uMs * (1.0 - Tt) + rg.rgb * Tt;
  vec3 L = kTone(Lr * uExp);
  float lb = dot(L, vec3(0.2126, 0.7152, 0.0722));
  L = max(vec3(0.0), mix(vec3(lb), L, uSat));
  /* Mars ve dne: přesvětlený střed záře je bílý, ne modrý (uAur.a je 1 u obzoru, 2 u vysokého Slunce) */
  if (uAur.a > 1.0) { float mL = max(max(L.r, L.g), L.b); L = mix(L, vec3(mL), (uAur.a - 1.0) * smoothstep(0.62, 1.0, mL)); }
  /* kotouč Slunce: v obraze scény má jas nejvýš 1, ve skutečnosti je mnohem jasnější než obloha – zesílit, ať po zeslabení
     v atmosféře zůstane jasně oranžový a nezmizí v záři kolem sebe */
  float ang = acos(clamp(dot(dTrue, uS), -1.0, 1.0));
  float sm = 1.0 - smoothstep(uSunR * 0.85, uSunR * 1.25, ang);
  vec3 st = s * Tt * (1.0 - uOpq) * (1.0 + 80.0 * sm);
  /* 3.0b (Ondřej 17. 12.: „Slunce nemá hezkou barvu, tvar ani velikost“): kotouč z povrchu nepřepálit do bílé – barva podle
     propustnosti vzduchu (poledne krémově žluté, nízko zlaté, u obzoru oranžové), kresba kotouče (skvrny, okraj) z obrazu scény */
  float sunUp = smoothstep(-0.015, 0.02, uS.z);
  vec3 hue = Tt / max(max(Tt.r, Tt.g), max(Tt.b, 1e-4));
  vec3 warm = mix(vec3(1.0, 0.62, 0.30), vec3(1.0, 0.92, 0.76), smoothstep(0.02, 0.45, uS.z)) * pow(hue, vec3(0.65));
  warm = mix(warm, uAur.rgb, min(uAur.a, 1.0)); /* 3.2: Mars má záři kolem Slunce namodralou */
  float ls = dot(s, vec3(0.2126, 0.7152, 0.0722));
  float br = max(uSunB, smoothstep(0.04, 0.45, ls)); /* 3.2: od Jupiteru dál je kotouč v obraze scény menší než tady – kreslí se celý jasný, jinak byla uprostřed záře tmavá tečka */
  /* 3.1: nízké Slunce musí být nejjasnější místo obrazu. Kotouč přičtený k zlaté obloze s ní splynul (zbyl jen tmavší
     kroužek), proto u nízkého Slunce oblohu nahradí: u obzoru oranžový, výš zlatý; bez zčervenání vzduchem skoro bílý */
  float low = 1.0 - smoothstep(0.10, 0.35, uS.z);
  vec3 zlate = mix(vec3(1.0, 0.93, 0.82), mix(mix(vec3(1.0, 0.44, 0.10), vec3(1.0, 0.80, 0.36), smoothstep(-0.005, 0.055, uS.z)), vec3(1.0, 0.95, 0.74), smoothstep(0.05, 0.16, uS.z)),
    smoothstep(0.75, 0.25, hue.b));
  zlate = mix(zlate, vec3(1.0, 0.985, 0.96), min(uAur.a, 1.0));
  vec3 disc = mix(warm * mix(0.3, 1.0, br), zlate * br, low) * sunUp * (1.0 - uOpq) * (1.0 - rg.a);
  float kryt = low * sm * br * sunUp * (1.0 - uOpq);
  st = mix(st, disc, sm);
  float c = dot(st, vec3(0.2126, 0.7152, 0.0722));
  /* hvězda zmizí, když je slabší než jas oblohy kolem (práh kontrastu oka); Slunce ne */
  float m = mix(clamp(1.0 - uMask * lb / max(c, 1e-5), 0.0, 1.0), 1.0, sm);
  /* 3.1 (P15): Měsíc za dne. Obraz scény je bez skutečného jasu (kotouč v něm má nejvýš 1) a práh kontrastu pro hvězdy ho
     za dne schoval celý. Za světla proto kotouč nejjasnějšího tělesa jde do jasu oblohy fyzikálně: zář Lommelova–Seeligerova
     povrchu s albedem tělesa, zeslabená vzduchem (Tt), kresba moří z obrazu scény. V noci (tmavá obloha) a u Slunce (zatmění)
     zůstane dosavadní obraz beze změny. */
  if (uMoR > 0.0) {
    float am = acos(clamp(dot(dTrue, uMo), -1.0, 1.0)),
      inM = 1.0 - smoothstep(uMoR * 0.94, uMoR * 1.06, am),
      sepS = acos(clamp(dot(uMo, uS), -1.0, 1.0)) / max(uMoR + uSunR, 1e-5),
      wM = inM * smoothstep(0.015, 0.06, lb) * smoothstep(1.5, 3.0, sepS);
    if (wM > 0.0) {
      vec3 e = (dTrue - uMo * dot(dTrue, uMo)) / max(sin(uMoR), 1e-6);
      float r2 = min(dot(e, e), 1.0), mu = sqrt(1.0 - r2);
      vec3 nM = e - uMo * mu;
      float mu0 = dot(nM, uS), m0 = max(mu0, 0.0),
        lsM = 2.0 * m0 / (m0 + mu + 1e-3),
        litS = mix(m0, min(2.0 * m0 / (m0 + mu + 0.03), 1.5) * 0.62, 0.6),
        pat = litS > 0.04 ? clamp(pow(max(dot(s, vec3(0.2126, 0.7152, 0.0722)), 0.0), 1.0 / 2.2) / max(uMoA * litS, 1e-3), 0.45, 1.8) : 1.0;
      Lr += uMoC * (lsM * pat * wM) * Tt;
      L = kTone(Lr * uExp);
      lb = dot(L, vec3(0.2126, 0.7152, 0.0722));
      L = max(vec3(0.0), mix(vec3(lb), L, uSat));
      m *= 1.0 - wM;
    }
  }
  /* noční záře oblohy: u obzoru jasnější (van Rhijn); do prahu viditelnosti hvězd se nepočítá */
  vec3 ngl = uNG * (0.75 + 0.9 * pow(1.0 - clamp(d.z, 0.0, 1.0), 4.0));
  /* mírné oslnění kolem Slunce v plném rozlišení (obraz oblohy má jen čtvrtinové – zblízka byl kolem Slunce hranatý flek) */
  float mu = max(dot(dTrue, uS), 0.0);
  /* aureola kolem Slunce (rozptyl na prachu dopředu) má barvu prošlého slunečního světla – teplá, ne modrobílá */
  float wa = 0.6 * pow(mu, 80.0) * sunUp * (1.0 - uOpq);
  L = mix(L, vec3(dot(L, vec3(0.2126, 0.7152, 0.0722))) * warm * 1.08, wa);
  vec3 halo = warm * (0.16 * pow(mu, 30.0) + 0.55 * pow(mu, 1400.0)) * sunUp * (1.0 - uOpq) * (1.0 - sm * (1.0 - low)) * smoothstep(6.0, 30.0, uFov); /* 3.2: u nízkého Slunce záři zakrývá jen kryt kotouče níž, jinak kolem něj zbyl tmavý kroužek */
  oC = vec4(pow(st * m + (L + halo) * (1.0 - kryt) + ngl, vec3(1.0 / 2.2)), 1.0);
}`;
const lin = (v) => Math.pow(v, 2.2);
const lum = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
/* jas krajiny podle osvětlení (v násobcích pozemského poledne nad atmosférou): oko se přizpůsobí, ale ne úplně –
   poledne 0,25, Pluto v poledne asi 0,11, pozemský úplněk 0,0035 (zelené louky v měsíčním světle jsou šedé a tmavé) */
/* 2.2b: strmější (Pluto v poledne asi 16 % pozemského poledne – šero, ne „prosluněná“ pláň) */
const brightOf = (E) => Math.max(0.004, Math.min(0.42, 0.25 + 0.06 * Math.log10(Math.max(1e-14, E))));
/* noční vidění: oko přivyklé tmě vidí obzor a světlý sníh i bez Měsíce (jas krajiny s albedem 0,2 asi 3,5 % poledne) */
const NIGHT_B = 0.024,
  NIGHT_TINT = [0.82, 0.93, 1.18];
/* 2.3: větry v oblačné vrstvě (m/s, kladně = na východ) podle šířky φ (°). Velikosti z NSSDCA fact sheets: Jupiter do
   150 m/s pod 30° a 40 m/s nad 30°, Saturn 400 / 150, Uran 0–250, Neptun 0–580; rovník Saturnu na východ až 450 m/s
   (NASA PIA05386). Směr podle šířky (střídavé pásy Jupiteru a Saturnu, rovník Uranu a Neptunu proti otáčení, Venuše nad
   oblaky na západ asi 100 m/s) je z paměti – neověřeno. L = velikost oka (~ výška stupnice H: J 27, S 59,5, U 27,7,
   N 19–20 km, NSSDCA), C = kontrast oblačnosti, A = vlnění výšek (m). */
const sm01 = (x) => {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
};
const DECKW = {
  jupiter: { u: (f) => (f < 30 ? 130 : 38) * Math.cos((f * Math.PI) / 12), L: 24000, C: 0.34, A: 380 },
  saturn: {
    u: (f) => (f < 30 ? 400 * Math.cos((f * Math.PI) / 60) : 150 * Math.cos(((f - 30) * Math.PI) / 15)),
    L: 48000,
    C: 0.2,
    A: 420,
  },
  uranus: { u: (f) => (f < 60 ? -100 + 350 * sm01(f / 60) : (250 * (90 - f)) / 30), L: 30000, C: 0.1, A: 220 },
  neptune: { u: (f) => (f < 70 ? -400 + 650 * sm01(f / 70) : (250 * (90 - f)) / 20), L: 20000, C: 0.2, A: 260 },
  venus: { u: () => -100, L: 30000, C: 0.12, A: 150 },
  titan: { u: () => 20, L: 30000, C: 0.06, A: 60 },
};
const DECK_PARS = `
uniform float uTime, uDeckL, uDeckC, uDeckA, uDeckTp;
uniform vec2 uWind;
uniform sampler2D tDeck;
/* velké vlnění: vzor nesený větrem, pomalu pulzuje */
/* kupy (buňky) nesené větrem, podél větru protažené 1,6×; pomalu „dýchají“ (pulz) */
vec2 deckUV(vec2 P, vec2 o) { vec2 q = (P - o) / uDeckL; return vec2(q.x / 1.6, q.y); }
float deckBig(vec2 P) {
  float n = texture2D(tDeck, deckUV(P, uWind * uTime)).r;
  float pul = 0.8 + 0.2 * sin(uTime * 0.23 + P.x * 2e-4 + P.y * 1.3e-4);
  return uDeckA * (n - 0.45) * 2.0 * pul * (1.0 - smoothstep(25000.0, 90000.0, length(P)));
}`;
const DECK_COL = `float deckH = 0.0, deckM = 0.5;
{
  vec2 P = vWp.xz;
  float L = uDeckL, Tp = uDeckTp;
  deckH = deckBig(P);
  /* barva podle téže kupy: vršky světlejší, propady tmavší (hlouběji, víc pohlcování) */
  float hb = texture2D(tDeck, deckUV(P, uWind * uTime)).r;
  float f1 = fract(uTime / Tp), f2 = fract(uTime / Tp + 0.5), w1 = 1.0 - abs(2.0 * f1 - 1.0), w2 = 1.0 - w1;
  vec2 o1 = uWind * (f1 - 0.5) * Tp, o2 = uWind * (f2 - 0.5) * Tp,
    sh = vec2(-uWind.y, uWind.x) * 0.18 + uWind * 0.25;
  /* jemná struktura: menší zkroucené obláčky (víry) ve dvou střídajících se fázích */
  vec2 u1 = deckUV(P, o1) * 3.0, u2 = deckUV(P, o2) * 3.0 + vec2(0.37, 0.61);
  vec2 q1 = texture2D(tDeck, u1 * 0.25).gb - 0.5, q2 = texture2D(tDeck, u2 * 0.25 + 0.21).gb - 0.5;
  float c1 = texture2D(tDeck, u1 + 1.2 * q1).r, c2 = texture2D(tDeck, u2 + 1.2 * q2).r;
  vec2 v1 = (P - o1 - sh * (f1 - 0.5) * Tp) * 12.0 / L, v2 = (P - o2 - sh * (f2 - 0.5) * Tp) * 12.0 / L + vec2(0.13, 0.71);
  float e1 = texture2D(tDeck, v1 + 2.0 * q1).a, e2 = texture2D(tDeck, v2 + 2.0 * q2).a;
  /* prolnutí se zachovaným kontrastem (jinak by vzor v půlce fáze vybledl) */
  float nr = inversesqrt(w1 * w1 + w2 * w2);
  float cl = (c1 * w1 + c2 * w2 - 0.5) * nr, ed = (e1 * w1 + e2 * w2 - 0.5) * nr;
  float dd = length(vWp - cameraPosition), nearK = 1.0 - smoothstep(3000.0, 30000.0, dd);
  deckM = clamp(0.5 + 0.8 * (hb - 0.45) + 0.35 * cl * nearK + 0.25 * ed * (1.0 - smoothstep(1500.0, 8000.0, dd)), 0.0, 1.0);
  diffuseColor.rgb *= 1.0 + uDeckC * (deckM - 0.5) * 2.0;
  /* propady do sytější barvy (světlo jde hlouběji a víc se pohltí) */
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * diffuseColor.rgb * 1.6, uDeckC * 1.5 * smoothstep(0.5, 0.05, hb));
  /* vršky kup bělejší (krystalky čpavku a vody odrážejí víc), jako oblaka z letadla */
  float lw = dot(diffuseColor.rgb, vec3(0.3, 0.5, 0.2));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(lw * 1.25 + 0.03), uDeckC * 1.2 * smoothstep(0.55, 0.95, deckM));
  /* drobné vršky a údolí jen do stínování (ne do tvaru) */
  deckH += uDeckA * 0.1 * cl * nearK + 5.0 * ed * (1.0 - smoothstep(1500.0, 6000.0, dd));
}`;
const DECK_BUMP = `
{
  vec3 sp = -vViewPosition, sX = dFdx(sp), sY = dFdy(sp), N = normal;
  vec3 R1 = cross(sY, N), R2 = cross(N, sX);
  float det = dot(sX, R1) * faceDirection;
  vec2 dH = vec2(dFdx(deckH), dFdy(deckH));
  vec3 g = sign(det) * (dH.x * R1 + dH.y * R2);
  normal = normalize(abs(det) * N - g);
}`;
const DECK_LIGHT = `
{
  /* dopředný rozptyl (stříbrné okraje při pohledu proti Slunci, víc v řidších místech) a měkký lesk na vrcholcích;
     v pásmu rozptylu jemné pulzování */
  vec3 vv = normalize(vViewPosition);
  float cp = dot(uSunV, vv),
    fwd = pow(max(0.0, -cp), 9.0) * (0.5 + 0.9 * (1.0 - deckM)) * (1.0 + 0.08 * sin(uTime * 0.9 + deckM * 11.0)),
    sheen = pow(max(0.0, dot(normal, normalize(uSunV + vv))), 30.0) * 0.18;
  reflectedLight.directDiffuse *= 1.0 + uSunFrac * (1.3 * fwd + sheen);
}`;
/* 2.4: oslnění (rozptyl světla v oku a v objektivu) kolem Slunce a nejjasnějšího tělesa na obloze. Kotouč Slunce má skutečnou
   velikost (ze Země 0,53°), ale oko ho nikdy nevidí jako malý kotouček: jasné jádro je asi trojnásobné a kolem je záře, která
   slábne se čtvercem úhlu (Vos 1984, rozptyl v oku ~ 1/θ²) – síla podle toho, kolik světla k pozorovateli dopadá vůči jasu
   krajiny (expozice), barva podle světla, které projde vzduchem (u obzoru oranžová až červená). Kreslí se až přes krajinu
   (prolnutí „screen“), za kopcem a pod obzorem není. */
const GLARE_FS = `precision highp float;
in vec2 vUv;
out vec4 oC;
uniform vec3 uRt, uUp, uFw, uS0, uS1, uC0, uC1;
uniform vec2 uTan;
uniform float uR0, uR1, uCore, uCoreS;
float psf(float th, float r) {
  float c = exp(-max(th - r, 0.0) / (min(1.2 * r + 0.006, 0.03) * uCoreS));
  float h = 0.3 * pow(0.03 / (max(th, r) + 0.03), 2.0);
  float a = 0.05 * exp(-th / 0.35);
  return c * uCore + h + a;
}
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  vec3 d = normalize(uFw + p.x * uTan.x * uRt + p.y * uTan.y * uUp);
  vec3 g = uC0 * psf(acos(clamp(dot(d, uS0), -1.0, 1.0)), uR0) + uC1 * psf(acos(clamp(dot(d, uS1), -1.0, 1.0)), uR1);
  oC = vec4(min(g, vec3(1.0)), 1.0);
}`;
/* 3.2: čeřiny v písku mají reliéf – sklon z textury půdy (kanál G), jen v písku a do 40 m */
const CERINY = `
  { float kc = (1.0 - gSn) * vPz.x * (1.0 - clamp(abs(vPz.y), 0.0, 1.0)) * (gHl > 0.0 ? 0.6 * smoothstep(0.15, 0.5, gHl) : 0.1 + 0.9 * smoothstep(1.2, 3.2, -gHl)) * (1.0 - smoothstep(6.0, 40.0, length(vWp - cameraPosition))) * (0.35 + 1.1 * texture2D(uDet, vWp.xz * 0.043).r);
    if (kc > 0.01) {
      vec2 uc = vWp.xz * uDetS; float c0 = texture2D(uDet, uc).g;
      vec2 sc = vec2(texture2D(uDet, uc + vec2(0.012, 0.0)).g, texture2D(uDet, uc + vec2(0.0, 0.012)).g) - c0;
      normal = normalize(normal - (viewMatrix * vec4(sc.x, 0.0, sc.y, 0.0)).xyz * kc * 3.6);
    } }`;
export function createKrajina(S, renderer) {
  nactiKoppen(); /* 3.0b: podnebí pro skladbu lesa (86 kB), dřív než se poprvé přistane */
  nactiSvetla(); /* 3.0b: noční světla (zástavba) z pomocné mapy Země */
  nactiPobrezi(() => S.wake && S.wake()); /* 3.3: skutečné pobřeží (2,2 MB), dřív než se poprvé míří na Zemi */
  let terScene = null,
    ter = null,
    key = '',
    mode = 'bez',
    atm = null,
    oc = null,
    rtScene = null,
    rtSky = null,
    shadowsOn = false,
    lastHemiKey = '',
    hm = null,
    mapCache = new Map(),
    stat = {},
    stromStat = null,
    budStat = null,
    budNaraz = null,
    mobiliar = null,
    blizke = null,
    /* obrys domů nad obzorem po půl stupni (z místa očí) */
    budObzor = null,
    hbx = 1e9,
    hby = 0,
    hbz = 0,
    hbT = 0;
  const hBud = new Float32Array(720).fill(-2);
  const black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
  black.needsUpdate = true;
  /* společné uniformy materiálů krajiny: mlha (vzdušná perspektiva) z obrazu oblohy, expozice, detail u nohou */
  const U = {
    ...TON,
    /* 3.3: 1 = krajina se kreslí do vlastního cíle s plným rozsahem jasu, tónovou křivku uplatní až závěr (obraz.js) */
    uHdr: { value: 0 },
    uSkyL: { value: black },
    uRes: { value: new THREE.Vector2(1, 1) },
    uExpS: { value: 0 },
    uExt: { value: new THREE.Vector3() },
    uFogOn: { value: 0 },
    uDet: { value: black },
    uDetK: { value: 0 },
    uDetS: { value: 0.5 },
    uDetR: { value: 1.2 },
    uReg: { value: 0 } /* 3.2: síla drobného reliéfu půdy na tělesech bez vzduchu (puda.js) */,
    uNight: { value: 0 },
    /* 3.2: světlo odražené od osvětleného písku do stinných svahů dun (mimo písečné moře nula) */
    uOdraz: { value: new THREE.Vector3() },
    uNG: { value: new THREE.Vector3() },
    uSunFrac: { value: 1 },
    uLS: { value: 0 },
    uSunV: { value: new THREE.Vector3(0, 1, 0) },
    uPros: { value: new THREE.Vector3(0, 0, 0) } /* 3.1: světlo Slunce pro protisvětlo (listí, tráva) */,
    uHobs: { value: 0 },
    uHsc: { value: 8 },
    /* 2.3: pohyb oblačné vrstvy obrů */
    uTime: { value: 0 },
    uWind: { value: new THREE.Vector2() },
    uDeckL: { value: 22000 },
    uDeckC: { value: 0.3 },
    uDeckA: { value: 120 },
    uDeckTp: { value: 120 },
    tDeck: { value: black },
    /* 2.4: světlo Slunce a Měsíce pro odlesky na vodě; 3.3: voda.js */
    ...VO,
    ...VH,
    uSunC: { value: new THREE.Vector3() },
    uMoonC: { value: new THREE.Vector3() },
    uSunAR: { value: 0.0047 },
    uMoonAR: { value: 0.0045 },
    uSceneT: { value: black },
    uTT: { value: black },
    uProjW: { value: new THREE.Matrix4() },
  };
  /* zem = půda Země (podíly písku a štěrku, ulice), hlad = vodní hladina (1) a její podklad (2; voda.js) */
  const patch = (mat, detail, vis, deck, zem, hlad) => {
    const zeme = zem && detail === true,
      latka = !deck && !!detail; /* 3.3: látka ze skenů (půda, kameny) */
    if (deck) mat.defines = { ...(mat.defines || {}), DECK: 1 };
    mat.customProgramCacheKey = () => `kraj33v${detail | 0}${vis ? 1 : 0}${deck ? 1 : 0}${zem ? 1 : 0}${hlad | 0}`;
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U, PO, zeme ? FA : null);
      sh.vertexShader = sh.vertexShader
        .replace(
          '#include <common>',
          `#include <common>\nvarying vec3 vWp;${vis ? '\nattribute float vis;\nvarying float vVis;' : ''}${deck ? DECK_PARS : ''}${hlad ? VODA_VS + HLADINA_VS_PARS : ''}${latka ? LOM_VS : ''}${zeme ? '\nattribute vec2 pz;\nvarying vec2 vPz;' : ''}`
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>${vis ? '\n vVis = vis;' : ''}${deck ? '\n transformed.y += deckBig(transformed.xz);' : ''}${hlad ? HLADINA_VS : ''}${zeme ? '\n vPz = pz;' : ''}`
        )
        .replace(
          '#include <project_vertex>',
          '#include <project_vertex>\n vec4 wpK = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\n wpK = instanceMatrix * wpK;\n#endif\n vWp = (modelMatrix * wpK).xyz;' +
            (latka ? LOM : '')
        );
      sh.fragmentShader = sh.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>\nvarying vec3 vWp;${latka ? '\n#define LOM 1' : ''}${hlad === 2 ? '\n#define PODKLAD 1' : ''}\nvec3 vWp0(){ return vWp; }\nvec3 gWp;\n#define vWp gWp${vis ? '\nvarying float vVis;' : ''}\nuniform sampler2D uSkyL, uDet;\nuniform vec2 uRes;\nuniform float uExpS, uFogOn, uDetK, uDetS, uDetR, uNight, uSunFrac, uLS, uHobs, uHsc, uReg, uHdr;\nuniform vec3 uExt, uNG, uSunV, uPros;\n${TONE}${deck ? DECK_PARS : ''}${VODA_PARS}${hlad ? HLADINA_PARS : ''}${LATKA_PARS}${detail === 2 ? '\n#define KAMEN 1' : ''}\nfloat gVid = 1.0;${zeme ? '\nvarying vec2 vPz;\nuniform vec3 uOdraz;\n#define ZEME_PZ 1' + ULICE_PARS : ''}`
        )
        .replace('#include <logdepthbuf_fragment>', `#include <logdepthbuf_fragment>${latka ? VODA_HLOUBKA : ''}`)
        /* 3.3: poloha bodu pro kresbu látek; pod hladinou se posouvá lomem světla ve vlnách */
        .replace('void main() {', `void main() {\n gWp = vWp0();${deck || hlad ? '' : VODA_ZAC}`)
        .replace(
          '#include <color_fragment>',
          deck
            ? `#include <color_fragment>\n${DECK_COL}`
            : detail === 2
              ? `#include <color_fragment>\n${KAMEN_BARVA}${VODA_LATKA}`
              : detail
                ? `#include <color_fragment>\n{ float dd = length(vWp.xz - cameraPosition.xz); float fd = uDetK * (1.0 - smoothstep(12.0, 60.0, dd));
               vec3 d1 = texture2D(uDet, vWp.xz * uDetS).rgb;
               float t1 = d1.r, t2 = texture2D(uDet, vWp.xz * uDetS * 0.173 + 0.37, 2.5).r;
               #ifdef ZEME_PZ
               /* 3.0b: Země – tráva (R), písek s čeřinami (G), štěrk (B) podle podílů pz */
               t1 = mix(d1.r, mix(d1.g, d1.b, clamp(vPz.y, 0.0, 1.0)), vPz.x);
               #endif
               diffuseColor.rgb *= mix(1.0, (0.55 + 0.9 * t1) * (0.8 + 0.4 * t2), fd); }${latka ? PUDA_BARVA : ''}${zeme ? ULICE_BARVA : ''}${VODA_LATKA}`
                : '#include <color_fragment>'
        )
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>${deck ? DECK_BUMP : zeme ? CERINY + ULICE_NORM : detail === true ? PUDA_NORM : ''}${latka ? LATKA_NORM : ''}`
        )
        .replace('#include <shadowmap_pars_fragment>', `#include <shadowmap_pars_fragment>\n${STIN_PARS}`)
        .replace('#include <lights_fragment_begin>', SVETLA)
        .replace(
          '#include <lights_fragment_end>',
          `#include <lights_fragment_end>${vis ? '\n { float vs = max(0.010, uSt.x * 1.15); gVid = smoothstep(0.006 - vs, 0.006 + vs, vVis); } reflectedLight.directDiffuse *= mix(1.0, gVid, uSunFrac);' : ''}${deck ? DECK_LIGHT : ''}${hlad ? HLADINA_SVETLO : ''}
           /* prachový regolit bez vzduchu nesvítí jako Lambertova plocha, ale podle Lommela a Seeligera (jas ~ μ0/(μ0+μ)):
              Měsíc je i při nízkém Slunci a při pohledu k obzoru světlý, směrem od Slunce ještě světlejší (opoziční efekt) */
           if (uLS > 0.0) {
             vec3 nn = normalize(normal), vv = normalize(vViewPosition);
             float mu0 = max(dot(nn, uSunV), 0.0), mu = max(dot(nn, vv), 0.03),
               ph = acos(clamp(dot(uSunV, vv), -1.0, 1.0)),
               ls = min(6.0, 2.0 / (mu0 + mu + 0.04)) * (1.0 + 0.5 * exp(-ph / 0.09)) * (1.0 - 0.1 * ph / 3.1416 - 0.2 * smoothstep(0.9, 2.6, ph)); /* 3.2: proti Slunci je regolit tmavší */
             reflectedLight.directDiffuse *= mix(1.0, ls, uLS * uSunFrac);
           }${latka ? LATKA_SVETLO : ''}
           /* 3.1: protisvětlo – listí a tráva světlo propouštějí, proti nízkému Slunci se okraje korun a stébla rozzáří */
           #ifdef ZEME_PZ
           reflectedLight.indirectDiffuse += uOdraz * diffuseColor.rgb * RECIPROCAL_PI * vPz.x * (1.35 - 0.6 * max(0.0, dot(normalize(normal), normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz))));
           #endif
           #if defined(STROM) || defined(ZEME_PZ) || defined(TRAVA)
           { float pr = pow(max(dot(-normalize(vViewPosition), uSunV), 0.0), 7.0); vec3 sb = mix(uPros, vec3(dot(uPros, vec3(0.2126, 0.7152, 0.0722))), 0.30);
             #ifdef STROM
             float ok = 1.0 - abs(normalize(normal).z); vec3 pk = diffuseColor.rgb * vec3(1.10, 1.0, 0.45) * (0.26 + 2.3 * ok * ok);
             #else
             /* tráva jen tam, kam Slunce opravdu svítí: zastínění se pozná z poměru přímého světla k nezastíněnému (dlouhé stíny stromů) */
             #ifdef TRAVA
             vec3 pk = diffuseColor.rgb * vec3(1.14, 1.0, 0.40) * (0.35 + 2.1 * vSt * vSt); /* stéblo: špička prosvítá nejvíc */
             #else
             vec3 pk = diffuseColor.rgb * vec3(1.12, 1.0, 0.45) * 0.95 * (1.0 - vPz.x);
             #endif
             #if NUM_DIR_LIGHTS > 0
             { float m0 = max(dot(normalize(normal), directionalLights[0].direction), 0.0); vec3 pl = diffuseColor.rgb * directionalLights[0].color * m0 * RECIPROCAL_PI;
               pk *= mix(0.12, 1.0, clamp(dot(reflectedLight.directDiffuse, vec3(1.0)) / max(dot(pl, vec3(1.0)), 1e-5), 0.0, 1.0)); }
             #endif
             #endif
             reflectedLight.directDiffuse += pk * sb * pr; }
           #endif
           ${deck || hlad ? '' : VODA_SVETLO}`
        )
        .replace(
          '#include <opaque_fragment>',
          `#include <opaque_fragment>
           { float dk = length(vViewPosition) * 0.001;
             /* 2.3: opar podle výšky – cesta k místu hluboko pod pozorovatelem (pohled z Olympu) vede hustším vzduchem */
             float h1 = uHobs, h2 = max(0.0, uHobs + (vWp.y - cameraPosition.y) * 0.001), dh = h1 - h2,
               dens = abs(dh) > 0.02 ? uHsc * (exp(-h2 / uHsc) - exp(-h1 / uHsc)) / dh : exp(-h1 / uHsc);
             vec3 Tf = exp(-uExt * dk * dens);
             /* 3.3: v zrcadle na hladině bere opar barvu z obrazu celé oblohy */
             vec3 Lh = uZr > 0.5 ? kupole(normalize(vWp - cameraPosition)) : texture2D(uSkyL, gl_FragCoord.xy / uRes).rgb * uExpS, c = gl_FragColor.rgb;
             if (uHdr < 0.5) { Lh = kTone(Lh); c = kTone(c); }
             Lh += uNG * 1.2;
             /* v noci barvy blednou (vidění tyčinkami) */
             float lc = dot(c, vec3(0.2126, 0.7152, 0.0722));
             c = mix(c, lc * vec3(0.86, 0.95, 1.12), uNight * 0.8);
             #ifdef VODA
             Lh *= gl_FragColor.a; /* průhledná hladina: opar dna už je v obraze pod ní */
             #endif
             gl_FragColor.rgb = c * Tf + Lh * (1.0 - Tf) * uFogOn;
             /* zrcadlo nemá vícenásobné vzorky: průhlednost listí tu znamená buď je, nebo není */
             if (uZr > 0.5) { if (gl_FragColor.a < 0.45) discard; gl_FragColor.a = 1.0; }
             #ifdef VODA
             /* 3.1: zlatá cesta drží barvu Slunce i tam, kde ji bělila odražená záře oblohy a opar u obzoru */
             if (gWat > 0.003) { vec3 hs = mix(uSunC / max(max(uSunC.r, max(uSunC.g, uSunC.b)), 1e-9), vec3(1.0), 0.08), lw = vec3(0.2126, 0.7152, 0.0722), zc = hs * dot(gl_FragColor.rgb, lw) / dot(hs, lw);
               gl_FragColor.rgb = mix(gl_FragColor.rgb, uHdr > 0.5 ? zc : min(zc, vec3(1.0)), 0.78 * gWat); }
             #endif
           }`
        );
      if (zeme) sh.fragmentShader = sviti(sh.fragmentShader, 'gUe');
    };
    return mat;
  };
  /* 3.1: tráva kolem chodce (opravdová stébla) – dřív byla louka u nohou hladká plocha */
  const trava = createTrava(patch);
  /* 2.3: pohyb oblačné vrstvy obrů – „matematický trik“: šumová textura posouvaná větrem ve dvou střídajících se fázích
     (flow map: každá fáze se posune nejvýš o půl periody, prolnutí skryje návrat), zkroucená druhou texturou (víry),
     drobné víry rychleji a se střihem; jemné vlnění výšek ve vrcholech (pulzuje), reliéf ze šumu jen ve stínování
     (normála z derivací), dopředný rozptyl a lesk proti Slunci. Rychlost a směr větru podle šířky místa. */
  let deckOn = false,
    deckWrap = 1e4,
    deckTex = null;
  function deckNoise() {
    if (deckTex) return deckTex;
    const n = 256,
      d = new Uint8Array(n * n * 4);
    /* periodický hodnotový šum (perioda p buněk na 256 px) */
    const hv = (ix, iy, sd) => {
      let h = Math.imul(ix * 374761393 + iy * 668265263 + sd * 2246822519, 1);
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    };
    const vn = (x, y, p, sd) => {
      const fx = (x / n) * p,
        fy = (y / n) * p,
        x0 = Math.floor(fx),
        y0 = Math.floor(fy),
        tx = fx - x0,
        ty = fy - y0,
        sx = tx * tx * (3 - 2 * tx),
        sy = ty * ty * (3 - 2 * ty),
        a = hv(x0 % p, y0 % p, sd),
        b = hv((x0 + 1) % p, y0 % p, sd),
        c = hv(x0 % p, (y0 + 1) % p, sd),
        e = hv((x0 + 1) % p, (y0 + 1) % p, sd);
      return a + (b - a) * sx + (c - a) * sy + (a - b - c + e) * sx * sy;
    };
    const fb = (x, y, p0, oct, sd, ridge) => {
      let s = 0,
        w = 0.5,
        t = 0;
      for (let k = 0, p = p0; k < oct; k++, p *= 2) {
        let v = vn(x, y, p, sd + k * 17);
        if (ridge) v = 1 - Math.abs(2 * v - 1);
        s += w * v;
        t += w;
        w *= 0.5;
      }
      return s / t;
    };
    /* buňky (Worleyho šum, 8 × 8 na dlaždici, periodický): kupy oblaků s klenutým vrškem, mezi nimi tmavší propady */
    const P8 = 8,
      cs = n / P8,
      pts = [];
    for (let j = 0; j < P8; j++)
      for (let i = 0; i < P8; i++)
        pts.push([(i + 0.15 + 0.7 * hv(i, j, 31)) * cs, (j + 0.15 + 0.7 * hv(i, j, 37)) * cs]);
    const cell = (x, y) => {
      const ci = Math.floor(x / cs),
        cj = Math.floor(y / cs);
      let f1 = 1e9,
        f2 = 1e9;
      for (let dj = -1; dj <= 1; dj++)
        for (let di = -1; di <= 1; di++) {
          const ii = ci + di,
            jj = cj + dj,
            pt = pts[(((jj % P8) + P8) % P8) * P8 + (((ii % P8) + P8) % P8)],
            px = pt[0] + Math.floor(ii / P8) * n,
            py = pt[1] + Math.floor(jj / P8) * n,
            dd = Math.hypot(x - px, y - py);
          if (dd < f1) {
            f2 = f1;
            f1 = dd;
          } else if (dd < f2) f2 = dd;
        }
      /* měkké propady (nulový sklon na hranici buněk) a zaoblený vršek */
      const e = Math.max(0, Math.min(1, ((f2 - f1) / (f2 + f1)) * 2.2));
      return e * e * (3 - 2 * e);
    };
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const k = (y * n + x) * 4,
          /* kupa zkroucená šumem, aby buňky nebyly mnohoúhelníky */
          wx = x + (fb(x, y, 4, 3, 41, false) - 0.5) * cs * 0.9,
          wy = y + (fb(x, y, 4, 3, 43, false) - 0.5) * cs * 0.9,
          c = 0.72 * cell(((wx % n) + n) % n, ((wy % n) + n) % n) + 0.28 * fb(x, y, 16, 3, 1, false);
        d[k] = Math.max(0, Math.min(255, c * 255));
        d[k + 1] = fb(x, y, 2, 4, 9, false) * 255;
        d[k + 2] = fb(x, y, 2, 4, 13, false) * 255;
        d[k + 3] = Math.max(0, Math.min(255, (fb(x, y, 32, 3, 21, true) - 0.5) * 2.2 * 255 + 128));
      }
    const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.needsUpdate = true;
    return (deckTex = t);
  }
  function deckSetup(b, q, deck) {
    deckOn = !!deck;
    if (!deck) return;
    const id = b.id,
      p = DECKW[id] || DECKW.jupiter,
      u = p.u(Math.abs(q.lat)),
      L = p.L;
    U.tDeck.value = deckNoise();
    U.uWind.value.set(u, 0);
    U.uDeckL.value = L;
    U.uDeckC.value = p.C;
    U.uDeckA.value = p.A;
    /* perioda prolínání: posun za půl periody ~ třetina oka */
    const sp = Math.max(5, Math.abs(u));
    U.uDeckTp.value = Math.max(20, Math.min(400, (0.6 * L) / sp));
    /* čas se přetočí, až vítr posune vzor o celé dlaždice (64 × L) – bez skoku; perioda prolínání se vejde celá */
    const Tw = (64 * L) / sp;
    deckWrap = Math.max(U.uDeckTp.value, Math.round(Tw / U.uDeckTp.value) * U.uDeckTp.value);
    U.uWind.value.x = Math.sign(u || 1) * ((64 * L) / deckWrap);
  }
  /* --- obloha a složení --- */
  const tri = new THREE.BufferGeometry();
  tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const orth = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const v3 = () => ({ value: new THREE.Vector3() });
  /* tabulka Ψ jako textura (log₂ v poloviční přesnosti, lineární prolnutí) */
  const psiTexs = {};
  function psiTex(id) {
    if (psiTexs[id]) return psiTexs[id];
    const d = psiData(id),
      p = new Uint16Array(PSI.NH * PSI.NE * 4);
    for (let i = 0; i < PSI.NH * PSI.NE; i++)
      for (let k = 0; k < 3; k++) p[i * 4 + k] = THREE.DataUtils.toHalfFloat(d[i * 3 + k]);
    const t = new THREE.DataTexture(p, PSI.NE, PSI.NH, THREE.RGBAFormat, THREE.HalfFloatType);
    t.minFilter = t.magFilter = THREE.LinearFilter;
    t.needsUpdate = true;
    return (psiTexs[id] = t);
  }
  const skyMat = new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3,
    vertexShader: VS,
    fragmentShader: SKY_FS,
    uniforms: {
      uRt: v3(),
      uUp: v3(),
      uFw: v3(),
      uS: v3(),
      uBR: v3(),
      uBM: v3(),
      uAM: v3(),
      uOZ: v3(),
      uVr: { value: 0 },
      uDif: { value: 0 },
      uPsi: { value: 0 },
      tPsi: { value: null },
      uAB: v3(),
      uG: v3(),
      uOcC: v3(),
      uTan: { value: new THREE.Vector2(1, 1) },
      uPR: { value: 6371 },
      uTop: { value: 100 },
      uH0: { value: 0.002 },
      uHR: { value: 8 },
      uHM: { value: 1.2 },
      uMode: { value: 0 },
      uOcGlow: { value: 0 },
      uPre: { value: 1 },
    },
    depthTest: false,
    depthWrite: false,
  });
  /* 3.3: tatáž obloha rozvinutá na celou polokouli (odraz ve vodě) a voda sama */
  const kupMat = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: VS,
      fragmentShader: SKY_FS,
      defines: { KUPOLE: 1 },
      uniforms: skyMat.uniforms,
      depthTest: false,
      depthWrite: false,
    }),
    kupScene = new THREE.Scene(),
    voda = createVoda({ renderer, tri, orth });
  {
    const mk = new THREE.Mesh(tri, kupMat);
    mk.frustumCulled = false;
    kupScene.add(mk);
  }
  /* 3.2: oblačná moře obrů (render/oblaka.js) – směry kamery a Slunce sdílí s oblohou */
  const mraky = createOblaka({ renderer, U, sky: skyMat.uniforms, tri, wake: () => S.wake && S.wake() });
  const compMat = new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3,
    vertexShader: VS,
    fragmentShader: COMP_FS,
    uniforms: {
      ...TON,
      tScene: { value: null },
      tL: { value: null },
      tT: { value: null },
      uRt: skyMat.uniforms.uRt,
      uUp: skyMat.uniforms.uUp,
      uFw: skyMat.uniforms.uFw,
      uTan: skyMat.uniforms.uTan,
      uMs: v3(),
      uExp: { value: 1 },
      uRefK: { value: 0 },
      uMask: { value: 1 },
      uOpq: { value: 0 },
      uSat: { value: 1 },
      uAur: { value: new THREE.Vector4(1, 1, 1, 0) },
      uSunB: { value: 0 },
      uSunR: { value: 0.0047 },
      uFov: { value: 68 },
      uMo: { value: new THREE.Vector3(0, 0, 1) },
      uMoR: { value: 0 },
      uMoC: { value: new THREE.Vector3() },
      uMoA: { value: 0.7 },
      uNG: { value: new THREE.Vector3() },
      uS: skyMat.uniforms.uS,
      ...prstenceUniformy(),
    },
    depthTest: false,
    depthWrite: false,
  });
  const glareMat = new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3,
    vertexShader: VS,
    fragmentShader: GLARE_FS,
    uniforms: {
      uRt: v3(),
      uUp: v3(),
      uFw: v3(),
      uS0: v3(),
      uS1: v3(),
      uC0: v3(),
      uC1: v3(),
      uTan: { value: new THREE.Vector2(1, 1) },
      uR0: { value: 0.005 },
      uR1: { value: 0.005 },
      uCore: { value: 1 },
      uCoreS: { value: 1 },
    },
    depthTest: false,
    depthWrite: false,
    transparent: true,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneMinusDstColorFactor,
    blendDst: THREE.OneFactor,
  });
  const glareScene = new THREE.Scene();
  {
    const mg = new THREE.Mesh(tri, glareMat);
    mg.frustumCulled = false;
    glareScene.add(mg);
  }
  let glareOn = false;
  /* 3.0b: hloubka ostrosti (cíl krajiny, průchod rozostření, ohnisko z paprsku do terénu) */
  let dofF = 40,
    dofT = 0;
  /* 3.3: dokončení obrazu (zastínění koutů, mlha, bloom, ostrost, tónová křivka) */
  const obraz = createObraz(renderer);
  const dofCol = new THREE.Color(),
    dofP = new THREE.Vector3(),
    dofD = new THREE.Vector3();
  /* ohnisko: vzdálenost, kde paprsek ze středu pohledu narazí na terén (krok roste), vyhlazená v čase */
  function dofFocus() {
    dofP.setFromMatrixPosition(terCam.matrixWorld);
    dofD.set(0, 0, -1).transformDirection(terCam.matrixWorld);
    let t = 0.4,
      hit = 2000;
    for (let k = 0; k < 90 && t < 2000; k++) {
      const x = dofP.x + dofD.x * t,
        y = dofP.y + dofD.y * t,
        z = dofP.z + dofD.z * t,
        gy = ter.vrchY(x - ter.cx, z + ter.cy),
        g = gy < -1e8 ? ter.yAt(x, z) : gy;
      if (y <= g) {
        hit = t;
        break;
      }
      t *= 1.09;
    }
    const now = performance.now(),
      dt = dofT ? Math.min(0.5, (now - dofT) / 1000) : 1;
    dofT = now;
    dofF += (Math.min(hit, 2000) - dofF) * Math.min(1, dt * 4);
    return dofF;
  }
  const dofO = { uF: 0, uDn: 0, uKn: 0, uKf: 0, uDf: 0, uMx: 0 };
  function dofSet(h) {
    const F = dofFocus(),
      sc = h / 720,
      fv = V && V.fov ? V.fov : 68,
      /* dalekohled (úzké zorné pole) bez rozostření */
      on = S.dof === false ? 0 : Math.max(0, Math.min(1, (fv - 30) / 15));
    dofO.uF = F;
    /* blízké popředí: rozostřené jen to, co je mnohem blíž než ohnisko (u nohou při pohledu do dálky), do 7 m */
    /* 3.2: na Měsíci a jinde bez vzduchu ostré už od 2,6 m (Hasselblad z Apolla se zacloněným širokým objektivem) */
    const bv = U.uReg.value > 0;
    dofO.uDn = bv ? Math.min(0.35 * F, 2.6) : Math.min(0.5 * F, 4.5);
    dofO.uKn = 1.6 * sc * on; /* 3.3: půda u nohou má kresbu a reliéf, rozostření jen naznačit */
    dofO.uKf = (F < 6 ? 3 : 1.4) * sc * on;
    dofO.uDf = Math.max(600, 60 * F);
    dofO.uMx = 9 * sc;
    stat.dofF = Math.round(F * 10) / 10;
    return dofO;
  }
  const skyScene = new THREE.Scene(),
    compScene = new THREE.Scene();
  const m1 = new THREE.Mesh(tri, skyMat),
    m2 = new THREE.Mesh(tri, compMat);
  m1.frustumCulled = m2.frustumCulled = false;
  skyScene.add(m1);
  compScene.add(m2);
  /* --- krajina: kamera, světla --- */
  const terCam = new THREE.PerspectiveCamera(60, 1, 0.05, 4e5);
  terCam.matrixAutoUpdate = false;
  const sunL = new THREE.DirectionalLight(0xffffff, 1),
    psL = new THREE.DirectionalLight(0xffffff, 0),
    hemL = new THREE.HemisphereLight(0xffffff, 0x000000, 1);
  sunL.castShadow = true;
  sunL.shadow.mapSize.set(2048, 2048);
  sunL.shadow.bias = 0; /* 3.3: posun řeší shader (povrchy.js); −0,0004 znamenalo 1,2 m, takže nízké kameny stín vůbec neměly */
  sunL.shadow.normalBias = 0.1;
  /* 3.3: nosič druhé, jemné mapy stínů kolem chodce (30 × 30 m, dílek 1,5 cm); sám nesvítí */
  const nearL = new THREE.DirectionalLight(0x000000, 0);
  nearL.castShadow = true;
  nearL.shadow.mapSize.set(2048, 2048);
  nearL.shadow.normalBias = 0.01;
  nearL.shadow.camera.left = nearL.shadow.camera.bottom = -15;
  nearL.shadow.camera.right = nearL.shadow.camera.top = 15;
  nearL.shadow.camera.near = 1;
  nearL.shadow.camera.far = 3000;
  PO.uSt.value.z = 1 / 30;
  /* --- mapy těles pro barvu půdy --- */
  function loadMap(id) {
    if (mapCache.has(id)) return mapCache.get(id);
    const pr = new Promise((res) => {
      const im = new Image();
      im.onload = () => {
        try {
          const c = document.createElement('canvas');
          c.width = im.naturalWidth;
          c.height = im.naturalHeight;
          const g = c.getContext('2d', { willReadFrequently: true });
          g.drawImage(im, 0, 0);
          const d = g.getImageData(0, 0, c.width, c.height).data;
          /* průměrná lineární jasnost mapy (kvůli převodu na skutečné albedo půdy) */
          let sm = 0,
            n = 0;
          for (let y = 0; y < c.height; y += Math.max(1, c.height >> 6))
            for (let x = 0; x < c.width; x += Math.max(1, c.width >> 7)) {
              const k = (y * c.width + x) * 4;
              sm += 0.2126 * lin(d[k] / 255) + 0.7152 * lin(d[k + 1] / 255) + 0.0722 * lin(d[k + 2] / 255);
              n++;
            }
          const m = { w: c.width, h: c.height, d, mean: sm / n };
          pr.map = m;
          res(m);
        } catch (e) {
          /* soubor z file:// bez vložených dat: obrázek nejde číst, barva půdy zůstane z katalogu */
          res(null);
        }
      };
      im.onerror = () => res(null);
      /* podrobnější mapa (maps/hi), kde je a kde to paměť unese (ne telefon) */
      const hi = (HI_IDS.includes ? HI_IDS.includes(id) : HI_IDS[id]) && !document.body.classList.contains('mob');
      im.src = AS((hi ? 'maps/hi/' : 'maps/') + id + '.webp');
    });
    mapCache.set(id, pr);
    return pr;
  }
  /* výškové mapy (Měsíc LOLA, Mars MOLA): celé těleso 4 body na stupeň + výřezy 16 bodů na stupeň kolem známých míst */
  const demCache = new Map();
  const readPx = (src) =>
    new Promise((res) => {
      fetch(AS(src))
        .then((r) => r.blob())
        .then((b) => createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }))
        .then((bm) => {
          const c = document.createElement('canvas');
          c.width = bm.width;
          c.height = bm.height;
          const g = c.getContext('2d', { willReadFrequently: true });
          g.drawImage(bm, 0, 0);
          const d = g.getImageData(0, 0, c.width, c.height).data,
            h = new Float32Array(c.width * c.height);
          for (let k = 0; k < h.length; k++) h[k] = d[k * 4] * 256 + d[k * 4 + 1];
          res({ w: c.width, h: c.height, v: h });
        })
        .catch(() => res(null));
    });
  function loadDem(id) {
    if (!DEM[id]) return Promise.resolve(null);
    if (demCache.has(id)) return demCache.get(id);
    const I = DEM[id],
      pr = Promise.all([readPx('maps/dem/' + id + '.webp'), readPx('maps/dem/' + id + '_mista.webp')]).then(
        ([g, t]) => {
          if (!g) return null;
          const bil = (img, ox, oy, fx, fy, wrapW) => {
            const x0 = Math.floor(fx),
              y0 = Math.floor(fy),
              tx = fx - x0,
              ty = fy - y0,
              X = (x) => (wrapW ? ((x % wrapW) + wrapW) % wrapW : Math.max(0, Math.min(img.w - 1, x))),
              Y = (y) => Math.max(0, Math.min(img.h - 1, y)),
              v = (x, y) => img.v[(oy + Y(y)) * img.w + ox + X(x)];
            return (
              (v(x0, y0) * (1 - tx) + v(x0 + 1, y0) * tx) * (1 - ty) +
              (v(x0, y0 + 1) * (1 - tx) + v(x0 + 1, y0 + 1) * tx) * ty
            );
          };
          const glob = { w: g.w, h: g.h, v: g.v };
          const m = {
            /* výška (m) v šířce a délce (radiány) */
            at(la, lo) {
              const laD = la / DEG,
                loD = (((lo / DEG) % 360) + 360) % 360;
              let hg = bil(glob, 0, 0, loD * I.ppd - 0.5, (90 - laD) * I.ppd - 0.5, g.w);
              if (t)
                for (const tl of I.tiles) {
                  const fy = (90 - laD) * I.mppd - 0.5 - tl.r0,
                    fx = ((((loD * I.mppd - 0.5 - tl.c0) % 5760) + 5760) % 5760) % 5760;
                  if (fx < 0 || fy < 0 || fx > I.T - 1.001 || fy > I.T - 1.001) continue;
                  const e = Math.min(fx, fy, I.T - 1 - fx, I.T - 1 - fy),
                    w = Math.min(1, e / 10);
                  const ht = (() => {
                    const x0 = Math.floor(fx),
                      y0 = Math.floor(fy),
                      tx = fx - x0,
                      ty = fy - y0,
                      v = (x, y) => t.v[(tl.y + y) * t.w + tl.x + x];
                    return (
                      (v(x0, y0) * (1 - tx) + v(x0 + 1, y0) * tx) * (1 - ty) +
                      (v(x0, y0 + 1) * (1 - tx) + v(x0 + 1, y0 + 1) * tx) * ty
                    );
                  })();
                  hg = hg * (1 - w) + ht * w;
                  m.fine = Math.max(m.fine || 0, w);
                  break;
                }
              return hg + I.h0;
            },
            res: 0,
          };
          pr.dem = m;
          return m;
        }
      );
    demCache.set(id, pr);
    return pr;
  }
  const demNow = (id) => {
    const p = demCache.get(id);
    return p && p.dem ? p.dem : null;
  };
  const mapNow = (id) => {
    const p = mapCache.get(id);
    return p && p.map ? p.map : null;
  };
  /* 3.3: kde na Zemi stát, podle skutečného pobřeží: kdo míří do vody do 25 km od břehu nebo na souš do 2,5 km od ní (mimo město),
     přistane na pláži; na širém moři na skalisku. Vrací { lat, lon, msg, breh | ostrov } nebo null (přesně tam, kam míří). */
  function adjust(i, lat, lon, utes) {
    if (B[i].id !== 'earth' || !pobreziJe()) return null;
    if (utes) {
      const u = najdiBreh(lat, lon, 25);
      return u && { lat: u.lat, lon: u.lon, utes, breh: 1 };
    }
    const led = ledMista({ lat, lon }),
      d = vzdBrehu(lat * DEG, lon * DEG),
      cs = (km) => km.toLocaleString('cs-CZ', { maximumFractionDigits: km < 10 ? 1 : 0 });
    if (d > 2500 || (d > 0 && zastavenost(lat, lon) > 0.3) || (led && d < 0)) return null; /* na ledu se stojí */
    const n = najdiBreh(lat, lon, 25),
      jez = druhVody(lat * DEG, lon * DEG) === 'jezero';
    if (n)
      return {
        lat: n.lat,
        lon: n.lon,
        breh: 1,
        msg:
          d > 0 || n.km < 1
            ? `🌊 Přistáváš na břehu ${jez ? 'jezera' : 'moře'}.`
            : `🌊 Tady by sis stoupl do vody – přistáváš na nejbližším břehu ${jez ? 'jezera' : 'moře'}, asi ${cs(n.km)} km odtud.`,
      };
    if (d > 0) return null;
    const v = najdiBreh(lat, lon, 1600);
    return {
      lat,
      lon,
      ostrov: 1,
      msg: `🌊 Uprostřed ${jez ? 'jezera' : 'moře'}: stojíš na malém skalisku nad hladinou.${v ? ` Nejbližší pevnina je asi ${cs(Math.round(v.km))} km odtud.` : ''}`,
    };
  }
  /* zástavba v místě; u vody se bere kus ve vnitrozemí (bod mapy světel tam zčásti leží v tmavém moři) */
  const urbMista = (q) => {
    const u = zastavenost(q.lat, q.lon),
      s =
        pobreziJe() && Math.abs(vzdBrehu(q.lat * DEG, q.lon * DEG)) < 260 ? smerBrehu(q.lat * DEG, q.lon * DEG) : null;
    return Math.max(
      0,
      s ? Math.max(u, zastavenost(q.lat + (s[1] * 4) / 111, q.lon + (s[0] * 4) / 111 / Math.cos(q.lat * DEG))) : u
    );
  };
  /* směr od břehu do vnitrozemí [východ, sever] a směr k vodě v místě těsně u břehu (azimut, rad; jinde null) */
  const smerBrehu = (la, lo) => dovnitr(la, lo, 1.2) || dovnitr(la, lo, 4);
  function kVode(i, lat, lon) {
    if (B[i].id !== 'earth' || !pobreziJe() || Math.abs(vzdBrehu(lat * DEG, lon * DEG)) >= 260) return null;
    const s = smerBrehu(lat * DEG, lon * DEG);
    return s ? Math.atan2(-s[0], -s[1]) : null;
  }
  /* břeh kolem místa přistání (breh.js); místo, které někdo zadal přímo do vody nebo těsně k ní, se chová jako pláž nebo skalisko */
  const brehy = new Map();
  const ledMista = (q) =>
    pobreziJe() &&
    zamrzla(
      q.lat,
      ((((q.lon + 180) % 360) + 360) % 360) - 180,
      kgAt(q.lat, q.lon),
      druhVody(q.lat * DEG, q.lon * DEG) === 'jezero',
      denRoku(S.jd, q.lat)
    );
  function brehMista(q, seed, kg) {
    const led = ledMista(q),
      kl = `${q.lat.toFixed(5)}|${q.lon.toFixed(5)}|${kg}|${q.utes || 0}|${pobreziJe() ? 1 : 0}|${led ? 1 : 0}`;
    if (brehy.has(kl)) return brehy.get(kl);
    const la = q.lat * DEG,
      lo = q.lon * DEG;
    let o;
    if (!pobreziJe()) {
      /* bez dat o pobřeží (chyba načtení): voda podle barvy mapy, břeh bez pláže */
      const m = mapNow('earth'),
        more = (a, c) => {
          if (!m) return false;
          const x = Math.floor((((c / (2 * Math.PI) + 0.5) % 1) + 1) * m.w) % m.w,
            y = Math.max(0, Math.min(m.h - 1, Math.floor((0.5 - a / Math.PI) * m.h))),
            k = (y * m.w + x) * 4;
          return biome(m.d[k], m.d[k + 1], m.d[k + 2]) === 'more';
        };
      o = { vzd: (a, c) => (more(a, c) ? -4000 : 4000), smer: null, clen: 0, jezero: false, ostrov: more(la, lo) };
    } else {
      const d = vzdBrehu(la, lo),
        ok = okoliBrehu(q.lat, q.lon),
        blizko = Math.abs(d) < 260;
      o = {
        vzd: vzdBrehu,
        smer: smerBrehu(la, lo),
        clen: ok.clenitost,
        jezero: druhVody(la, lo) === 'jezero',
        plaz: blizko && !q.utes,
        ostrov: !blizko && d < 0 && !led,
        led,
        utes: blizko ? q.utes || 0 : 0,
      };
    }
    const b = createBreh({ ...o, lat: q.lat, lon: q.lon, seed, kg });
    b.dovnitr = pobreziJe() ? dovnitr : () => null;
    if (brehy.size > 6) brehy.clear();
    brehy.set(kl, b);
    return b;
  }
  /* --- stavba krajiny pro místo --- */
  function modeOf(b, q) {
    if (OVERCAST[b.id]) return q.air ? 'zatazeno' : 'nad';
    if (ATM[b.id] && q.air) return 'jasno';
    return 'bez';
  }
  function dispose() {
    hProf = null;
    job = null;
    nearR = null;
    mobiliar = null;
    blizke = null;
    trava.nova(null);
    if (!terScene) return;
    terScene.remove(mraky.mesh);
    terScene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
    });
    terScene = null;
    ter = null;
    vodaM = podM = null;
  }
  /* průměrná barva mapy kolem místa (5 × 5 bodů), 0–255 */
  const barvaMapy = (m, lat, lon) => {
    if (!m) return null;
    const x0 = Math.floor(((((lon / 360 + 0.5) % 1) + 1) % 1) * m.w),
      y0 = Math.floor((0.5 - lat / 180) * m.h),
      s = [0, 0, 0];
    for (let j = -2; j <= 2; j++)
      for (let i = -2; i <= 2; i++) {
        const k = (Math.max(0, Math.min(m.h - 1, y0 + j)) * m.w + ((((x0 + i) % m.w) + m.w) % m.w)) * 4;
        for (let c = 0; c < 3; c++) s[c] += m.d[k + c] / 25;
      }
    return s;
  };
  /* méně domů, stromů a menší dlaždice: telefon a úsporná kvalita */
  const uspora = () => document.body.classList.contains('mob') || S.quality < 1;
  function build(q) {
    const b = B[q.i],
      md = modeOf(b, q),
      k = `${q.i}|${q.lat.toFixed(5)}|${q.lon.toFixed(5)}|${md === 'nad' ? 'nad' : 'pod'}|${mapNow(b.id) ? 1 : 0}|${demNow(b.id) ? 1 : 0}${b.id === 'earth' ? '|' + obdobi(q.lat, S.jd) + (kgAt(0, 0) >= 0 ? 'k' : '') + (zastavenost(0, 0) >= 0 ? 'z' : '') + (dunyJsou() ? 'd' : '') + (pobreziJe() ? 'b' : '') + (ledMista(q) ? 'l' : '') + (q.utes || '') + (q.stan ? q.stan.map((v) => v.toFixed(0)) : '') : ''}${q.snih !== undefined ? '|s' + q.snih : ''}`;
    if (k === key && terScene) return;
    key = k;
    dispose();
    /* jas mapy v místě (Titan: tmavé = duny) */
    let ml;
    const mp = mapNow(b.id);
    if (mp) {
      const x = Math.floor(((((q.lon / 360 + 0.5) % 1) + 1) % 1) * mp.w),
        y = Math.max(0, Math.min(mp.h - 1, Math.floor((0.5 - q.lat / 180) * mp.h))),
        k = (y * mp.w + x) * 4;
      ml = (0.2126 * mp.d[k] + 0.7152 * mp.d[k + 1] + 0.0722 * mp.d[k + 2]) / 255;
    }
    const T = md === 'nad' ? KR.mraky : krajinaMista(b, q.lat, ml),
      seed = seedOf(b.id, q.lat, q.lon),
      map = md === 'nad' ? null : mapNow(b.id);
    const col = md === 'nad' ? (b.id === 'venus' ? [0.95, 0.88, 0.7] : [0.75, 0.5, 0.25]) : b.col;
    /* albedo půdy: barvy mapy přepočtené tak, aby průměr odpovídal albedu tělesa z katalogu (mapy jsou kvůli vzhledu
       zesvětlené); Země vlastní (albedo planety zahrnuje oblaka), obři a oblaka beze změny */
    const alb =
      b.id === 'earth'
        ? 1.15
        : md === 'nad' || OBRI.has(b.id) || !map
          ? 1
          : Math.max(0.25, Math.min(3, (b.albedo || 0.15) / map.mean));
    const gcol =
      md === 'nad' ? null : b.id === 'venus' ? [0.14, 0.12, 0.1] : b.id === 'titan' ? [0.26, 0.2, 0.13] : null;
    const dem = md === 'nad' ? null : demNow(b.id);
    if (dem) {
      /* rozlišení výškové mapy v místě: výřez kolem známého místa, jinak celé těleso */
      dem.fine = 0;
      dem.at(q.lat * DEG, q.lon * DEG);
      dem.res = (((Math.PI * b.R * 1000) / 180) * 1) / (dem.fine > 0.5 ? DEM[b.id].mppd : DEM[b.id].ppd);
    }
    /* 2.3: výška místa nad okolím z výškové mapy (Olympus Mons asi 21 km nad Tharsis): obzor je dál a níž, terén se staví až
       k němu, a vzduch nad pozorovatelem je řidší (obloha tmavší, opar slabší) */
    rFar = 0;
    hObs = 0.002;
    let relH = 0;
    if (dem) {
      const hs = dem.at(q.lat * DEG, q.lon * DEG),
        Rk = b.R;
      let lo = 0,
        n = 0;
      for (let a = 0; a < 16; a++) {
        const d = 320 / Rk,
          la = Math.asin(
            Math.sin(q.lat * DEG) * Math.cos(d) + Math.cos(q.lat * DEG) * Math.sin(d) * Math.cos((a * Math.PI) / 8)
          ),
          lo2 =
            q.lon * DEG +
            Math.atan2(
              Math.sin((a * Math.PI) / 8) * Math.sin(d) * Math.cos(q.lat * DEG),
              Math.cos(d) - Math.sin(q.lat * DEG) * Math.sin(la)
            );
        lo += dem.at(la, lo2);
        n++;
      }
      const rel = hs - lo / n;
      if (rel > 2000) rFar = Math.min(700000, 1.15 * Math.sqrt(2 * Rk * 1000 * rel));
      if (ATM[b.id]) hObs = Math.max(0.002, hs / 1000);
      relH = Math.round(rel);
    }
    /* 2.4: při sestupu z výšky (prechod.js) sahá terén až k obzoru z výšky předání, jinak by z 25 km byl vidět okraj mřížky */
    if (q.desc && q.desc.hS) rFar = Math.max(rFar, Math.min(700000, 1.15 * Math.sqrt(2 * b.R * 1e6 * q.desc.hS)));
    const o = {
      T,
      R: b.R,
      rFar,
      seed,
      map,
      lat: q.lat,
      lon: q.lon,
      col,
      id: b.id,
      alb,
      ground: gcol,
      dem,
      lite: uspora(),
      /* 3.0b: sníh v zimě podle podnebí (Köppen) */
      snih:
        b.id !== 'earth'
          ? 0
          : q.snih !== undefined
            ? q.snih
            : snih(kgAt(q.lat, q.lon), q.lat, S.jd) /* 3.1: i zadaný příběhem */,
    };
    /* 3.0b: podnebí místa (Köppen) už pro terén: duny jen v pravé poušti (BWh, BWk), barva trávy podle podnebí a období */
    if (b.id === 'earth') {
      o.kg = kgAt(q.lat, q.lon);
      o.erg = ergV(q.lat, q.lon, o.kg, barvaMapy(map, q.lat, q.lon));
      o.trava = travaBarva(o.kg, q.lat, S.jd);
      o.zima = obdobi(q.lat, S.jd) === 2;
      o.breh = brehMista(q, seed, o.kg);
    }
    /* 3.0b: město (podle nočních světel) – v něm šedá dlažba a asfalt místo louky */
    o.stan = q.stan || [0, 0];
    o.mesto = b.id === 'earth' ? mestoKruh(seed, urbMista(q), o.stan, o.breh) : null;
    const t0 = performance.now();
    ter = buildTeren(o);
    ter.ls = T.ls || 0;
    /* 3.2: krajina přestavěná pod nohama (dočetla se výšková mapa): oči se přesunou na nový terén hned, ne až za čtvrt vteřiny –
       do té doby byla kamera pod zemí a kameny létaly nad obzorem */
    if (q.walk && !q.desc && !ter.deck) {
      const y = ter.gridY(q.walk.x - ter.cx, q.walk.z + ter.cy),
        g = y < -1e8 ? ter.yAt(q.walk.x, q.walk.z) : y;
      q.walk.eye += g - q.walk.ground;
      q.walk.ground = g;
      q.walk.nova = g;
    }
    /* 2.3: profil obzoru (hvězdy a značky za terénem se nekreslí) */
    hProf = ter.horizon(0, 0, eyeOf(q));
    const mat = patch(new THREE.MeshLambertMaterial({ vertexColors: true }), true, true, ter.deck, b.id === 'earth');
    deckSetup(b, q, ter.deck);
    const ground = new THREE.Mesh(ter.geo, mat);
    ground.receiveShadow = true;
    ground.castShadow = false;
    ground.frustumCulled = false;
    groundMesh = ground;
    lastO = o;
    shKey = null;
    terScene = new THREE.Scene();
    terScene.add(ground, sunL, sunL.target, nearL, nearL.target, psL, psL.target, hemL);
    vodaM = podM = null;
    hladina();
    trava.nova(terScene);
    /* 3.2: obři a pohled nad oblaky: panoráma oblačného moře; než se načte, zastoupí ho zvlněná mřížka */
    if (ter.deck && mraky.umi(b.id)) terScene.add(mraky.mesh);
    /* kameny: barva podle půdy v místě (tmavší, méně prachu); stromy jen na Zemi */
    const c0 = [ter.geo.attributes.color.getX(0), ter.geo.attributes.color.getY(0), ter.geo.attributes.color.getZ(0)];
    /* kameny: na Marsu tmavý čedič s prachem, jinde podle půdy */
    o.rockCol =
      T.typ === 'venuse'
        ? [0.06, 0.05, 0.045]
        : T.typ === 'mars'
          ? [c0[0] * 0.55, c0[1] * 0.55, c0[2] * 0.62]
          : T.typ === 'titan'
            ? [0.5, 0.45, 0.4] /* ledové oblázky jsou světlejší než půda */
            : T.typ === 'led'
              ? c0.map((v) => v * 0.92) /* kry ledu, ne tmavé kameny */
              : b.id === 'earth'
                ? [0.11, 0.075, 0.05] /* pouštní kámen s pouštním lakem (tmavě hnědý) */
                : c0.map((v) => v * 0.8);
    /* 3.0b: světlejší zaprášené nebo světlé kameny (směs s tmavými podle náhody) */
    o.rockLight =
      T.typ === 'venuse'
        ? [0.12, 0.1, 0.08]
        : T.typ === 'mars'
          ? [c0[0] * 1.08, c0[1] * 1.0, c0[2] * 0.95]
          : T.typ === 'titan'
            ? [0.62, 0.56, 0.5]
            : b.id === 'earth'
              ? [c0[0] * 0.82, c0[1] * 0.78, c0[2] * 0.74] /* pískovec v barvě písku */
              : c0.map((v) => v * 1.12);
    /* 3.3: na břehu jsou kameny z téže skály, zčásti ohlazené vlnami */
    if (naBrehu(o)) {
      o.rockCol = o.breh.M.skala.map((v) => v * 0.8);
      o.rockLight = o.breh.M.skala.map((v, k) => v * 0.9 + o.breh.M.pisek[k] * 0.35);
    }
    /* 3.0b: stromy z atlasu (EZ-Tree) podle šířky, krajiny a ročního období; bez atlasu (chyba načtení) staré kužely */
    o.jd = S.jd;
    o.pust = ter.kindAt(0, 0) === 3;
    o.kg = b.id === 'earth' ? kgAt(q.lat, q.lon) : -1;
    /* 3.0b: vesnice a města podle nočních světel; stromy pak mimo zástavbu */
    o.urb = b.id === 'earth' ? urbMista(q) : 0;
    const bud = b.id === 'earth' ? buildBudovy(o, ter) : ZADNE;
    o.nechat = bud.nechat;
    o.aleje = bud.aleje;
    /* 3.2: ulice a silnice na zemi ve stejné síti, fasády z atlasu, chodec neprojde zdí */
    nastavUlice(bud);
    budNaraz = bud.zed;
    budObzor = bud.obzor;
    hBud.fill(-2);
    hbx = 1e9;
    if (bud.n) nactiFasady(o.lite, () => S.wake && S.wake());
    const rocks = buildRocks(o, ter);
    let trees = b.id === 'earth' ? buildStromy(o, ter, fbm, () => S.wake && S.wake()) : [];
    if (b.id === 'earth' && !trees.length && stromyTex().chyba) trees = buildTrees(o, ter);
    stromStat = trees[0] && trees[0].userData.stat;
    rockMeshes = rocks;
    budStat = bud.n ? { n: bud.n, bloky: bud.bloky, kusy: bud.kusy, urb: Math.round(o.urb * 100) / 100 } : null;
    const pridat = (m) => {
      patch(m.material, m.material.userData.kamen ? 2 : false);
      if (m.material.userData.strom) stromyPatch(m.material);
      if (m.material.userData.budova) budovyPatch(m.material);
      if (m.material.userData.mobiliar) mobiliarPatch(m.material);
      if (m.material.userData.strom3d) strom3dPatch(m.material);
      m.frustumCulled = false;
      terScene.add(m);
    };
    /* 3.2: auta, lavičky, koše a kašna; podrobné sítě aut se doplní po načtení, pokud mezitím krajina nezmizela */
    const kde = terScene,
      pozdeji = (m) => {
        if (terScene !== kde) return;
        pridat(m);
        renderer.shadowMap.needsUpdate = true;
        if (S.wake) S.wake();
      };
    mobiliar = bud.veci && buildMobiliar(bud.veci, o.lite, pozdeji);
    /* stromy u chodce jako skutečné sítě */
    blizke = trees[0] && trees[0].userData.blizke ? createBlizke(trees[0], pozdeji) : null;
    if (blizke) blizke.podle(...o.stan);
    for (const m of [...rocks, ...trees, ...bud.meshes, ...(mobiliar ? mobiliar.meshes : [])]) pridat(m);
    sunL.shadow.camera.left = sunL.shadow.camera.bottom = T.maly ? -40 : -110;
    sunL.shadow.camera.right = sunL.shadow.camera.top = T.maly ? 40 : 110;
    sunL.shadow.camera.near = 1;
    sunL.shadow.camera.far = 3000;
    sunL.shadow.camera.updateProjectionMatrix();
    PO.uSt.value.w = T.maly ? 1 / 80 : 1 / 220;
    nastavLatky(T.typ, naBrehu(o) ? o.breh.M.vrstva : undefined);
    nactiPovrchy(o.lite, () => S.wake && S.wake());
    visKey = null;
    U.uDet.value = fotoDet(T.typ) || pudaTex(T.typ) || detailTex(T.typ);
    U.uReg.value = silaPudy(T.typ);
    U.uDetK.value = T.typ === 'mraky' ? 0 : T.typ === 'mars' ? 0.7 : T.typ === 'venuse' ? 0.95 : 0.55;
    /* Mars: dlaždice z fotografie Curiosity má asi 2,5 m */
    U.uDetS.value = T.typ === 'zeme' ? 0.9 : T.typ === 'mars' ? 0.4 : silaPudy(T.typ) ? 0.36 : 0.45;
    U.uDetR.value = T.typ === 'mars' ? 0.9 : 1.6;
    stat = {
      typ: T.typ,
      kg: o.kg,
      erg: o.erg,
      wind: deckOn ? Math.round(U.uWind.value.x) : 0,
      ms: Math.round(performance.now() - t0),
      rocks: rocks.reduce((s, m) => s + m.count, 0),
      trees: trees.reduce((s, m) => s + m.count, 0),
      stromy: stromStat || null,
      budovy: budStat,
      map: !!map,
      rMax: ter.rMax,
    };
    stat.dem = dem ? Math.round(dem.res) : 0;
    stat.reg = U.uReg.value;
    stat.relH = relH;
    stat.hObs = hObs;
    if (!map && md !== 'nad')
      loadMap(b.id).then((m) => {
        if (m && S.surf && S.surf.i === q.i) S.wake();
      });
    if (!dem && DEM[b.id] && md !== 'nad')
      loadDem(b.id).then((m) => {
        if (m && S.surf && S.surf.i === q.i) S.wake();
      });
  }
  /* 3.3: vodní hladina nad mřížkou krajiny (voda.js); po přestavbě mřížky kolem chodce se vymění spolu s ní */
  let vodaM = null,
    podM = null,
    vodaMat = null,
    podMat = null;
  function hladina() {
    for (const m of [vodaM, podM])
      if (m) {
        terScene.remove(m);
        m.geometry.dispose();
      }
    vodaM = podM = null;
    if (!ter.voda) return;
    if (!vodaMat) {
      const latka = (blendSrc, blendDst, o, h) =>
        patch(
          new THREE.MeshLambertMaterial({
            transparent: true,
            blending: THREE.CustomBlending,
            blendSrc,
            blendDst,
            ...o,
          }),
          false,
          true,
          false,
          false,
          h
        );
      vodaMat = latka(THREE.OneFactor, THREE.OneMinusSrcAlphaFactor, {}, 1);
      /* podklad jen tam, kde pod hladinou nic nakresleného není */
      podMat = latka(THREE.OneMinusDstAlphaFactor, THREE.OneFactor, { depthWrite: false }, 2);
    }
    vodaM = new THREE.Mesh(ter.voda, vodaMat);
    vodaM.renderOrder = 5;
    if (ter.podklad) {
      podM = new THREE.Mesh(ter.podklad, podMat);
      podM.renderOrder = 4;
    }
    for (const m of [vodaM, podM])
      if (m) {
        m.frustumCulled = false;
        m.position.set(ter.cx, 0, -ter.cy);
        terScene.add(m);
      }
  }
  /* detail půdy u nohou: procedurální textura podle typu (zrnitost, oblázky, tráva) */
  const detCache = new Map();
  /* 3.0b: detail půdy Marsu z fotografie NASA/JPL-Caltech/MSSS (PIA25175, tools/maps/mars_detail.py); než se načte, šum */
  let marsFoto = null;
  function fotoDet(typ) {
    if (typ !== 'mars') return null;
    if (!marsFoto) {
      const f = (marsFoto = { ok: false });
      f.t = new THREE.TextureLoader().load(AS('krajina/mars_det.webp'), () => {
        f.ok = true;
        if (lastO && lastO.T.typ === 'mars') U.uDet.value = f.t;
        if (S.wake) S.wake();
      });
      f.t.wrapS = f.t.wrapT = THREE.RepeatWrapping;
      f.t.colorSpace = THREE.NoColorSpace;
      f.t.anisotropy = 4;
    }
    return marsFoto.ok ? marsFoto.t : null;
  }
  function detailTex(typ) {
    if (detCache.has(typ)) return detCache.get(typ);
    const n = 256,
      d = new Uint8Array(n * n * 4);
    let s = 12345;
    const rnd = () => ((s = (Math.imul(s, 1103515245) + 12345) | 0) >>> 0) / 4294967296;
    const f = new Float32Array(n * n).fill(0.5);
    /* skvrny různých velikostí (opakovatelné, dlaždice navazují) */
    const blob = (cx, cy, r, v, A = f, ostry = 0) => {
      const R = Math.ceil(r);
      for (let y = -R; y <= R; y++)
        for (let x = -R; x <= R; x++) {
          const q = (x * x + y * y) / (r * r);
          if (q > 1) continue;
          const k = ((cy + y + n) % n) * n + ((cx + x + n) % n);
          A[k] += v * (ostry ? 1 - q * q * q : 1 - q);
        }
    };
    const cnt = typ === 'zeme' ? 5000 : typ === 'titan' ? 900 : 2600;
    for (let k = 0; k < cnt; k++) {
      const r = typ === 'titan' ? 2 + rnd() * 6 : 0.8 + Math.pow(rnd(), 3) * 7;
      blob(Math.floor(rnd() * n), Math.floor(rnd() * n), r, (rnd() - 0.45) * (typ === 'zeme' ? 0.5 : 0.35));
    }
    if (typ === 'zeme')
      for (let k = 0; k < 9000; k++) {
        /* stébla: krátké svislé čárky */
        const x = Math.floor(rnd() * n),
          y = Math.floor(rnd() * n),
          l = 2 + Math.floor(rnd() * 5),
          v = (rnd() - 0.4) * 0.35;
        for (let j = 0; j < l; j++) f[((y + j) % n) * n + x] += v;
      }
    /* 3.0b: Země má ve dvou dalších kanálech písek s čeřinami (G, vlnky ~10 cm) a pouštní štěrk (B, kamínky 1–4 cm) */
    let fg = f,
      fb = f;
    if (typ === 'zeme') {
      fg = new Float32Array(n * n);
      fb = new Float32Array(n * n).fill(0.5);
      for (let y = 0; y < n; y++)
        for (let x = 0; x < n; x++) {
          const w = 0.9 * Math.sin((2 * Math.PI * 2 * y) / n) + 0.35 * Math.sin((2 * Math.PI * 5 * y) / n + 1.3),
            ph = (11 * x) / n + w * 0.5,
            r = ph - Math.floor(ph),
            /* čeřina: mírný návětrný svah, strmý závětrný */
            pr = r < 0.8 ? r / 0.8 : 1 - (r - 0.8) / 0.2;
          fg[y * n + x] = 0.42 + 0.16 * pr + (rnd() - 0.5) * 0.1;
        }
      for (let k = 0; k < 120; k++)
        blob(Math.floor(rnd() * n), Math.floor(rnd() * n), 1 + rnd() * 1.5, (rnd() - 0.5) * 0.5, fg, 1);
      for (let k = 0; k < 2600; k++)
        blob(Math.floor(rnd() * n), Math.floor(rnd() * n), 1.5 + Math.pow(rnd(), 2) * 3.5, (rnd() - 0.62) * 0.7, fb, 1);
      for (let k = 0; k < n * n; k++) fb[k] += (rnd() - 0.5) * 0.12;
    }
    for (let k = 0; k < n * n; k++) {
      const c = (a) => Math.max(0, Math.min(255, Math.round(a * 255)));
      d[k * 4] = c(f[k]);
      d[k * 4 + 1] = c(fg[k]);
      d[k * 4 + 2] = c(fb[k]);
      d[k * 4 + 3] = 255;
    }
    const t = new THREE.DataTexture(d, n, n);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.needsUpdate = true;
    detCache.set(typ, t);
    return t;
  }
  /* --- světlo: Slunce, obloha, planeta nad hlavou --- */
  const enu = (d, f, o) => {
    o[0] = d[0] * f.e[0] + d[1] * f.e[1] + d[2] * f.e[2];
    o[1] = d[0] * f.no[0] + d[1] * f.no[1] + d[2] * f.no[2];
    o[2] = d[0] * f.n[0] + d[1] * f.n[1] + d[2] * f.n[2];
    return o;
  };
  /* část kotouče Slunce zakrytá tělesem j (plocha 0–1) */
  function cover(j) {
    const C = S.camPos,
      sx = P[SUN * 3] - C[0],
      sy = P[SUN * 3 + 1] - C[1],
      sz = P[SUN * 3 + 2] - C[2],
      mx = P[j * 3] - C[0],
      my = P[j * 3 + 1] - C[1],
      mz = P[j * 3 + 2] - C[2],
      ds = Math.hypot(sx, sy, sz),
      dm = Math.hypot(mx, my, mz);
    if (dm > ds) return 0;
    const r1 = Math.asin(Math.min(1, RS / ds)),
      r2 = Math.asin(Math.min(1, B[j].R / dm)),
      d = Math.acos(Math.max(-1, Math.min(1, (sx * mx + sy * my + sz * mz) / (ds * dm))));
    if (d >= r1 + r2) return 0;
    if (d <= Math.abs(r2 - r1)) return r2 >= r1 ? 1 : (r2 * r2) / (r1 * r1);
    const a = Math.acos((d * d + r1 * r1 - r2 * r2) / (2 * d * r1)),
      bb = Math.acos((d * d + r2 * r2 - r1 * r1) / (2 * d * r2));
    return (r1 * r1 * (a - Math.sin(2 * a) / 2) + r2 * r2 * (bb - Math.sin(2 * bb) / 2)) / (Math.PI * r1 * r1);
  }
  /* tělesa, která mohou svítit (planeta nad měsícem, velké měsíce nad planetou) nebo zakrýt Slunce */
  function near(i) {
    const o = [];
    if (par[i] >= 0 && par[i] !== SUN) o.push(par[i]);
    [...kids[i]]
      .filter((j) => B[j].type === 'moon')
      .sort((a, b) => B[b].R - B[a].R)
      .slice(0, 4)
      .forEach((j) => o.push(j));
    if (par[i] >= 0 && par[i] !== SUN)
      [...kids[par[i]]]
        .filter((j) => j !== i && B[j].R > 400)
        .slice(0, 4)
        .forEach((j) => o.push(j));
    return o;
  }
  const sE = [0, 0, 0],
    pE = [0, 0, 0],
    tmp = [0, 0, 0];
  const rgM = new Array(9).fill(0);
  let rgE = 0,
    rgKey = null,
    rgPosl = null;
  let visKey = null,
    visT = 0,
    rockMeshes = [];
  const lsDir = new THREE.Vector3(),
    mvDir = new THREE.Vector3();
  /* stín terénu přepočítat, když se Slunce posune o víc než ~0,3° (nejvýš dvakrát za sekundu) */
  function sunShadow() {
    if (!ter || !ter.computeVis) return;
    const sl = [sE[0], sE[2], -sE[1]],
      now = performance.now();
    if (visKey && now - visT < 500) return;
    if (visKey && Math.hypot(sl[0] - visKey[0], sl[1] - visKey[1], sl[2] - visKey[2]) < 0.005) return;
    const t0 = performance.now();
    ter.computeVis(sl);
    shadeRocks();
    visKey = sl;
    visT = now;
    stat.visMs = Math.round(performance.now() - t0);
    {
      const va = ter.geo.attributes.vis.array;
      let sm = 0;
      for (let k = 0; k < va.length; k++) sm += svit(va[k]);
      stat.visMean = sm / va.length;
    }
  }
  /* kameny ve stínu terénu ztmavnout (mapa stínů pokrývá jen okolí 110 m a terén sám stín nevrhá) */
  function shadeRocks() {
    for (const m of rockMeshes) {
      const bs = m.userData.base,
        xz = m.userData.xz;
      if (!bs || !m.instanceColor) continue;
      const a = m.instanceColor.array;
      for (let k = 0; k < m.count; k++) {
        const w = 0.12 + 0.88 * ter.visAt(xz[k * 2] - ter.cx, xz[k * 2 + 1] + ter.cy);
        a[k * 3] = bs[k * 3] * w;
        a[k * 3 + 1] = bs[k * 3 + 1] * w;
        a[k * 3 + 2] = bs[k * 3 + 2] * w;
      }
      m.instanceColor.needsUpdate = true;
    }
    trava.stin(ter);
  }
  /* 3.2: výška obzoru v azimutu az (rad): terén a domy; bez krajiny null */
  function obzorV(az) {
    if (deckOn && mraky.hotovo()) return mraky.obzor(az, Math.atan2(sE[0], sE[1]));
    if (!hProf) return null;
    const a = ((((az * 180) / Math.PI) % 360) + 360) % 360,
      b = a * 2,
      k = Math.floor(b),
      t = b - k;
    return Math.max(hProf[Math.min(359, Math.floor(a))], hBud[k % 720] * (1 - t) + hBud[(k + 1) % 720] * t);
  }
  function obzorDomu() {
    if (!budObzor) return;
    const e = terCam.matrix.elements,
      t = performance.now();
    if (t - hbT < 90 || (Math.hypot(e[12] - hbx, e[14] - hbz) < 0.25 && Math.abs(e[13] - hby) < 0.15)) return;
    [hbx, hby, hbz, hbT] = [e[12], e[13], e[14], t];
    budObzor(hbx, hby, hbz, hBud);
  }
  /* 3.2: světlá půda (sníh, síra na Io, prach na Olympu) – oko i fotoaparát ubere, jinak by se slila do jedné bílé plochy */
  function svetlaZem() {
    if (!ter || !ter.geo || ter.deck) return 1;
    if (ter.alb === undefined) {
      const a = ter.geo.attributes.color.array,
        n = Math.floor((a.length / 3) * 0.7);
      let l = 0,
        m = 0;
      for (let k = 0; k < n; k += 41) {
        l += 0.2126 * a[k * 3] + 0.7152 * a[k * 3 + 1] + 0.0722 * a[k * 3 + 2];
        m++;
      }
      ter.alb = l / Math.max(1, m);
    }
    return ter.alb > 0.4 ? Math.pow(0.4 / ter.alb, 0.5) : 1;
  }
  /* 3.2: bez vzduchu se oko přizpůsobí tomu, kam se dívá: svah přivrácený k nízkému Slunci je i pětkrát jasnější než rovina
     (Tycho ráno byl jedna bílá plocha). Odhad jasu 30 míst terénu v záběru stejným vzorcem jako v shaderu (Lommel–Seeliger). */
  let svK = 1,
    svC = 1,
    svT = 0;
  function svetlySvah(q) {
    if (!ter || atm || oc || ter.deck || sE[2] <= 0.005) return (svK = svC = 1);
    const now = performance.now();
    if (now - svT > 160) {
      svT = now;
      const w = q.walk,
        wx = w ? w.x : 0,
        wz = w ? w.z : 0,
        g = (x, z) => {
          const y = ter.gridY(x - ter.cx, z + ter.cy);
          return y < -1e8 ? ter.yAt(x, z) : y;
        },
        ey = g(wx, wz) + eyeOf(q),
        ls = U.uLS.value,
        jas = [];
      for (const da of [-0.5, -0.25, 0, 0.25, 0.5])
        for (const r of [4, 9, 20, 45, 100, 220]) {
          const a = q.az + da,
            x = wx + r * Math.sin(a),
            z = wz - r * Math.cos(a),
            e = 0.8 + 0.06 * r,
            h = g(x, z),
            hx = (g(x + e, z) - g(x - e, z)) / (2 * e),
            hz = (g(x, z + e) - g(x, z - e)) / (2 * e),
            nl = Math.hypot(hx, 1, hz),
            mu0 = Math.max(0, (-hx * sE[0] + sE[2] + hz * sE[1]) / nl),
            vx = wx - x,
            vy = ey - h,
            vz = wz - z,
            mu = (-hx * vx + vy - hz * vz) / nl / Math.hypot(vx, vy, vz);
          if (mu > 0.01) jas.push(mu0 * (1 - ls + ls * Math.min(6, 2 / (mu0 + Math.max(0.03, mu) + 0.04))));
        }
      jas.sort((a, b) => b - a);
      const n = Math.ceil(jas.length / 2),
        L = n ? jas.slice(0, n).reduce((p, c) => p + c, 0) / n : 0,
        k = L / (3.4 * Math.max(0.04, sE[2]));
      svC = k > 1 ? Math.pow(k, -0.85) : 1;
    }
    if (Math.abs(svC - svK) > 0.004) {
      svK += (svC - svK) * 0.14;
      S.wake();
    } else svK = svC;
    return svK;
  }
  /* 2.4: oslnění – směry a síla zdrojů (Slunce, nejjasnější těleso) */
  const gB = [0, 0, 0];
  function glareSet(v, f, Edir, X, bestJ, Epl, Eall) {
    const gu = glareMat.uniforms,
      q = S.surf;
    enu([v.right.x, v.right.y, v.right.z], f, gB);
    gu.uRt.value.set(gB[0], gB[1], gB[2]);
    enu([v.up.x, v.up.y, v.up.z], f, gB);
    gu.uUp.value.set(gB[0], gB[1], gB[2]);
    enu([v.fwd.x, v.fwd.y, v.fwd.z], f, gB);
    gu.uFw.value.set(gB[0], gB[1], gB[2]);
    const ty = Math.tan((v.fov * Math.PI) / 360);
    gu.uTan.value.set((ty * v.W) / v.H, ty);
    /* v úzkém zorném poli (dalekohled s filtrem) oslnění slábne a je vidět kotouč se skvrnami */
    const sm = (a, b, x) => {
        const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
        return t * t * (3 - 2 * t);
      },
      fk = Math.max(0.06, sm(2, 30, v.fov));
    gu.uCore.value = sm(6, 20, v.fov);
    /* ve vzduchu se k rozptylu v oku přidá rozptyl na prachu a kapičkách (aureola) – jádro je větší */
    gu.uCoreS.value = atm ? 1.7 : 1;
    /* viditelnost nad obzorem krajiny (za kopcem ani za domem není) */
    obzorDomu();
    const vis = (d, r) => {
      const el = Math.asin(Math.max(-1, Math.min(1, d[2]))),
        hz = Math.max(-0.05, hProf ? obzorV(Math.atan2(d[0], d[1])) : 0);
      return Math.max(0, Math.min(1, (el - hz + r) / (2 * r + 0.002)));
    };
    const rS0 = Math.max(0.0012, Math.atan(RS / Math.max(1, S.R[SUN].dist))),
      rS = rS0 * (S.diskM ? S.diskM(rS0) : 1); /* 2.6: zvětšený kotouč (engine.js S.diskM) */
    let g0 = lum(Edir) * X * vis(sE, rS);
    const m0 = Math.max(Edir[0], Edir[1], Edir[2], 1e-12);
    g0 = Math.min(1.1, g0) * fk; /* 3.0b: mírnější oslnění (Ondřej: „pohledem proti mírně oslňuje“) */
    gu.uS0.value.set(sE[0], sE[1], sE[2]);
    gu.uR0.value = rS;
    /* 3.0b: teplá záře (bílou oko u Slunce nevnímá – jako na fotografiích a v Planetce 8) */
    const gc = (atm && atm.aur) || [1, 0.88, 0.68];
    gu.uC0.value.set((Edir[0] / m0) * g0 * gc[0], (Edir[1] / m0) * g0 * gc[1], (Edir[2] / m0) * g0 * gc[2]);
    let g1 = 0;
    if (bestJ >= 0) {
      const rJ0 = Math.max(0.0008, Math.atan(B[bestJ].R / Math.max(1, S.R[bestJ].dist))),
        rJ = rJ0 * (S.diskM ? S.diskM(rJ0) : 1),
        m1 = Math.max(Epl[0], Epl[1], Epl[2], 1e-12);
      /* těleso září, jen když je hlavním zdrojem světla (Měsíc v noci, Země na noční straně Měsíce): podle podílu
         jeho světla na celkovém osvětlení krajiny */
      const cr = lum(Epl) / Math.max(1e-14, Eall);
      g1 = 0.5 * Math.max(0, Math.min(1, Math.log10(Math.max(1e-9, cr * 10)))) * vis(pE, rJ) * fk;
      gu.uS1.value.set(pE[0], pE[1], pE[2]);
      gu.uR1.value = rJ;
      gu.uC1.value.set((Epl[0] / m1) * g1, (Epl[1] / m1) * g1, (Epl[2] / m1) * g1);
    } else gu.uC1.value.set(0, 0, 0);
    glareOn = !!q && (g0 > 0.01 || g1 > 0.01);
    stat.glare = [Math.round(g0 * 100) / 100, Math.round(g1 * 100) / 100];
  }
  /* 3.3: voda – hladina, útlum, světlo pro odlesky (stejné jednotky jako Lambertovo světlo krajiny), směr Slunce ve vodě, vlny */
  function vodaSet(q, b, dS, sz, Edir, Epl, Eh, X, kL, nvA, nightF, bestJ) {
    const w = ter && ter.voda ? ter.breh : null;
    VO.uVo.value.w = w ? 1 : 0;
    if (!w) return;
    const V = w.voda,
      drahe = plnyObraz();
    VO.uVo.value.set(-ter.water0, 1 / (2000 * b.R), V.dmuti, 1);
    VO.uVk.value.fromArray(V.k);
    VO.uVr.value.fromArray(V.r);
    VH.uVd.value.fromArray(w.M.pisek);
    VO.uVe.value.set(...[0, 1, 2].map((k) => Eh[k] * X * kL + nvA * NIGHT_TINT[k]));
    /* světlo se lomí ke kolmici; hladina ho část odrazí (Fresnel) */
    const zd = sz > 0.01 || bestJ < 0 ? sE : pE,
      v = Math.max(0.02, zd[2]),
      sn = Math.sqrt(Math.max(0, 1 - v * v)) * 0.752,
      vod = Math.hypot(zd[0], zd[1]) || 1;
    VO.uVs.value.set((zd[0] / vod) * sn, Math.sqrt(1 - sn * sn), (-zd[1] / vod) * sn, 0.98 * (1 - Math.pow(1 - v, 5)));
    /* kaustiky: jen přímé Slunce, od 4° výš, slabší voda klidná ostří hlouběji */
    const kau = EF.kaustiky && S.quality >= 1 && !uspora() && !oc ? Math.max(0, Math.min(1, (sz - 0.06) / 0.2)) : 0;
    VO.uVn.value.set(
      V.vlny,
      1.4 / Math.max(0.55, Math.min(1, V.vlny + 0.3)),
      kau * EF.kaustiky,
      (performance.now() / 1000) % 3600
    );
    VH.uVh.value.set(drahe ? 1 : 0, w.jezero ? 0.12 : V.dmuti > 0 ? 1 : 0, w.jezero ? 1 : 0, nightF);
    VH.uSlW.value.set(sE[0], sE[2], -sE[1]);
    U.uSunC.value.set(Edir[0] * X, Edir[1] * X, Edir[2] * X);
    const aSun = Math.max(0.0012, Math.atan(RS / Math.max(1, S.R[SUN].dist)));
    U.uSunAR.value = aSun * (S.diskM ? S.diskM(aSun) : 1);
    if (bestJ >= 0) {
      U.uMoonC.value.set(Epl[0] * X, Epl[1] * X, Epl[2] * X);
      const aM = Math.max(0.0008, Math.atan(B[bestJ].R / Math.max(1, S.R[bestJ].dist)));
      U.uMoonAR.value = aM * (S.diskM ? S.diskM(aM) : 1);
      VH.uMoW.value.set(pE[0], pE[2], -pE[1]);
    } else U.uMoonC.value.set(0, 0, 0);
    U.uProjW.value = terCam.projectionMatrix;
    S.wake();
  }
  /* 3.3: plný řetěz obrazu (vlastní cíle, zastínění, mlha, záře, ostrost, průhledná voda); telefon, úsporná kvalita a oblačná moře
     kreslí přímo na obrazovku */
  const plnyObraz = () => S.quality >= 1 && !document.body.classList.contains('mob') && !!ter && !ter.deck;
  /* hlavní výpočet za snímek: režim, expozice, barvy světel, uniformy */
  function update(q, v) {
    /* 2.3: přestavba mřížky kolem chodce běží po kouscích */
    if (job) {
      recenterStep(2);
      S.wake();
    }
    if (deckOn) {
      U.uTime.value = (performance.now() / 1000) % deckWrap;
      S.wake();
    }
    const b = B[q.i],
      f = S.surfSite(),
      C = S.camPos,
      md = modeOf(b, q);
    mode = md;
    atm = md === 'jasno' ? ATM[b.id] : md === 'nad' ? ATM_NAD[b.id] : null;
    oc = md === 'zatazeno' ? OVERCAST[b.id] : null;
    /* Slunce: směr, vzdálenost, zakrytí */
    tmp[0] = P[SUN * 3] - C[0];
    tmp[1] = P[SUN * 3 + 1] - C[1];
    tmp[2] = P[SUN * 3 + 2] - C[2];
    const dS = Math.hypot(tmp[0], tmp[1], tmp[2]);
    tmp[0] /= dS;
    tmp[1] /= dS;
    tmp[2] /= dS;
    enu(tmp, f, sE);
    const NB = near(q.i);
    let cov = 0;
    for (const j of NB) cov = Math.max(cov, cover(j));
    if (q.i === MOON) cov = Math.max(cov, cover(EARTH));
    /* 3.2: prstence Saturnu nad pozorovatelem; na zimní polokouli Slunce svítí skrz ně */
    let rgG = null;
    if (maPrstence(b.id) && md === 'jasno') {
      basis(q.i, S.jd, rgM);
      const o = [0, 1, 2].map((k) => (C[k] - P[q.i * 3 + k]) / b.R);
      rgG = prstenceGeo(b.id, b.R, enu(o, f, [0, 0, 0]), enu([rgM[6], rgM[7], rgM[8]], f, [0, 0, 0]), sE);
    }
    const toa = (AU / dS) ** 2 * (1 - cov) * (rgG ? prstencePropust(rgG, sE) : 1),
      sz = sE[2];
    /* pozorovatel ve výšce: na obrech nad oblaky, nad oblaky Venuše a Titanu výš */
    const h0 = md === 'nad' ? (b.id === 'venus' ? 0.5 : 2) : hObs + vyska(q) / 1000;
    /* atmosféra: propustnost pro Slunce, světlo oblohy (přepočet jen při pohybu Slunce o víc než 0,1°) */
    let Tsun = [1, 1, 1],
      Esky = [0, 0, 0],
      Lz = [0, 0, 0];
    if (atm) {
      Tsun = sunAt(atm, b.R, h0, sE, [0, 0, 0]);
      /* 3.2: i výška pozorovatele – po sestupu z 12 km zůstávalo světlo oblohy z řídkého vzduchu a stíny byly černé */
      const hk = `${q.i}|${md}|${sE.map((x) => x.toFixed(3)).join(',')}|${h0.toFixed(1)}`;
      if (hk !== lastHemiKey) {
        lastHemiKey = hk;
        hm = hemi(atm, b.R, h0, sE);
      }
      /* 3.2: stejné zesílení jako zobrazená obloha (náhrada vícenásobného rozptylu); podíl na vodorovné zemi pak odpovídá
         tabulkám jasného dne (CIBSE: 14 % při Slunci 62°, 28 % při 21°, 48 % při 8°; docs/KRAJINA.md) */
      Esky = hm.E.map((x) => x * (atm.gain || 1));
      Lz = hm.z;
    }
    /* planeta nebo měsíc na obloze: odražené světlo (Lambertova koule) */
    let bestE = 0,
      bestJ = -1;
    for (const j of NB) {
      const dx = P[j * 3] - C[0],
        dy = P[j * 3 + 1] - C[1],
        dz = P[j * 3 + 2] - C[2],
        d = Math.hypot(dx, dy, dz);
      tmp[0] = dx / d;
      tmp[1] = dy / d;
      tmp[2] = dz / d;
      enu(tmp, f, pE);
      if (pE[2] < -B[j].R / d) continue;
      const sx = P[SUN * 3] - P[j * 3],
        sy = P[SUN * 3 + 1] - P[j * 3 + 1],
        szz = P[SUN * 3 + 2] - P[j * 3 + 2],
        rs = Math.hypot(sx, sy, szz),
        ca = -(sx * dx + sy * dy + szz * dz) / (rs * d),
        al = Math.acos(Math.max(-1, Math.min(1, ca))),
        ph = (Math.sin(al) + (Math.PI - al) * Math.cos(al)) / Math.PI,
        E = (b.id === 'x' ? 0 : B[j].albedo || 0.3) * (AU / rs) ** 2 * (B[j].R / d) ** 2 * ph;
      if (E > bestE) {
        bestE = E;
        bestJ = j;
      }
    }
    if (bestJ >= 0) {
      const d = [P[bestJ * 3] - C[0], P[bestJ * 3 + 1] - C[1], P[bestJ * 3 + 2] - C[2]],
        dn = Math.hypot(...d);
      enu([d[0] / dn, d[1] / dn, d[2] / dn], f, pE);
      /* 3.1: kotouč nejjasnějšího tělesa pro složení s oblohou (Měsíc za dne); malé kotouče (planety) zůstanou body */
      const aM = Math.atan(B[bestJ].R / Math.max(1, dn));
      compMat.uniforms.uMo.value.set(pE[0], pE[1], pE[2]);
      compMat.uniforms.uMoR.value = aM > 0.0015 ? aM * (S.diskM ? S.diskM(aM) : 1) : 0;
      compMat.uniforms.uMoA.value = Math.max(0.05, lum(B[bestJ].col || [0.6, 0.6, 0.6]));
    } else compMat.uniforms.uMoR.value = 0;
    /* 2.4: světlo tělesa zeslabí vzduch ve směru k tělesu (dřív se násobilo propustností ke Slunci – v noci pak Měsíc
       nesvítil vůbec) */
    let Tpl = [1, 1, 1];
    if (atm && bestJ >= 0) Tpl = pE[2] > -0.02 ? sunAt(atm, b.R, h0, pE, [0, 0, 0]) : [0, 0, 0];
    const pc = bestJ >= 0 ? (B[bestJ].col || [0.6, 0.6, 0.6]).map(lin) : [0, 0, 0],
      pcl = Math.max(1e-3, lum(pc)),
      Epl = pc.map((c, k) => (c / pcl) * bestE * Tpl[k]),
      plUp = bestJ >= 0 ? Math.max(0, pE[2]) : 0;
    /* zataženo: rozptýlené světlo pod oblaky */
    let Eoc = [0, 0, 0];
    if (oc) {
      const k = toa * oc.podil * Math.max(0, Math.min(1, (sz + 0.12) / 0.5)) ** 1.3;
      Eoc = oc.col.map((c) => c * k);
    }
    /* 3.2: světlo prstenců (na noční straně hlavní zdroj); přepočet s oblohou */
    if (rgG && rgKey !== lastHemiKey) {
      rgKey = lastHemiKey;
      const ex = atm ? groundExt(atm)[1] * (atm.hR || 40) : 0;
      rgE = prstenceSvit(rgG, (el) => Math.exp(-ex / Math.max(0.08, Math.sin(el))));
    }
    const Erg = rgG ? (AU / dS) ** 2 * rgE : 0;
    const Edir = Tsun.map((t) => (oc ? 0 : t * toa)),
      Eh = [0, 1, 2].map(
        (k) => Edir[k] * Math.max(0, sz) + Esky[k] * toa + Epl[k] * plUp + Eoc[k] + Erg * [1, 0.93, 0.82][k]
      ),
      E = lum(Eh),
      Xg =
        (brightOf(E) / (0.2 * Math.max(E, 3e-6))) *
        svetlaZem() *
        svetlySvah(q); /* pod úplňkem se oko už dál nepřizpůsobí (jinak by noc zhnědla) */
    /* oko i fotoaparát se přizpůsobí i jasné obloze v záběru (západ Slunce): když by se obloha přepálila, expozice se
       sníží – krajina potmavne, obloha zůstane barevná (napůl mezi „podle země“ a „podle oblohy“) */
    let X = Xg,
      kL = 1;
    if (atm) {
      enu([v.fwd.x, v.fwd.y, v.fwd.z], f, tmp);
      const h = Math.hypot(tmp[0], tmp[1]) || 1,
        el = Math.max(0.035, Math.min(1.5, Math.asin(Math.max(-1, Math.min(1, tmp[2]))))),
        hz = [tmp[0] / h, tmp[1] / h, 0],
        /* nejjasnější barevná složka (modrá záře kolem Slunce na Marsu má malý jas, ale přepálila by se) */
        mx = (c) => Math.max(0.6 * lum(c), 0.45 * Math.max(c[0], c[1], c[2])),
        l1 = mx(skyDir(atm, b.R, h0, [hz[0] * Math.cos(el), hz[1] * Math.cos(el), Math.sin(el)], sE).L),
        l2 = mx(skyDir(atm, b.R, h0, [hz[0], hz[1], 0.035], sE).L),
        /* Slunce v záběru nebo do 20° za jeho okrajem: světlá aureola kolem něj (10° od Slunce směrem k nadhlavníku). Váha je
           plynulá a bere v úvahu šířku obrazu – do 24. 12. 2026 rozhodoval kruh 0,6 × zorné pole: na široké obrazovce bylo Slunce
           ještě vidět, ale expozice ho už nepočítala, obloha vedle něj zbělela a při otáčení obraz poskočil. */
        kraj = (uhel, pul) => {
          const t = Math.max(0, Math.min(1, 1 - (Math.abs(uhel) - pul) / (20 * DEG)));
          return t * t * (3 - 2 * t);
        },
        dAz = Math.atan2(sE[0] * hz[1] - sE[1] * hz[0], sE[0] * hz[0] + sE[1] * hz[1]),
        dEl = Math.asin(Math.max(-1, Math.min(1, sE[2]))) - Math.asin(Math.max(-1, Math.min(1, tmp[2]))),
        pulV = (v.fov * DEG) / 2,
        sIn = kraj(dAz, Math.atan((Math.tan(pulV) * v.W) / v.H)) * kraj(dEl, pulV),
        an = [sE[0] * 0.985, sE[1] * 0.985, sE[2] * 0.985 + 0.17],
        anl = Math.hypot(an[0], an[1], an[2]),
        l3 =
          sIn > 0 && sE[2] > -0.05
            ? sIn *
              mx(skyDir(atm, b.R, h0, [an[0] / anl, an[1] / anl, an[2] / anl], sE).L) *
              (atm.proti
                ? atm.proti[1] + (atm.proti[0] - atm.proti[1]) * Math.max(0, Math.min(1, (0.45 - sE[2]) / 0.35))
                : 0.7)
            : 0,
        /* Mars: i okraje záběru (záře prachu sahá daleko od Slunce, které v záběru není) */
        l4 = atm.proti
          ? Math.max(
              ...[-1, 1].map((z) => {
                const a = Math.atan2(hz[0], hz[1]) + z * Math.atan((Math.tan((v.fov * DEG) / 2) * v.W) / v.H) * 0.85;
                return mx(skyDir(atm, b.R, h0, [Math.sin(a) * 0.985, Math.cos(a) * 0.985, 0.17], sE).L);
              })
            ) * 0.9
          : 0,
        /* 3.2: osvětlené prstence v záběru (v noci hlavní světlo) */
        l5 = rgG
          ? Math.max(
              ...[-22, 0, 22].map((u) => {
                const a = Math.asin(Math.max(-1, Math.min(1, tmp[2]))) + u * DEG;
                return prstenceZar(rgG, [hz[0] * Math.cos(a), hz[1] * Math.cos(a), Math.sin(a)]);
              })
            )
          : 0,
        Lv = Math.max(Math.max(l1, l2, l3, l4) * toa * (atm.gain || 1), 0.75 * l5 * (AU / dS) ** 2),
        Xs = 0.5 / (Math.PI * Math.max(1e-14, Lv));
      X = Xg * Math.pow(Math.min(1, Xs / Xg), 0.78);
      /* 3.1: oko se přizpůsobuje i místně – při pohledu proti nízkému Slunci vidí zároveň barevnou oblohu i louku pod ní.
         Krajina dostane zpátky část světla, o které ji připravila expozice podle oblohy (dřív černé siluety a černá tráva). */
      kL = Math.min(3.4, Math.pow(Xg / X, 0.62));
      stat.Lv = Lv;
    }
    sunShadow();
    /* přisvětlení (☀ v liště): na povrchu zjasní krajinu i noční vidění; po vzletu se vrátí (ui/povrch.js) */
    const gm = 1 + 2.2 * (S.gamma || 0);
    X *= gm;
    /* krajina: světla (intenzita × π, Lambert dělí π) */
    const K = Math.PI * X * kL;
    U.uPros.value.set(Edir[0], Edir[1], Edir[2]).multiplyScalar(sz > -0.01 && !oc ? X * kL * 1.5 : 0);
    glareSet(v, f, Edir, X, bestJ, Epl, E);
    const sunUp = sz > -0.02 && !oc;
    sunL.color.setRGB(Edir[0] * K, Edir[1] * K, Edir[2] * K);
    sunL.intensity = sunUp ? 1 : 0;
    sunL.castShadow = sunUp && sz > 0.005 && shadowsOn;
    /* 2.3: stín jen kolem chodce; levné stíny – mapa stínů se překreslí jen při pohybu Slunce nebo chodce o kus dál */
    {
      const w = q.walk,
        wx = w ? Math.round(w.x / 8) * 8 : 0,
        wz = w ? Math.round(w.z / 8) * 8 : 0,
        wy = w ? w.ground : 0;
      sunL.position.set(wx + sE[0] * 800, wy + sE[2] * 800, wz - sE[1] * 800);
      sunL.target.position.set(wx, wy, wz);
      /* 3.3: jemná mapa stínů jen v nejvyšší kvalitě */
      nearL.visible = sunL.castShadow && S.quality >= 2 && !uspora();
      nearL.castShadow = nearL.visible;
      nearL.position.copy(sunL.position);
      nearL.target.position.copy(sunL.target.position);
      PO.uSt.value.x = Math.atan(RS / Math.max(1, dS));
      PO.uSt.value.y = EF.stiny && S.quality >= 1 && !uspora() ? (S.quality >= 2 ? 1 : 0.6) : 0;
      PO.uEf.value.set(EF.normaly, EF.drsnost, EF.uvnitr, EF.okraj);
      const sk = [wx, wz, Math.round(sE[0] * 400), Math.round(sE[1] * 400), Math.round(sE[2] * 400)].join(',');
      if (sk !== shKey) {
        shKey = sk;
        renderer.shadowMap.needsUpdate = true;
      }
    }
    psL.color.setRGB(Epl[0] * K, Epl[1] * K, Epl[2] * K);
    psL.intensity = bestJ >= 0 ? 1 : 0;
    psL.position.set(pE[0] * 800, pE[2] * 800, -pE[1] * 800);
    /* světlo oblohy: polokoule (three dělí π stejně jako u přímého světla) */
    const sky = [0, 1, 2].map((k) => (Esky[k] * toa + Eoc[k] + Erg * [1, 0.93, 0.82][k]) * K),
      gr = Eh.map((c) => c * 0.12 * K);
    /* odraz od písku: okolní svahy přivrácené ke Slunci × odrazivost písku × podíl výhledu, který zabírají (v údolí dun asi čtvrtina) */
    {
      const er = lastO && b.id === 'earth' && lastO.erg ? Math.min(1, 0.6 + 0.2 * lastO.erg) : 0,
        co = ter && er ? ter.geo.attributes.color : null,
        n = Math.max(0, sz) + 0.3 * Math.sqrt(Math.max(0, 1 - sz * sz)) * Math.min(1, Math.max(0, sz) * 12);
      if (co)
        U.uOdraz.value
          .set(co.getX(0) * Edir[0], co.getY(0) * Edir[1], co.getZ(0) * Edir[2])
          .multiplyScalar(0.25 * er * n * K);
      else U.uOdraz.value.set(0, 0, 0);
    }
    /* noční vidění: chybějící světlo do jasu NIGHT_B doplní namodralé „okolní světlo“ (oko přivyklé tmě) */
    const Bn = NIGHT_B * gm,
      have = 0.2 * E * X * kL,
      nvA = Math.max(0, Bn - have) / 0.2,
      nightF = Math.min(1, nvA / (Bn / 0.2));
    hemL.color.setRGB(
      sky[0] + Math.PI * nvA * NIGHT_TINT[0],
      sky[1] + Math.PI * nvA * NIGHT_TINT[1],
      sky[2] + Math.PI * nvA * NIGHT_TINT[2]
    );
    hemL.groundColor.setRGB(
      gr[0] + Math.PI * nvA * NIGHT_TINT[0] * 0.55,
      gr[1] + Math.PI * nvA * NIGHT_TINT[1] * 0.55,
      gr[2] + Math.PI * nvA * NIGHT_TINT[2] * 0.55
    );
    hemL.intensity = 1;
    svM.sl.set(Edir[0], Edir[1], Edir[2]).multiplyScalar(sunUp ? X * kL : 0);
    svM.ob.set(hemL.color.r, hemL.color.g, hemL.color.b).multiplyScalar(1 / Math.PI);
    vodaSet(q, b, dS, sz, Edir, Epl, Eh, X, kL, nvA, nightF, bestJ);
    U.uNight.value = nightF;
    nastavVecer(Math.asin(Math.max(-1, Math.min(1, sz))) / DEG);
    /* noční záře oblohy (airglow a rozptýlené světlo hvězd; u obzoru jasnější) – jen se vzduchem; hvězdy kvůli ní nemizí */
    const ng = atm ? Bn * 0.42 * nightF : 0;
    compMat.uniforms.uNG.value.set(ng * NIGHT_TINT[0] * 0.8, ng * NIGHT_TINT[1] * 0.85, ng * NIGHT_TINT[2]);
    U.uNG.value.copy(compMat.uniforms.uNG.value);
    /* podíl Slunce na přímém světle: stín terénu (vrchol nevidí Slunce) ztlumí jen sluneční část */
    const ds = lum(Edir) * Math.max(0, sz),
      dp = lum(Epl) * plUp;
    U.uSunFrac.value = sunUp ? ds / (ds + dp + 1e-20) : 0;
    stat.night = nightF;
    S.nocOko = atm ? nightF : 0; /* 3.1: oko přivyklé tmě vidí i víc hvězd a Mléčnou dráhu (engine.js) */
    /* směr ke Slunci v soustavě kamery krajiny (pro stínování regolitu) */
    U.uLS.value = ter && ter.ls !== undefined ? ter.ls : 0;
    lsDir.set(sE[0], sE[2], -sE[1]).transformDirection(terCam.matrixWorldInverse);
    U.uSunV.value.copy(lsDir);
    stat.gm = gm;
    /* obloha */
    const G = atm ? atm.gain || 1 : 1;
    const su = skyMat.uniforms,
      cu = compMat.uniforms;
    enu([v.right.x, v.right.y, v.right.z], f, tmp);
    su.uRt.value.set(tmp[0], tmp[1], tmp[2]);
    enu([v.up.x, v.up.y, v.up.z], f, tmp);
    su.uUp.value.set(tmp[0], tmp[1], tmp[2]);
    enu([v.fwd.x, v.fwd.y, v.fwd.z], f, tmp);
    su.uFw.value.set(tmp[0], tmp[1], tmp[2]);
    const ty = Math.tan((v.fov * DEG) / 2);
    su.uTan.value.set((ty * v.W) / v.H, ty);
    su.uS.value.set(sE[0], sE[1], sE[2]);
    su.uPR.value = b.R;
    su.uH0.value = h0;
    su.uMode.value = oc ? 2 : 0;
    if (atm) {
      su.uTop.value = atm.top;
      su.uHR.value = atm.hR;
      su.uHM.value = atm.hM;
      su.uBR.value.fromArray(atm.bR);
      su.uBM.value.fromArray(atm.bM);
      su.uAM.value.fromArray(atm.aM);
      su.uOZ.value.fromArray(atm.oz || [0, 0, 0]);
      su.uAB.value.fromArray(atm.ab || [0, 0, 0]);
      su.uVr.value = atm.vr || 0;
      su.uDif.value = atm.dif || 0;
      su.uPsi.value = atm.psi ? 1 : 0;
      if (atm.psi) su.tPsi.value = psiTex(atm.psi);
      su.uG.value.fromArray(atm.g);
    }
    let expS = toa * (X / Math.sqrt(gm)) * Math.PI * G;
    if (oc) {
      /* jas zatažené oblohy: ozáření pod oblaky / π (rovnoměrná záře) */
      const k = toa * oc.podil * Math.max(0, Math.min(1, (sz + 0.12) / 0.5)) ** 1.3;
      su.uOcC.value.set(oc.col[0] * k, oc.col[1] * k, oc.col[2] * k).multiplyScalar(1 / Math.PI);
      su.uOcGlow.value = oc.glow || 0;
      expS = (X / Math.sqrt(gm)) * Math.PI;
    }
    /* expozice se uplatní už v shaderu oblohy (uPre); složení a mlha krajiny pak násobí jen 1 */
    su.uPre.value = expS;
    /* prstence osvětluje Slunce naplno (stín planety a prstenců pozorovatele se jich netýká) */
    prstenceNastav(cu, rgG, (AU / dS) ** 2 * (X / Math.sqrt(gm)) * Math.PI);
    rgPosl = rgG;
    stat.prstence = rgG ? { E: Erg, lic: rgG.lic, B: rgG.B } : null;
    /* 3.1: zář kotouče nejjasnějšího tělesa v jednotkách obrazu oblohy: (albedo / π) · ozáření Sluncem u tělesa · expozice
       oblohy (expS je na ozáření u pozorovatele, proto / toa); barva podle katalogu */
    if (bestJ >= 0 && compMat.uniforms.uMoR.value > 0) {
      const sx = P[SUN * 3] - P[bestJ * 3],
        sy = P[SUN * 3 + 1] - P[bestJ * 3 + 1],
        szz = P[SUN * 3 + 2] - P[bestJ * 3 + 2],
        Es = (AU / Math.max(1, Math.hypot(sx, sy, szz))) ** 2,
        Rm = (((B[bestJ].albedo || 0.3) / Math.PI) * Es * expS) / Math.max(1e-12, toa);
      compMat.uniforms.uMoC.value.set((pc[0] / pcl) * Rm, (pc[1] / pcl) * Rm, (pc[2] / pcl) * Rm);
    } else compMat.uniforms.uMoC.value.set(0, 0, 0);
    cu.uExp.value = 1;
    cu.uOpq.value = oc ? 1 : 0;
    {
      /* úhlový poloměr Slunce (min. ~0,07°, ať je vidět i z Pluta); 2.6: zvětšený jako kotouč v obraze scény */
      const a = Math.max(0.0012, Math.atan(RS / dS));
      cu.uSunR.value = a * (S.diskM ? S.diskM(a) : 1);
      cu.uSunB.value = Math.atan(RS / dS) < 0.0012 ? 1 : 0;
      cu.uFov.value = v && v.fov ? v.fov : 68;
    }
    cu.uSat.value = atm ? atm.sat || 1 : 1;
    if (atm && atm.aur) {
      const w = sm01((sz - 0.08) / 0.32),
        t = [1, 0.98, 0.94];
      cu.uAur.value.set(...[0, 1, 2].map((k) => atm.aur[k] + (t[k] - atm.aur[k]) * w), 1 + w);
    } else cu.uAur.value.w = 0;
    /* mnohonásobný rozptyl přibližně: okolní záře úměrná světlu oblohy a odrazu od země */
    if (atm) {
      /* za soumraku mnohonásobný rozptyl slábne rychleji (osvětlená je jen horní řídká vrstva) */
      const nizko = atm.aur
          ? 0.35 + 0.65 * sm01(sz / 0.35)
          : 1 /* Mars: u obzoru je obloha dál od Slunce šedohnědá, ne žlutá (PIA19400) */,
        w = ssa(atm).map((x) => x * nizko * Math.max(0, Math.min(1, (sz + 0.1) / 0.2)));
      cu.uMs.value.set(
        ((Esky[0] + 0.15 * Edir[0] * Math.max(0, sz)) / (4 * Math.PI)) * w[0] * (atm.ms ?? 1),
        ((Esky[1] + 0.15 * Edir[1] * Math.max(0, sz)) / (4 * Math.PI)) * w[1] * (atm.ms ?? 1),
        ((Esky[2] + 0.15 * Edir[2] * Math.max(0, sz)) / (4 * Math.PI)) * w[2] * (atm.ms ?? 1)
      );
      cu.uMs.value.multiplyScalar(expS);
    } else cu.uMs.value.set(0, 0, 0);
    /* lom světla: síla podle hustoty vzduchu u země (Země = 1); Mars asi 1/50 */
    cu.uRefK.value = atm ? atm.refr || 0 : 0;
    cu.uMask.value = 1.15;
    /* krajina: mlha */
    U.uExpS.value = 1;
    U.uFogOn.value = atm || oc ? 1 : 0;
    const ex = atm ? groundExt(atm) : oc ? [3 / oc.vis, 3.6 / oc.vis, 4.4 / oc.vis] : [0, 0, 0];
    /* vyvýšený pozorovatel: opar řídne s výškou (výšková škála prachu a plynu); hustotu po cestě počítá shader */
    U.uHobs.value = atm && h0 > 0.01 ? h0 : 0;
    U.uHsc.value = atm ? atm.hM || atm.hR || 8 : 8;
    U.uExt.value.set(ex[0], ex[1], ex[2]);
    if (deckOn && mraky.umi(b.id)) {
      const J = X * kL,
        Tv = atm ? sunAt(atm, b.R, h0 + 45, sE, [0, 0, 0]) : Tsun,
        svit = sz > -0.05 && !oc ? 1 : 0;
      groundMesh.visible = !mraky.nastav({
        id: b.id,
        R: b.R * 1000,
        vys: eyeOf(q) + vyska(q),
        vyska: Math.asin(Math.max(-1, Math.min(1, sz))) / DEG,
        azS: Math.atan2(sE[0], sE[1]),
        sl: Edir.map((x) => (sunUp ? x * J : 0)),
        sv: Tv.map((x) => x * toa * J * svit),
        nb: [hemL.color.r, hemL.color.g, hemL.color.b].map((x, k) => x / Math.PI + 0.5 * Epl[k] * J * plUp),
        lp: Esky.map((x) => 1.3 * x * toa * X),
        vitr: U.uWind.value.x,
        usporna: uspora(),
      });
      stat.mraky = mraky.hotovo() ? 1 : 0;
    }
    /* hvězdy: přes den je přesvítí obloha; bez vzduchu je přezáří osvětlená krajina (oko je oslněné) */
    const Lzd = lum(Lz) * expS,
      yh = 0.5 + (0.5 * (v.fwd.dot(v.n) / Math.max(1e-3, v.up.dot(v.n)))) / ty,
      ground = Math.max(0, Math.min(1, 1 - yh)),
      glare = Math.max(0, Math.min(1, (Math.log10(Math.max(1e-12, E)) + 3.2) / 2.4));
    /* oslnění krajinou jen na tělesech bez vzduchu; kdo na Zemi vypne vzduch, chce vidět hvězdy i ve dne */
    const airless = !ATM[b.id] && !OVERCAST[b.id];
    /* jas nadhlavníku ve fyzikálních jednotkách: ve dne (10⁻³ a víc) hvězdy zmizí, za občanského soumraku (10⁻⁵) svítí
       nejjasnější, za nautického (10⁻⁷) všechny */
    const Lzp = lum(Lz) * toa * (atm ? atm.gain || 1 : 1),
      dayDim = Lzp > 0 ? Math.max(0, Math.min(1, (Math.log10(Lzp) + 6.6) / 3.2)) : 0;
    S.skyDim = oc ? 1 : Math.max(dayDim, airless ? glare * Math.min(1, ground * 2.5) * 0.95 : 0);
    stat.mode = md;
    stat.E = E;
    stat.rozptyl =
      E > 0 ? (lum(Esky) * toa) / E : 0; /* podíl světla oblohy na vodorovné zemi (jasný den asi 0,1–0,3) */
    stat.X = X;
    stat.sunEl = Math.asin(Math.max(-1, Math.min(1, sz))) / DEG;
    stat.Tsun = Tsun;
    stat.Lz = Lzd;
    stat.cov = cov;
    stat.planet = bestJ >= 0 ? B[bestJ].id : null;
    stat.Epl = bestE;
    stat.bright = brightOf(E);
  }
  function ensureTargets(w, h) {
    /* 3.0b: při přiblížení (úzké zorné pole) obloha v jemnějším rozlišení – kolem Slunce byly zvětšené body obrazu vidět */
    const fv = V && V.fov ? V.fov : 68,
      dv = fv < 8 ? 1 : fv < 24 ? 2 : 4,
      sw = Math.max(64, Math.round(w / dv)),
      shh = Math.max(40, Math.round(h / dv));
    if (!rtScene || rtScene.width !== w || rtScene.height !== h) {
      if (rtScene) rtScene.dispose();
      rtScene = new THREE.WebGLRenderTarget(w, h, { samples: S.quality >= 1 ? 4 : 0 });
    }
    if (!rtSky || rtSky.width !== sw || rtSky.height !== shh) {
      if (rtSky) rtSky.dispose();
      rtSky = new THREE.WebGLRenderTarget(sw, shh, {
        count: 2,
        type: THREE.HalfFloatType,
        depthBuffer: false,
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
      });
    }
  }
  /* nad oblačným mořem obrů jako z letadla (1,5 km nad vršky kup), jinak výška očí */
  const eyeOf = (q) => (ter && ter.deck ? 1500 : B[q.i].R < 50 ? 1.2 : 1.7);
  let groundMesh = null,
    lastO = null,
    shKey = null;
  /* 2.3 (chůze): mřížku krajiny postavit znovu kolem chodce (výšky jsou v soustavě místa přistání, takže navazuje).
     Stavba běží po kouscích na pozadí (nejvýš ~2 ms za snímek: mřížka, stín terénu, profil obzoru) a stará mřížka se
     vymění až za hotovou – žádné zaškobrtnutí; chodec mezitím jde po staré (sahá 150 km daleko). */
  let job = null;
  function recenter(x, z) {
    if (!ter || !lastO || !terScene || job) return;
    const sl = visKey || [sE[0], sE[2], -sE[1]];
    job = {
      it: buildTerenGen({ ...lastO, cx: x, cy: -z, slice: true }),
      t2: null,
      vis: null,
      sl,
      hp: new Float32Array(360),
      ha: 0,
      t0: performance.now(),
      work: 0,
      n: 0,
    };
  }
  function recenterStep(budget) {
    const t0 = performance.now();
    while (job && performance.now() - t0 < budget) {
      job.n++;
      if (!job.t2) {
        const r = job.it.next();
        if (r.done) {
          job.t2 = r.value;
          job.vis = job.t2.computeVisGen(job.sl, true);
        }
      } else if (job.vis) {
        if (job.vis.next().done) job.vis = null;
      } else if (job.ha < 360) {
        job.t2.horizon(0, 0, eyeOf(S.surf), job.hp, job.ha, job.ha + 30);
        job.ha += 30;
      } else swapGround();
    }
    const dt = performance.now() - t0;
    if (job) {
      job.work += dt;
      job.mx = Math.max(job.mx || 0, dt);
    } else stat.recenterMax = Math.max(stat.recenterMax || 0, Math.round(dt * 10) / 10);
  }
  function swapGround() {
    const t2 = job.t2;
    t2.ls = ter.ls;
    const old = groundMesh,
      g = new THREE.Mesh(t2.geo, old.material);
    g.receiveShadow = true;
    g.frustumCulled = false;
    g.position.set(t2.cx, 0, -t2.cy);
    terScene.remove(old);
    old.geometry.dispose();
    terScene.add(g);
    groundMesh = g;
    ter = t2;
    hladina();
    /* 3.0b: kameny na novou mřížku (u nohou je jemnější) a kameny kolem chodce znovu */
    usadit(
      rockMeshes.filter((m) => !m.userData.near),
      ter
    );
    if (nearR) nearR.x = 1e9;
    trava.usad(ter);
    hProf = job.hp;
    visKey = job.sl;
    visT = performance.now();
    shadeRocks();
    renderer.shadowMap.needsUpdate = true;
    stat.recenterMs = Math.round(job.work);
    stat.recenterWall = Math.round(performance.now() - job.t0);
    stat.recenterSlices = job.n;
    stat.recenterMax = Math.round((job.mx || 0) * 10) / 10;
    stat.recenters = (stat.recenters || 0) + 1;
    job = null;
  }
  /* kameny kolem chodce (InstancedMesh pro každý tvar, přestaví se po 5 m chůze; buňky ukotvené v místě, takže blízké kameny
     zůstávají). 3.0b: tvary a velikosti jako u velkých kamenů (kameny.js), ne jeden tvar pro všechny */
  let nearR = null;
  const nm4 = new THREE.Matrix4(),
    nq = new THREE.Quaternion(),
    ne = new THREE.Euler(),
    nsc = new THREE.Vector3(),
    nps = new THREE.Vector3();
  function nearUpdate(x, z) {
    if (!ter || !lastO || !terScene || ter.deck || !lastO.T.kam) return;
    if (nearR && Math.hypot(x - nearR.x, z - nearR.z) < 5) return;
    const t0 = performance.now();
    if (!nearR) {
      const cap = lastO.lite ? 1600 : 3200,
        geos = rockGeos(lastO.seed + 77, typKamenu(lastO)),
        mat = patch(rockMat(), 2),
        ims = geos.map((g) => {
          if (!g) return null;
          const im = new THREE.InstancedMesh(g, mat, cap);
          im.castShadow = im.receiveShadow = true;
          im.frustumCulled = false;
          im.count = 0;
          im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3);
          im.userData.base = new Float32Array(cap * 3);
          im.userData.xz = new Float32Array(cap * 2);
          im.userData.rt = new Float32Array(cap * 2);
          im.userData.gr = new Float32Array(cap * 2);
          im.userData.near = 1;
          terScene.add(im);
          rockMeshes.push(im);
          return im;
        });
      nearR = {
        ims,
        buf: {
          d: new Float32Array(cap * 10),
          c: new Float32Array(cap * 3),
          cap,
          geoH: geos.map((g) => (g ? g.userData.h : undefined)),
        },
        x: 0,
        z: 0,
      };
    }
    nearR.x = x;
    nearR.z = z;
    const n = nearRocks(lastO, ter, x, z, nearR.buf),
      d = nearR.buf.d,
      c = nearR.buf.c,
      ims = nearR.ims;
    for (const im of ims) if (im) im.count = 0;
    for (let k = 0; k < n; k++) {
      const o = k * 10,
        im = ims[d[o + 9]];
      if (!im) continue;
      const j = im.count++,
        D = d[o + 3],
        ud = im.userData;
      ne.set(d[o + 5] * Math.cos(d[o + 4] * 3.1), d[o + 4], d[o + 5] * Math.sin(d[o + 4] * 2.3));
      nq.setFromEuler(ne);
      nsc.set(D * d[o + 6], D, D * d[o + 7]);
      nps.set(d[o], d[o + 1], d[o + 2]);
      nm4.compose(nps, nq, nsc);
      im.setMatrixAt(j, nm4);
      const w = 0.12 + 0.88 * ter.visAt(d[o] - ter.cx, d[o + 2] + ter.cy),
        a = im.instanceColor.array;
      for (let q = 0; q < 3; q++) ((ud.base[j * 3 + q] = c[k * 3 + q]), (a[j * 3 + q] = c[k * 3 + q] * w));
      ud.xz[j * 2] = d[o];
      ud.xz[j * 2 + 1] = d[o + 2];
      ud.rt[j * 2] = 0.45 * D * Math.max(d[o + 6], d[o + 7]);
      ud.gr[j * 2] = 0.42 * D * Math.max(d[o + 6], d[o + 7]);
      ud.gr[j * 2 + 1] = d[o + 8];
      ud.rt[j * 2 + 1] = d[o + 1] + D * (nearR.buf.geoH[d[o + 9]] || 0.5);
    }
    for (const im of ims)
      if (im) {
        im.instanceMatrix.needsUpdate = true;
        im.instanceColor.needsUpdate = true;
      }
    renderer.shadowMap.needsUpdate = true;
    stat.nearN = n;
    stat.nearMs = Math.round((performance.now() - t0) * 10) / 10;
  }
  let hProf = null,
    rFar = 0,
    hObs = 0.002;
  /* výška očí navíc (m): sestup z výšky (hOff) a vyhlídka nad střechami (vez, povrch.js) */
  const vyska = (q) => (q.hOff || 0) + (q.vez || 0);
  /* kamera krajiny: stejné natočení jako kamera oblohy, v místní soustavě (x = východ, y = nahoru, z = jih) */
  function setCam(q, v) {
    const f = S.surfSite(),
      r = enu([v.right.x, v.right.y, v.right.z], f, [0, 0, 0]),
      u = enu([v.up.x, v.up.y, v.up.z], f, [0, 0, 0]),
      fw = enu([v.fwd.x, v.fwd.y, v.fwd.z], f, [0, 0, 0]),
      eye = eyeOf(q),
      w = q.walk,
      hOff = vyska(q);
    const M = new THREE.Matrix4().makeBasis(
      new THREE.Vector3(r[0], r[2], -r[1]),
      new THREE.Vector3(u[0], u[2], -u[1]),
      new THREE.Vector3(-fw[0], -fw[2], fw[1])
    );
    /* 2.3: chodec (poloha, výška očí, náklon v poryvu větru) a sestup z výšky */
    if (w && w.roll) M.multiply(new THREE.Matrix4().makeRotationZ(w.roll));
    if (w) M.setPosition(w.x, w.eye + eye + hOff, w.z);
    else M.setPosition(0, eye + hOff, 0);
    terCam.matrix.copy(M);
    terCam.matrixWorldNeedsUpdate = true;
    terCam.fov = v.fov;
    terCam.aspect = v.W / v.H;
    terCam.updateProjectionMatrix();
    terCam.updateMatrixWorld(true);
  }
  const dbs = new THREE.Vector2();
  let V = null;
  /* před kreslením: stavba krajiny a výpočet světla (nastaví S.skyDim, podle něj engine ztlumí hvězdy) */
  function pre(v) {
    const q = S.surf;
    V = v;
    if (!renderer.shadowMap.enabled) {
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFShadowMap; /* r187: měkké PCF sloučeno do PCF */
      renderer.shadowMap.autoUpdate = false;
      renderer.shadowMap.needsUpdate = true;
    }
    shadowsOn = S.quality >= 1 || !document.body.classList.contains('mob');
    build(q);
    setCam(q, v);
    const w = q.walk;
    trava.kolem(
      lastO,
      ter,
      w ? w.x : 0,
      w ? w.z : 0,
      vyska(q),
      S.quality < 1 || (lastO && lastO.lite),
      performance.now() / 1000
    );
    update(q, v);
  }
  /* 3.3: grafické principy, každý jde vypnout zvlášť (tajné menu; zkoušky měří cenu a rozdíl) */
  const EF = (S.efekty = {
    normaly: 1,
    drsnost: 1,
    kouty: 1,
    stiny: 1,
    uvnitr: 1,
    okraj: 1,
    mlha: 1,
    bloom: 1,
    aces: 1,
    odraz: 1,
    kaustiky: 1,
    ...(S.efekty || {}),
  });
  /* světlo pro mlhu a paprsky v jednotkách krajiny (nastaví update): přímé Slunce, obloha */
  const svM = { sl: new THREE.Vector3(), ob: new THREE.Vector3() };
  /* 3.3: ranní mlha v nížinách vlhkého podnebí (ilustrace počasí; místo a den rozhodnou, jestli je): po jasné noci se u země drží
     vrstva silná pár metrů, s výškou Slunce se rozpustí. Podíl rán s mlhou podle podnebí je odhad, ne měření. */
  const MLHY = (kg) =>
    kg < 1
      ? 0
      : kg < 3
        ? 0.5
        : kg < 4
          ? 0.25
          : kg < 8
            ? 0
            : kg < 11
              ? 0.2
              : kg < 14
                ? 0.35
                : kg < 29
                  ? 0.45
                  : kg < 30
                    ? 0.25
                    : 0;
  const mlO = {
    uRtW: new THREE.Vector3(),
    uUpW: new THREE.Vector3(),
    uFwW: new THREE.Vector3(),
    uOko: new THREE.Vector3(),
    uSl: new THREE.Vector3(),
    uBS: new THREE.Vector3(),
    uBO: new THREE.Vector3(),
    uSUv: new THREE.Vector2(),
    tSum: null,
    uHus: 0,
    uVrs: 5,
    uZem: 0,
    uCas: 0,
    uSVid: 0,
    uPap: 0,
    uDos: 900,
  };
  function mlhaSet(q, tx, ty) {
    if (!EF.mlha || (!atm && !oc) || !ter) return null;
    const b = B[q.i],
      sz = sE[2],
      el = Math.asin(Math.max(-1, Math.min(1, sz))) / DEG,
      o = mlO;
    let m = 0;
    if (q.mlha !== undefined) m = q.mlha;
    else if (b.id === 'earth' && lastO && sE[0] > -0.05 && el > -9 && el < 24) {
      /* den podle místního slunečního času, místo po půl stupni */
      const den = Math.floor(S.jd + 0.5 + q.lon / 360),
        h = Math.sin(den * 12.9898 + Math.round(q.lat * 2) * 78.233 + Math.round(q.lon * 2) * 37.719) * 43758.5453,
        p = MLHY(lastO.kg) * (lastO.mesto ? 0.6 : 1);
      m = Math.max(0, Math.min(1, (p - (h - Math.floor(h))) / 0.2)) * (el < 6 ? 1 : Math.max(0, 1 - (el - 6) / 18));
    }
    /* Slunce v obraze: paprsky za stromy, domy a kopci */
    const front = -lsDir.z,
      ux = front > 1e-3 ? lsDir.x / front / tx : 9,
      uy = front > 1e-3 ? lsDir.y / front / ty : 9,
      vid =
        front > 1e-3 && !oc && el > -1
          ? Math.max(0, Math.min(1, 1 - (Math.max(Math.abs(ux), Math.abs(uy)) - 1) / 0.6))
          : 0,
      pap = vid > 0 ? (b.id === 'earth' ? 0.16 : 0.1) * Math.max(0, Math.min(1, (38 - el) / 30)) : 0;
    if (m < 0.01 && pap < 0.005) return null;
    if (ter.mlZem === undefined) {
      /* dno údolí v okolí (pětina nejnižších míst do 350 m) */
      const y = [];
      for (let k = 0; k < 90; k++) {
        const r = 350 * Math.sqrt((k + 0.5) / 90),
          a = k * 2.39996,
          g = ter.gridY(r * Math.cos(a), r * Math.sin(a));
        if (g > -1e8 && !(ter.kindAt && ter.kindAt(r * Math.cos(a), r * Math.sin(a)) === 1)) y.push(g);
      }
      y.sort((u, w) => u - w);
      ter.mlZem = y.length ? y[Math.floor(y.length / 5)] : 0;
    }
    const e = terCam.matrixWorld.elements;
    o.uRtW.set(e[0], e[1], e[2]);
    o.uUpW.set(e[4], e[5], e[6]);
    o.uFwW.set(-e[8], -e[9], -e[10]);
    o.uOko.set(e[12], e[13], e[14]);
    o.uSl.set(sE[0], sz, -sE[1]);
    o.uSUv.set(ux * 0.5 + 0.5, uy * 0.5 + 0.5);
    o.uSVid = vid;
    o.uPap = pap;
    o.uHus = 0.016 * m;
    o.uVrs = 4 + 3 * m;
    o.uZem = ter.mlZem;
    o.uCas = performance.now() / 1000;
    o.uBS.copy(svM.sl).multiplyScalar(0.42);
    o.uBO.copy(svM.ob).multiplyScalar(0.8);
    o.tSum = deckNoise();
    if (m > 0.01) S.wake();
    return o;
  }
  /* 3.3: před krajinou s vodou: vlny a kaustiky, obloha pro odraz a zrcadlo krajiny (jen nejvyšší kvalita a jen když je hladina v záběru) */
  function vodaPred(q, w, h, plny, sky) {
    voda.krok(VO.uVn.value.w, VO.uVn.value.z > 0);
    if (sky) {
      const su = skyMat.uniforms;
      voda.obloha(
        `${q.i}|${mode}|${sE.map((x) => x.toFixed(3)).join(',')}|${su.uH0.value.toFixed(2)}`,
        kupScene,
        su.uPre.value
      );
    }
    const e = terCam.matrixWorld.elements,
      oko = e[13],
      yh = ter.hladY(e[12] - ter.cx, e[14] + ter.cy),
      /* kamera se dívá k zemi nebo k obzoru; vysoko nad vodou a daleko od ní je v odrazu jen obloha */
      dolu = -e[9] < Math.tan((terCam.fov * DEG) / 2) + 0.05;
    VH.uZrA.value = 0;
    stat.zrc = 0;
    if (!EF.odraz || !plny || S.quality < 2 || !dolu || oko - yh > 160 || oko < yh + 0.05) return;
    const skryt = [vodaM, podM, ...terScene.children.filter((o) => o.userData.trava || o.userData.near)].filter(
        (o) => o && o.visible
      ),
      ef = PO.uEf.value.clone(),
      st = PO.uSt.value.y,
      sv = U.uSunV.value.clone();
    voda.zrcadlo(terCam, yh, Math.ceil(w / 2), Math.ceil(h / 2), (kam, cil) => {
      for (const o of skryt) o.visible = false;
      VO.uZr.value = 1;
      /* v odrazu stačí tvar a barva: bez reliéfu ze skenů, stíny jedním čtením */
      PO.uEf.value.set(0, 0, 0, 0);
      PO.uSt.value.y = 0;
      U.uHdr.value = 1;
      U.uSunV.value.set(sE[0], sE[2], -sE[1]).transformDirection(kam.matrixWorldInverse);
      const ac = renderer.autoClear,
        cc = renderer.getClearColor(dofCol).clone(),
        ca = renderer.getClearAlpha();
      renderer.autoClear = false;
      renderer.setRenderTarget(cil);
      renderer.setClearColor(0x000000, 0);
      renderer.clear(true, true, false);
      renderer.render(terScene, kam);
      renderer.setClearColor(cc, ca);
      renderer.autoClear = ac;
      renderer.setRenderTarget(null);
      U.uHdr.value = 0;
      U.uSunV.value.copy(sv);
      PO.uSt.value.y = st;
      PO.uEf.value.copy(ef);
      VO.uZr.value = 0;
      for (const o of skryt) o.visible = true;
    });
    stat.zrc = 1;
  }
  function render(scene, camera) {
    const q = S.surf,
      v = V;
    renderer.getDrawingBufferSize(dbs);
    const w = dbs.x,
      h = dbs.y,
      sky = !!(atm || oc),
      plny = plnyObraz(),
      drahe = plny && S.quality >= 2;
    if (plny) obraz.rozmery(w, h);
    const C = plny ? obraz.cile() : null;
    TON.uTon.value = EF.aces;
    if (sky) {
      ensureTargets(w, h);
      renderer.setRenderTarget(rtScene);
      renderer.clear();
      renderer.render(scene, camera);
      renderer.setRenderTarget(rtSky);
      renderer.render(skyScene, orth);
      renderer.setRenderTarget(plny ? C.poz : null);
      compMat.uniforms.tScene.value = rtScene.texture;
      compMat.uniforms.tL.value = rtSky.textures[0];
      compMat.uniforms.tT.value = rtSky.textures[1];
      renderer.render(compScene, orth);
      U.uSkyL.value = rtSky.textures[0];
    } else {
      if (plny) {
        ensureTargets(w, h);
        renderer.setRenderTarget(rtScene);
        renderer.clear();
      }
      renderer.render(scene, camera);
      U.uSkyL.value = black;
    }
    if (vodaM) {
      if (podM) podM.visible = plny;
      vodaPred(q, w, h, plny, sky);
    }
    U.uRes.value.set(w, h);
    U.uSceneT.value = sky && rtScene ? rtScene.texture : black;
    U.uTT.value = sky && rtSky ? rtSky.textures[1] : black;
    const ac = renderer.autoClear;
    renderer.autoClear = false;
    stat.dof = plny ? 1 : 0;
    if (plny) {
      const cc = renderer.getClearColor(dofCol),
        ca = renderer.getClearAlpha(),
        ty = Math.tan((terCam.fov * DEG) / 2),
        tx = ty * terCam.aspect;
      renderer.setRenderTarget(C.kraj);
      renderer.setClearColor(0x000000, 0);
      renderer.clear(true, true, false);
      U.uHdr.value = 1;
      renderer.render(terScene, terCam);
      U.uHdr.value = 0;
      renderer.setClearColor(cc, ca);
      const ml = mlhaSet(q, tx, ty);
      stat.mlha = ml ? [Math.round(ml.uHus * 1e4) / 1e4, Math.round(ml.uPap * 100) / 100] : null;
      obraz.dokonci({
        poz: sky ? C.poz.texture : rtScene.texture,
        tan: [tx, ty],
        far: terCam.far,
        dof: dofSet(h),
        ao: EF.kouty ? 0.95 * EF.kouty : 0,
        mlha: drahe || (ml && ml.uHus > 0) ? ml : null,
        bloom: drahe && EF.bloom ? 0.9 * EF.bloom : 0,
        prah: 1.9 - 1.3 * (stat.night || 0) /* ve dne jen odlesky, v noci okna, lampy a láva */,
      });
    } else {
      renderer.setRenderTarget(null);
      renderer.clearDepth();
      renderer.render(terScene, terCam);
    }
    if (glareOn) renderer.render(glareScene, orth);
    renderer.autoClear = ac;
  }
  /* po vzletu: vypnout mapu stínů (hlavní scéna ji nepotřebuje) – vše jako před přistáním */
  S.bus.on('surf', (q) => {
    if (q) return;
    renderer.shadowMap.enabled = false;
    renderer.shadowMap.autoUpdate = true;
    mraky.uklid();
    obraz.uklid();
    voda.uklid();
    S.skyDim = 0;
  });
  function prep(i) {
    /* 3.0b: atlas stromů načíst už při přípravě přistání na Zemi (ve složce z file:// trvá dekódování pár sekund) */
    if (i >= 0 && B[i] && B[i].id === 'earth') stromyTex(() => S.wake && S.wake());
    if (i >= 0 && B[i] && B[i].id === 'mars') fotoDet('mars');
    /* 3.2: oblačná moře obrů načíst už při zaměřování; výška Slunce v místě se teprve ukáže, začne se střední */
    const mo = i >= 0 && B[i] && OBRI.has(B[i].id) ? mraky.priprav(B[i].id, 20, uspora()) : null;
    /* 3.3: skeny povrchů (1,8 MB) pro reliéf a lesk */
    if (i >= 0 && B[i] && !OBRI.has(B[i].id)) nactiPovrchy(uspora(), () => S.wake && S.wake());
    /* 3.2: dlaždice drobného reliéfu spočítat už při zaměřování (0,1 s), ne až v okamžiku přistání */
    if (i >= 0 && B[i] && !OBRI.has(B[i].id)) setTimeout(() => pudaTex(krajinaMista(B[i], 0).typ), 350);
    if (i >= 0 && B[i])
      return Promise.all([
        loadMap(B[i].id),
        loadDem(B[i].id),
        mo,
        ...(B[i].id === 'earth' ? [nactiFasady(uspora()), nactiDuny(), nactiPobrezi()] : []),
      ]);
    return Promise.resolve(null);
  }
  return {
    pre,
    render,
    prep,
    adjust,
    kVode,
    on: () => !!S.surf && !S.surf.quiet && S.krajinaOn !== false,
    state: () => ({
      ...stat,
      key,
      skeny: skenyJsou(),
      trava: trava.stat(),
      blizke: blizke && blizke.stav(),
      auta: mobiliar && mobiliar.stav(),
    }),
    mraky,
    /* zkoušky: stromy do r metrů od středu krajiny (úsporná verze musí mít blízko tytéž) */
    stromyDo: (r) => {
      const out = [];
      if (terScene)
        terScene.traverse((m) => {
          if (!m.isInstancedMesh || !m.userData.stat) return;
          const a = m.instanceMatrix.array;
          for (let k = 0; k < m.count; k++)
            if (Math.hypot(a[k * 16 + 12], a[k * 16 + 14]) < r)
              out.push(`${a[k * 16 + 12].toFixed(1)},${a[k * 16 + 14].toFixed(1)}`);
        });
      return out.sort();
    },
    travaKontrola: (mista) => trava.kontrola(ter, mista),
    travaKolem: (x, z, lite) => (trava.kolem(lastO, ter, x, z, 0, !!lite, 0), trava.dokonci()),
    /* zkoušky: uniformy krajiny */
    uni: U,
    /* zkoušky: scéna krajiny (úklid, látky) */
    scena: () => terScene,
    glareU: glareMat.uniforms,
    /* 2.3 (chůze): dá se tu chodit? (oblačné moře obrů a pohled nad oblaky ne) */
    /* 3.2: oblouk prstenců nad místem (Saturn): výšky °, osvětlená strana, sinus výšky Slunce nad jejich rovinou, světlo vůči
       pozemskému úplňku (Měsíc má 2,5 miliontiny jasu Slunce) a podíl slunečního světla, který jimi prošel; jinde undefined */
    prstence: () => {
      if (!rgPosl || !stat.prstence) return undefined;
      return {
        pas: prstencePas(rgPosl),
        lic: rgPosl.lic,
        B: rgPosl.B,
        uplnku: stat.prstence.E / 2.5e-6,
        slunce: prstencePropust(rgPosl, sE),
      };
    },
    /* zkoušky: krytí a zář prstenců ve směru d (místní soustava) */
    prstenceBod: (d) => (rgPosl ? [prstenceKryti(rgPosl, d), prstenceZar(rgPosl, d)] : [0, 0]),
    walkable: () => !!(ter && !ter.deck && mode !== 'nad'),
    /* výška země (m) v bodě (x východ, z jih) – stejná plocha, jakou kreslí mřížka; mimo ni přesný výpočet */
    ground: (x, z) => {
      if (!ter) return 0;
      const y = ter.gridY(x - ter.cx, z + ter.cy);
      return y < -1e8 ? ter.yAt(x, z) : y;
    },
    /* 3.2: v písečném moři dosednout na hřeben s výhledem: jak daleko (m) od místa ve směru az; jinak d */
    vyhled: (i, lat, lon, az, d) => {
      if (B[i].id !== 'earth' || !dunyJsou()) return d;
      const k = ergV(lat, lon, kgAt(lat, lon), barvaMapy(mapNow('earth'), lat, lon));
      if (!k) return d;
      const h = (r) => duna(Math.sin(az) * r, Math.cos(az) * r, 4, k, lat < 0);
      let nej = -1e9,
        o = d;
      for (let r = Math.max(60, d - 900); r <= d; r += 12) {
        let p = 0;
        for (const q of [40, 90, 160, 260, 400]) p += h(r + q) / 5;
        const s = h(r) - p;
        if (s > nej) ((nej = s), (o = r));
      }
      return o;
    },
    /* 3.2: co stojí v místě na Zemi: 0 nic, 1 vesnice, 2 město (podle nočních světel; výška příletu v ui/povrch.js) */
    zastavba: (i, lat, lon) => {
      const u = B[i].id === 'earth' ? zastavenost(lat, lon) : 0;
      return u > 0.3 ? 2 : u >= 0.04 ? 1 : 0;
    },
    /* zkoušky (3.2): síť ulic (střed, poloměr, natočení, blok s náměstím) */
    mesto: () => (lastO && lastO.mesto) || null,
    /* 3.2: náraz do domu: bod posunutý ven a normála zdi [x, z, nx, nz], nebo null */
    zed: (x, z, r) => (budNaraz ? budNaraz(x, z, r) : null),
    /* 3.3: hloubka vody v bodě (m; na souši 0) – chodec se smí brodit do pasu */
    hloubka: (x, z) =>
      ter && ter.voda ? Math.max(0, ter.hladY(x - ter.cx, z + ter.cy) - ter.gridY(x - ter.cx, z + ter.cy)) : 0,
    water: (x, z) =>
      !!(ter && ter.voda && ter.hladY(x - ter.cx, z + ter.cy) - ter.gridY(x - ter.cx, z + ter.cy) > 1.05),
    /* 3.3: břeh u místa přistání: směr k vodě (azimut v rad), nebo null */
    breh: () =>
      ter && ter.breh && (ter.breh.plaz || ter.breh.utes)
        ? {
            az: Math.atan2(-ter.breh.smer[0], -ter.breh.smer[1]),
            jezero: ter.breh.jezero,
            utes: ter.breh.utes,
            clen: ter.breh.clen,
          }
        : null,
    voda,
    /* kameny v okolí bodu: [{ x, z, r, top }] */
    obstacles: (x, z, rad) => {
      const out = [];
      for (const m of rockMeshes) {
        const xz = m.userData.xz,
          rt = m.userData.rt;
        if (!xz || !rt) continue;
        for (let k = 0; k < m.count; k++) {
          const r = rt[k * 2];
          if (r < 0.12) continue;
          const dx = xz[k * 2] - x,
            dz = xz[k * 2 + 1] - z,
            lim = r + rad;
          if (dx * dx + dz * dz < lim * lim) out.push({ x: xz[k * 2], z: xz[k * 2 + 1], r, top: rt[k * 2 + 1] });
        }
      }
      return out;
    },
    /* zkoušky (3.0b): posazení kamenů do R od bodu – spodek vůči nejnižšímu bodu viditelné mřížky pod kamenem (kladné =
       levituje) a vršek nad zemí */
    kamenyLev: (x, z, R = 40) => {
      let n = 0,
        lev = -1e9,
        nad = 1e9;
      if (!ter) return { n, lev, nad };
      for (const m of rockMeshes) {
        const xz = m.userData.xz,
          gr = m.userData.gr,
          rt = m.userData.rt,
          a = m.instanceMatrix.array;
        if (!xz || !rt) continue;
        for (let k = 0; k < m.count; k++) {
          const dx = xz[k * 2] - x,
            dz = xz[k * 2 + 1] - z;
          if (dx * dx + dz * dz > R * R) continue;
          const g = zem(ter, xz[k * 2], xz[k * 2 + 1], gr ? gr[k * 2] : 0.02);
          lev = Math.max(lev, a[k * 16 + 13] - g);
          nad = Math.min(nad, rt[k * 2 + 1] - g);
          n++;
        }
      }
      return { n, lev, nad };
    },
    /* chodec daleko od středu mřížky (> 35 m): postavit ji kolem něj (po kouscích); kameny kolem chodce po 5 m */
    follow: (x, z) => {
      if (!ter) return;
      if (!job && Math.hypot(x - ter.cx, -z - ter.cy) > 35) recenter(x, z);
      nearUpdate(x, z);
      if (mobiliar && mobiliar.podle(x, z)) renderer.shadowMap.needsUpdate = true;
      if (blizke && blizke.podle(x, z)) renderer.shadowMap.needsUpdate = true;
    },
    /* zkoušky: přestavbu dokončit hned */
    finishRecenter: () => {
      while (job) recenterStep(1e9);
    },
    /* 2.3: výška obzoru krajiny v azimutu az (rad, od severu k východu) v radiánech, null bez krajiny */
    horizonEl: (az) => {
      return ter ? obzorV(az) : null;
    },
    /* 3.2: výška obzoru, který tvoří jen domy (rad), null bez domů */
    domyEl: (az) => {
      if (!ter || !budObzor) return null;
      obzorDomu();
      const b = (((((az * 180) / Math.PI) % 360) + 360) % 360) * 2,
        k = Math.floor(b);
      return Math.max(hBud[k % 720], hBud[(k + 1) % 720]);
    },
    /* výška krajiny v bodě (m, místní soustava) – zkoušky */
    yAt: (x, z) => (ter ? ter.yAt(x, z) : null),
    sky: (d) => {
      /* jas oblohy ve směru d (místní soustava) – zkoušky */
      const q = S.surf;
      if (!q || !atm) return null;
      return skyDir(atm, B[q.i].R, 0.002, d, [
        skyMat.uniforms.uS.value.x,
        skyMat.uniforms.uS.value.y,
        skyMat.uniforms.uS.value.z,
      ]);
    },
    dispose,
  };
}
