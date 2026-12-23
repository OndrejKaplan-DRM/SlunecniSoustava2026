// Soustava 200 – „Průhledná Země“ na kartě Země (3.1, F-NEU-02; od 3.2 samostatně, příběh P02 má vlastní řez Zemí).
// Přes skutečnou Zemi se jedním shaderem překryje skleněná koule: plášť, vnější jádro z tekutého železa (do 3 480 km)
// a pevné vnitřní jádro (do 1 221,5 km) podle modelu PREM. Barvy a záře jsou ilustrace, stejně jako dvě tmavá místa u dna
// pláště. Kamera jde přesně za kamerou aplikace, mimo kotouč Země se nekreslí nic.
import * as THREE from 'three';
import { EARTH, P, basis } from '../core/sim.js';

const R = 6371,
  /* dvě rozlehlé oblasti u dna pláště (LLSVP): střed pod jižní Afrikou a pod jižním Pacifikem; africká sahá asi 1 000 km
     nad jádro, tichomořská nejméně 400–500 km (Garnero a McNamara 2008, Science 320, 626). Tvar je zjednodušený na
     zploštělý elipsoid 6 000 × 1 000 km, spodek mírně zapuštěný do záře jádra */
  MISTA = [
    [-15, 20],
    [-10, -165],
  ],
  MISTA_R = 3480 + 380;

const QVS = /* glsl */ `varying vec2 vUv; void main(){ vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const FS = /* glsl */ `
uniform vec3 uCam, uL1, uL2; uniform mat3 uM; uniform vec2 uTan; uniform float uMix, uMap, uBliz; uniform sampler2D tMap;
varying vec2 vUv;
const float R = 6371.0, RJ = 3480.0, RV = 1221.5;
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
  vec3 g = normalize(p);
  vec2 uv = vec2(0.5 + atan(g.y, g.x) / 6.2831853, 0.5 + asin(clamp(g.z, -1.0, 1.0)) / 3.1415927);
  return uMap > 0.5 ? texture(tMap, uv).rgb : vec3(0.05, 0.08, 0.13);
}
void main() {
  vec3 d = normalize(uM * vec3((vUv * 2.0 - 1.0) * uTan, -1.0)), o = uCam;
  vec2 tz = koule(o, d, R);
  if (tz.y <= 0.0 || tz.x >= tz.y) discard;
  float Lz = uvnitr(tz), Lj = uvnitr(koule(o, d, RJ)), Lv = uvnitr(koule(o, d, RV));
  vec3 col = vec3(0.50, 0.13, 0.040) * (Lz - Lj) / 9000.0 + vec3(1.25, 0.58, 0.14) * (Lj - Lv) / 4200.0 + vec3(2.3, 1.9, 1.25) * Lv / 2400.0;
  /* hranice jádra: paprsek tečný ke kouli svítí víc (obrys skleněné koule) */
  float tb = -dot(o, d), b = length(o + d * tb);
  if (tb > 0.0) col += vec3(1.3, 0.72, 0.30) * exp(-pow((b - RJ) / 55.0, 2.0)) * 0.8 + vec3(1.6, 1.3, 0.85) * exp(-pow((b - RV) / 40.0, 2.0)) * 0.7;
  /* dvě tmavá místa u dna pláště */
  float tm = elip(o, d, uL1, 3000.0, 500.0) + elip(o, d, uL2, 3000.0, 500.0);
  col *= exp(-tm / 600.0);
  col += vec3(0.55, 0.10, 0.16) * smoothstep(0.0, 900.0, tm) * exp(-tm / 2600.0) * 0.55;
  /* druhá strana planety zevnitř slabě, přivrácená jako průsvitný povrch s modrým okrajem */
  col += mapa(o + d * tz.y) * 0.20;
  if (tz.x > 0.0) {
    vec3 p = o + d * tz.x;
    float fr = pow(1.0 - abs(dot(p / R, d)), 3.0), pa = uBliz * (0.16 + 0.55 * fr);
    col = col * (1.0 - pa * 0.65) + (mapa(p) * 0.85 + vec3(0.25, 0.48, 0.95) * fr * 0.9) * pa;
  }
  col = 1.0 - exp(-col * 1.15);
  gl_FragColor = vec4(pow(col, vec3(1.0 / 2.2)), uMix);
}`;

/* zeměpisná poloha → bod v soustavě Země (x k nultému poledníku, z k severnímu pólu; km) */
const bod = ([lat, lon]) => {
  const f = (lat * Math.PI) / 180,
    l = (lon * Math.PI) / 180;
  return new THREE.Vector3(Math.cos(f) * Math.cos(l), Math.cos(f) * Math.sin(l), Math.sin(f)).multiplyScalar(MISTA_R);
};

export function createPruhledna(S) {
  const U = {
      uCam: { value: new THREE.Vector3() },
      uL1: { value: bod(MISTA[0]) },
      uL2: { value: bod(MISTA[1]) },
      uM: { value: new THREE.Matrix3() },
      uTan: { value: new THREE.Vector2(1, 1) },
      uMix: { value: 0 },
      uMap: { value: 0 },
      uBliz: { value: 0 },
      tMap: { value: null },
    },
    kamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
    scena = new THREE.Scene(),
    tri = new THREE.BufferGeometry();
  tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const sit = new THREE.Mesh(
    tri,
    new THREE.ShaderMaterial({
      uniforms: U,
      vertexShader: QVS,
      fragmentShader: FS,
      depthTest: false,
      depthWrite: false,
      transparent: true,
    })
  );
  sit.frustumCulled = false;
  scena.add(sit);

  const m9 = new Array(9),
    osy = new THREE.Matrix4(),
    zemska = (v) => [
      v[0] * m9[0] + v[1] * m9[1] + v[2] * m9[2],
      v[0] * m9[3] + v[1] * m9[4] + v[2] * m9[5],
      v[0] * m9[6] + v[1] * m9[7] + v[2] * m9[8],
    ],
    smer = (v) => new THREE.Vector3(...zemska([v.x, v.y, v.z])).normalize();
  /* prolnutí od–do s hladkým náběhem */
  let od = 0,
    na = 0,
    t0 = 0,
    za = 0;
  const mix = (now) => {
    const u = za > 0 ? Math.min(1, (now - t0) / za) : 1;
    return od + (na - od) * u * u * (3 - 2 * u);
  };
  const Z = { zapnuta: false };
  Z.zapni = (on, hned) => {
    if (!on && !Z.zapnuta) return;
    Z.zapnuta = on;
    od = mix(performance.now());
    na = on ? 1 : 0;
    t0 = performance.now();
    za = hned ? 0 : on ? 900 : 1300;
    S.wake();
  };
  /* kreslí engine po světě; true = něco se kreslilo */
  Z.render = (W, H, now) => {
    const m = mix(now);
    if (!Z.zapnuta && m <= 0.001) return false;
    basis(EARTH, S.jd, m9); /* Země se otáčí a kamera létá, proto každý snímek znovu */
    const v = S.camVec(),
      C = S.camPos,
      p = zemska([C[0] - P[EARTH * 3], C[1] - P[EARTH * 3 + 1], C[2] - P[EARTH * 3 + 2]]),
      t = v.H / 2 / v.F;
    osy.makeBasis(smer(v.right), smer(v.up), smer(v.fwd).negate());
    U.uM.value.setFromMatrix4(osy);
    U.uTan.value.set((t * W) / H, t);
    U.uCam.value.set(p[0], p[1], p[2]);
    U.uMix.value = m;
    U.uBliz.value = Math.max(0, Math.min(1, (Math.hypot(p[0], p[1], p[2]) - R - 40) / 2500));
    const mt = S.R && S.R[EARTH] && S.R[EARTH].U && S.R[EARTH].U.tMap.value;
    U.tMap.value = mt || null;
    U.uMap.value = mt ? 1 : 0;
    const r = S.renderer,
      ac = r.autoClear;
    r.autoClear = false;
    r.render(scena, kamera);
    r.autoClear = ac;
    S.wake();
    return true;
  };
  return Z;
}
