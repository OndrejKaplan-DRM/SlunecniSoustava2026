// Soustava 200 – tónová křivka krajiny a oblohy (3.3). Jediné místo, kudy jde jas scény na obrazovku: stejný text používá složení oblohy,
// látky krajiny i závěrečný průchod (obraz.js). uTon = 0 je křivka do verze 3.2, 1 je ACES (průmyslový standard z filmu),
// hodnoty mezi tím obě míchají.
/* ACES: RRT + ODT podle Stephena Hilla (Baking Lab, MIT), aproximace referenčního převodu Academy Color Encoding System. Vstup se násobí
   tak, aby střední šedá (0,25 – jas osvětlené půdy) zůstala, kde byla. Čistý ACES posouvá odstíny (rudý západ do žluta, modrá do bledě
   fialova), proto se část výsledku počítá jen z nejjasnější složky a odstín drží (uTonB = podíl). */
export const TONE = `
uniform float uTon, uTonB;
float acesF(float x){ return (x * (x + 0.0245786) - 0.000090537) / (x * (0.983729 * x + 0.4329510) + 0.238081); }
vec3 aces(vec3 c){
  c = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777) * c;
  c = (c * (c + 0.0245786) - 0.000090537) / (c * (0.983729 * c + 0.4329510) + 0.238081);
  return clamp(mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602) * c, 0.0, 1.0);
}
vec3 kTone(vec3 c){
  float m = max(max(c.r, c.g), c.b);
  vec3 o = c;
  if (m > 0.7) { float t = 0.7 + 0.3 * (1.0 - exp(-(m - 0.7) / 0.3)); /* zachová odstín (oranžový západ nezbělá), jen velmi jasné místo kolem Slunce bledne do bílé */
    o = mix(c * (t / m), vec3(t), smoothstep(1.5, 12.0, m) * 0.9); }
  if (uTon <= 0.0) return o;
  c = max(c, vec3(0.0)); m = max(m, 1e-5);
  float t = clamp(acesF(m * 1.368 * 0.98) * 1.02, 0.0, 1.0);
  vec3 h = mix(c * (t / m), vec3(t), smoothstep(1.5, 14.0, m) * 0.85);
  /* pata křivky mírnější: čistý ACES srazí stíny (0,03 → 0,012) a stinná strana lesa byla černá */
  return mix(o, mix(aces(c * 1.368), h, uTonB), uTon * smoothstep(0.0, 0.2, m));
}`;
/* výchozí stav: míra ACES a podíl odstínu (docs/KRAJINA.md 18) */
export const TON = { uTon: { value: 1 }, uTonB: { value: 0.65 } };
