// Reliéf těles z oběžné dráhy (3.3; Měsíc od 1.8m): skutečné sklony terénu z výškových map (tools/maps/relief.py) nakloní normálu
// a stíny hor a kráterů se spočítají součtem sklonů směrem ke Slunci. Bez převýšení. U rozhraní dne a noci tak vrhá stín skutečný
// val kráteru a vrcholky hor za rozhraním ještě svítí. Mapa se nahraje až s velkou mapou tělesa (EXTRA v engine.js) a s ní odejde.

/* uRel: x = sklon na jeden dílek mapy (1/K z relief.py; 0 = vypnuto), y = podíl světla oblohy ve stínu, z = největší sklon, u kterého
   se stíny ještě počítají (tangens výšky Slunce), w = síla stínů 0–1 (náběh po nahrání mapy; v nízké kvalitě 0, jen se
   naklání normála) */
export const RELIEF = {
  moon: { k: 160, nebe: 0, max: 0.5 },
  mars: { k: 254, nebe: 0.3, max: 0.32 },
  mercury: { k: 200, nebe: 0, max: 0.38 },
  earth: { k: 420, nebe: 0.45, max: 0.2 },
  ceres: { k: 160, nebe: 0, max: 0.6 },
  vesta: { k: 140, nebe: 0, max: 0.8 },
};
export const RELIEF_SIRKA = 5760; /* bodů mapy po obvodu tělesa */

export const RELIEF_LIB = /* glsl */ `
uniform sampler2D tRel; uniform vec4 uRel;
const float PUL = ${(0.5 / RELIEF_SIRKA).toFixed(9)};
/* sklon k východu a k severu v bodě q jednotkové koule; polovina mapy nahoře a polovina dole, kraj hlídá prosakování zmenšených úrovní.
   Sklon v mapě patří doprostřed mezi dva body výšek (relief.py), proto posun čtení o půl bodu (PUL). */
vec2 relSklon(vec3 q, float l){
  float m = 0.5 * exp2(l) / ${RELIEF_SIRKA}.0, y = clamp(asin(clamp(q.z, -1.0, 1.0)) * 0.15915494 + 0.25, m, 0.5 - m), x = atan(q.y, q.x) * 0.15915494 + 0.5;
  return (vec2(textureLod(tRel, vec2(x - PUL, y + 0.5), l).r, textureLod(tRel, vec2(x, y - PUL), l).r) * 255.0 - 128.0) * uRel.x; }
/* podíl slunečního kotouče nad skutečným obzorem v bodě o. Jde se po povrchu ke Slunci delšími a delšími kroky, ze sklonů se sčítá
   převýšení (v poloměrech tělesa; delší krok čte zmenšenou úroveň = průměrný sklon) a hledá se nejvyšší úhel obzoru i se zakřivením. */
float relStin(vec3 o, vec3 l, float r){
  float se = dot(l, o), t = se / sqrt(max(1.0 - se * se, 1e-4));
  if (t > uRel.z) return 1.0;
  if (t < -0.12) return 0.0;
  vec3 d = normalize(l - o * se), E = normalize(vec3(-o.y, o.x, 1e-6));
  float a = 0.0, h = 0.0, em = -1.0, da = ${((0.7 * 6.2831853) / RELIEF_SIRKA).toFixed(8)}, lo = -1.0; /* první krok 0,7 bodu mapy */
  float g0 = dot(relSklon(o, 0.0), vec2(dot(d, E), dot(d, cross(o, E))));
  for (int k = 0; k < 14; k++) {
    float a1 = a + da, c = cos(a1), s = sin(a1); vec3 q = o * c + d * s, dq = d * c - o * s, Eq = normalize(vec3(-q.y, q.x, 1e-6));
    float g1 = dot(relSklon(q, max(lo, 0.0)), vec2(dot(dq, Eq), dot(dq, cross(q, Eq))));
    h += 0.5 * (g0 + g1) * da; em = max(em, h / a1 - 0.5 * a1);
    g0 = g1; a = a1; da *= 1.32; lo += 0.4; }
  return max(smoothstep(em - r, em + r, t), smoothstep(0.85 * uRel.z, uRel.z, t)); }
`;
