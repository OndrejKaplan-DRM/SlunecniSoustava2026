// Soustava 200 – fasády, střechy a ulice měst a vesnic v krajině Země (3.2). Okna, vchody, lodžie a římsy jsou vlastní modely
// vykreslené předem v Blenderu jako dlaždice „jedno okno × jedno patro“ (tools/krajina/fasady.py), tašky, dlažba a asfalt hotové
// povrchy ambientCG (CC0). Shader dlaždice rozmístí podle šířky a výšky domu, obarví omítku, večer rozsvítí okna a lampy.
// Ulice se kreslí na zem ve stejné síti, ve které stojí domy (budovy.js).
import * as THREE from 'three';
import { AS } from '../core/asset.js';

const VRSTEV = 19;
/* než se dlaždice načtou (stovky ms), nakreslí se hrubé náhradní 64 × 64 ve stejných barvách: domy tak nikdy nejsou holé kvádry.
   Obdélník okna, dveří nebo výkladu [vlevo, vpravo, shora, dolů] a barva podle vrstvy, zeď světlá k obarvení omítkou */
const OKNO = [0.34, 0.66, 0.17, 0.72, 72, 76, 78],
  DVERE = [0.36, 0.64, 0.3, 1, 75, 53, 40],
  VYKLAD = [0.12, 0.88, 0.3, 0.92, 92, 100, 93],
  NAHRADA = [OKNO, OKNO, OKNO, DVERE, VYKLAD, null, OKNO, VYKLAD, DVERE, OKNO, OKNO, OKNO, DVERE, OKNO, DVERE];
const PLNE = { 15: [78, 80, 79], 16: [125, 74, 48], 17: [140, 138, 130], 18: [65, 65, 63] };
function nahrada(druha) {
  const n = 64,
    d = new Uint8Array(n * n * 4 * VRSTEV);
  for (let k = 0, o = 0; k < VRSTEV; k++)
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++, o += 4) {
        const w = NAHRADA[k],
          u = (x + 0.5) / n,
          v = (y + 0.5) / n,
          e = w ? Math.min(u - w[0], w[1] - u, v - w[2], w[3] - v) : -1,
          sklo = e > 0.03,
          b = PLNE[k] || (sklo ? w.slice(4) : e > 0 ? [186, 186, 184] : [204, 204, 204]);
        if (druha) {
          d[o] = PLNE[k] || e > 0 ? 0 : 255;
          d[o + 1] = k === 15 ? 80 : sklo && w !== DVERE ? 115 : 0;
          d[o + 3] = 128;
        } else {
          d[o] = b[0];
          d[o + 1] = b[1];
          d[o + 2] = b[2];
          d[o + 3] = 128;
        }
      }
  return pole(d, n, !druha);
}
function pole(data, n, srgb) {
  const t = new THREE.DataArrayTexture(data, n, n, VRSTEV);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}
/* společné uniformy: tFa = barva a normála nahoru, tFb = omítka, noční jas oken, doplňková barva a normála doprava;
   uMe = střed, poloměr a natočení města, uMn = místo pozorovatele v síti ulic (náměstí), uSi = silnice vesnic: střed a půldélka
   se směrem (x, z) */
export const FA = {
  tFa: { value: nahrada(false) },
  tFb: { value: nahrada(true) },
  uMe: { value: new THREE.Vector4(0, 0, 0, 0) },
  uMn: { value: new THREE.Vector2() },
  uMf: { value: new THREE.Vector2() } /* fáze členitého okraje města (budovy.js mestoDc) */,
  uSi: { value: Array.from({ length: 6 }, () => new THREE.Vector4()) },
  /* večer podle výšky Slunce: 0 = den, 1 = svítí všechno (od −1° přibývá oken, lampy naskočí kolem −3°). Dřív se svítilo až podle
     nočního vidění oka, a modrá hodina tak byla mrtvé město bez jediného světla. */
  uVec: { value: 0 },
};
export const nastavVecer = (vyskaSlunce) => {
  const t = Math.max(0, Math.min(1, (-1 - vyskaSlunce) / 5));
  return (FA.uVec.value = t * t * (3 - 2 * t));
};
/* nastaví ulice a silnice podle toho, co postavil generátor domů (bud = výsledek buildBudovy, null = žádné) */
export function nastavUlice(bud) {
  const M = bud && bud.mesto;
  if (M) FA.uMe.value.set(M.cx, M.cz, M.R, M.ax);
  else FA.uMe.value.set(0, 0, 0, 0);
  if (M) FA.uMn.value.set(M.ni * 70, M.nj * 70);
  if (M) FA.uMf.value.set(M.f1, M.f2);
  const s = (bud && bud.silnice) || [];
  FA.uSi.value.forEach((v, k) =>
    s[k] ? v.set(s[k][0], s[k][1], Math.cos(s[k][2]) * s[k][3], Math.sin(s[k][2]) * s[k][3]) : v.set(0, 0, 0, 0)
  );
}
let slib = null;
/* N = strana vrstvy v bodech: 512, na telefonu a v úsporné kvalitě 256 */
export function nactiFasady(uspora, hotovo) {
  if (slib) return slib;
  const N = uspora ? 256 : 512;
  slib = fetch(AS('krajina/fasady.webp'))
    .then((r) => {
      if (!r.ok) throw new Error('http');
      return r.blob();
    })
    .then((b) => createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }))
    .then(async (bm) => {
      const c = document.createElement('canvas'),
        n = N * N,
        B = bm.width / VRSTEV;
      c.width = N;
      c.height = 6 * N;
      const g = c.getContext('2d', { willReadFrequently: true }),
        a = new Uint8Array(n * 4 * VRSTEV),
        d = new Uint8Array(n * 4 * VRSTEV);
      for (let k = 0; k < VRSTEV; k++) {
        /* po vrstvách s oddechem, ať se obraz při načítání nezasekne */
        if (k) await new Promise((ok) => setTimeout(ok, 0));
        g.drawImage(bm, k * B, 0, B, 6 * B, 0, 0, N, 6 * N);
        const p = g.getImageData(0, 0, N, 6 * N).data;
        for (let i = 0; i < n; i++) {
          const o = (k * n + i) * 4,
            q = i * 4;
          a[o] = p[q];
          a[o + 1] = p[q + 1];
          a[o + 2] = p[q + 2];
          a[o + 3] = p[q + 20 * n];
          d[o] = p[q + 4 * n];
          d[o + 1] = p[q + 8 * n];
          d[o + 2] = p[q + 12 * n];
          d[o + 3] = p[q + 16 * n];
        }
      }
      bm.close();
      for (const [u, t] of [
        [FA.tFa, pole(a, N, true)],
        [FA.tFb, pole(d, N, false)],
      ]) {
        u.value.dispose();
        u.value = t;
      }
      if (hotovo) hotovo();
      return true;
    })
    .catch(() => false);
  return slib;
}

/* noční vidění barvy potlačuje; co svítí (okna, lampy), si svou barvu nechá */
export const sviti = (fs, co) =>
  fs
    .replace('uNight * 0.8)', 'uNight * 0.8 * (1.0 - smoothstep(0.02, 0.2, totalEmissiveRadiance.r)))')
    .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n  totalEmissiveRadiance += ${co};`);

/* kaluže světla pouličních lamp (lampy stojí ve stejné síti, budovy.js); potřebuje uMe a uVec */
export const LAMPY = `
float lampy(vec2 p) {
  if (uMe.z < 1.0) return 0.0;
  vec2 d = p - uMe.xy; float cs = cos(uMe.w), sn = sin(uMe.w);
  vec2 q = vec2(cs * d.x + sn * d.y, cs * d.y - sn * d.x), s = abs(35.0 - abs(mod(q + 35.0, 70.0) - 35.0)) - 6.0, t = abs(mod(q.yx, 35.0) - 17.5), e = s * s + t * t;
  return (exp(-e.x / 46.0) + exp(-e.y / 46.0)) * smoothstep(0.25, 0.8, uVec);
}`;
/* záblesk Slunce (gGl) jen tam, kam Slunce opravdu svítí: podíl osvětlení proti stavu bez stínu */
export const zablesk = (fs) =>
  sviti(fs, 'gEm').replace(
    '#include <lights_fragment_end>',
    `#include <lights_fragment_end>
  #if NUM_DIR_LIGHTS > 0
  /* zeď odvrácená od Slunce: vyvýšené kraje oken a svody (normála z dlaždice) by přesto chytaly přímé světlo */
  if (directionalLights[0].color.r > 1e-5) reflectedLight.directDiffuse *= smoothstep(-0.01, 0.07, dot(nonPerturbedNormal, directionalLights[0].direction));
  if (gGl.r > 0.001) {
    vec3 plne = diffuseColor.rgb * directionalLights[0].color * RECIPROCAL_PI * max(dot(normal, directionalLights[0].direction), 0.01);
    totalEmissiveRadiance += gGl * clamp(dot(reflectedLight.directDiffuse, vec3(1.0)) / max(dot(plne, vec3(1.0)), 1e-6), 0.0, 1.0);
  }
  #endif`
  );
/* ulice na zemi: vozovka 10 m, obrubník, chodník z kostek, přechody, náměstí kolem pozorovatele, večer kaluže světla lamp */
export const ULICE_PARS = `
uniform highp sampler2DArray tFa, tFb;
uniform float uVec;
uniform vec4 uMe, uSi[6]; uniform vec2 uMn, uMf;
vec3 gUe = vec3(0.0); vec2 gUn = vec2(0.0);
${LAMPY}
void ulice(vec2 p, inout vec3 c) {
  vec2 d = p - uMe.xy; float dc = length(d) / uMe.z;
  if (dc > 0.7 && dc < 1.4) { float th = atan(d.y, d.x); dc *= 1.0 + 0.14 * sin(2.0 * th + uMf.x) + 0.10 * sin(5.0 * th + uMf.y); }
  float cs = cos(uMe.w), sn = sin(uMe.w);
  vec2 q = vec2(cs * d.x + sn * d.y, cs * d.y - sn * d.x), gx = dFdx(q), gy = dFdy(q);
  float w = max(length(gx), length(gy)) * 0.7 + 0.004;
  if (dc > 1.05) return;
  vec2 s2 = 35.0 - abs(mod(q + 35.0, 70.0) - 35.0), n2 = abs(q - uMn);
  float s = min(s2.x, s2.y), k = max(s2.x, s2.y), okr = 1.0 - smoothstep(0.93, 1.03, dc);
  float nam = 1.0 - smoothstep(25.5 - w, 25.5 + w, max(n2.x, n2.y));
  float voz = 1.0 - smoothstep(5.0 - w, 5.0 + w, s), dl = max(1.0 - smoothstep(10.4 - w, 10.4 + w, s), nam) * (1.0 - voz);
  vec4 K = textureGrad(tFa, vec3(q / 1.35, 17.0), gx / 1.35, gy / 1.35), V = textureGrad(tFa, vec3(q / 4.0, 18.0), gx / 4.0, gy / 4.0);
  float nx = textureGrad(tFb, vec3(q / 1.35, 17.0), gx / 1.35, gy / 1.35).a, blizko = 1.0 - smoothstep(0.2, 0.9, w);
  /* světlejší pásy v dlažbě náměstí po pěti metrech */
  vec2 pa = abs(mod(q - uMn + 2.5, 5.0) - 2.5);
  vec3 kam = K.rgb * mix(1.0, 1.35, nam * (1.0 - smoothstep(0.24, 0.24 + w, min(pa.x, pa.y)))) * (0.86 + 0.28 * texture2D(uDet, q * 0.021).r);
  vec3 u = mix(mix(c, kam, dl), V.rgb * (1.0 + 0.35 * texture2D(uDet, q * 0.013).r), voz);
  u = mix(u, vec3(0.34, 0.33, 0.31), 1.0 - smoothstep(0.12, 0.12 + w, abs(s - 5.1)));
  float cary = max((1.0 - smoothstep(0.06, 0.06 + w, s)) * step(fract(k / 6.0), 0.5) * step(13.0, k),
    step(6.4, k) * step(k, 9.6) * step(s, 4.6) * step(0.5, fract(s / 1.1 + 0.25)));
  u = mix(u, vec3(0.55), cary * voz * blizko * 0.8);
  /* v suchých krajích navátý písek a prach, v zimě sníh: barva okolní země ve skvrnách, na vozovce méně */
  float pr = vPz.x * smoothstep(0.42, 0.68, texture2D(uDet, q * 0.019 + 0.2).r * 0.55 + texture2D(uDet, q * 0.0031).r * 0.45);
  u = mix(u, c * (0.72 + 0.5 * K.g), vPz.x * 0.3 + pr * (0.6 - 0.25 * voz));
  c = mix(c, u, okr);
  gUn = (vec2(nx, K.a) * 2.0 - 1.0) * dl * okr * blizko;
  gUe = c * vec3(1.0, 0.63, 0.32) * lampy(p) * 1.5 * okr;
}
/* vesnická silnice: asfalt 5,4 m, krajnice ze štěrku, vyšlapaný okraj trávy */
void silnice(vec2 p, inout vec3 c) {
  float s = 1e5, w = max(length(dFdx(p)), length(dFdy(p))) * 0.7 + 0.004;
  for (int i = 0; i < 6; i++) {
    vec2 v = uSi[i].zw, d = p - uSi[i].xy; float l = dot(v, v);
    if (l > 1.0) s = min(s, length(d - v * clamp(dot(d, v) / l, -1.0, 1.0)));
  }
  float n = texture2D(uDet, p * 0.11).r - 0.5;
  vec2 q = p / 4.0;
  vec3 V = textureGrad(tFa, vec3(q, 18.0), dFdx(q), dFdy(q)).rgb * (1.05 + 0.5 * texture2D(uDet, p * 0.017).r);
  if (s > 60.0) return;
  c = mix(c, vec3(0.17, 0.15, 0.115) * (0.8 + 0.5 * n), (1.0 - smoothstep(2.9 - w, 3.7 + w, s + n * 0.9)) * 0.85);
  c = mix(c, V, 1.0 - smoothstep(2.7 - w, 2.7 + w + 0.12, s + n * 0.25));
}`;
export const ULICE_BARVA = `
if (uMe.z > 1.0 && gHl < -1.6) ulice(vWp.xz, diffuseColor.rgb);
if (dot(uSi[0].zw, uSi[0].zw) > 1.0 && gHl < -1.6) silnice(vWp.xz, diffuseColor.rgb);`;
export const ULICE_NORM = `
  if (uMe.z > 1.0 && dot(gUn, gUn) > 1e-5) {
    float cs = cos(uMe.w), sn = sin(uMe.w);
    vec3 X = (viewMatrix * vec4(cs, 0.0, sn, 0.0)).xyz, Z = (viewMatrix * vec4(sn, 0.0, -cs, 0.0)).xyz;
    normal = normalize(normal + (X * gUn.x + Z * gUn.y) * 0.8);
  }`;

const DUM_VPARS = `
attribute float aCast; attribute vec4 aBud; attribute vec2 aBu2;
flat varying float vCast; flat varying vec4 vBud; flat varying vec2 vBu2; flat varying vec3 vLn; varying vec3 vLp;`;
const DUM_FPARS = `
uniform highp sampler2DArray tFa, tFb;
uniform float uVec;
flat varying float vCast; flat varying vec4 vBud; flat varying vec2 vBu2; flat varying vec3 vLn; varying vec3 vLp;
vec3 gEm = vec3(0.0), gGl = vec3(0.0); vec2 gNf = vec2(0.0);
float hf(vec3 p) { p = fract(p * vec3(0.1031, 0.1130, 0.0973) + 0.17); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
float pruh(float x, float s) { float i = floor(x), f = fract(x); return mix(hf(vec3(i, s, 1.7)), hf(vec3(i + 1.0, s, 1.7)), f * f * (3.0 - 2.0 * f)); }
vec3 omitka(float r, float styl) {
  float k = fract(r * 17.31);
  if (styl > 0.5 && styl < 1.5) return mix(mix(vec3(0.44, 0.31, 0.19), vec3(0.62, 0.50, 0.35), fract(r * 7.3)), vec3(0.34, 0.20, 0.12), step(0.78, k));
  if (styl > 1.5 && styl < 2.5) return k < 0.3 ? vec3(0.55, 0.53, 0.48) : k < 0.5 ? vec3(0.60, 0.52, 0.34) : k < 0.68 ? vec3(0.40, 0.46, 0.44) : k < 0.84 ? vec3(0.36, 0.35, 0.33) : vec3(0.56, 0.42, 0.30);
  return k < 0.17 ? vec3(0.58, 0.48, 0.30) : k < 0.32 ? vec3(0.52, 0.36, 0.17) : k < 0.44 ? vec3(0.36, 0.41, 0.27) : k < 0.56 ? vec3(0.53, 0.31, 0.22)
    : k < 0.7 ? vec3(0.42, 0.40, 0.37) : k < 0.87 ? vec3(0.62, 0.58, 0.49) : vec3(0.36, 0.41, 0.45);
}
vec3 doplnek(float r) { float k = fract(r * 23.7); return k < 0.25 ? vec3(0.50, 0.12, 0.07) : k < 0.5 ? vec3(0.10, 0.22, 0.34) : k < 0.75 ? vec3(0.55, 0.38, 0.08) : vec3(0.12, 0.28, 0.15); }
/* kostel: hladká omítka se světlým nárožím a římsou, vysoká okna s obloukem, ve věži okna zvonice; v noci nasvícený */
vec3 kostel(float r, float u, float v, float L, float H, float stit) {
  /* m = měřítko stavby (vesnický kostel 1, městský chrám asi 1,9) */
  float vez = step(2.0, H / L), m = vez > 0.5 ? L / 5.0 : clamp(H / 7.3, 0.8, 2.0), n = max(1.0, floor(L / (4.2 * mix(1.0, 1.25, step(1.4, m))))), b = L / n, x = abs(mod(u, b) - b * 0.5),
    w = fwidth(v) + fwidth(u) + 0.01, ya = mix(2.3 * m, H - 4.4 * m, vez), yb = mix(5.0 * m, H - 2.5 * m, vez), hr = mix(0.55, 0.62, vez) * m;
  vec3 om = fract(r * 9.0) < 0.55 ? vec3(0.62, 0.58, 0.48) : vec3(0.58, 0.43, 0.20), sv = vec3(0.68, 0.66, 0.60);
  float nar = smoothstep(L * 0.5 - 0.55 - w, L * 0.5 - 0.55 + w, abs(u - L * 0.5)), rim = smoothstep(H - 0.75 - w, H - 0.75 + w, v) + (1.0 - smoothstep(0.8 - w, 0.8 + w, v)) + vez * (1.0 - smoothstep(0.18, 0.18 + w, abs(v - H * 0.55)));
  vec3 c = mix(om, sv, clamp(nar + rim, 0.0, 1.0) * (1.0 - stit));
  float d = v > yb ? length(vec2(x, v - yb)) : max(x, ya - v + hr), ok = (1.0 - stit) * step(4.5, L);
  c = mix(c, sv, (1.0 - smoothstep(hr + 0.2 - w, hr + 0.2 + w, d)) * ok);
  float o = (1.0 - smoothstep(hr - w, hr + w, d)) * ok;
  c = mix(c, vec3(0.035, 0.04, 0.045), o) * mix(0.82, 1.0, smoothstep(0.0, 1.4, v + 3.0 * stit));
  gEm = c * vec3(1.0, 0.70, 0.40) * 0.55 * (1.0 - o) * smoothstep(0.35, 0.95, uVec) * mix(1.0, 0.45, clamp(v / max(H, 1.0), 0.0, 1.0));
  return c;
}
/* Pokoj za sklem (postup z Ondřejova modelu Barrandova, src/domy.js, MIT): paprsek od skla dopadne na stěnu, strop, podlahu nebo
   nábytek. q = metry od levého horního rohu okna, wh = rozměr okna, sl = sklon pohledu, sd = číslo okna. Vrací odrazivost za dne;
   zar = kolik okno svítí, když se v pokoji svítí. Záclona, závěsy, žaluzie nebo nic – každé okno jinak. */
vec3 pokoj(vec2 q, vec2 wh, vec2 sl, float sd, out vec3 zar) {
  vec3 rd = vec3(-sl, -1.0), rp = vec3(q + vec2(0.7, wh.y < 1.8 ? 0.25 : 0.12), 0.0), inv = 1.0 / (rd + vec3(1e-5));
  vec2 rw = vec2(wh.x + 1.4, 2.55);
  float zz = 3.4 + fract(sd * 3.3) * 1.6;
  vec3 tt = max((vec3(0.0, 0.0, -zz) - rp) * inv, (vec3(rw, 0.0) - rp) * inv);
  float t = min(min(tt.x, tt.y), tt.z), zadni = step(tt.z, min(tt.x, tt.y));
  vec3 hp = rp + rd * t, wc = mix(vec3(0.78, 0.74, 0.66), mix(vec3(0.55, 0.66, 0.62), vec3(0.80, 0.62, 0.50), fract(sd * 17.0)), fract(sd * 9.1) * 0.8);
  vec3 ic = mix(tt.y < tt.x ? (rd.y > 0.0 ? vec3(0.30, 0.20, 0.12) : vec3(0.85)) : wc * 0.85, wc, zadni);
  vec2 fq = hp.xy / rw;
  float fu = zadni * step(0.52, fq.y) * step(0.12 + 0.3 * fract(sd * 23.0), fq.x) * step(fq.x, 0.55 + 0.4 * fract(sd * 29.0)),
    ob = zadni * step(abs(fq.x - 0.3 - 0.4 * fract(sd * 71.0)), 0.09) * step(abs(fq.y - 0.3), 0.09);
  ic = mix(ic, mix(vec3(0.16, 0.11, 0.08), vec3(0.25, 0.27, 0.32), fract(sd * 31.0)), fu * 0.85);
  ic = mix(ic, vec3(0.35, 0.28, 0.20) * (0.6 + fract(sd * 37.0)), ob);
  float fall = 1.0 / (1.0 + t * t * 0.10), cs = fract(sd * 43.1);
  vec3 den = ic * 0.13 * fall;
  zar = ic * (0.45 + 0.55 * fall);
  vec2 cq = q - sl * 0.10;
  float fold = 0.5 + 0.5 * sin(cq.x * 34.0 + sin(cq.x * 9.0) * 2.0);
  if (cs < 0.40) { /* záclona */
    float s = 0.50 + 0.14 * fold + 0.12 * smoothstep(0.2, 1.0, cq.y / wh.y);
    den = mix(den, vec3(0.44, 0.435, 0.41) * (0.88 + 0.12 * fold), s); zar = mix(zar, vec3(0.62, 0.60, 0.55) * (0.88 + 0.12 * fold), s);
  } else if (cs < 0.62) { /* závěsy po stranách */
    float cw = wh.x * (0.16 + 0.2 * fract(sd * 51.0)), s = max(step(cq.x, cw), step(wh.x - cw, cq.x));
    vec3 cc = mix(vec3(0.55, 0.22, 0.16), mix(vec3(0.30, 0.36, 0.46), vec3(0.70, 0.62, 0.44), fract(sd * 61.0)), fract(sd * 57.0)) * (0.72 + 0.28 * fold);
    den = mix(den, cc * 0.55, s * 0.95); zar = mix(zar, cc * 0.5, s * 0.95);
  } else if (cs < 0.78) { /* žaluzie, spuštěná různě nízko */
    float by = wh.y * fract(sd * 67.0) * 1.1, s = step(cq.y, by) * mix(0.93, 0.75, smoothstep(0.35, 0.65, abs(fract(cq.y / 0.05) - 0.5) * 2.0));
    den = mix(den, vec3(0.43, 0.425, 0.41), s); zar = mix(zar, vec3(0.42, 0.41, 0.38), s);
  }
  if (cs > 0.30 && cs < 0.86) { /* květiny na parapetu */
    float kv = wh.y - 0.02 - cq.y, k = floor(cq.x * 2.5), n = 0.5 + 0.5 * sin(cq.x * 57.0 + sd * 50.0) * sin(cq.y * 49.0 + sd * 31.0),
      s = step(kv, 0.12 + 0.16 * fract(sd * 31.0 + k * 0.61)) * step(0.36, n) * step(0.55, fract(sd * 83.0 + k * 0.37)) * step(0.0, kv);
    den = mix(den, vec3(0.07, 0.13, 0.04), s); zar = mix(zar, vec3(0.05, 0.08, 0.03), s);
  }
  return den;
}
/* vrstvy: 0, 1 okno činžáku; 2 okno, 3 vchod a 4 obchod v přízemí; 5 římsa; 6 okno, 7 lodžie, 8 vchod a 9 přízemí paneláku;
   10, 11 okno a 12 dveře vesnice; 13 okno a 14 dveře hliněného domu; 15 sklo; 16 tašky; 17 kostky; 18 asfalt */
vec3 dum() {
  float r = vBud.x, styl = vBu2.x;
  vec3 Vw = normalize(cameraPosition - vWp), Nw = normalize(cross(dFdx(vWp), dFdy(vWp)));
  if (vCast > 2.5) { gEm = vec3(1.0, 0.70, 0.40) * 1.6 * smoothstep(0.25, 0.6, uVec); return vec3(0.5); } /* lampa */
  if (vCast > 1.5) return styl > 6.5 ? vec3(0.30, 0.27, 0.23) : styl > 5.5 && fract(r * 3.3) < 0.7 ? vec3(0.035, 0.04, 0.04) : vec3(0.15, 0.148, 0.145); /* podhled, sloup lampy a ústí komína, plochá střecha */
  if (vCast > 0.5) {
    float hs = length(vec2(vBud.z, vBud.w * 0.5)), sp = vLp.y / max(vBud.z, 0.01) * hs;
    vec3 T = vec3((abs(vLn.x) > 0.5 ? vLp.z : vLp.x) / 3.6 + r * 5.0, -sp / 3.6, 16.0);
    vec4 A = texture(tFa, T); float nx = texture(tFb, T).a, k = fract(r * 5.7);
    gNf = vec2(nx, A.a) * 2.0 - 1.0;
    float l = dot(A.rgb, vec3(0.3, 0.5, 0.2));
    return (k < 0.62 ? A.rgb * vec3(1.05, 0.95, 0.9) : k < 0.84 ? A.rgb * vec3(0.58, 0.62, 0.7) : vec3(l) * vec3(0.8, 0.88, 0.98)) * (0.82 + 0.36 * texture2D(uDet, T.xy * 0.31).r);
  }
  bool bok = abs(vLn.x) > 0.5;
  float L = bok ? vBud.w : vBud.y, u = (bok ? -vLp.z * sign(vLn.x) : vLp.x * sign(vLn.z)) + L * 0.5;
  float stit = step(6.5, styl); /* štít sedlové střechy: zeď od okapu nahoru */
  if (stit > 0.5) styl -= 7.0;
  if (styl > 5.5) return fract(r * 3.3) < 0.6 ? vec3(0.21, 0.10, 0.07) : vec3(0.40, 0.385, 0.36); /* komín, strojovna výtahu */
  float v = stit > 0.5 ? vLp.y : vLp.y - 0.3, H = vBud.z - 0.3;
  if (styl > 4.5) return kostel(r, u, v, L, H, stit);
  float cin = step(styl, 0.5), bw0 = cin > 0.5 ? 2.8 : 3.0, rim = cin * (1.0 - stit),
    g0 = cin > 0.5 ? 4.2 : styl > 3.5 ? 3.6 : styl > 1.5 && styl < 2.5 ? 2.8 : 3.0, fh0 = cin > 0.5 ? 3.4 : styl > 3.5 ? 3.6 : styl > 1.5 && styl < 2.5 ? 2.8 : 2.9;
  float nb = max(1.0, floor(L / bw0 + 0.3)), bw = L / nb, iu = clamp(floor(u / bw), 0.0, nb - 1.0), fu = clamp(u / bw - iu, 0.0, 1.0);
  float nf = max(0.0, floor((H - g0 - rim) / fh0 + 0.5)), fh = nf > 0.5 ? (H - g0 - rim) / nf : 1.0;
  if (nf < 0.5) g0 = max(1.0, H - rim);
  /* zeď k sousednímu domu v řadě nemá okna (bit 1 vlevo, bit 2 vpravo) */
  bool slepa = bok && stit < 0.5 && (vLn.x > 0.0 ? vBu2.y > 1.5 : mod(vBu2.y, 2.0) > 0.5);
  float lay = -1.0, hh = 1.0, fv = 0.0, il = 0.0, nah = hf(vec3(iu * 3.1 + r * 91.0, floor(v / 3.0) * 5.7, r * 57.0 + vLn.x * 3.0 + vLn.z * 7.0));
  if (stit > 0.5) {
    if (abs(u - L * 0.5) < 1.5 && vBud.z > 2.6 && styl > 2.5) { lay = 10.0; bw = 3.0; hh = 3.0; fu = (u - L * 0.5) / 3.0 + 0.5; fv = clamp((v + 0.45) / 3.0, 0.0, 1.0); il = 7.0; }
  } else if (rim > 0.5 && v > H - 1.0) { lay = 5.0; fv = v - H + 1.0; il = 99.0; }
  else if (v < g0) {
    hh = g0; fv = max(v, 0.0) / g0;
    if (cin > 0.5) lay = !bok && iu == floor(nb * 0.5) ? 3.0 : !bok && fract(r * 9.17) > 0.45 ? 4.0 : 2.0;
    else if (styl > 3.5) lay = 15.0;
    else if (styl > 2.5) lay = vLn.z > 0.5 && iu == floor(fract(r * 3.7) * nb) ? 12.0 : nah < 0.2 ? -1.0 : fract(r * 7.7) > 0.5 ? 11.0 : 10.0;
    else if (styl > 1.5) lay = bok ? -1.0 : mod(iu, 4.0) == 1.0 ? 8.0 : 9.0;
    else lay = vLn.z > 0.5 && iu == floor(nb * 0.5) ? 14.0 : nah < 0.5 ? -1.0 : 13.0;
  } else {
    float t = (v - g0) / fh; il = 1.0 + floor(t); fv = fract(t); hh = fh;
    if (cin > 0.5) lay = step(0.5, fract(r * 5.3));
    else if (styl > 3.5) lay = 15.0;
    else if (styl > 2.5) lay = nah < 0.15 ? -1.0 : fract(r * 7.7) > 0.5 ? 11.0 : 10.0;
    else if (styl > 1.5) lay = bok ? -1.0 : mod(iu + floor(r * 3.0), 3.0) == 1.0 ? 7.0 : 6.0;
    else lay = nah < 0.42 ? -1.0 : 13.0;
  }
  if (slepa) lay = -1.0;
  vec2 dx = vec2(dFdx(u) / bw, -dFdx(v) / hh), dy = vec2(dFdy(u) / bw, -dFdy(v) / hh);
  vec4 A = vec4(vec3(0.70), 0.5), B = vec4(1.0, 0.0, 0.0, 0.5);
  if (lay > -0.5) { vec3 T = vec3(fu, 1.0 - fv, lay); A = textureGrad(tFa, T, dx, dy); B = textureGrad(tFb, T, dx, dy); }
  gNf = vec2(B.a, A.a) * 2.0 - 1.0;
  if (lay < -0.5 && styl > 1.5 && styl < 2.5) { /* spáry mezi panely na slepé zdi */
    vec2 sp = abs(fract(vec2(u / 3.0, v / 2.8)) - 0.5) * vec2(3.0, 2.8), wp = vec2(fwidth(u), fwidth(v)) + 0.004;
    A.rgb *= 1.0 - 0.35 * max(smoothstep(1.485 - wp.x, 1.485 + wp.x, sp.x) / (1.0 + 30.0 * wp.x), smoothstep(1.385 - wp.y, 1.385 + wp.y, sp.y) / (1.0 + 30.0 * wp.y));
  }
  vec3 c = A.rgb * mix(vec3(1.0), omitka(r, styl) * 1.3, B.r) * mix(vec3(1.0), doplnek(r) * 1.4, B.b);
  c *= 0.88 + 0.24 * texture2D(uDet, vec2(u, v * 0.6) * 0.045 + r * 3.0).r;
  /* obdélník okna v dlaždici: vlevo, vpravo, shora, dolů */
  vec4 ob = lay < -0.5 ? vec4(-1.0) : lay < 1.5 ? vec4(0.312, 0.690, 0.145, 0.730) : lay < 2.5 ? vec4(0.270, 0.730, 0.207, 0.703) : lay == 6.0 ? vec4(0.186, 0.816, 0.156, 0.690)
    : lay == 10.0 ? vec4(0.316, 0.684, 0.220, 0.680) : lay == 11.0 ? vec4(0.250, 0.750, 0.234, 0.680) : lay == 13.0 ? vec4(0.375, 0.630, 0.266, 0.633) : vec4(-1.0);
  float px = fwidth(u) + fwidth(v), sd = hf(vec3(iu * 3.7 + r * 211.0, il * 5.3 + vLn.z * 4.0, r * 77.0 + vLn.x * 6.0));
  if (styl < 3.5 && il < 50.0) { /* stopy počasí (podle Barrandova): šmouhy, zatékání od římsy, špína pod rohy parapetů a u země */
    float jem = 1.0 - smoothstep(0.05, 0.25, px), nad = stit > 0.5 ? 9.0 : H - rim - v,
      s1 = smoothstep(0.50, 0.92, pruh(u * 2.3 + r * 7.0, 3.0) * 0.7 + pruh(u * 9.1 + r, 5.0) * 0.3),
      s2 = smoothstep(0.48, 0.86, pruh(u * 4.7 + r * 11.0, 7.0) * 0.55 + pruh(u * 17.3 + r * 5.0, 9.0) * 0.45) * smoothstep(3.6, 0.0, nad) * step(0.0, nad);
    float sp = 1.0 - (0.10 * s1 + 0.24 * s2) * mix(0.45, 1.0, jem) * B.r;
    if (ob.x > 0.0 && jem > 0.01) {
      float dy = (1.0 - fv - ob.w) * hh, e = min(fu - ob.x, ob.y - fu) * bw, g = exp(-abs(e) * 11.0) * (0.7 + 0.3 * sin(sd * 40.0)) * step(-0.3, e) + 0.55 * step(0.0, e) * smoothstep(0.58, 0.9, pruh(u * 13.0 + sd * 9.0, 11.0));
      sp *= 1.0 - 0.27 * clamp(g, 0.0, 1.0) * smoothstep(0.95, 0.05, dy) * smoothstep(0.02, 0.07, dy) * jem;
    }
    c *= sp;
    if (stit < 0.5) c *= mix(vec3(0.68, 0.66, 0.62), vec3(1.0), smoothstep(0.0, 0.5 + 1.3 * pruh(u * 0.9 + r * 3.0, 2.0), v));
    if (!bok && stit < 0.5 && (cin > 0.5 || styl > 2.5)) { /* okapový svod u levého kraje domu */
      float w = max(fwidth(u), 0.002), x = u - 0.17, k = clamp((0.055 - abs(x)) / w + 0.5, 0.0, 1.0) * min(1.0, 0.11 / w) * step(0.12, v) * step(v, H - rim * 0.95);
      c *= 1.0 - 0.28 * smoothstep(0.16, 0.05, abs(x - 0.05)) * (1.0 - k) * jem;
      c = mix(c, fract(r * 41.0) < 0.6 ? vec3(0.31, 0.32, 0.33) : vec3(0.20, 0.115, 0.075), k);
      c *= 1.0 - 0.35 * k * step(abs(fract(v / 2.1) - 0.5), 0.018) * jem;
      gNf = mix(gNf, vec2(clamp(x / 0.055, -1.0, 1.0) * 0.9 * (1.0 - smoothstep(0.012, 0.04, w)), 0.0), k); /* zdálky bez oblosti, jinak čárkovaná linka */
    }
  }
  /* sklo: zblízka pokoj za ním, zdálky okno z dlaždice; vždy odraz oblohy a protějších domů a záblesk Slunce */
  float skl = styl < 3.5 && lay > -0.5 ? smoothstep(0.035, 0.12, B.g) : 0.0, bl = 0.0;
  vec3 zar = vec3(0.0);
  if (skl > 0.002) {
    float kolm = max(dot(Vw, Nw), 0.06), F = min(1.0, 1.9 * (0.045 + 0.955 * pow(1.0 - kolm, 5.0))), nk = (fract(sd * 13.0) - 0.5) * 0.026;
    bl = ob.x < 0.0 ? 0.0 : 1.0 - smoothstep(0.06, 0.16, px);
    if (bl > 0.0) {
      vec3 den = pokoj(vec2((fu - ob.x) * bw, (1.0 - fv - ob.z) * hh), vec2((ob.y - ob.x) * bw, (ob.w - ob.z) * hh), vec2(dot(Vw, vec3(Nw.z, 0.0, -Nw.x)), -Vw.y) / kolm, sd, zar);
      c = mix(c, den, skl * bl);
    }
    vec3 Ns = normalize(Nw + vec3(nk, nk * 0.6, -nk)), Rv = reflect(-Vw, Ns);
    c *= 1.0 - F * skl;
    #if NUM_HEMI_LIGHTS > 0
    float obz = 0.08 + 0.20 * hf(vec3(floor((atan(Rv.z, Rv.x) + 3.2) * 7.0), r, 4.0));
    gEm += mix(hemisphereLights[0].skyColor * 0.10, hemisphereLights[0].skyColor * RECIPROCAL_PI * mix(1.5, 0.8, clamp(Rv.y * 1.6, 0.0, 1.0)), smoothstep(obz - 0.01, obz + 0.01, Rv.y)) * F * skl;
    #endif
    #if NUM_DIR_LIGHTS > 0
    vec3 Nv = normalize((viewMatrix * vec4(Ns, 0.0)).xyz), Vv = normalize((viewMatrix * vec4(Vw, 0.0)).xyz);
    gGl = min(directionalLights[0].color * 9.0 * pow(max(dot(Nv, normalize(Vv + directionalLights[0].direction)), 0.0), 1100.0) * step(0.0, dot(Nv, directionalLights[0].direction)) * F, vec3(2.5)) * skl;
    #endif
  }
  #if NUM_HEMI_LIGHTS > 0
  if (styl > 3.5 && lay > -0.5) { /* skleněná věž odráží oblohu, každá tabule trochu jinak */
    float h0 = hf(vec3(iu * 1.7 + r * 31.0, il * 2.3, vLn.z * 5.0 + vLn.x * 3.0)), Ry = reflect(-Vw, Nw).y + (h0 - 0.5) * 0.10;
    gEm = hemisphereLights[0].skyColor * RECIPROCAL_PI * mix(1.55, 0.75, clamp(Ry * 1.6, 0.0, 1.0)) * (0.30 + 0.70 * pow(1.0 - abs(dot(Vw, Nw)), 4.0)) * (0.86 + 0.28 * h0) * smoothstep(0.02, 0.12, B.g);
  }
  #endif
  /* večer: svítí asi třetina oken, obchody a vchody častěji; světlo různě teplé, občas modré od televize */
  if (uVec > 0.01 && lay > -0.5) {
    float h1 = hf(vec3(iu * 7.3 + r * 311.0, il * 3.7 + vLn.z * 5.0, r * 97.0 + vLn.x * 9.0)), h2 = fract(h1 * 37.7), h3 = fract(h1 * 91.3),
      on = step(h1, (lay == 4.0 ? 0.75 : lay == 3.0 || lay == 8.0 ? 0.8 : lay == 15.0 ? 0.45 : 0.34) * uVec); /* okna se rozsvěcují jedno po druhém */
    vec3 sv = h3 > 0.93 ? vec3(0.5, 0.7, 1.0) : mix(vec3(1.0, 0.55, 0.22), vec3(1.0, 0.74, 0.44), h2);
    gEm += (sv * mix(vec3(pow(B.g, 1.5) * 2.4), zar * 1.9 * skl, bl) * on * (0.45 + 0.9 * h2) + (styl > 2.5 && styl < 3.5 ? 0.0 : 1.0) * (1.0 - stit) * c * vec3(1.0, 0.63, 0.32) * 0.35 * exp(-v * v / 42.0) * smoothstep(0.25, 0.8, uVec)) * smoothstep(0.0, 0.5, uVec);
  }
  return c;
}`;

/* materiál domů, střech, komínů a lamp */
export function budovyPatch(mat) {
  const ob = mat.onBeforeCompile,
    key = mat.customProgramCacheKey ? mat.customProgramCacheKey() : '';
  mat.customProgramCacheKey = () => key + 'dum38';
  mat.onBeforeCompile = (sh, r) => {
    if (ob) ob(sh, r);
    sh.uniforms.tFa = FA.tFa;
    sh.uniforms.tFb = FA.tFb;
    sh.uniforms.uVec = FA.uVec;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>' + DUM_VPARS)
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
  vCast = aCast; vBud = aBud; vBu2 = aBu2; vLn = normal;
  /* valbová a stanová střecha: hřeben zkrácený k prostředku, ze štítů jsou šikmé plochy s taškami */
  if (aBu2.x > 6.5 && aBu2.y > 0.001) {
    if (position.y > 0.5) transformed.x *= 1.0 - aBu2.y;
    if (abs(normal.x) > 0.5) vCast = 1.0;
  }
  vLp = transformed * aBud.yzw;`
      )
      .replace(
        '#include <beginnormal_vertex>',
        `#include <beginnormal_vertex>
  if (aBu2.x > 6.5 && aBu2.y > 0.001 && abs(normal.x) > 0.5) objectNormal = normalize(vec3(sign(normal.x), 0.5 * aBu2.y, 0.0));`
      );
    sh.fragmentShader = zablesk(sh.fragmentShader)
      .replace('void main() {', DUM_FPARS + '\nvoid main() {')
      .replace('#include <color_fragment>', '#include <color_fragment>\n  diffuseColor.rgb = dum();')
      /* zdi schované za sousedem (slepé boky, stěna do dvora) o vlásek dál: jejich hrana leží v rovině průčelí a mezi domy by
         problikávala čárkovaná linka (hloubka se počítá na bod, ne na vzorek) */
      .replace(
        '#include <logdepthbuf_fragment>',
        `#include <logdepthbuf_fragment>
  #ifdef USE_LOGARITHMIC_DEPTH_BUFFER
  if (vCast < 0.5 && vBu2.x < 5.5 && (vLn.z < -0.5 || (vLn.x > 0.5 && vBu2.y > 1.5) || (vLn.x < -0.5 && mod(vBu2.y, 2.0) > 0.5))) gl_FragDepth = log2(vFragDepth * 1.002) * logDepthBufFC * 0.5;
  #endif`
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
  if (dot(gNf, gNf) > 1e-4) {
    vec3 up = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz), T = normalize(cross(up, normal) + 1e-5), Bt = cross(normal, T);
    normal = normalize(normal * sqrt(max(0.05, 1.0 - dot(gNf, gNf))) + T * gNf.x + Bt * gNf.y);
  }`
      );
  };
  return mat;
}
