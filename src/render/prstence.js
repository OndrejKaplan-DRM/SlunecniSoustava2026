// Prstence Saturnu na jeho vlastní obloze (verze 3.2). Kdo stojí nad oblaky Saturnu, vidí prstence jako oblouk přes celou oblohu:
// od rovníku tenkou čáru nad hlavou, ze středních šířek pás široký desítky stupňů, za 64. stupněm už jsou pod obzorem. Ve
// scéně jsou prstence součástí tělesa, na kterém pozorovatel stojí, a to se nekreslí – proto je tady počítá skládání oblohy
// (krajina.js, COMP_FS): průsečík pohledu s rovinou prstenců, profil krytí z Cassini (cat.json), stín planety, osvětlená
// a neosvětlená strana. Totéž v JS: kolik světla prstence přidají krajině (v noci víc než pozemský Měsíc) a kolik ho uberou, když
// Slunce svítí skrz ně (stín prstenců na zimní polokouli). Vše v místní soustavě [východ, sever, nahoru], délky v poloměrech planety.
import * as THREE from 'three';
import { RING } from '../core/sim.js';

const OKRAJE = { saturn: [74510, 140390] } /* km; ostatní planety mají prstence z oblaků neviditelné */,
  ZPL = { saturn: 0.098 },
  JAS = 0.6; /* podíl odraženého světla hustého prstence B při pohledu od Slunce asi 0,5–0,6 (profil má barvu × 4,2 ≈ 0,9) */

export const PRSTENCE_GLSL = `
uniform sampler2D tRing;
uniform vec3 uRgO, uRgN, uRgK, uRgS; /* místo pozorovatele, osa; vnitřní okraj, vnější okraj, síla (0 = nejsou); směr ke Slunci po vyrovnání zploštění */
uniform vec2 uRgB; /* sinus výšky Slunce nad rovinou prstenců, 1 = pozorovatel vidí osvětlenou stranu */
float rgSum(float x){ float i = floor(x), f = x - i; f = f * f * (3.0 - 2.0 * f);
  return mix(fract(sin(i * 127.1) * 43758.5453), fract(sin((i + 1.0) * 127.1) * 43758.5453), f); }
/* zář prstenců ve směru d (na jednotku ozáření Sluncem × síla) a krytí; px = úhlová velikost bodu obrazu */
vec4 prstence(vec3 d, float px){
  float dn = dot(d, uRgN), t = -dot(uRgO, uRgN) / (abs(dn) < 1e-6 ? 1e-6 : dn);
  if (t <= 0.0) return vec4(0.0);
  vec3 p = uRgO + d * t;
  float r = length(p), w = 1.5 * px * t / max(abs(dn), 0.03), x = (r - uRgK.x) / (uRgK.y - uRgK.x);
  if (x <= -0.01 || x >= 1.0) return vec4(0.0);
  /* mezery jsou z dálky užší než bod obrazu (Enckeova 325 km): průměr přes bod, jinak by z nich byla tečkovaná čára */
  vec4 c = vec4(0.0);
  for (int k = -3; k < 4; k++) {
    float xk = x + float(k) * 0.2 * w / (uRgK.y - uRgK.x);
    if (xk > 0.0 && xk < 0.985) { vec4 q = texture(tRing, vec2(xk, 0.5)); c += vec4(q.rgb * q.a, q.a) / 7.0; }
  }
  if (c.a < 0.002) return vec4(0.0);
  c.rgb /= c.a;
  /* jemné prstýnky pod rozlišením profilu, jen kde by nebyly menší než bod obrazu */
  float j = 0.0;
  for (int k = 0; k < 4; k++) { float f = 420.0 * pow(2.6, float(k)); j += (rgSum(r * f) - 0.5) * (1.0 - smoothstep(0.15, 0.5, w * f)); }
  c.a = clamp(c.a * (1.0 + 0.35 * j), 0.0, 1.0);
  float mu = max(abs(dn), 0.02), m0 = max(abs(uRgB.x), 0.004),
    s = dot(p, uRgS), od = length(p - uRgS * s), stin = s < 0.0 ? smoothstep(1.0 - 0.003 - 0.3 * w, 1.0 + 0.006 + 0.3 * w, od) : 1.0,
    zepredu = (0.45 + 0.55 * pow(m0, 0.35)) * 2.0 * m0 / (m0 + mu) * c.a,
    skrz = 1.6 * m0 * c.a * exp(-3.4 * c.a) + 0.006 * c.a; /* neosvětlená strana: svítí jen řídká místa (prstenec C, Cassiniho dělení), husté B je tmavé */
  return vec4(c.rgb * 4.2 * (1.0 + 0.10 * j) * mix(skrz, zepredu, uRgB.y) * stin * uRgK.z, c.a);
}`;

let tex = null;
export function prstenceTex() {
  if (tex) return tex;
  tex = new THREE.DataTexture(new Uint8Array(RING), RING.length / 4, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}
export const maPrstence = (id) => !!OKRAJE[id];

/* krytí a průměrná odrazivost prstence v poloměru r (poloměry planety) */
function profil(id, R, r) {
  const [a, b] = OKRAJE[id],
    x = ((r * R - a) / (b - a)) * (RING.length / 4 - 1);
  if (x < 0 || x > RING.length / 4 - 4) return [0, 0];
  const k = Math.round(x) * 4;
  return [RING[k + 3] / 255, 4.2 * Math.pow(RING[k + 1] / 255, 2.2)];
}
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/* geometrie pro pozorovatele: o = místo, n = osa, s = směr ke Slunci (vše místní soustava) */
export function prstenceGeo(id, R, o, n, s) {
  const sn = dot(s, n),
    k = 1 / (1 - ZPL[id]) - 1,
    q = [0, 1, 2].map((i) => s[i] + n[i] * sn * k),
    l = Math.hypot(q[0], q[1], q[2]);
  return { id, R, o, n, s, S: q.map((x) => x / l), B: sn, lic: Math.sign(sn) === Math.sign(dot(o, n)) ? 1 : 0 };
}
/* krytí prstenců ve směru d (0–1) */
export function prstenceKryti(g, d) {
  const dn = dot(d, g.n),
    t = -dot(g.o, g.n) / (Math.abs(dn) < 1e-6 ? 1e-6 : dn);
  if (t <= 0) return 0;
  return profil(g.id, g.R, Math.hypot(...[0, 1, 2].map((i) => g.o[i] + d[i] * t)))[0];
}
/* jak velká část světla projde prstenci ve směru d (Slunce svítící skrz prstence) */
export const prstencePropust = (g, d) => 1 - 0.97 * prstenceKryti(g, d);
/* zář prstenců ve směru d (na jednotku ozáření Sluncem), stejný výpočet jako v shaderu bez jemné kresby */
export function prstenceZar(g, d) {
  const dn = dot(d, g.n),
    t = -dot(g.o, g.n) / (Math.abs(dn) < 1e-6 ? 1e-6 : dn);
  if (t <= 0) return 0;
  const p = [0, 1, 2].map((i) => g.o[i] + d[i] * t),
    [kr, od] = profil(g.id, g.R, Math.hypot(...p));
  if (!kr) return 0;
  const s = dot(p, g.S);
  if (s < 0 && Math.hypot(...[0, 1, 2].map((i) => p[i] - g.S[i] * s)) < 1) return 0;
  const mu = Math.max(Math.abs(dn), 0.02),
    m0 = Math.max(Math.abs(g.B), 0.004),
    j = g.lic
      ? (((0.45 + 0.55 * Math.pow(m0, 0.35)) * 2 * m0) / (m0 + mu)) * kr
      : 1.6 * m0 * kr * Math.exp(-3.4 * kr) + 0.006 * kr;
  return (od * j * JAS) / Math.PI;
}
/* světlo prstenců na vodorovnou plochu (podíl ozáření Sluncem): součet přes oblohu po deseti stupních; propust(el) = vzduch */
export function prstenceSvit(g, propust) {
  let E = 0;
  const D = Math.PI / 18;
  for (let e = 0.5; e < 9; e++)
    for (let a = 0; a < 36; a++) {
      const el = e * D,
        d = [Math.cos(el) * Math.sin(a * D), Math.cos(el) * Math.cos(a * D), Math.sin(el)];
      E += prstenceZar(g, d) * propust(el) * Math.sin(el) * Math.cos(el) * D * D;
    }
  return E;
}
/* kde oblouk stojí: rozsah výšek nad obzorem (°) v místě, kde je nejvýš, nebo null, když je celý pod obzorem */
export function prstencePas(g) {
  const z = Math.sign(dot(g.o, g.n)) || 1,
    h = Math.hypot(g.n[0], g.n[1]) || 1,
    v = [];
  for (let e = 0; e <= 180; e += 0.25) {
    const el = (e * Math.PI) / 180,
      c = (-z * Math.cos(el)) / h;
    if (e && prstenceKryti(g, [g.n[0] * c, g.n[1] * c, Math.sin(el)]) > 0.1) v.push(e);
  }
  return v.length ? { od: v[0], do: v[v.length - 1] } : null;
}
export const prstenceUniformy = () => ({
  tRing: { value: prstenceTex() },
  uRgO: { value: new THREE.Vector3() },
  uRgN: { value: new THREE.Vector3(0, 0, 1) },
  uRgK: { value: new THREE.Vector3(1.2, 2.3, 0) },
  uRgS: { value: new THREE.Vector3(0, 0, 1) },
  uRgB: { value: new THREE.Vector2(0.1, 1) },
});
/* exp = expozice oblohy (zář na jednotku ozáření → jas obrazu) */
export function prstenceNastav(u, g, exp) {
  if (!g) {
    u.uRgK.value.z = 0;
    return;
  }
  const [a, b] = OKRAJE[g.id];
  u.uRgO.value.fromArray(g.o);
  u.uRgN.value.fromArray(g.n);
  u.uRgK.value.set(a / g.R, b / g.R, (exp * JAS) / Math.PI);
  u.uRgS.value.fromArray(g.S);
  u.uRgB.value.set(g.B, g.lic);
}
