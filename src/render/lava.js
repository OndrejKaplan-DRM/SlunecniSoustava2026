// Soustava 200 – lávové jezero na Io (3.3): tlustá tmavá krusta z ker a u okraje úzký žhavý pás, kde se kry o stěnu lámou a je vidět
// tavenina. Tak vypadají Loki Patera a desítky dalších jezer v infračervených snímcích sondy Juno (Mura a kol. 2024: pás několik až
// desítky metrů, 232–732 °C v průměru bodu, krusta kolem −43 °C). Barva a jas žhavé spáry se počítají z teploty (Planckův zákon
// ve třech barvách); teplota čisté taveniny 1 150 °C je odhad pro čedič. Síť a vzdálenost od břehu dává hladina (voda.js).
import * as THREE from 'three';

/* uLv: čas (s), jas taveniny, výška hladiny v místě přistání (m), 1/(2R) */
export const LV = { uLv: { value: new THREE.Vector4(0, 0, 0, 0) } };

/* gLav: jak moc bod svítí nebo je osvětlený lávou – takové světlo vidí oko v noci barevně (krajina.js, noční vidění) */
/* všechny látky krajiny: světlo žhavého pásu na břehu a na kamenech u něj */
export const LAVA_ZAR = `
if (uLv.y > 0.0) {
  float vl = max(vWp.y - uLv.z + dot(vWp.xz, vWp.xz) * uLv.w, 0.0);
  /* pláž jen těsně u jezera, stěna (strmá plocha) vysoko */
  float st = 1.0 - abs(normalize(cross(dFdx(vWp), dFdy(vWp))).y);
  vec3 zl = diffuseColor.rgb * vec3(1.0, 0.25, 0.03) * uLv.y * (0.075 * exp(-vl * 1.7) + 0.05 * st * exp(-vl * 0.16));
  reflectedLight.indirectDiffuse += zl; gLav = smoothstep(0.004, 0.05, zl.r);
}`;

export const LAVA_PARS = `
varying float vHlb, vBrh;
vec2 lvH(vec2 p){ return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
/* kry: vzdálenost ke spáře (v délkách kry) a náhodné číslo kry */
vec2 kry(vec2 p){
  vec2 n = floor(p), f = p - n, m = vec2(0.0), mr = vec2(0.0); float d1 = 9.0;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 g = vec2(float(i), float(j)), r = g + 0.1 + 0.8 * lvH(n + g) - f; float d = dot(r, r);
    if (d < d1) { d1 = d; mr = r; m = n + g; }
  }
  float s = 9.0;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 g = vec2(float(i), float(j)), r = g + 0.1 + 0.8 * lvH(n + g) - f, e = r - mr;
    if (dot(e, e) > 1e-4) s = min(s, dot(0.5 * (r + mr), normalize(e)));
  }
  return vec2(s, lvH(m + 3.7).x);
}
/* tepelné záření v červené, zelené a modré vůči tavenině 1 420 K */
vec3 zarT(float T){ return vec3(1.0, 0.25, 0.012) * exp(-vec3(23587.0, 26160.0, 31280.0) * (1.0 / T - 1.0 / 1420.0)); }`;

export const LAVA_SVETLO = `
{
  if (vHlb < -0.002) discard;
  vec2 P = vWp.xz; float dW = length(cameraPosition - vWp), t = uLv.x;
  float s1 = textureLod(uDet, P * 0.0061, 3.0).r, s2 = texture2D(uDet, P * 0.043 + 0.2).r;
  /* žhavý pás u břehu: šířka kolísá mezi 5 a 25 m, místy vyhasíná */
  float sir = 5.0 + 26.0 * smoothstep(0.35, 0.75, s1), pas = exp(-pow(max(vBrh, 0.0) / sir, 2.0)) * (0.78 + 0.22 * sin(t * 0.21 + s1 * 23.0));
  float s3 = texture2D(uDet, P * 0.21 + 0.4).r;
  vec2 v = (vec2(s2, texture2D(uDet, P * 0.043 + 0.71).r) - 0.5) * 3.4 + (vec2(s3, texture2D(uDet, P * 0.21 + 0.9).r) - 0.5) * 0.9 + vec2(t * 0.013, -t * 0.009);
  vec2 a = kry((P + v) / 3.4), b = kry((P + v * 2.0) / 15.0 + 7.3);
  /* spára: tenká uprostřed jezera, v pásu široká; v dálce, kde je užší než bod obrazu, se rozplyne do průměru */
  float px = max(length(dFdx(P)), length(dFdy(P))),
    wa = (0.012 + 0.17 * pas) * (0.25 + 1.5 * s3 * s2 * 2.0), wb = (0.006 + 0.03 * pas) * (0.4 + 1.2 * s3),
    ka = 1.0 - smoothstep(wa * 0.35, wa + px / 3.4, a.x), kb = 1.0 - smoothstep(wb * 0.35, wb + px / 15.0, b.x);
  ka *= min(1.0, wa * 3.4 / px * 1.5 + 0.02); kb *= min(1.0, wb * 15.0 / px * 1.5 + 0.02);
  ka *= smoothstep(0.03, 0.4, pas); /* malé kry jen u břehu */
  /* teplota: tavenina ve spáře, čerstvě převrácené kry ještě rudé, ostatní tmavé */
  float cer = smoothstep(0.78, 1.0, a.y + 0.25 * sin(t * 0.09 + a.y * 40.0)) * pas;
  vec3 zar = zarT(1130.0 + 290.0 * pas) * ka + zarT(1010.0 + 300.0 * pas + 90.0 * s2) * kb + zarT(780.0 + 400.0 * cer) * step(0.05, cer) * (0.6 + 0.8 * s2);
  /* krusta: skelná, zvrásněná, okraje ker zdvižené */
  vec3 lt = texture(tLat, vec3(P * 0.19, 9.0)).rgb; float kl = mix(0.7, 1.25, a.y);
  diffuseColor.rgb *= 0.55 + 0.9 * lt.r; diffuseColor.rgb *= kl;
  reflectedLight.directDiffuse *= (0.55 + 0.9 * lt.r) * kl * (1.0 - 0.8 * max(ka, kb));
  reflectedLight.indirectDiffuse *= (0.55 + 0.9 * lt.r) * kl;
  reflectedLight.directDiffuse += zar * uLv.y; gLav = smoothstep(0.02, 0.2, zar.r * uLv.y);
}`;
