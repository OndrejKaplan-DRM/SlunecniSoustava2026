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
  /* Venuše: na snímcích Venery 13 a 14 ploché rozpukané desky lávy a mezi nimi jemná tmavší půda s kamínky */
  venuse: { kr: 0, hr: 6500, sila: 0.8, desky: 9 },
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
  const razitko = (cx, cy, R, f, g, dosah = 1.6) => {
    const m = Math.ceil(R * dosah);
    for (let y = -m; y <= m; y++)
      for (let x = -m; x <= m; x++) {
        const q2 = (x * x + y * y) / (R * R);
        if (q2 > 2.56) continue;
        const q = Math.sqrt(q2);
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
      (q) => (q < 1 ? sl * (1 - q) : 0),
      1
    );
  }
  if (DRUH[typ].desky) desky(n, DRUH[typ].desky, rnd, h, sv);
  const d = new Uint8Array(n * n * 4),
    B = (v) => Math.max(0, Math.min(255, Math.round(v * 255)));
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const k = y * n + x,
        dx = (h[y * n + ((x + 1) % n)] - h[y * n + ((x + n - 1) % n)]) / 2,
        dy = (h[((y + 1) % n) * n + x] - h[((y + n - 1) % n) * n + x]) / 2;
      /* bez přímého Slunce (Venuše) by normála skoro nic neudělala: mírné osvětlení z jedné strany je proto už ve světlosti */
      d[k * 4] = B(
        sv[k] + (DRUH[typ].desky ? 0.62 * (0.8 * dx + 0.6 * dy) + (rnd() - 0.5) * 0.16 : (rnd() - 0.5) * 0.05)
      );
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
/* rozpukané desky lávy: buňky kolem náhodných středů (c × c na dlaždici, navazují), sousední se náhodně spojují do větších
   nepravidelných desek; okraje zvlněné, každá deska jinak vysoká a mírně nakloněná. Mezi nimi níž leží půda s kamínky, pod vyšší
   hranou je tmavý kout (na Venuši nejsou stíny, jen rozptýlené světlo – hloubku nese zatemnění koutů). */
function desky(n, c, rnd, h, sv) {
  const m = n / c,
    st = [],
    V = 2 * Math.PI,
    f = [rnd() * V, rnd() * V, rnd() * V, rnd() * V, rnd() * V, rnd() * V];
  for (let k = 0; k < c * c; k++)
    st.push({
      x: ((k % c) + 0.08 + 0.84 * rnd()) * m,
      y: (Math.floor(k / c) + 0.08 + 0.84 * rnd()) * m,
      v: rnd(),
      a: (rnd() - 0.5) * 0.1,
      b: (rnd() - 0.5) * 0.1,
      s: rnd(),
      nic: rnd() < 0.24,
      g: k,
    });
  for (let k = 0; k < c * c; k++) {
    const r = rnd();
    if (r < 0.32) st[k].g = st[(k % c ? k : k + c) - 1].g;
    else if (r < 0.5) st[k].g = st[(k + c * c - c) % (c * c)].g;
  }
  /* pro každou buňku předem 25 okolních středů (s posunem přes okraj dlaždice), ať se v bodech nic nezakládá */
  const sx = new Float32Array(c * c * 25),
    sy = new Float32Array(c * c * 25),
    si = new Int16Array(c * c * 25);
  for (let b = 0; b < c; b++)
    for (let a = 0; a < c; a++)
      for (let q = 0; q < 25; q++) {
        const i = a + (q % 5) - 2,
          j = b + Math.floor(q / 5) - 2,
          k = ((j + c) % c) * c + ((i + c) % c),
          o = (b * c + a) * 25 + q;
        sx[o] = st[k].x + (i - ((i + c) % c)) * m;
        sy[o] = st[k].y + (j - ((j + c) % c)) * m;
        si[o] = k;
      }
  const dd = new Float32Array(25);
  for (let y = 0; y < n; y++) {
    const w = (y / n) * V;
    for (let x = 0; x < n; x++) {
      /* zvlnění okrajů (periodické na dlaždici) */
      const u = (x / n) * V,
        X = x + 7 * Math.sin(3 * w + f[0] + Math.sin(2 * u + f[1])) + 3.2 * Math.sin(11 * w + 5 * u + f[2]),
        Y = y + 7 * Math.sin(3 * u + f[3] + Math.sin(2 * w + f[4])) + 3.2 * Math.sin(10 * u - 6 * w + f[5]),
        Xm = ((X % n) + n) % n,
        Ym = ((Y % n) + n) % n,
        z = (Math.min(c - 1, Math.floor(Ym / m)) * c + Math.min(c - 1, Math.floor(Xm / m))) * 25;
      let p = 0;
      for (let q = 0; q < 25; q++) {
        const dx = Xm - sx[z + q],
          dy = (Ym - sy[z + q]) * 1.25;
        dd[q] = dx * dx + dy * dy;
        if (dd[q] < dd[p]) p = q;
      }
      const g = st[si[z + p]].g,
        G = st[g];
      let d2 = 1e9;
      for (let q = 0; q < 25; q++) if (dd[q] < d2 && st[si[z + q]].g !== g) d2 = dd[q];
      const k = y * n + x,
        o = Math.sqrt(d2) - Math.sqrt(dd[p]),
        e = Math.max(0, Math.min(1, (o - 3.5) / 4)),
        t = G.nic ? 0 : e * e * (3 - 2 * e),
        hr = h[k];
      h[k] = hr * (1 - 0.45 * t) + t * (3 + 6 * G.v + G.a * (Xm - sx[z + p]) + G.b * (Ym - sy[z + p]));
      sv[k] =
        (sv[k] - 0.5) * 2.6 +
        0.012 * hr +
        t * (0.66 + 0.16 * G.s - 0.05 * Math.exp(-(o - 5) / 5)) +
        (1 - t) * (0.4 - 0.3 * Math.exp(-o / 5));
    }
  }
}
/* normála: sklony z dlaždice ve dvou měřítkách, s dálkou mizí (bod obrazu je tam větší než kráterek) */
export const PUDA_NORM = `
  if (uReg > 0.0) {
    float pd = length(vWp - cameraPosition);
    vec2 ps = (texture2D(uDet, vWp.xz * 0.36).gb - 0.5) * 2.0 * (1.0 - smoothstep(10.0, 80.0, pd))
      + (texture2D(uDet, vWp.zx * 0.071 + 0.31).bg - 0.5) * 1.8 * (1.0 - smoothstep(80.0, 600.0, pd));
    normal = normalize(normal - (viewMatrix * vec4(ps.x, 0.0, ps.y, 0.0)).xyz * uReg);
  }`;
