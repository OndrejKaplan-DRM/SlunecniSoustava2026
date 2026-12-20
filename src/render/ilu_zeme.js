// Soustava 200 – ilustrace „Průhledná Země“ a neutrinový pohled na Slunce (3.1, F-NEU-02 a F-NEU-03, příběh P02).
// Celá scéna je jeden shader přes obraz: soustava pozorovatele (x východ, y sever, z nahoru, km), střed Země v počátku,
// pozorovatel v (0, 0, R). Vrstvy podle modelu PREM (vnější jádro z tekutého železa do 3 480 km, vnitřní pevné do
// 1 221,5 km); barvy, záře a tvar dvou rozlehlých oblastí u dna pláště (pod Afrikou a Tichým oceánem) jsou ilustrace.
// Slunce: průsvitný obrys fotosféry a záře oblasti, kde vznikají neutrina (Gauss o šířce uSlR · R☉).
// Průsečíky s koulemi se počítají přes kolmou vzdálenost od středu, aby vyšly i z kamery u Slunce (float32 do 1,5e8 km).
export const ZEME_FS = /* glsl */ `
uniform vec3 uCam; uniform mat3 uM; uniform vec2 uTan;
uniform float uMix, uKos, uCesta, uMista, uSl, uSlR, uFoto, uTy, uMap, uBliz, uLh, uLv, uSunD, uDel, uPov;
uniform vec3 uS, uL1, uL2, uE, uN, uU;
uniform sampler2D tMap;
varying vec2 vUv;
const float R = 6371.0, RJ = 3480.0, RV = 1221.5, RS = 696000.0;
float h2(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 koule(vec3 o, vec3 d, float r) {
  float b = dot(o, d); vec3 k = o - d * b; float h = r * r - dot(k, k);
  if (h < 0.0) return vec2(1e30, -1e30);
  h = sqrt(h); return vec2(-b - h, -b + h);
}
float uvnitr(vec2 t) { return max(0.0, t.y - max(t.x, 0.0)); }
/* délka paprsku uvnitř zploštělého elipsoidu se středem c (osa míří od středu Země) */
float elip(vec3 o, vec3 d, vec3 c, float h, float v) {
  vec3 a = normalize(c); float k = h / v;
  vec3 q = o - c; q += a * (dot(q, a) * (k - 1.0));
  vec3 e = d + a * (dot(d, a) * (k - 1.0));
  float A = dot(e, e), B = dot(q, e), C = dot(q, q) - h * h, D = B * B - A * C;
  if (D < 0.0) return 0.0;
  D = sqrt(D);
  return max(0.0, (-B + D) / A - max((-B - D) / A, 0.0));
}
vec3 mapa(vec3 p) {
  vec3 g = normalize(p.x * uE + p.y * uN + p.z * uU);
  vec2 uv = vec2(0.5 + atan(g.y, g.x) / 6.2831853, 0.5 + asin(clamp(g.z, -1.0, 1.0)) / 3.1415927);
  return uMap > 0.5 ? texture(tMap, uv).rgb : vec3(0.05, 0.08, 0.13);
}
/* záře úsečky A–B na paprsku o + s d: vrací (jádro, okolí) podle úhlové vzdálenosti */
vec2 usecka(vec3 o, vec3 d, vec3 A, vec3 B) {
  vec3 v = B - A; float L = length(v);
  if (L < 1e-3) return vec2(0.0);
  v /= L;
  vec3 w0 = o - A; float b = dot(d, v), dd = dot(d, w0), e = dot(v, w0), den = max(1e-7, 1.0 - b * b);
  float tc = clamp((e - b * dd) / den, 0.0, L), sc = tc * b - dd;
  if (sc <= 0.0) return vec2(0.0);
  float w = length(o + d * sc - A - v * tc) / sc;
  return vec2(exp(-pow(w / 0.0016, 2.0)), exp(-pow(w / 0.007, 2.0)));
}
void main() {
  vec3 d = normalize(uM * vec3((vUv * 2.0 - 1.0) * uTan, -1.0)), o = uCam, O = vec3(0.0, 0.0, R);
  vec3 col = vec3(0.0);
  float a = 0.0;
  /* --- Země --- */
  vec2 tz = koule(o, d, R);
  bool zasah = tz.y > 0.0 && tz.x < tz.y;
  if (zasah) {
    float Lz = uvnitr(tz), Lj = uvnitr(koule(o, d, RJ)), Lv = uvnitr(koule(o, d, RV));
    /* z oka pozorovatele (u povrchu) svítí plášť slaběji, ať je pod nohama vidět jádro jako koule a ne oranžová mlha */
    vec3 v = vec3(0.50, 0.13, 0.040) * (Lz - Lj) / 9000.0 * mix(0.12, 1.0, uBliz) + vec3(1.25, 0.58, 0.14) * (Lj - Lv) / 4200.0 + vec3(2.3, 1.9, 1.25) * Lv / 2400.0;
    /* hranice jádra: paprsek tečný ke kouli svítí víc (obrys skleněné koule) */
    float tb = -dot(o, d), b = length(o + d * tb);
    if (tb > 0.0) v += vec3(1.3, 0.72, 0.30) * exp(-pow((b - RJ) / 55.0, 2.0)) * 0.8 + vec3(1.6, 1.3, 0.85) * exp(-pow((b - RV) / 40.0, 2.0)) * 0.7;
    /* dvě tmavá místa u dna pláště */
    float tm = elip(o, d, uL1, uLh, uLv) + elip(o, d, uL2, uLh, uLv);
    v *= mix(1.0, exp(-tm / 600.0), uMista);
    v += vec3(0.55, 0.10, 0.16) * uMista * smoothstep(0.0, 900.0, tm) * exp(-tm / 2600.0) * 0.55;
    /* druhá strana planety zevnitř: mapa slabě */
    v += mapa(o + d * tz.y) * 0.20;
    col = v * (1.0 - 0.85 * uPov);
    /* přivrácená strana zvenku: průsvitný povrch s mapou a modrým okrajem */
    if (tz.x > 0.0) {
      vec3 p = o + d * tz.x, n = p / R;
      /* uPov: povrch zase neprůhledný (přelet nad Japonsko) */
      float fr = pow(1.0 - abs(dot(n, d)), 3.0), pa = uBliz * mix(0.16 + 0.55 * fr, 0.93, uPov);
      col = col * (1.0 - pa * mix(0.65, 1.0, uPov)) + (mapa(p) * 0.85 + vec3(0.25, 0.48, 0.95) * fr * 0.9) * pa;
    }
    a = 1.0;
  } else {
    /* kosmos: řídké hvězdy */
    vec2 c = floor(vec2(atan(d.y, d.x) * 260.0, asin(clamp(d.z, -1.0, 1.0)) * 260.0));
    float st = step(0.9972, h2(c));
    col = vec3(0.004, 0.006, 0.012) + vec3(0.55, 0.60, 0.70) * st * h2(c + 7.3);
    a = uKos;
  }
  /* --- Slunce: obrys fotosféry a záře, kde vznikají neutrina (i skrz Zemi – ilustrace) --- */
  vec3 Sp = O + uS * uSunD, vs = Sp - o;
  float ts = dot(vs, d);
  if (ts > 0.0) {
    float bs = length(vs - d * ts), ang = atan(bs, ts), rho = asin(min(1.0, RS / length(vs)));
    float krou = exp(-pow((ang - rho) / (0.035 * rho + 0.0006), 2.0)) * 0.55 + (ang < rho ? 0.06 : 0.0);
    col += vec3(1.0, 0.52, 0.16) * krou * uFoto;
    float jad = exp(-0.5 * pow(bs / (uSlR * RS), 2.0)) * 1.6 + exp(-pow(ang / 0.0035, 2.0)) * 0.55 + exp(-pow(ang / 0.02, 2.0)) * 0.12;
    col += vec3(0.62, 0.82, 1.0) * jad * uSl;
    a = max(a, clamp(jad * uSl + krou * uFoto, 0.0, 1.0));
  }
  /* --- cesta neutrina: od Slunce přes Zemi až k pozorovateli, kreslí se odtud tam --- */
  if (uCesta > 0.0) {
    vec3 A = O + uS * uDel, H = mix(A, O, uCesta);
    vec2 g = usecka(o, d, A, H);
    col += vec3(0.70, 0.88, 1.0) * (g.x * 1.4 + g.y * 0.22);
    a = max(a, clamp(g.x + g.y * 0.3, 0.0, 1.0));
  }
  /* --- pozorovatel („ty“) --- */
  if (uTy > 0.0) {
    vec3 vO = O - o; float t0 = dot(vO, d);
    if (t0 > 0.0) {
      float w = length(vO - d * t0) / t0;
      float g = exp(-pow(w / 0.0028, 2.0)) * 1.6 + exp(-pow((w - 0.011) / 0.0016, 2.0)) * 0.7;
      col += vec3(1.0, 0.95, 0.75) * g * uTy;
      a = max(a, clamp(g * uTy, 0.0, 1.0));
    }
  }
  col = 1.0 - exp(-col * 1.15);
  gl_FragColor = vec4(pow(col, vec3(1.0 / 2.2)), a * uMix);
}`;

/* zeměpisná poloha → bod v soustavě pozorovatele (lat0, lon0 ve stupních; r v km) */
export function enuOsy(lat0, lon0) {
  const f = (lat0 * Math.PI) / 180,
    l = (lon0 * Math.PI) / 180;
  return {
    e: [-Math.sin(l), Math.cos(l), 0],
    n: [-Math.sin(f) * Math.cos(l), -Math.sin(f) * Math.sin(l), Math.cos(f)],
    u: [Math.cos(f) * Math.cos(l), Math.cos(f) * Math.sin(l), Math.sin(f)],
  };
}
export function bodEnu(os, lat, lon, r) {
  const f = (lat * Math.PI) / 180,
    l = (lon * Math.PI) / 180,
    p = [r * Math.cos(f) * Math.cos(l), r * Math.cos(f) * Math.sin(l), r * Math.sin(f)],
    dot = (a) => a[0] * p[0] + a[1] * p[1] + a[2] * p[2];
  return [dot(os.e), dot(os.n), dot(os.u)];
}
/* dvě rozlehlé oblasti u dna pláště (LLSVP): střed pod jižní Afrikou a pod jižním Pacifikem; africká sahá asi 1 000 km nad
   jádro, tichomořská nejméně 400–500 km, dohromady pokrývají skoro polovinu povrchu jádra (Garnero a McNamara 2008, Science 320,
   626). Tvar je zjednodušený na zploštělý elipsoid 6 000 × 1 000 km, spodek mírně zapuštěný do záře jádra */
export const MISTA = [
  [-15, 20],
  [-10, -165],
];
export const MISTA_R = { h: 3000, v: 500, r: 3480 + 380 };
