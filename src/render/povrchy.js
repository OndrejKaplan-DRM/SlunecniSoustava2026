// Soustava 200 – látky krajiny (3.3): reliéf a drsnost ze skutečných skenů povrchů, lesk, rozptyl světla uvnitř ledu a sněhu, okraj
// podle Fresnela a stíny měkké podle velikosti Slunce na obloze. Skeny (Poly Haven a ambientCG, CC0) skládá tools/krajina/povrchy.py
// do dist/krajina/povrchy.webp; tady se z nich stane pole textur: R světlost (0,5 = průměr), G a B sklon do u a do v (rozsah ±1,5),
// A drsnost (u lávy žár). Shadery krajiny (krajina.js) si odsud berou kusy textu, čísla podle typu krajiny jsou v LATKY.
import * as THREE from 'three';
import { AS } from '../core/asset.js';

const VRSTEV = 10;
/* pořadí vrstev musí odpovídat tools/krajina/povrchy.py */
export const V = { kamen: 0, skala: 1, regolit: 2, sterk: 3, snih: 4, led: 5, pisek: 6, oblazky: 7, cedic: 8, lava: 9 };
function pole(d, n) {
  const t = new THREE.DataArrayTexture(d, n, n, VRSTEV);
  t.colorSpace = THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 6;
  t.needsUpdate = true;
  return t;
}
/* než se skeny načtou: rovná plocha střední světlosti */
const rovna = new Uint8Array(4 * VRSTEV);
for (let k = 0; k < VRSTEV; k++) rovna.set([128, 128, 128, k === V.lava ? 0 : 215], k * 4);
const v4 = (a, b, c, d) => ({ value: new THREE.Vector4(a, b, c, d) });
/* společné uniformy: uLa půda (vrstva, opakování na metr, síla reliéfu, dosah m), uLb její světlost a lesk (síla světlosti, F0,
   posun drsnosti, jiskření), uLk kámen (vrstva, opakování na metr, síla reliéfu, síla světlosti), uLl kámen (F0, posun drsnosti,
   prosvítání, 0), uSs rozptyl uvnitř půdy (síla), uEf přepínače (reliéf, drsnost, uvnitř, okraj), uSt stíny (tangenta úhlového
   poloměru Slunce, měkkost: 0 ne, 0,6 úsporně, 1 plně, převrácená šířka blízké mapy, převrácená šířka daleké mapy) */
export const PO = {
  tLat: { value: pole(rovna, 1) },
  uLa: v4(0, 0.5, 0, 30),
  uLb: v4(0, 0.04, 0, 0),
  uLk: v4(0, 0.55, 1, 0.6),
  uLl: v4(0.04, 0, 0, 0),
  uSs: { value: 0 },
  uEf: v4(1, 1, 1, 1),
  uSt: v4(0.0047, 1, 1 / 40, 1 / 220),
};
/* půda a kámen podle typu krajiny (data/krajiny.js). F0 = odrazivost kolmo k ploše: kámen 0,04, led 0,018; prach Měsíce je tak
   drobný a tmavý, že zrcadlově neodráží nic. */
const LATKY = {
  regolit: { la: [V.regolit, 1.05, 0.9, 9], lb: [0.5, 0, 0, 0], lk: [V.kamen, 0.62, 3.0, 0.8], ll: [0.02, 0.2, 0] },
  kometa: { la: [V.regolit, 0.5, 1.6, 20], lb: [0.8, 0, 0, 0], lk: [V.kamen, 0.4, 2.2, 0.8], ll: [0.03, 0.05, 0] },
  mars: { la: [V.sterk, 0.42, 1.25, 34], lb: [0.4, 0, 0, 0], lk: [V.kamen, 0.62, 3.2, 0.85], ll: [0.032, 0.14, 0] },
  venuse: {
    la: [V.cedic, 0.5, 0.9, 30],
    lb: [0.35, 0.045, -0.12, 0],
    lk: [V.cedic, 0.5, 1.6, 0.6],
    ll: [0.05, -0.12, 0],
  },
  titan: {
    la: [V.pisek, 0.5, 1.6, 26],
    lb: [0.4, 0.03, -0.25, 0],
    lk: [V.kamen, 0.8, 0.7, 0.4],
    ll: [0.022, -0.2, 0.25],
  },
  duny: {
    la: [V.pisek, 0.5, 1.8, 26],
    lb: [0.4, 0.025, -0.05, 0],
    lk: [V.kamen, 0.8, 0.7, 0.4],
    ll: [0.022, -0.2, 0.25],
  },
  led: {
    la: [V.snih, 0.62, 0.55, 26],
    lb: [0.22, 0.02, -0.1, 0.7],
    lk: [V.led, 0.5, 2.6, 0.5],
    ll: [0.018, 0, 1],
    ss: 0.8,
  },
  sira: {
    la: [V.sterk, 0.5, 0.8, 26],
    lb: [0.4, 0.035, 0, 0.15],
    lk: [V.kamen, 0.62, 2.0, 0.6],
    ll: [0.035, 0, 0],
    ss: 0.15,
  },
  zeme: {
    la: [V.sterk, 0.42, 1, 40],
    lb: [0.55, 0.035, 0, 0.8],
    lk: [V.skala, 0.4, 1.3, 0.75],
    ll: [0.04, 0, 0],
    ss: 0.7,
  },
  mraky: { la: [0, 0.5, 0, 1], lb: [0, 0, 0, 0], lk: [0, 0.5, 0, 0], ll: [0, 0, 0] },
};
/* tělesa, kterým látka podle typu krajiny nesedí: Kallisto je tmavá stará kůra se špičkami jasného ledu (snímky Galilea), ne sníh */
const TELESA = {
  callisto: {
    la: [V.regolit, 0.9, 1.15, 16],
    lb: [0.6, 0.012, 0, 0.1],
    lk: [V.led, 0.5, 2.4, 0.5],
    ll: [0.018, 0, 1],
    ss: 0.2,
  },
};
/* skala = vrstva pobřežní skály (V.skala, V.cedic, V.kamen), jen na břehu */
export function nastavLatky(typ, skala, id) {
  const l = TELESA[id] || LATKY[typ] || LATKY.regolit;
  PO.uLa.value.set(...l.la);
  PO.uLb.value.set(...l.lb);
  PO.uLk.value.set(...l.lk);
  PO.uLl.value.set(...l.ll, 0);
  PO.uSs.value = l.ss || 0;
  if (skala !== undefined) {
    PO.uLk.value.set(V[skala], 0.5, 1.8, 0.7);
    PO.uLl.value.set(0.04, 0, 0, 0);
  }
}
let slib = null;
/* N = strana vrstvy v bodech: 512, v úsporné kvalitě 256 */
export function nactiPovrchy(uspora, hotovo) {
  if (slib) return slib;
  const N = uspora ? 256 : 512;
  slib = fetch(AS('krajina/povrchy.webp'))
    .then((r) => {
      if (!r.ok) throw new Error('http');
      return r.blob();
    })
    .then((b) => createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }))
    .then(async (bm) => {
      const c = document.createElement('canvas'),
        n = N * N,
        Bz = bm.width / 4;
      c.width = 4 * N;
      c.height = N;
      const g = c.getContext('2d', { willReadFrequently: true }),
        a = new Uint8Array(n * 4 * VRSTEV);
      for (let k = 0; k < VRSTEV; k++) {
        /* po vrstvách s oddechem, ať se obraz při načítání nezasekne */
        if (k) await new Promise((ok) => setTimeout(ok, 0));
        g.drawImage(bm, 0, k * Bz, 4 * Bz, Bz, 0, 0, 4 * N, N);
        const p = g.getImageData(0, 0, 4 * N, N).data;
        for (let y = 0; y < N; y++)
          for (let x = 0; x < N; x++) {
            const o = (k * n + y * N + x) * 4,
              q = (y * 4 * N + x) * 4;
            a[o] = p[q];
            a[o + 1] = p[q + 4 * N];
            a[o + 2] = p[q + 8 * N];
            a[o + 3] = p[q + 12 * N];
          }
      }
      bm.close();
      PO.tLat.value.dispose();
      PO.tLat.value = pole(a, N);
      if (hotovo) hotovo();
      return true;
    })
    .catch(() => false);
  return slib;
}

/* jsou skeny opravdu načtené, nebo krajina zatím stojí na rovné náhradě? (zkoušky) */
export const skenyJsou = () => PO.tLat.value.image.width > 1;

/* ---- text shaderů ---- */
export const LATKA_PARS = `
uniform highp sampler2DArray tLat;
uniform vec4 uLa, uLb, uLk, uLl, uEf, uSt;
uniform float uSs;
float gDr = 0.9, gSn = 0.0, gStin = 1.0, gF0 = 0.0, gPro = 0.0, gJis = 0.0, gTl = 1.0; /* drsnost bodu, podíl sněhu, kolik Slunce prošlo, odrazivost, prosvítání, jiskření, světlost skenu */
vec3 gKg = vec3(0.0); /* sklon drobného reliéfu ve světové soustavě */
vec3 sklonS(vec4 t){ return vec3((t.g - 0.50196) * 3.0, 0.0, (t.b - 0.50196) * 3.0); }
float ign2(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }`;
/* kámen: táž dlaždice ze tří stran podle natočení plochy (kámen nemá UV) */
export const KAMEN_BARVA = `
{ vec3 nW = normalize(cross(dFdx(vWp), dFdy(vWp))), w3 = pow(abs(nW), vec3(4.0)); w3 /= (w3.x + w3.y + w3.z);
  vec3 P = vWp * uLk.y;
  vec4 kx = texture(tLat, vec3(P.zy, uLk.x)), ky = texture(tLat, vec3(P.xz + 0.31, uLk.x)), kz = texture(tLat, vec3(P.xy + 0.67, uLk.x));
  float fd = (1.0 - uLl.w) * (1.0 - smoothstep(30.0, 110.0, length(vWp - cameraPosition))), t3 = 2.0 * (kx.r * w3.x + ky.r * w3.y + kz.r * w3.z);
  diffuseColor.rgb *= mix(1.0, mix(1.0, t3, uLk.w), fd); gTl = mix(1.0, t3, fd);
  vec3 sx = sklonS(kx), sy = sklonS(ky), sz = sklonS(kz);
  gKg = (vec3(0.0, sx.z, sx.x) * w3.x + vec3(sy.x, 0.0, sy.z) * w3.y + vec3(sz.x, sz.z, 0.0) * w3.z) * uLk.z * fd * uEf.x;
  gDr = clamp(kx.a * w3.x + ky.a * w3.y + kz.a * w3.z + uLl.y, 0.08, 1.0);
  gF0 = uLl.x; gPro = uLl.z; }`;
/* půda: sken u nohou a tentýž sken větší a pootočený, mezi nimi skvrny podle šumu – opakování dlaždice není vidět. Na Zemi podle
   podílu písku, štěrku a sněhu (tráva má vlastní stébla). */
export const PUDA_BARVA = `
{ float dd = length(vWp - cameraPosition), fd = (1.0 - uLl.w) * (1.0 - smoothstep(uLa.w * 0.3, uLa.w, dd));
  vec2 q = vWp.xz * uLa.y, q2 = mat2(0.8, -0.6, 0.6, 0.8) * q * 0.31 + 0.13, gx = dFdx(q), gy = dFdy(q), hx = dFdx(q2), hy = dFdy(q2);
  float m = smoothstep(0.35, 0.65, texture2D(uDet, vWp.xz * 0.021).r), lj = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
  gF0 = uLb.y; gPro = uSs; gJis = uLb.w;
  #ifdef ZEME_PZ
  gSn = clamp(vPz.x, 0.0, 1.0) * smoothstep(0.015, 0.06, vColor.b - vColor.r) * smoothstep(0.38, 0.56, dot(vColor.rgb, vec3(0.2126, 0.7152, 0.0722)));
  gPro *= gSn; gJis *= gSn;
  /* podíly: sníh, pobřežní skála (vPz.y nad 1), štěrk, písek */
  float kL = (1.0 - gSn) * vPz.x * clamp(-vPz.y, 0.0, 1.0); /* čistý led na jezeře (vPz.y pod nulou) */
  float kS = gSn, kR = (1.0 - gSn) * vPz.x * clamp(vPz.y - 1.0, 0.0, 1.0), kG = (1.0 - gSn) * vPz.x * clamp(vPz.y, 0.0, 1.0) - kR, kP = max(0.0, (1.0 - gSn) * vPz.x - kG - kR - kL), kk = kS + kG + kP + kR + kL;
  gF0 *= clamp(vPz.x, 0.0, 1.0); /* louku kryjí stébla, zem pod nimi se neleskne */
  if (fd * kk > 0.004) {
    vec4 a = vec4(0.0), b = vec4(0.0);
    if (kS > 0.01) { a += kS * textureGrad(tLat, vec3(q, 4.0), gx, gy); b += kS * textureGrad(tLat, vec3(q2, 4.0), hx, hy); }
    if (kG > 0.01) { a += kG * textureGrad(tLat, vec3(q, 3.0), gx, gy); b += kG * textureGrad(tLat, vec3(q2, 3.0), hx, hy); }
    if (kP > 0.01) { a += kP * textureGrad(tLat, vec3(q, 6.0), gx, gy); b += kP * textureGrad(tLat, vec3(q2, 6.0), hx, hy); }
    if (kL > 0.01) { a += kL * textureGrad(tLat, vec3(q * 0.45, 5.0), gx * 0.45, gy * 0.45); b += kL * textureGrad(tLat, vec3(q2 * 0.45, 5.0), hx * 0.45, hy * 0.45); }
    if (kR > 0.01) {
      /* skála: na stěně by se sken promítaný shora roztáhl, proto podle natočení plochy ze strany */
      vec3 nW = normalize(cross(dFdx(vWp), dFdy(vWp))); vec2 s1 = abs(nW.x) > abs(nW.z) ? vWp.zy : vWp.xy; float st = smoothstep(0.45, 0.75, abs(nW.y));
      s1 *= uLa.y * 0.7; vec2 sx = dFdx(s1), sy = dFdy(s1);
      a += kR * mix(textureGrad(tLat, vec3(s1, uLk.x), sx, sy), textureGrad(tLat, vec3(q * 0.7, uLk.x), gx * 0.7, gy * 0.7), st);
      b += kR * mix(textureGrad(tLat, vec3(s1 * 0.31, uLk.x), sx * 0.31, sy * 0.31), textureGrad(tLat, vec3(q2 * 0.7, uLk.x), hx * 0.7, hy * 0.7), st);
    }
    a /= kk; b /= kk; fd *= min(1.0, kk);
    float sv = mix(mix(0.55, 0.3, gSn), 0.8, kR / kk), rel = uLa.z * (1.0 + 1.2 * kR / kk);
  #else
  if (fd > 0.004) {
    vec4 a = textureGrad(tLat, vec3(q, uLa.x), gx, gy), b = textureGrad(tLat, vec3(q2, uLa.x), hx, hy);
    float sv = uLb.x, rel = uLa.z;
  #endif
    vec3 sa = sklonS(a), sb = sklonS(b); sb = vec3(0.8 * sb.x + 0.6 * sb.z, 0.0, -0.6 * sb.x + 0.8 * sb.z);
    diffuseColor.rgb *= mix(1.0, mix(1.0, 2.0 * mix(a.r, b.r, m), sv), fd);
    gKg = mix(sa, sb, m) * rel * fd * uEf.x;
    gDr = clamp(mix(0.88, mix(a.a, b.a, m) + uLb.z, fd), 0.1, 1.0);
  }
  #ifdef ZEME_PZ
  if (kL > 0.01) { gDr = mix(gDr, 0.16, kL); gF0 = mix(gF0, 0.02, kL); gPro = max(gPro, 0.8 * kL); gKg *= 1.0 - 0.75 * kL; }
  if (kR > 0.02 && dd > 7.0) {
    /* pobřežní skála z dálky: tentýž sken roztažený po vrstvách (vodorovně) a po svislých puklinách, ať útes nevypadá jako písek;
       na plochých místech shora */
    vec3 nW = normalize(cross(dFdx(vWp), dFdy(vWp))); float st = 1.0 - smoothstep(0.62, 0.88, abs(nW.y)), fz = kR * smoothstep(7.0, 26.0, dd) * (1.0 - smoothstep(1500.0, 4000.0, dd));
    vec2 od = normalize(vec2(-nW.z, nW.x) + 1e-4); /* podél stěny */
    float al = dot(vWp.xz, abs(od.x) > abs(od.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0)), vl = texture2D(uDet, vWp.xz * 0.011).r;
    vec2 w1 = vec2(al * 0.021, vWp.y * 0.16 + 0.9 * vl), w2 = vec2(al * 0.11 + 0.4 * vl, vWp.y * 0.028), w3 = vWp.xz * 0.083;
    vec2 ax = dFdx(vWp.xz), ay = dFdy(vWp.xz); float hx1 = dFdx(vWp.y), hy1 = dFdy(vWp.y), lx = max(abs(ax.x), abs(ax.y)), ly = max(abs(ay.x), abs(ay.y));
    vec4 c1 = textureGrad(tLat, vec3(w1, uLk.x), vec2(lx * 0.021, hx1 * 0.16), vec2(ly * 0.021, hy1 * 0.16)),
      c2 = textureGrad(tLat, vec3(w2, uLk.x), vec2(lx * 0.11, hx1 * 0.028), vec2(ly * 0.11, hy1 * 0.028)),
      c3 = textureGrad(tLat, vec3(w3, uLk.x), ax * 0.083, ay * 0.083);
    float tm = mix(2.0 * c3.r, 4.0 * c1.r * c2.r, st);
    diffuseColor.rgb *= mix(1.0, clamp(tm, 0.25, 1.9), 0.9 * fz);
    vec3 s1 = sklonS(c1), s2 = sklonS(c2), s3 = sklonS(c3);
    gKg += (mix(vec3(s3.x, 0.0, s3.z), vec3(0.0, 1.3 * s1.z, 0.0) + vec3(od.x, 0.0, od.y) * 1.3 * s2.x, st)) * 1.5 * fz * uEf.x;
  }
  #endif
}`;
/* drobný reliéf do normály */
export const LATKA_NORM = `
if (dot(gKg, gKg) > 1e-6) { vec3 gv = (viewMatrix * vec4(gKg, 0.0)).xyz; normal = normalize(normal - gv + normal * dot(gv, normal)); }`;
/* Stíny. Slunce není bod: okraj stínu je rozmazaný tím víc, čím dál je od místa, které ho vrhá (vzdálenost × úhlový průměr Slunce).
   Vzdálenost překážky se odhadne z několika porovnání mapy stínů posunutých ke Slunci (0,3 až 90 m), podle ní se zvolí poloměr
   rozmazání. Blízká mapa (30 × 30 m, dílek 1,5 cm) nese kameny a stébla kolem chodce, daleká (220 m) stromy a domy. */
export const STIN_PARS = `
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
/* naM = převrácená šířka mapy (1/m); dílek mapy určuje nejmenší rozmazání a posun proti stínu sama sebe */
float stinMapy(sampler2DShadow m, vec4 co, float naM, float ph) {
  vec3 c = co.xyz / co.w;
  if (c.x <= 0.0 || c.x >= 1.0 || c.y <= 0.0 || c.y >= 1.0 || c.z >= 1.0) return 1.0;
  const float dz = 1.0 / 2999.0;
  float dil = 1.15 / (naM * 2048.0);
  c.z -= dil * 0.5 * dz;
  if (uSt.y < 0.5) return texture(m, c);
  /* běžná kvalita (uSt.y 0,6): 3 hledání překážky a 6 vzorků místo 6 a 10 – stíny jsou nejdražší z principů */
  bool plne = uSt.y > 0.8;
  float D = 0.0, a = ph * 6.2831853, d = 0.3;
  for (int i = 0; i < 3; i++) {
    float r = max(uSt.x * d * 1.6, dil) * sqrt((float(i) + 0.5) / 3.0);
    a += 2.3999632;
    D = max(D, d * (1.0 - texture(m, vec3(c.xy + vec2(cos(a), sin(a)) * r * naM, c.z - d * dz))));
    d *= 9.61;
  }
  if (plne) {
    d = 0.93;
    for (int i = 0; i < 3; i++) {
      float r = max(uSt.x * d * 1.6, dil) * sqrt((float(i) + 0.8) / 3.0);
      a += 2.3999632;
      D = max(D, d * (1.0 - texture(m, vec3(c.xy + vec2(cos(a), sin(a)) * r * naM, c.z - d * dz))));
      d *= 9.61;
    }
  }
  float R = clamp(uSt.x * D * 1.75, dil * 0.55, 1.6), s = 0.0, nf = plne ? 10.0 : 6.0;
  for (int i = 0; i < 6; i++) {
    float r = sqrt((float(i) + 0.5) / nf) * R;
    a += 2.3999632;
    s += texture(m, vec3(c.xy + vec2(cos(a), sin(a)) * r * naM, c.z - r * 0.4 * dz));
  }
  if (plne)
    for (int i = 6; i < 10; i++) {
      float r = sqrt((float(i) + 0.5) / nf) * R;
      a += 2.3999632;
      s += texture(m, vec3(c.xy + vec2(cos(a), sin(a)) * r * naM, c.z - r * 0.4 * dz));
    }
  return s / nf;
}
float stinSlunce() {
  float ph = ign2(gl_FragCoord.xy);
  #if NUM_DIR_LIGHT_SHADOWS > 1
  vec2 e = abs(vDirectionalShadowCoord[1].xy / vDirectionalShadowCoord[1].w - 0.5) * 2.0;
  float bl = 1.0 - smoothstep(0.84, 0.98, max(e.x, e.y));
  float s = 1.0;
  if (bl > 0.0) s = stinMapy(directionalShadowMap[1], vDirectionalShadowCoord[1], uSt.z, ph);
  if (bl < 1.0) s = mix(stinMapy(directionalShadowMap[0], vDirectionalShadowCoord[0], uSt.w, ph), s, bl);
  return s;
  #else
  return stinMapy(directionalShadowMap[0], vDirectionalShadowCoord[0], uSt.w, ph);
  #endif
}
#endif`;
/* směrová světla krajiny: Slunce (s mapami stínů) a jasné těleso na obloze (bez nich); nosič blízké mapy stínů nesvítí */
export const SVETLA = (() => {
  const s = THREE.ShaderChunk.lights_fragment_begin,
    i = s.indexOf('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'),
    j = s.indexOf('#pragma unroll_loop_end', i),
    k = s.indexOf('#endif', j) + 6;
  if (i < 0 || j < 0) throw new Error('three: změnil se lights_fragment_begin');
  return (
    s.slice(0, i) +
    `#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
  DirectionalLight directionalLight = directionalLights[0];
  getDirectionalLightInfo( directionalLight, directLight );
  #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
  if (receiveShadow && dot(geometryNormal, directLight.direction) > -0.05) gStin = stinSlunce();
  directLight.color *= gStin;
  #endif
  RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
  #if NUM_DIR_LIGHTS > 1
  #if NUM_DIR_LIGHT_SHADOWS > 1
  directionalLight = directionalLights[2];
  #else
  directionalLight = directionalLights[1];
  #endif
  getDirectionalLightInfo( directionalLight, directLight );
  RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
  #endif
#endif` +
    s.slice(k)
  );
})();
/* lesk (GGX), odraz oblohy na okrajích, rozptyl uvnitř ledu a sněhu, jiskření. vid = kolik Slunce propustí terén (vis). */
export const LATKA_SVETLO = `
#if NUM_DIR_LIGHTS > 0
{
  vec3 n = normalize(normal), v = normalize(vViewPosition), l = directionalLights[0].direction, cS = directionalLights[0].color * gStin * gVid;
  float nv = max(dot(n, v), 0.02), nl = dot(n, l), nlp = max(nl, 0.0), dr = clamp(gDr, 0.06, 1.0), a = dr * dr, F0 = gF0;
  vec3 h = normalize(l + v), pr = vec3(0.0);
  float nh = max(dot(n, h), 0.0), vh = max(dot(v, h), 0.0), F = F0 + (1.0 - F0) * pow(1.0 - vh, 5.0) * smoothstep(0.0, 0.01, F0);
  if (uEf.y > 0.0 && nl > 0.0 && F0 > 0.0) {
    float a2 = a * a + uSt.x * uSt.x, d = nh * nh * (a2 - 1.0) + 1.0, k = a * 0.5;
    pr += cS * nlp * min(a2 / (3.14159265 * d * d), 400.0) * F * 0.25 / max((nlp * (1.0 - k) + k) * (nv * (1.0 - k) + k), 1e-3);
  }
  #if NUM_HEMI_LIGHTS > 0
  if (uEf.w > 0.0 && F0 > 0.0) {
    /* odraz rozptýleného světla oblohy a země; na šikmé ploše roste (Fresnel), drsná ho rozmaže a ztlumí (Karis 2014) */
    vec3 rv = reflect(-v, n), up = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
    vec4 r = dr * vec4(-1.0, -0.0275, -0.572, 0.022) + vec4(1.0, 0.0425, 1.04, -0.04);
    float a004 = min(r.x * r.x, exp2(-9.28 * nv)) * r.x + r.y;
    vec2 ab = vec2(-1.04, 1.04) * a004 + r.zw;
    pr += mix(hemisphereLights[0].groundColor, hemisphereLights[0].skyColor, smoothstep(-0.25, 0.3, dot(rv, up))) * RECIPROCAL_PI * max(0.0, F0 * ab.x + ab.y) * uEf.w;
  }
  #endif
  float ss = gPro * uEf.z;
  if (ss > 0.001) {
    /* světlo vniká pod povrch a vychází o kus vedle: přechod do stínu je měkčí a modřejší (led pohlcuje červenou) */
    float ds = length(vWp - cameraPosition);
    ss *= 1.0 - smoothstep(25.0, 140.0, ds); /* jen drobné tvary: kopcem kilometry tlustým světlo neprojde */
    vec3 w = vec3(0.10, 0.125, 0.16) * ss, ob = max(vec3(0.0), (nl + w) / ((1.0 + w) * (1.0 + w)));
    reflectedLight.directDiffuse += cS * diffuseColor.rgb * RECIPROCAL_PI * (ob - nlp);
    #ifdef KAMEN
    /* kra proti Slunci: tenké kraje prosvítají; tloušťku střídají bubliny a praskliny ve skenu, jinak svítí celá stěna jednou barvou */
    float pt = pow(clamp(dot(v, -normalize(l + n * 0.45)), 0.0, 1.0), 2.5),
      ti = mix(1.7, 0.12, pow(1.0 - nv, 1.5)) * mix(2.6, 0.45, smoothstep(0.55, 1.45, gTl));
    reflectedLight.directDiffuse += directionalLights[0].color * gVid * exp(-vec3(1.05, 0.72, 0.62) * ti) * pt * 0.2 * ss * (1.0 - smoothstep(12.0, 60.0, ds)) * max(gStin, 0.35);
    #endif
  }
  if (gJis * uEf.z > 0.01 && nl > 0.0) {
    /* krystalky: každý čtvereček 8 mm má vlastní naklonění, zableskne se jen ten, který míří na Slunce i do oka */
    float jd = length(vWp - cameraPosition), jf = (1.0 - smoothstep(5.0, 16.0, jd)) * gJis;
    if (jf > 0.0) {
      vec2 g = floor(vWp.xz * 125.0); vec3 p3 = fract(vec3(g.xyx) * vec3(0.1031, 0.1030, 0.0973)); p3 += dot(p3, p3.yxz + 33.33);
      vec3 nj = normalize(n + (fract((p3.xxy + p3.yzz) * p3.zyx) - 0.5) * 1.5);
      pr += cS * pow(max(dot(nj, h), 0.0), 700.0) * 2.2 * jf * nlp;
    }
  }
  reflectedLight.directDiffuse += pr;
}
#endif`;
