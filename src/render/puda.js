// Soustava 200 – jemný reliéf půdy na tělesech bez vzduchu (3.2). Měsíc zblízka vypadal jako sádra: mezi kameny chyběly drobné
// kráterky a hrudky, které jsou na každém snímku z Apolla. Dlaždice se spočítá při prvním přistání: kráterky o průměru D s četností
// N(> D) ~ D^-2 (nasycený povrch měsíčních moří), stáří náhodné – starší jsou mělčí a bez valu – a hrudky prachu mezi nimi.
// Kanál R = světlost, G a B = sklon na východ a na jih (0,5 = rovina, rozsah ±1). Ukazuje se ve dvou měřítkách (2,8 m a 14 m).
import * as THREE from 'three';

/* kolik kráterků a hrudek a jak silný reliéf má typ krajiny (data/krajiny.js); čísla jsou ilustrace podle snímků, ne měření */
const DRUH = {
  regolit: { kr: 2300, hr: 5200, sila: 0.66 },
  kometa: { kr: 250, hr: 9000, sila: 1.1 },
  led: { kr: 500, hr: 2600, sila: 0.42 },
  sira: { kr: 0, hr: 3600, sila: 0.5 } /* Io nemá jediný kráter po dopadu – povrch stále překrývají sopky */,
};
export const silaPudy = (typ) => (DRUH[typ] ? DRUH[typ].sila : 0);
const hotove = new Map();
export function pudaTex(typ) {
  if (!DRUH[typ]) return null;
  if (hotove.has(typ)) return hotove.get(typ);
  const n = 512,
    { kr, hr } = DRUH[typ],
    h = new Float32Array(n * n),
    sv = new Float32Array(n * n).fill(0.5);
  let s = 4711 + kr;
  const rnd = () => ((s = (Math.imul(s, 1103515245) + 12345) | 0) >>> 0) / 4294967296;
  /* razítko: výška f(q) a světlost g(q) podle vzdálenosti q = r/R do 1,6 R, dlaždice navazuje */
  const razitko = (cx, cy, R, f, g) => {
    const m = Math.ceil(R * 1.6);
    for (let y = -m; y <= m; y++)
      for (let x = -m; x <= m; x++) {
        const q = Math.hypot(x, y) / R;
        if (q > 1.6) continue;
        const k = ((cy + y + n) % n) * n + ((cx + x + n) % n);
        h[k] += f(q);
        if (g) sv[k] += g(q);
      }
  };
  const mis = () => Math.floor(rnd() * n);
  for (let k = 0; k < kr; k++) {
    const R = Math.min(48, 2.4 / Math.sqrt(1 - rnd() * 0.9975)),
      mlad = 0.16 + 0.84 * Math.pow(rnd(), 3),
      hl = 0.3 * R * mlad,
      val = 0.07 * R * mlad * mlad;
    razitko(
      mis(),
      mis(),
      R,
      (q) => (q < 1 ? -hl * (1 - q * q) + val * q * q : val * Math.pow(1 - (q - 1) / 0.6, 2)),
      (q) => (q < 1 ? -0.05 * mlad * (1 - q) : 0.09 * mlad * mlad * (1 - (q - 1) / 0.6))
    );
  }
  for (let k = 0; k < hr; k++) {
    const R = 1.1 + 3.2 * Math.pow(rnd(), 3),
      v = R * (0.1 + 0.3 * rnd() * rnd()) * (rnd() < 0.25 ? -0.6 : 1),
      sl = (rnd() - 0.42) * 0.1;
    razitko(
      mis(),
      mis(),
      R,
      (q) => (q < 1 ? v * (1 - q * q) : 0),
      (q) => (q < 1 ? sl * (1 - q) : 0)
    );
  }
  const d = new Uint8Array(n * n * 4),
    B = (v) => Math.max(0, Math.min(255, Math.round(v * 255)));
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const k = y * n + x,
        dx = (h[y * n + ((x + 1) % n)] - h[y * n + ((x + n - 1) % n)]) / 2,
        dy = (h[((y + 1) % n) * n + x] - h[((y + n - 1) % n) * n + x]) / 2;
      d[k * 4] = B(sv[k] + (rnd() - 0.5) * 0.05);
      d[k * 4 + 1] = B(0.5 + dx * 0.5);
      d[k * 4 + 2] = B(0.5 + dy * 0.5);
      d[k * 4 + 3] = 255;
    }
  const t = new THREE.DataTexture(d, n, n);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.needsUpdate = true;
  hotove.set(typ, t);
  return t;
}
/* normála: sklony z dlaždice ve dvou měřítkách, s dálkou mizí (bod obrazu je tam větší než kráterek) */
export const PUDA_NORM = `
  if (uReg > 0.0) {
    float pd = length(vWp - cameraPosition);
    vec2 ps = (texture2D(uDet, vWp.xz * 0.36).gb - 0.5) * 2.0 * (1.0 - smoothstep(10.0, 80.0, pd))
      + (texture2D(uDet, vWp.zx * 0.071 + 0.31).bg - 0.5) * 1.8 * (1.0 - smoothstep(80.0, 600.0, pd));
    normal = normalize(normal - (viewMatrix * vec4(ps.x, 0.0, ps.y, 0.0)).xyz * uReg);
  }`;
