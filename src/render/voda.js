// Soustava 200 – voda v krajině (3.3): vlny, hladina s odrazem oblohy a krajiny (rovinné zrcadlo), průhled na dno, kaustiky a příboj.
// Vlnění počítá grafika každý snímek do dlaždice 6 × 6 m (26 vln podle rozptylového vztahu, navazuje do stran); z téže dlaždice se světlo
// zalomí na dno jako síť trojúhelníků a jas dna je poměr jejich ploch před lomem a po něm – přesně, se zaostřením i záhyby. Zmenšeniny
// dlaždice nesou i druhé mocniny sklonů, takže vlny menší než bod obrazu se promění v drsnost: třpyt a odraz u obzoru odpovídají
// měření Coxe a Munka (1954). Kde je voda a jak je hluboká, říká breh.js; zrcadlová kamera a šikmá blízká rovina podle repa Barrandov
// (O. Kaplan, MIT; Lengyel 2005). Popis a ceny: docs/KRAJINA.md 18.
import * as THREE from 'three';
import { DNO_MAX } from './teren.js';

const DLAZDICE = 6 /* strana dlaždice vln (m) */,
  N_VLN = 26,
  NV = 256,
  NK = 512,
  SIT = 160 /* dílků sítě světla na stranu */,
  OSTRENI = 1.4; /* hloubka (m), ve které se světlo dlaždice nejvíc soustředí */
const v2 = () => ({ value: new THREE.Vector2() }),
  v3 = () => ({ value: new THREE.Vector3() }),
  v4 = (...a) => ({ value: new THREE.Vector4(...a) });
const prazdna = (r, g, b, a) => {
  const t = new THREE.DataTexture(new Uint8Array([r, g, b, a]), 1, 1);
  t.needsUpdate = true;
  return t;
};
const NIC = prazdna(0, 0, 0, 0),
  JEDNA = prazdna(255, 255, 255, 255);

/* uniformy společné pro krajinu i hladinu: uVo výška hladiny v místě přistání, 1/(2R), výška příboje, je tu voda; uVk útlum na metr,
   uVr odrazivost hluboké vody, uVe světlo dopadající na hladinu / π, uVs směr ke Slunci pod vodou a propustnost hladiny, uVn síla vln,
   hloubka zaostření kaustik, kaustiky, čas; uZr 1 = právě se kreslí zrcadlo */
export const VO = {
  uVo: v4(0, 0, 0, 0),
  uVk: v3(),
  uVr: v3(),
  uVe: v3(),
  uVs: v4(0, 1, 0, 1),
  uVn: v4(0, OSTRENI, 0, 0),
  tVln: { value: NIC },
  tKau: { value: JEDNA },
  uZr: { value: 0 },
};
/* jen hladina: směry ke Slunci a Měsíci ve světě, obloha odrazu, zrcadlo krajiny; uVh průhledná, pěna, jezero, noc */
export const VH = {
  uSlW: v3(),
  uMoW: v3(),
  tKup: { value: NIC },
  uKup: { value: 1 },
  tZrc: { value: NIC },
  tZrh: { value: NIC } /* hloubka obrazu zrcadla a převod log. hloubky (log2(dohled + 1)) */,
  uZrF: { value: 1 },
  uZrM: { value: new THREE.Matrix4() },
  uZrA: { value: 0 },
  uVh: v4(1, 1, 0, 0),
  uVd: v3() /* barva písku na dně pro úspornou verzi */,
};

/* lom světla na hladině podle Snella: oko vidí dno výš, než je (hůl ve vodě se „zlomí“), a tím víc, čím šikměji se dívá. Vrchol pod
   hladinou se kreslí na zdánlivé místo; skutečná výška zůstává ve vWp pro hloubku, stíny a útlum. Hledá se bod hladiny, kterým
   paprsek prošel (Newton, 4 kroky). */
export const LOM_VS = `
uniform vec4 uVo;
uniform float uZr;
varying float vZd;
float zdani(vec3 p){
  float hl = uVo.x - dot(p.xz, p.xz) * uVo.y, h = hl - p.y, H = cameraPosition.y - hl;
  if (uVo.w < 0.5 || uZr > 0.5 || h <= 0.0 || H < 0.02) return p.y;
  float d = length(p.xz - cameraPosition.xz) + 1e-4, x = d;
  for (int i = 0; i < 4; i++) {
    float q = x * x + H * H, s2 = x * x / q, c = 1.7769 - s2, w = sqrt(c), t = sqrt(s2) / w;
    x = max(x - (x + h * t - d) / (1.0 + h * 1.7769 * H * H / (c * w * q * sqrt(q))), 1e-5);
  }
  return cameraPosition.y - H * d / x;
}`;
export const LOM = `
 vZd = zdani(vWp);
 if (vZd != vWp.y) { mvPosition.xyz += (viewMatrix * vec4(0.0, vZd - vWp.y, 0.0, 0.0)).xyz; gl_Position = projectionMatrix * mvPosition; }`;

/* ---- text pro všechny látky krajiny: co je pod hladinou, světlo ve vodě, mokrý břeh ---- */
/* dech moře u břehu (pár decimetrů). Za 200 m se ztrácí: hladina ho počítá jen ve vrcholech sítě, dno v každém bodě obrazu, a kde jsou vrcholy
   dál od sebe než vlna, se obojí rozešlo až o decimetr – dno pak prosvítalo hladinou jako tmavé čárky pod obzorem */
export const VODA_VS = `
uniform vec4 uVo, uVn;
float priboj(vec2 p){ return uVo.z * (1.0 - smoothstep(60.0, 200.0, distance(p, cameraPosition.xz))) * sin(uVn.w * 0.9 + 2.3 * sin(p.x * 0.021 + p.y * 0.013) + 1.9 * sin(p.y * 0.017 - p.x * 0.009)); }`;
export const VODA_PARS = `${VODA_VS}
uniform vec4 uVs;
uniform vec3 uVk, uVr, uVe;
uniform sampler2D tVln, tKau;
uniform float uZr, uKup;
uniform sampler2D tKup;
/* obloha ve směru d (svět: x východ, y nahoru, z jih) z rozvinuté polokoule */
vec3 kupole(vec3 d){ return textureLod(tKup, vec2(atan(d.x, -d.z) * 0.15915494 + 0.5, sqrt(asin(clamp(d.y, 0.0, 1.0)) * 0.63661977)), 0.0).rgb * uKup; }
#ifdef LOM
varying float vZd;
#else
#define vZd vWp.y
#endif
float gHl = -100.0, gMok = 0.0; /* hloubka pod hladinou (m), mokrost břehu */
/* směr k oku, jak paprsek vyšel z hladiny (po lomu) */
vec3 kOku(){ return normalize(cameraPosition - vec3(vWp.x, vZd, vWp.z)); }
float hladY(vec2 p){ return uVo.x - dot(p, p) * uVo.y + priboj(p); }
/* kaustiky: tatáž síť světla po oktávách zmenšená pro mělčinu a zvětšená pro hloubku */
float kaustika(vec2 p, float h){
  float n = clamp(log2(max(h, 0.01) / uVn.y), -2.0, 2.0), f = min(floor(n), 1.0), t = n - f, m = 1.0 / (${DLAZDICE.toFixed(1)} * exp2(f));
  vec2 dx = dFdx(p) * m, dy = dFdy(p) * m;
  float a = textureGrad(tKau, p * m + f * 0.37, dx, dy).r, b = textureGrad(tKau, p * m * 0.5 + (f + 1.0) * 0.37, dx * 0.5, dy * 0.5).r;
  float s = uVn.z * smoothstep(0.0, 0.28 * uVn.y, h) * (1.0 - smoothstep(6.0 * uVn.y, 15.0 * uVn.y, h));
  return mix(1.0, mix(a, b, smoothstep(0.15, 0.85, t)), s);
}`;
/* na začátku: hloubka bodu; kresba dna se vlní lomem pohledu na hladině */
export const VODA_ZAC = `
if (uVo.w > 0.5) {
  gHl = hladY(vWp.xz) - vWp.y;
  if (uZr > 0.5 && gHl > 0.02) discard;
  if (gHl > 0.0) {
    vec3 vv = kOku(); float ct = sqrt(1.0 - (1.0 - vv.y * vv.y) * 0.5653);
    vec2 hh = vv.xz * (0.752 / ct) * gHl, g = texture2D(tVln, (vWp.xz + hh) / ${DLAZDICE.toFixed(1)}).xy;
    vWp.xz += g * min(gHl, 3.0) * 0.32 * uVn.x / (ct * ct);
  }
}`;
/* hloubka v paměti: v trojúhelníku, který vystupuje z vody, je dno po lomu výš než hladina a prosvítalo by přes ni – posune se
   těsně za bod, kde týž paprsek protne hladinu */
export const VODA_HLOUBKA = `
if (gHl > 0.0 && uZr < 0.5) {
  float hK = cameraPosition.y - hladY(vWp.xz), wT = vFragDepth > 1.0 ? vFragDepth - 1.0 : 1.0e7;
  if (hK > 0.0) gl_FragDepth = log2(1.0 + max(wT, wT * hK / max(cameraPosition.y - vZd, 1e-3) * (1.0004 + 0.00001 * wT) + 0.003)) * logDepthBufFC * 0.5;
}`;
/* po barvě látky: mokrý písek a skála jsou tmavší a lesklé, pod vodou žádný lesk */
export const VODA_LATKA = `
if (uVo.w > 0.5 && gHl > -1.2) {
  if (gHl > 0.0) { gF0 = 0.0; gPro = 0.0; gJis = 0.0; diffuseColor.rgb *= vec3(0.62, 0.61, 0.60); }
  else {
    float hv = -gHl; gMok = 1.0 - smoothstep(uVo.z * 0.5 + 0.015, uVo.z * 1.6 + 0.13, hv);
    #ifdef KAMEN
    gMok = max(gMok, 1.0 - smoothstep(uVo.z * 2.0 + 0.05, uVo.z * 4.0 + 0.3, hv));
    #endif
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.62, 0.61, 0.60), gMok); /* vodou nasáklá zrnka odrážejí méně (Lekner a Dorf 1988) */
    gDr = mix(gDr, 0.42, gMok * 0.9); gF0 = mix(gF0, 0.022, gMok);
  }
}`;
/* po osvětlení: útlum světla po cestě od Slunce, od oblohy a k oku, kaustiky a rozptyl ve vodě */
export const VODA_SVETLO = `
if (gHl > 0.0) {
  vec3 vv = kOku(); float ct = sqrt(1.0 - (1.0 - vv.y * vv.y) * 0.5653), dv = min(gHl / ct, 80.0);
  float kk = 1.0;
  if (uVn.z > 0.0 && gHl < 15.0 * uVn.y) kk = kaustika(vWp.xz + uVs.xz * (gHl / uVs.y), gHl);
  vec3 tv = exp(-uVk * dv);
  reflectedLight.directDiffuse *= exp(-uVk * (gHl / uVs.y)) * uVs.w * kk * tv;
  reflectedLight.indirectDiffuse *= exp(-uVk * (gHl * 1.2)) * 0.95 * tv;
  reflectedLight.directDiffuse += uVr * uVe * (1.0 - exp(-uVk * (gHl * 1.2 + dv)));
}`;

/* ---- hladina ---- */
export const HLADINA_VS_PARS = `
attribute float hlb, brh;
varying float vHlb, vBrh;`;
export const HLADINA_VS = `
 { vec2 wq = (modelMatrix * vec4(transformed, 1.0)).xz; float pb = priboj(wq); transformed.y += pb; vHlb = hlb + pb; vBrh = brh; }`;
export const HLADINA_PARS = `
#define VODA 1
float gWat = 0.0; /* jak silně se tu zrcadlí Slunce (zlatá cesta) */
varying float vHlb, vBrh;
uniform vec3 uSunC, uMoonC, uSlW, uMoW, uVd;
uniform float uSunAR, uMoonAR, uZrA;
uniform vec4 uVh;
uniform sampler2D tZrc, tZrh, uSceneT, uTT; uniform float uZrF;
/* ploška vlny odkloněná od oka je schovaná za hřbetem před ní: na jejím místě je vidět ploška skloněná stejně strmě k oku. Bez toho odrážela
   patu protějšího útesu a na hladině zbyly tmavé čárky */
vec3 videt(vec3 n, vec3 kO, float mez){ return normalize(n + kO * (2.0 * n.y * max(0.0, mez - dot(n, kO) / max(n.y, 0.05)))); }
uniform mat4 uZrM, uProjW;
float wGGX(vec3 N, vec3 V, vec3 L, float a2) {
  vec3 H = normalize(L + V);
  float NH = max(dot(N, H), 0.0), dd = NH * NH * (a2 - 1.0) + 1.0;
  float D = a2 / (3.14159 * dd * dd), F = 0.02 + 0.98 * pow(1.0 - max(dot(H, V), 0.0), 5.0);
  float NL = max(dot(N, L), 0.0), NV = max(dot(N, V), 0.0), k = sqrt(a2) * 0.5;
  float G = (NL / (NL * (1.0 - k) + k)) * (NV / (NV * (1.0 - k) + k));
  return min(D * F * G / max(4.0 * NV, 0.04), 60.0);
}`;
export const HLADINA_SVETLO = `
#ifdef PODKLAD
/* tam, kudy paprsek minul dno (za hranou mělčiny), je vidět jen voda sama */
if (vHlb < 0.4) discard;
reflectedLight.directDiffuse = uVr * uVe; reflectedLight.indirectDiffuse = vec3(0.0); diffuseColor.a = 1.0;
#else
{
  if (vHlb < -0.002) discard;
  vec3 Vw = cameraPosition - vWp; float dW = length(Vw); Vw /= dW;
  vec2 P = vWp.xz;
  /* vlny: táž dlaždice ve čtyřech velikostech a natočeních (1,9 až 77 m); u břehu dlouhé vlny slábnou */
  const mat2 R1 = mat2(0.80, 0.60, -0.60, 0.80), R2 = mat2(0.39, -0.92, 0.92, 0.39);
  float me = smoothstep(0.0, 2.5, vHlb), jz = uVh.z;
  vec4 a = texture2D(tVln, P / 6.0), b = texture2D(tVln, R1 * P / 21.0 + 0.23), c = texture2D(tVln, R2 * P / 1.9 + 0.61), d = texture2D(tVln, R2 * P / 77.0 + 0.4);
  float vit = 1.0;
  /* jezero: vítr ho čeří po pruzích, mezi nimi je hladina skoro zrcadlo */
  if (jz > 0.5) { float w1 = textureLod(uDet, P * vec2(0.0016, 0.0021) + vec2(uVn.w * 0.0004, 0.0), 3.5).r + 0.4 * textureLod(uDet, P * 0.0083 + 0.2, 3.0).r; vit = mix(0.12, 1.5, smoothstep(0.66, 0.84, w1)); }
  vec4 A = uVn.x * vit * vec4(0.45, 0.46 * mix(0.35, 1.0, me), 0.26, 0.36 * me * (1.0 - 0.7 * jz));
  vec2 g = a.xy * A.x + (b.xy * R1) * A.y + (c.xy * R2) * A.z + (d.xy * R2) * A.w,
    rz = max(a.zw - a.xy * a.xy, 0.0) * A.x * A.x + max(b.zw - b.xy * b.xy, 0.0) * A.y * A.y + max(c.zw - c.xy * c.xy, 0.0) * A.z * A.z + max(d.zw - d.xy * d.xy, 0.0) * A.w * A.w;
  float mT = 0.05 * dot(A, A) + 0.0015 * uVn.x + 0.00004;
  /* u obzoru pokrývá bod obrazu stovky metrů: všechny vlny jsou menší než on a zbude z nich jen drsnost */
  float fv = 1.0 - smoothstep(30.0, 160.0, max(length(dFdx(P)), length(dFdy(P)))); g *= fv;
  float mss = mix(mT, rz.x + rz.y + 0.0015 * uVn.x + 0.00004, fv);
  /* příboj: hřbety rovnoběžné s břehem, k němu se zkracují a lámou se tam, kde je hloubka srovnatelná s jejich výškou (uVo.z) */
  float pe = 0.0;
  if (uVh.y > 0.0 && vBrh < 70.0) {
    float sum1 = textureLod(uDet, P * 0.0045, 4.5).r + 0.6 * textureLod(uDet, P * 0.017 + 0.3, 4.0).r, sum2 = texture2D(uDet, P * 0.031 + 0.7).r,
      fz = sqrt(max(vBrh, 0.0) + 1.5) * 1.25 + uVn.w * 0.38 + sum1 * 3.2, u = fract(fz), id = floor(fz);
    float sl = fract(sin(id * 12.99) * 43758.5) * 0.7 + 0.3, vy = smoothstep(55.0, 12.0, vBrh) * smoothstep(0.05, 0.3, vHlb) * uVh.y * sl;
    vec2 ds = vec2(dFdx(vBrh), dFdy(vBrh)), dPx = dFdx(P), dPy = dFdy(P);
    float dt = dPx.x * dPy.y - dPx.y * dPy.x;
    vec2 sm = abs(dt) > 1e-9 ? vec2(ds.x * dPy.y - ds.y * dPx.y, ds.y * dPx.x - ds.x * dPy.x) / dt : vec2(0.0);
    g += clamp(sm, -1.5, 1.5) * (smoothstep(0.6, 0.86, u) - 1.6 * smoothstep(0.86, 0.97, u) + 0.6 * smoothstep(0.97, 1.0, u)) * 0.16 * vy;
    /* pěna: čelo lámajícího se hřbetu, za ním se trhá do krajky a mizí; u čáry vody běží tam a zpátky */
    float kr1 = texture2D(tKau, P / 1.35 + g * 0.3).r, kr2 = texture2D(tKau, R1 * P / 3.1).r, krajka = smoothstep(0.55, 1.5, 0.55 * kr1 + 0.45 * kr2);
    float vv = max(uVo.z, 0.02), lom = smoothstep(7.0 * vv, 2.2 * vv, vHlb) * smoothstep(0.0, 0.6 * vv, vHlb) * uVh.y * smoothstep(0.35, 0.75, sl + 0.5 * sum2 - 0.2);
    pe = lom * (smoothstep(0.80, 0.97, u) * (1.0 - smoothstep(0.975, 1.0, u)) * (0.45 + 0.55 * krajka) + (1.0 - smoothstep(0.0, 0.45, u)) * 0.7 * krajka);
    float okr = 1.0 - smoothstep(0.012, 0.05 + 0.07 * sum2, vHlb);
    pe = max(pe, okr * uVh.y * (0.22 + 0.62 * krajka) * smoothstep(0.0, 0.012, vHlb));
    /* u skal, kde je hned hluboko, se voda zpění kolem kamenů */
    float ska = smoothstep(0.2, 0.9, vHlb) * (1.0 - smoothstep(0.3, 0.9 + 3.4 * sum2 * (0.7 + 0.3 * sin(uVn.w * 0.7 + sum1 * 9.0)), vBrh));
    pe = max(pe, ska * uVh.y * (0.2 + 0.8 * krajka));
    pe = clamp(pe, 0.0, 0.92) * (1.0 - smoothstep(160.0, 600.0, dW)); /* v dálce je pásek pěny tenčí než bod obrazu */
  }
  vec3 N = normalize(vec3(-g.x, 1.0, -g.y));
  /* odvrácené plošky vln schovají hřbety před nimi, vidět jsou hlavně ty skloněné k oku (Gaussovo rozdělení sklonů): u obzoru se
     proto odráží vyšší, tmavší obloha a moře je tam tmavší než nebe */
  float s1 = sqrt(mT * 0.5), vh = length(Vw.xz) + 1e-4, xx = Vw.y / (vh * s1), nt = s1 / sqrt(0.638 + xx * xx);
  vec3 kO = vec3(Vw.x, 0.0, Vw.z) / vh; float mezV = -0.5 * Vw.y / vh; vec3 Ne = videt(normalize(N + kO * nt), kO, mezV);
  float NV = clamp(dot(Ne, Vw), 0.01, 1.0), F = 0.02 + 0.98 * pow(1.0 - NV, 5.0);
  vec3 Rf = reflect(-Vw, Ne); Rf.y = max(Rf.y, 0.012); Rf = normalize(Rf);
  vec3 Ls = kupole(Rf);
  if (uVh.w > 0.02) {
    /* v noci i hvězdy, Měsíc a planety: z obrazu vesmíru, pokud je odražený směr v záběru */
    vec4 cp = uProjW * vec4((viewMatrix * vec4(Rf, 0.0)).xyz, 0.0); vec2 q = cp.xy / max(cp.w, 1e-4) * 0.5 + 0.5, m = step(vec2(0.0), q) * step(q, vec2(1.0));
    if (cp.w > 0.0) Ls += pow(texture2D(uSceneT, q).rgb, vec3(2.2)) * texture2D(uTT, q).rgb * m.x * m.y * uVh.w;
  }
  float zak = 0.0;
  if (uZrA > 0.0) {
    /* zrcadlo: odražený paprsek od vlnky se promítne do obrazu zrcadlové kamery; pět vzorků podél pohledu (Gaussovy váhy) protáhne odraz jako
       na skutečné vodě – se třemi zbyly z odrazu tmavé stěny ostré čárky v jednotlivých vlnkách */
    /* jak daleko za vlnkou stojí to, co se odráží: u paty útesu je to metr, ne 30 m. S pevnou vzdáleností odraz u břehu „přeskočil“ přes skálu
       na oblohu a z tmavé stěny zbyly jen čárky v jednotlivých vlnkách */
    vec3 Pw = vec3(P.x, uVo.x - dot(P, P) * uVo.y, P.y); float dE = length(Pw - cameraPosition), dO = 30.0;
    { vec4 q = uZrM * vec4(Pw + vec3(-Vw.x, max(Vw.y, 0.004), -Vw.z) * 30.0, 1.0); float zD = textureLod(tZrh, clamp(q.xy / max(q.w, 1e-3), 0.002, 0.998), 0.0).r;
      if (zD < 0.9999 && q.w > 0.0) dO = clamp((exp2(zD * uZrF) - 1.0) * (dE + 30.0) / q.w - dE, 0.4, 60.0); }
    vec4 z = vec4(0.0); float lod = clamp(log2(1.0 + sqrt(mss) * uRes.y * 0.10), 0.0, 4.0);
    for (int i = 0; i < 5; i++) {
      float ko = float(i) - 2.0, wk = abs(ko) > 1.5 ? 0.107 : abs(ko) > 0.5 ? 0.243 : 0.3;
      vec3 n3 = videt(normalize(N + kO * (nt + ko * 0.75 * s1)), kO, mezV), r3 = reflect(-Vw, n3); r3.y = max(r3.y, 0.004);
      vec4 q = uZrM * vec4(Pw + r3 * dO, 1.0);
      vec2 u = clamp(q.xy / max(q.w, 1e-3), 0.002, 0.998);
      z += textureLod(tZrc, u, lod) * wk;
    }
    zak = clamp(z.a, 0.0, 1.0) * uZrA;
    Ls = Ls * (1.0 - zak) + z.rgb * uZrA;
  }
  vec3 specS = uSunC * wGGX(N, Vw, uSlW, mss + uSunAR * uSunAR) * mix(1.0, gVid, uSunFrac) * (1.0 - zak);
  gWat = 1.0 - exp(-max(specS.r, max(specS.g, specS.b)) * 2.6);
  vec3 spec = specS + uMoonC * wGGX(N, Vw, uMoW, mss + uMoonAR * uMoonAR) * (1.0 - zak);
  /* 3.0b: odlesky se zachovaným odstínem – u nízkého Slunce zlatavá cesta po hladině, ne bílá; blízké záblesky smí být jasnější */
  { float mx = max(max(spec.r, spec.g), spec.b); spec *= min(1.0, mix(5.0, 2.2, smoothstep(15.0, 150.0, dW)) / max(mx, 1e-6)); }
  /* průhled na dno: hladina nechá projít 1 − F toho, co nakreslil terén; hluboká voda má jen vlastní barvu */
  float hl = max(vHlb, 0.0), bf = smoothstep(${(DNO_MAX * 0.55).toFixed(1)}, ${(DNO_MAX * 0.93).toFixed(1)}, hl), al;
  vec3 telo = uVr * uVe, rgb = Ls * F + spec;
  if (uVh.x > 0.5) { al = mix(F, 1.0, bf); rgb += telo * (1.0 - F) * bf; }
  else {
    /* úsporně: dno odhadne hladina sama z hloubky, neprůhledně */
    vec3 ex = exp(-uVk * hl * 2.5);
    rgb += (uVd * uVe * 0.62 * ex + telo * (1.0 - ex)) * (1.0 - F); al = 1.0;
  }
  float kr = smoothstep(0.0, 0.02, vHlb); rgb *= kr; al *= kr;
  if (pe > 0.0) { rgb = mix(rgb, vec3(0.80, 0.83, 0.85) * uVe * mix(0.75, 1.0, gVid), pe); al = mix(al, 1.0, pe); }
  reflectedLight.directDiffuse = rgb; reflectedLight.indirectDiffuse = vec3(0.0); diffuseColor.a = al;
}
#endif`;

/* ---- výpočet vln a světla na dně ---- */
const VS = `in vec3 position; out vec2 vUv; void main(){ vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const VLNY_FS = `precision highp float;
in vec2 vUv; out vec4 oC;
uniform vec4 uW[${N_VLN}]; /* počet vln na dlaždici ve směru x a z, sklon, fáze */
void main(){
  vec2 g = vec2(0.0);
  for (int i = 0; i < ${N_VLN}; i++) { vec4 w = uW[i]; g += normalize(w.xy) * w.z * cos(6.28318531 * dot(w.xy, vUv) + w.w); }
  oC = vec4(g, g * g);
}`;
const KAU_VS = `in vec3 position; uniform sampler2D tVln; uniform float uC; out vec2 vP, vQ;
void main(){ vP = position.xy; vQ = vP + texture(tVln, vP).xy * uC; gl_Position = vec4(vQ * 2.0 - 1.0, 0.0, 1.0); }`;
/* strop zesílení (6×) v ohniscích ubere světlu stále stejných 7 % (změřeno 0,926–0,933 v pěti časech, t_voda): vrátí se násobkem */
const KAU_STROP = '1.075';
const KAU_FS = `precision highp float;
in vec2 vP, vQ; out vec4 oC;
void main(){ vec2 a = dFdx(vP), b = dFdy(vP), c = dFdx(vQ), d = dFdy(vQ);
  float j = abs(a.x * b.y - a.y * b.x) / max(abs(c.x * d.y - c.y * d.x), 1e-12);
  oC = vec4(min(j, 6.0) * ${KAU_STROP}); }`;

/** Vlny dlaždice: celé počty vln na stranu (navazuje), směry kolem větru, sklon stálý, úhlová rychlost z rozptylového vztahu. */
export function spektrum(seed = 2) {
  let s = seed * 7919 + 17;
  const rnd = () => ((s = (Math.imul(s, 1103515245) + 12345) | 0) >>> 0) / 4294967296,
    nor = () => Math.sqrt(-2 * Math.log(1 - rnd() * 0.999999)) * Math.cos(6.2831853 * rnd()),
    out = [],
    ma = new Set();
  for (let pokus = 0; out.length < N_VLN && pokus < 4000; pokus++) {
    const lam = 4.2 * Math.pow(0.24 / 4.2, (out.length + 0.5 * rnd()) / (N_VLN - 0.5)),
      a = 0.5 + 1.98 * nor(),
      m = Math.round((Math.cos(a) * DLAZDICE) / lam),
      n = Math.round((Math.sin(a) * DLAZDICE) / lam),
      kl = m + ',' + n;
    if ((!m && !n) || ma.has(kl) || ma.has(-m + ',' + -n)) continue;
    ma.add(kl);
    const k = (2 * Math.PI * Math.hypot(m, n)) / DLAZDICE;
    out.push({ m, n, sklon: 0.062, om: Math.sqrt(9.81 * k + 7.3e-5 * k * k * k), f: 6.2831853 * rnd() });
  }
  return out;
}

/** o = { renderer, tri (trojúhelník přes obraz), orth, kupole: látka oblohy kreslící celou kopuli } */
export function createVoda({ renderer, tri, orth }) {
  const vlny = spektrum(),
    uW = vlny.map((w) => new THREE.Vector4(w.m, w.n, w.sklon, w.f)),
    sc = new THREE.Scene(),
    pl = new THREE.Mesh(tri, null);
  pl.frustumCulled = false;
  sc.add(pl);
  let rtV = null,
    rtK = null,
    rtO = null,
    rtZ = null,
    mV = null,
    mK = null,
    sit = null,
    cas = -1,
    klicO = '';
  const dlazdice = (n, o = {}) => {
    const t = new THREE.WebGLRenderTarget(n, n, {
      type: THREE.HalfFloatType,
      depthBuffer: false,
      generateMipmaps: true,
      minFilter: THREE.LinearMipmapLinearFilter,
      magFilter: THREE.LinearFilter,
      wrapS: THREE.RepeatWrapping,
      wrapT: THREE.RepeatWrapping,
      ...o,
    });
    t.texture.anisotropy = 6;
    return t;
  };
  function priprav() {
    if (rtV) return;
    rtV = dlazdice(NV);
    rtK = dlazdice(NK, { samples: 4 });
    mV = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: VS,
      fragmentShader: VLNY_FS,
      uniforms: { uW: { value: uW } },
      depthTest: false,
      depthWrite: false,
      blending: THREE.NoBlending,
    });
    mK = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: KAU_VS,
      fragmentShader: KAU_FS,
      uniforms: { tVln: { value: null }, uC: { value: 0 } },
      depthTest: false,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
    });
    /* síť světla přesahuje dlaždici na každou stranu o tolik, kam nejdál světlo uhne */
    const p = 0.07,
      n = Math.round(SIT * (1 + 2 * p)),
      pos = new Float32Array((n + 1) * (n + 1) * 3),
      ix = new Uint32Array(n * n * 6);
    for (let j = 0, k = 0; j <= n; j++)
      for (let i = 0; i <= n; i++, k += 3) {
        pos[k] = -p + (i / n) * (1 + 2 * p);
        pos[k + 1] = -p + (j / n) * (1 + 2 * p);
      }
    for (let j = 0, k = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const a = j * (n + 1) + i;
        ix[k++] = a;
        ix[k++] = a + 1;
        ix[k++] = a + n + 2;
        ix[k++] = a;
        ix[k++] = a + n + 2;
        ix[k++] = a + n + 1;
      }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setIndex(new THREE.BufferAttribute(ix, 1));
    sit = new THREE.Scene();
    const m = new THREE.Mesh(geo, mK);
    m.frustumCulled = false;
    sit.add(m);
  }
  const barva = new THREE.Color();
  /** Vlny v čase t (s) a z nich kaustiky; nic se nepočítá dvakrát pro týž čas. */
  function krok(t, kaustiky) {
    priprav();
    if (t === cas) return;
    cas = t;
    for (let k = 0; k < N_VLN; k++) uW[k].w = (vlny[k].f - vlny[k].om * 0.85 * t) % 6.283185307179586;
    const rt = renderer.getRenderTarget(),
      ac = renderer.autoClear,
      ca = renderer.getClearAlpha();
    renderer.getClearColor(barva);
    renderer.autoClear = false;
    pl.material = mV;
    renderer.setRenderTarget(rtV);
    renderer.render(sc, orth);
    VO.tVln.value = rtV.texture;
    /* síť světla slouží i jako krajka pěny: v úsporné kvalitě stačí jeden nehybný obrázek */
    if (kaustiky || VO.tKau.value === JEDNA) {
      mK.uniforms.tVln.value = rtV.texture;
      mK.uniforms.uC.value = (0.2481 * OSTRENI) / DLAZDICE;
      renderer.setRenderTarget(rtK);
      renderer.setClearColor(0x000000, 0);
      renderer.clear(true, false, false);
      renderer.render(sit, orth);
      VO.tKau.value = rtK.texture;
    }
    renderer.setClearColor(barva, ca);
    renderer.autoClear = ac;
    renderer.setRenderTarget(rt);
  }
  /** Obloha celé polokoule pro odraz: počítá se jen, když se pohne Slunce nebo pozorovatel (klic). scena = látka oblohy v režimu kopule. */
  function obloha(klic, scena, pre) {
    if (!rtO)
      rtO = new THREE.WebGLRenderTarget(128, 64, {
        count: 2,
        type: THREE.HalfFloatType,
        depthBuffer: false,
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        wrapS: THREE.RepeatWrapping,
      });
    if (klic !== klicO) {
      klicO = klic;
      const rt = renderer.getRenderTarget();
      renderer.setRenderTarget(rtO);
      renderer.render(scena, orth);
      renderer.setRenderTarget(rt);
      rtO.pre = pre;
    }
    VH.tKup.value = rtO.textures[0];
    VH.uKup.value = pre / Math.max(1e-30, rtO.pre);
  }
  const zc = new THREE.PerspectiveCamera(),
    rov = new THREE.Plane(),
    nah = new THREE.Vector3(0, 1, 0),
    f = new THREE.Vector3(),
    u = new THREE.Vector3(),
    p = new THREE.Vector3(),
    q4 = new THREE.Vector4(),
    a4 = new THREE.Vector4(),
    pul = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
  /** Odraz krajiny: táž scéna z kamery převrácené pod hladinu (y) do cíle w × h; kresli(kamera, cíl) ji nakreslí. */
  function zrcadlo(cam, y, w, h, kresli) {
    if (!rtZ || rtZ.width !== w || rtZ.height !== h) {
      if (rtZ) rtZ.dispose();
      rtZ = new THREE.WebGLRenderTarget(w, h, {
        type: THREE.HalfFloatType,
        generateMipmaps: true,
        minFilter: THREE.LinearMipmapLinearFilter,
        magFilter: THREE.LinearFilter,
        depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType),
      });
    }
    p.setFromMatrixPosition(cam.matrixWorld);
    f.set(0, 0, -1).transformDirection(cam.matrixWorld);
    u.set(0, 1, 0).transformDirection(cam.matrixWorld);
    zc.position.set(p.x, 2 * y - p.y, p.z);
    zc.up.set(u.x, -u.y, u.z);
    zc.lookAt(p.x + f.x, 2 * y - p.y - f.y, p.z + f.z);
    zc.near = cam.near;
    zc.far = cam.far;
    zc.updateMatrixWorld(true);
    zc.projectionMatrix.copy(cam.projectionMatrix);
    /* o osminu širší záběr: vlnky ohýbají odraz i za kraj obrazu */
    zc.projectionMatrix.elements[0] /= 1.12;
    zc.projectionMatrix.elements[5] /= 1.12;
    VH.uZrM.value.copy(pul).multiply(zc.projectionMatrix).multiply(zc.matrixWorldInverse);
    /* šikmá blízká rovina: co je pod hladinou, do odrazu nepatří (Lengyel 2005) */
    rov.setFromNormalAndCoplanarPoint(nah, p.set(0, y - 0.05, 0)).applyMatrix4(zc.matrixWorldInverse);
    const M = zc.projectionMatrix.elements;
    q4.set((Math.sign(rov.normal.x) + M[8]) / M[0], (Math.sign(rov.normal.y) + M[9]) / M[5], -1, (1 + M[10]) / M[14]);
    a4.set(rov.normal.x, rov.normal.y, rov.normal.z, rov.constant);
    a4.multiplyScalar(2 / a4.dot(q4));
    M[2] = a4.x;
    M[6] = a4.y;
    M[10] = a4.z + 1;
    M[14] = a4.w;
    zc.projectionMatrixInverse.copy(zc.projectionMatrix).invert();
    kresli(zc, rtZ);
    VH.tZrc.value = rtZ.texture;
    VH.tZrh.value = rtZ.depthTexture;
    VH.uZrF.value = Math.log2(cam.far + 1);
    VH.uZrA.value = 1;
  }
  function uklid() {
    for (const t of [rtV, rtK, rtO, rtZ]) if (t) t.dispose();
    if (sit) sit.children[0].geometry.dispose();
    for (const m of [mV, mK]) if (m) m.dispose();
    rtV = rtK = rtO = rtZ = mV = mK = sit = null;
    cas = -1;
    klicO = '';
    VO.tVln.value = NIC;
    VO.tKau.value = JEDNA;
    VH.tKup.value = VH.tZrc.value = VH.tZrh.value = NIC;
    VH.uZrA.value = 0;
    VO.uVo.value.w = 0;
  }
  return {
    krok,
    obloha,
    zrcadlo,
    uklid,
    /* zkoušky: cíle vln, světla, oblohy a zrcadla */
    cile: () => ({ vlny: rtV, kaustiky: rtK, obloha: rtO, zrcadlo: rtZ }),
  };
}
