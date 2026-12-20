// Soustava 200 – ilustrace detektorů neutrin (3.1, F-NEU-04, příběh P02). Jeden shader přes obraz, soustava v metrech.
// Super-Kamiokande (uDruh 0): válec vnitřního detektoru o poloměru 16,9 m a výšce 36,2 m, na stěnách 150 sloupců
// × 51 řad čidel o průměru 50 cm po 70,7 cm, na dně a stropu čtvercová mřížka (celkem asi 11 200, skutečně 11 146);
// záblesk: elektron vyšle Čerenkovův kužel 42° a na stěně se rozsvítí kroužek čidel (hustota a barva jsou ilustrace).
// SNO (uDruh 1): průhledná akrylová koule o poloměru 6 m s těžkou vodou uvnitř ocelové kostry o poloměru 8,9 m
// s čidly (skutečně asi 9 500, tady mřížka po rovnoběžkách, ne geodetická kostra).
// Zdroje rozměrů: Super-Kamiokande (Fukuda a kol. 2003, NIM A 501, 418), SNO (Boger a kol. 2000, NIM A 449, 172).
export const DET_FS = /* glsl */ `
uniform vec3 uCam; uniform mat3 uM; uniform vec2 uTan;
uniform float uDruh, uSv, uBl, uKr, uT, uMix;
uniform vec3 uV, uD;
varying vec2 vUv;
const float RI = 16.9, HI = 18.1, SP = 0.7073, NA = 150.0, RP = 8.89, RA = 6.0, PI = 3.14159265;
float h2(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
/* světlo lampy u kamery a odlesk */
vec3 svetlo(vec3 p, vec3 n, vec3 d, vec3 zak, float lesk) {
  vec3 L = uCam + vec3(0.0, 1.2, 1.6) - p; float l = length(L); L /= l;
  float dif = max(0.0, dot(n, L)), sp = pow(max(0.0, dot(reflect(-L, n), -d)), 46.0), fr = pow(1.0 - max(0.0, dot(n, -d)), 4.0);
  float k = uSv * 26.0 / (8.0 + l * l * 0.06);
  return zak * (dif * k + 0.09 * uSv + 0.012) + vec3(1.0, 0.86, 0.55) * (sp * lesk * k * 1.4 + fr * lesk * 0.10 * (uSv + 0.12));
}
/* kroužek: rozsvítí se čidlo, jehož směr od místa srážky svírá se směrem elektronu asi 42° */
float kruh(vec3 c, vec2 id) {
  vec3 w = normalize(c - uV);
  float th = acos(clamp(dot(w, uD), -1.0, 1.0));
  return smoothstep(0.075, 0.03, abs(th - 0.733)) * step(h2(id + 3.7), 0.62) * uKr;
}
/* jedno čidlo: kopule o poloměru r v buňce; q = poloha v buňce (m), osy t, b, n (n míří dovnitř) */
vec3 cidlo(vec2 q, float r, vec3 t, vec3 b, vec3 n, vec3 p, vec3 d, float roz, float obruc) {
  float qq = dot(q, q);
  if (qq < r * r) {
    vec3 nn = normalize(t * q.x + b * q.y + n * sqrt(r * r - qq));
    return svetlo(p, nn, d, vec3(0.30, 0.19, 0.045), 1.0) + vec3(0.55, 0.82, 1.0) * roz * 3.2 * (1.0 - qq / (r * r) * 0.6);
  }
  if (obruc > 0.0 && qq < obruc * obruc) return svetlo(p, n, d, vec3(0.42, 0.40, 0.36), 0.8);
  return svetlo(p, n, d, vec3(0.010, 0.010, 0.012), 0.15);
}
vec3 superk(vec3 o, vec3 d) {
  /* stěna válce */
  float A = dot(d.xy, d.xy), B = dot(o.xy, d.xy), C = dot(o.xy, o.xy) - RI * RI, t = 1e9;
  if (A > 1e-6) t = (-B + sqrt(max(0.0, B * B - A * C))) / A;
  float tc = d.z > 0.0 ? (HI - o.z) / d.z : (-HI - o.z) / d.z;
  vec3 col;
  float tt;
  if (t < tc) {
    tt = t;
    vec3 p = o + d * t; float ph = atan(p.y, p.x), u = (ph / (2.0 * PI) + 0.5) * NA, v = (p.z + HI) / SP;
    vec2 id = vec2(floor(u), floor(v)), q = vec2((fract(u) - 0.5) * 2.0 * PI * RI / NA, (fract(v) - 0.5) * SP);
    float phc = (id.x + 0.5) / NA * 2.0 * PI - PI;
    vec3 c = vec3(RI * cos(phc), RI * sin(phc), -HI + (id.y + 0.5) * SP), n = -vec3(cos(ph), sin(ph), 0.0), tg = vec3(-sin(ph), cos(ph), 0.0);
    col = cidlo(q, 0.254, tg, vec3(0.0, 0.0, 1.0), n, p, d, kruh(c, id), 0.0);
  } else {
    tt = tc;
    vec3 p = o + d * tc; vec2 g = p.xy / SP, id = floor(g), q = (fract(g) - 0.5) * SP;
    vec3 c = vec3((id + 0.5) * SP, p.z), n = vec3(0.0, 0.0, -sign(d.z));
    col = length(c.xy) < RI - 0.3 ? cidlo(q, 0.254, vec3(1.0, 0.0, 0.0), vec3(0.0, 1.0, 0.0), n, p, d, kruh(c, id + 91.0), 0.0) : svetlo(p, n, d, vec3(0.01), 0.1);
  }
  /* voda: slabé zeleno-modré zbarvení podle vzdálenosti */
  col = mix(col, vec3(0.005, 0.016, 0.022) * (uSv + 0.05), 1.0 - exp(-tt / 70.0));
  /* Čerenkovův kužel ve vodě (ilustrace: ve skutečnosti je na oko příliš slabý) */
  if (uBl > 0.001) {
    /* posun začátku podle pixelu: bez něj kroky pochodu kreslí soustředné kroužky */
    float g = 0.0, k = min(tt, 46.0) / 40.0, j = h2(floor(gl_FragCoord.xy));
    for (int i = 0; i < 40; i++) {
      vec3 w = o + d * (float(i) + j) * k - uV; float l = length(w), c = dot(w, uD) / max(l, 1e-3);
      g += (c > 0.0 ? exp(-pow((acos(clamp(c, -1.0, 1.0)) - 0.733) / 0.045, 2.0)) * exp(-l / 9.0) : 0.0) + exp(-l * l / 0.08) * 0.6;
    }
    col += vec3(0.22, 0.48, 1.0) * g * k * 0.16 * uBl;
  }
  return col;
}
vec3 sno(vec3 o, vec3 d) {
  /* ocelová kostra s čidly (zevnitř), poloměr RP */
  float b = dot(o, d), c = dot(o, o) - RP * RP, t = -b + sqrt(max(0.0, b * b - c));
  vec3 p = o + d * t, r = p / RP;
  float th = acos(clamp(r.z, -1.0, 1.0)), ph = atan(r.y, r.x), dth = 0.27 / RP, j = floor(th / dth), thc = (j + 0.5) * dth;
  float nc = max(1.0, floor(2.0 * PI * sin(thc) * RP / 0.27)), u = (ph / (2.0 * PI) + 0.5) * nc, i = floor(u);
  vec2 q = vec2((fract(u) - 0.5) * 2.0 * PI * sin(thc) * RP / nc, (th / dth - j - 0.5) * 0.27);
  vec3 n = -r, tg = normalize(vec3(-sin(ph), cos(ph), 0.0)), bt = normalize(cross(n, tg));
  vec3 col = cidlo(q, 0.10, tg, bt, n, p, d, 0.0, 0.135);
  col = mix(col, vec3(0.004, 0.012, 0.018) * (uSv + 0.05), 1.0 - exp(-t / 60.0));
  /* akrylová koule: průhledná, odlesk na okraji a slabě modrá těžká voda uvnitř */
  float ba = dot(o, d), ca = dot(o, o) - RA * RA, ha = ba * ba - ca;
  if (ha > 0.0) {
    float t0 = -ba - sqrt(ha), t1 = -ba + sqrt(ha);
    if (t1 > 0.0) {
      vec3 pa = o + d * max(t0, 0.0), na = normalize(pa);
      float fr = pow(1.0 - abs(dot(na, d)), 3.0), L = t1 - max(t0, 0.0);
      col = col * mix(vec3(0.86, 0.93, 0.98), vec3(1.0), 0.3) * (0.92 - 0.25 * fr) + vec3(0.62, 0.78, 0.95) * fr * (0.10 + 0.55 * uSv) + vec3(0.004, 0.010, 0.016) * L * uSv;
      /* hrdlo koule nahoře */
      vec2 hr = o.xy + d.xy * ((RA - o.z) / max(d.z, 1e-3));
      if (d.z > 0.0 && length(hr) < 0.75 && t0 < (RA - o.z) / d.z) col += vec3(0.08, 0.10, 0.12) * uSv;
    }
  }
  return col;
}
void main() {
  vec3 d = normalize(uM * vec3((vUv * 2.0 - 1.0) * uTan, -1.0));
  vec3 col = uDruh < 0.5 ? superk(uCam, d) : sno(uCam, d);
  col = 1.0 - exp(-col * 1.3);
  gl_FragColor = vec4(pow(col, vec3(1.0 / 2.2)), uMix);
}`;
