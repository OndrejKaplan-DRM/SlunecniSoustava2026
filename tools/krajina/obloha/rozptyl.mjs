// Vícenásobný rozptyl světla v atmosféře (verze 3.2): S. Hillaire, A Scalable and Production Ready Sky and Atmosphere Rendering
// Technique, Computer Graphics Forum 39(4), 13–22 (2020), doi:10.1111/cgf.14050. Tabulka Ψ říká, kolik světla v dané výšce a při
// dané výšce Slunce přichází po druhém a dalších rozptylech ze všech stran; obloha ho pak při kroku po paprsku jen přičte.
// Bez ní je soumrak hnědofialový, nadhlavník růžový a stín Země černý (jednonásobný rozptyl nemá čím stín prosvítit).
//   npm run obloha          → src/data/psi.json (Země podle src/data/krajiny.js), asi 3 s; hlídá test:fakta
import { writeFileSync } from 'node:fs';
import { phaseR, phaseM, osvit, PSI, psiX, psiE } from '../../../src/render/atmo.js';
import { ATM } from '../../../src/data/krajiny.js';

const PI = Math.PI,
  { NH, NE } = PSI;
const hustoty = (a, h) => [Math.exp(-h / a.hR), Math.exp(-h / a.hM), a.oz ? Math.max(0, 1 - Math.abs(h - 25) / 15) : 0];
const zeslabeni = (a, d, k) =>
  a.bR[k] * d[0] + (a.bM[k] + a.aM[k]) * d[1] + (a.oz ? a.oz[k] * d[2] : 0) + (a.ab ? a.ab[k] * d[0] : 0);
const rozptyl = (a, d, k) => a.bR[k] * d[0] + a.bM[k] * d[1];

/* bilineárně z tabulky NH × NE × 3 (řádky podle odmocniny výšky, sloupce podle výšky Slunce nahuštěné u obzoru) */
function ctiTab(t, h, sinE, top, out) {
  const y = Math.min(NH - 1.001, Math.max(0, Math.sqrt(Math.max(0, h) / top) * (NH - 1))),
    x = Math.min(NE - 1.001, Math.max(0, psiX(sinE) * (NE - 1))),
    i = y | 0,
    j = x | 0,
    fy = y - i,
    fx = x - j,
    p = (i * NE + j) * 3,
    q = p + NE * 3;
  for (let k = 0; k < 3; k++)
    out[k] = (t[p + k] * (1 - fx) + t[p + 3 + k] * fx) * (1 - fy) + (t[q + k] * (1 - fx) + t[q + 3 + k] * fx) * fy;
  return out;
}

/* a = atmosféra (tři kanály), R = poloměr tělesa (km), odraz = albedo povrchu; vrací { prop, psi } */
export function tabulky(a, R, odraz = 0.15, kroku = 32) {
  const prop = new Float32Array(NH * NE * 3),
    psi = new Float32Array(NH * NE * 3),
    st = [0, 0, 0],
    RT = R + a.top;
  /* propustnost ke Slunci z výšky h (stín tělesa se řeší zvlášť, pod obzorem se počítá hustota u povrchu) */
  for (let i = 0; i < NH; i++)
    for (let j = 0; j < NE; j++) {
      const r = R + a.top * (i / (NH - 1)) ** 2,
        e = psiE(j / (NE - 1)),
        se = Math.sin(e),
        ce = Math.cos(e),
        L = -r * se + Math.sqrt(r * r * se * se + RT * RT - r * r),
        n = 64,
        o = [0, 0, 0];
      for (let m = 0; m < n; m++) {
        const u = ((m + 0.5) * L) / n,
          d = hustoty(a, Math.max(0, Math.hypot(ce * u, r + se * u) - R));
        for (let k = 0; k < 3; k++) o[k] += (zeslabeni(a, d, k) * L) / n;
      }
      for (let k = 0; k < 3; k++) prop[(i * NE + j) * 3 + k] = Math.exp(-o[k]);
    }
  const NC = 24,
    NA = 8;
  for (let i = 0; i < NH; i++)
    for (let j = 0; j < NE; j++) {
      const r0 = R + Math.max(0.01, a.top * (i / (NH - 1)) ** 2),
        e = psiE(j / (NE - 1)),
        s = [0, Math.cos(e), Math.sin(e)],
        druhy = [0, 0, 0],
        vraceno = [0, 0, 0];
      let vaha = 0;
      for (let c = 0; c < NC; c++) {
        const q = -1 + (2 * (c + 0.5)) / NC,
          dz = Math.sign(q) * Math.abs(q) ** 1.6 /* směry nahuštěné k obzoru */,
          w = 1.6 * Math.abs(q) ** 0.6,
          sn = Math.sqrt(1 - dz * dz);
        for (let m = 0; m < NA; m++) {
          const az = ((m + 0.5) / NA) * PI,
            dx = sn * Math.sin(az),
            dy = sn * Math.cos(az),
            b = r0 * dz,
            D = b * b - (r0 * r0 - R * R),
            zem = dz < 0 && D > 0,
            tm = zem ? -b - Math.sqrt(D) : -b + Math.sqrt(b * b + RT * RT - r0 * r0),
            o = [0, 0, 0];
          vaha += w;
          for (let n = 0; n < kroku; n++) {
            const u0 = tm * (n / kroku) ** 2,
              u1 = tm * ((n + 1) / kroku) ** 2,
              u = (u0 + u1) / 2,
              du = u1 - u0,
              x = dx * u,
              y = dy * u,
              z = r0 + dz * u,
              r = Math.hypot(x, y, z),
              h = Math.max(0, r - R),
              d = hustoty(a, h),
              lit = osvit(R, x, y, z, dx, dy, dz, du, s);
            if (lit > 0) ctiTab(prop, h, (y * s[1] + z * s[2]) / r, a.top, st);
            for (let k = 0; k < 3; k++) {
              const ex = zeslabeni(a, d, k),
                T = Math.exp(-(o[k] + (ex * du) / 2)),
                sc = rozptyl(a, d, k) * du;
              if (lit > 0) druhy[k] += (w * T * sc * st[k] * lit) / (4 * PI);
              vraceno[k] += w * T * sc;
              o[k] += ex * du;
            }
          }
          if (zem) {
            const mu = (dy * tm * s[1] + (r0 + dz * tm) * s[2]) / R;
            if (mu > 0) {
              ctiTab(prop, 0, mu, a.top, st);
              for (let k = 0; k < 3; k++) druhy[k] += ((w * Math.exp(-o[k]) * odraz) / PI) * mu * st[k];
            }
          }
        }
      }
      for (let k = 0; k < 3; k++) psi[(i * NE + j) * 3 + k] = druhy[k] / vaha / (1 - Math.min(0.97, vraceno[k] / vaha));
    }
  return { prop, psi };
}

/* jas oblohy ve směru d bez aplikace (pro měření proti spektrálnímu výpočtu) */
export function obloha(a, R, t, h0, d, s, kroku = 40) {
  const oz = R + h0,
    b = oz * d[2],
    tm = -b + Math.sqrt(b * b + (R + a.top) ** 2 - oz * oz),
    mu = d[0] * s[0] + d[1] * s[1] + d[2] * s[2],
    pR = phaseR(mu),
    L = [0, 0, 0],
    o = [0, 0, 0],
    st = [0, 0, 0],
    ps = [0, 0, 0];
  for (let i = 0; i < kroku; i++) {
    const u0 = tm * (i / kroku) ** 2,
      u1 = tm * ((i + 1) / kroku) ** 2,
      u = (u0 + u1) / 2,
      du = u1 - u0,
      x = d[0] * u,
      y = d[1] * u,
      z = oz + d[2] * u,
      r = Math.hypot(x, y, z),
      h = Math.max(0, r - R),
      q = hustoty(a, h),
      sinE = (x * s[0] + y * s[1] + z * s[2]) / r,
      lit = osvit(R, x, y, z, d[0], d[1], d[2], du, s);
    ctiTab(t.prop, h, sinE, a.top, st);
    ctiTab(t.psi, h, sinE, a.top, ps);
    for (let k = 0; k < 3; k++) {
      const ex = zeslabeni(a, q, k),
        T = Math.exp(-(o[k] + (ex * du) / 2)) * du;
      L[k] +=
        T * (lit * st[k] * (a.bR[k] * q[0] * pR + a.bM[k] * q[1] * phaseM(mu, a.g[k])) + ps[k] * rozptyl(a, q, k));
      o[k] += ex * du;
    }
  }
  return L;
}

if (/rozptyl\.mjs$/.test(process.argv[1])) {
  const t0 = performance.now(),
    a = ATM.earth,
    { psi } = tabulky(a, 6371),
    b = Buffer.alloc(psi.length * 2);
  /* log₂ do 16 bitů: rozsah 2⁻⁴⁸ až 1, krok 0,05 % */
  psi.forEach((v, i) =>
    b.writeUInt16LE(Math.round(Math.max(0, Math.min(1, (Math.log2(Math.max(v, 2 ** -48)) + 48) / 48)) * 65535), i * 2)
  );
  const klic = JSON.stringify([a.bR, a.hR, a.bM, a.aM, a.hM, a.oz, a.top, NH, NE]);
  writeFileSync('src/data/psi.json', JSON.stringify({ earth: { klic, d: b.toString('base64') } }) + '\n');
  console.log(`psi.json: ${NH} × ${NE}, ${(b.length * 4) / 3} znaků, ${Math.round(performance.now() - t0)} ms`);
}
