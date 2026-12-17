// Soustava 200 – vařící vrstva Slunce jako skutečná simulace (3.1). Dvourozměrná konvekce (Rayleigh–Bénard, Boussinesq)
// v pásu 512 × 64: zdola ohřívaná, shora chlazená, vlevo a vpravo navazuje. Vířivost a teplota se unášejí proudem
// (semi-Lagrange), proudová funkce se řeší relaxací navázanou na minulý krok. Běží na procesoru (asi 2 ms na krok) a jen
// když je řez otevřený. Není to model Slunce (tam je proudění o mnoho řádů divočejší), ale sloupy, hlavice a úzké
// sestupné proudy vznikají samy z fyziky, ne z kreslení.
import * as THREE from 'three';

export function createKonvekce(NX = 512, NY = 64) {
  const n = NX * NY;
  let T = new Float32Array(n),
    T2 = new Float32Array(n),
    O = new Float32Array(n),
    O2 = new Float32Array(n);
  const P = new Float32Array(n),
    D = new Uint8Array(n * 2);
  let sd = 42;
  const rnd = () => ((sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0), sd / 4294967296 - 0.5);
  for (let j = 0; j < NY; j++)
    for (let i = 0; i < NX; i++) {
      const y = j / (NY - 1);
      T[j * NX + i] = 1 - y + (j > 0 && j < NY - 1 ? 0.10 * rnd() + 0.06 * Math.sin((i / NX) * 2 * Math.PI * 9 + 2 * Math.sin((i / NX) * 12.566)) * Math.sin(Math.PI * y) : 0);
    }
  const tex = new THREE.DataTexture(D, NX, NY, THREE.RGFormat, THREE.UnsignedByteType);
  tex.wrapS = THREE.RepeatWrapping;
  tex.minFilter = tex.magFilter = THREE.LinearFilter;
  tex.unpackAlignment = 1;
  const m = NX - 1; /* NX je mocnina dvou */
  const G = 0.0030,
    NU = 0.020,
    KA = 0.015,
    TLUM = 0.9965 /* tlumení velkých válců: bez něj se proudění časem uklidní do nudných obdélníků */,
    DT = 1.0;
  /* horká místa na dně a chladná nahoře se stěhují – drží proudění v pohybu */
  const OHN = Array.from({ length: 22 }, (_, k) => ({ x: (k / 22 + 0.04 * rnd()) * NX, v: 0.2 * rnd(), f: 6.28 * rnd(), w: 6 + 9 * (rnd() + 0.5) })),
    CHL = Array.from({ length: 34 }, (_, k) => ({ x: (k / 34 + 0.03 * rnd()) * NX, v: 0.26 * rnd(), f: 6.28 * rnd(), w: 4 + 6 * (rnd() + 0.5) }));
  const dno = new Float32Array(NX),
    vrch = new Float32Array(NX);
  function ohniska() {
    dno.fill(0.86);
    vrch.fill(0.0);
    const dej = (L, pole, sila, om) => {
      for (const q of L) {
        q.x = (q.x + q.v + NX) % NX;
        const s = Math.max(0, Math.sin(krokl * om + q.f)) * sila,
          w = Math.ceil(q.w * 2.5),
          c = Math.round(q.x);
        for (let i = -w; i <= w; i++) pole[(c + i) & m] += s * Math.exp(-((i / q.w) * (i / q.w)));
      }
    };
    dej(OHN, dno, 0.42, 0.0125);
    dej(CHL, vrch, -0.42, 0.0155);
  }
  let krokl = 0;
  function krok() {
    /* proudová funkce: ∇²ψ = −ω, ψ = 0 na dně a nahoře; střídavá (červeno-černá) relaxace, start z minulého kroku */
    for (let s = 0; s < 10; s++)
      for (let b = 0; b < 2; b++)
        for (let j = 1; j < NY - 1; j++) {
          const o = j * NX;
          for (let i = (j + b) & 1; i < NX; i += 2) {
            const k = o + i;
            P[k] += 0.4375 * (P[o + ((i + 1) & m)] + P[o + ((i - 1) & m)] + P[k + NX] + P[k - NX] + O[k] - 4 * P[k]);
          }
        }
    for (let j = 1; j < NY - 1; j++) {
      const o = j * NX;
      for (let i = 0; i < NX; i++) {
        const k = o + i,
          ip = (i + 1) & m,
          im = (i - 1) & m,
          u = (P[k + NX] - P[k - NX]) * 0.5,
          v = -(P[o + ip] - P[o + im]) * 0.5;
        let x = i - u * DT,
          y = j - v * DT;
        if (y < 0) y = 0;
        else if (y > NY - 1.001) y = NY - 1.001;
        const x0 = Math.floor(x),
          y0 = y | 0,
          fx = x - x0,
          fy = y - y0,
          a = y0 * NX + (x0 & m),
          b = y0 * NX + ((x0 + 1) & m),
          w00 = (1 - fx) * (1 - fy),
          w10 = fx * (1 - fy),
          w01 = (1 - fx) * fy,
          w11 = fx * fy;
        const t = T[a] * w00 + T[b] * w10 + T[a + NX] * w01 + T[b + NX] * w11,
          om = O[a] * w00 + O[b] * w10 + O[a + NX] * w01 + O[b + NX] * w11;
        T2[k] = t + KA * (T[o + ip] + T[o + im] + T[k + NX] + T[k - NX] - 4 * T[k]);
        O2[k] = om * TLUM + NU * (O[o + ip] + O[o + im] + O[k + NX] + O[k - NX] - 4 * O[k]) + G * (T[o + ip] - T[o + im]) * 0.5 * NY * 0.5;
      }
    }
    /* okraje: horké dno a studený vrch; volný skluz (ω = 0) */
    ohniska();
    for (let i = 0; i < NX; i++) {
      T2[i] = dno[i];
      T2[(NY - 1) * NX + i] = vrch[i];
      O2[i] = 0;
      O2[(NY - 1) * NX + i] = 0;
    }
    let q = T;
    T = T2;
    T2 = q;
    q = O;
    O = O2;
    O2 = q;
    krokl++;
  }
  return {
    tex,
    kroky: () => krokl,
    krok,
    /* kroky za snímek podle času, nejvýš dva; pak nahrát do textury (R teplota, G svislá rychlost) */
    bez(dt) {
      krok();
      if (dt > 0.03) krok();
      this.nahraj();
    },
    predehrej(ms = 5, cil = 420) {
      const t0 = performance.now();
      while (krokl < cil && performance.now() - t0 < ms) krok();
      return krokl >= cil;
    },
    nahraj() {
      for (let j = 0; j < NY; j++)
        for (let i = 0; i < NX; i++) {
          const k = j * NX + i,
            v = -(P[j * NX + ((i + 1) & m)] - P[j * NX + ((i - 1) & m)]) * 0.5;
          D[k * 2] = Math.max(0, Math.min(255, T[k] * 185 + 45));
          D[k * 2 + 1] = Math.max(0, Math.min(255, 128 + v * 110));
        }
      tex.needsUpdate = true;
    },
    ladeni: () => ({ T, P, O }),
  };
}
