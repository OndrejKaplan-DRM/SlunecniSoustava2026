// Zaparkovaná auta pro města v krajině (dist/krajina/auta.bin, src/data/auta.js). Předloha: Ondřejův model Barrandova
// (github.com/OndrejKaplan-DRM/Barrandov, větev data, MIT; sítě jsou vlastní návrhy bez značek, tools/gen2/auta.py tamtéž).
// Podrobná síť se bere beze změny, hrubá se zjednodušuje znovu: spáry dveří a kapoty nejdřív přejdou na lak – jinak ze spáry zbyde
// velký černý trojúhelník na dveřích (vada hrubé úrovně v předloze). Potřebuje balík meshoptimizer (npm i meshoptimizer kdekoli).
// node tools/krajina/auta.mjs <složka data repa Barrandov> <složka s node_modules/meshoptimizer> [cílový počet trojúhelníků]
// Zápis: poloha int16 (1e4 = metr), normála int8, látka uint8, indexy uint16.
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { createRequire } from 'module';
const [data, balik, cil = '1000'] = process.argv.slice(2);
const { MeshoptSimplifier: S } = createRequire(path.resolve(balik) + '/')('meshoptimizer');
await S.ready;
const J = JSON.parse(fs.readFileSync(path.join(data, 'auta2.json'), 'utf8')),
  Z = zlib.gunzipSync(Buffer.from(fs.readFileSync(path.join(data, 'auta2.bin.txt'), 'utf8'), 'base64')),
  B = Z.buffer.slice(Z.byteOffset, Z.byteOffset + Z.length);
const casti = [],
  popis = {};
let off = 0;
const pis = (P, N, M, I) => {
  const nv = M.length,
    b = Buffer.concat([
      Buffer.from(Int16Array.from(P, (v) => Math.round(v * 1e4)).buffer),
      Buffer.from(Int8Array.from(N, (v) => Math.round(Math.max(-1, Math.min(1, v)) * 127)).buffer),
      Buffer.from(Uint8Array.from(M).buffer),
      Buffer.from(Uint16Array.from(I).buffer),
    ]),
    o = off,
    zb = (4 - (b.length % 4)) % 4;
  casti.push(b, Buffer.alloc(zb));
  off += b.length + zb;
  return [o, nv, I.length];
};
for (const k of ['hatch', 'kombi', 'sedan', 'suv', 'van']) {
  const [o, nv, ni] = J[k].lod[1],
    T = J[k].T,
    P = Float32Array.from(new Int16Array(B, o, nv * 3), (v) => v / 1e4),
    N = Float32Array.from(new Int8Array(B, o + nv * 6, nv * 3), (v) => v / 127),
    M = Array.from(new Uint8Array(B, o + nv * 9, nv), (v) => v & 31),
    I = new Uint32Array(new Uint16Array(B, o + nv * 10, ni)),
    lod = [pis(P, N, M, I)];
  /* spáry (úzké proužky látky 2) na lak; vrcholy sloučit podle polohy a látky, normály z ploch se dopočtou znovu */
  const M2 = M.slice(),
    bod = (i) => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]],
    del = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  for (let t = 0; t < I.length; t += 3) {
    const [a, b, c] = I.subarray(t, t + 3),
      [u, v, w] = [bod(a), bod(b), bod(c)],
      l = [del(u, v), del(v, w), del(w, u)],
      p = (l[0] + l[1] + l[2]) / 2,
      pl = Math.sqrt(Math.max(0, p * (p - l[0]) * (p - l[1]) * (p - l[2])));
    /* nad 0,6 m jsou z černého plastu jen spáry kapoty a světel */
    if (M[a] === 2 && ((2 * pl) / Math.max(...l) < 0.016 || (u[1] + v[1] + w[1]) / 3 > 0.6)) M2[a] = M2[b] = M2[c] = 1;
  }
  const mapa = new Map(),
    Q = [],
    K = [],
    I2 = [];
  for (let t = 0; t < I.length; t += 3) {
    const q = [0, 1, 2].map((e) => {
      const i = I[t + e],
        kl = [0, 1, 2].map((d) => Math.round(P[i * 3 + d] * 400)).join() + ':' + M2[i];
      let v = mapa.get(kl);
      if (v === undefined) {
        mapa.set(kl, (v = K.length));
        Q.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]);
        K.push(M2[i]);
      }
      return v;
    });
    if (q[0] !== q[1] && q[1] !== q[2] && q[0] !== q[2]) I2.push(...q);
  }
  const [H] = S.simplify(new Uint32Array(I2), new Float32Array(Q), 3, +cil * 3, 0.02, []);
  /* ostré hrany: každý roh dostane normálu z okolních ploch do 40° */
  const pl = [],
    kol = new Map();
  for (let t = 0; t < H.length; t += 3) {
    const [a, b, c] = [H[t], H[t + 1], H[t + 2]].map((i) => Q.slice(i * 3, i * 3 + 3)),
      u = b.map((v, d) => v - a[d]),
      w = c.map((v, d) => v - a[d]);
    pl.push([u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]);
    for (let e = 0; e < 3; e++) {
      const kl = [0, 1, 2].map((d) => Math.round(Q[H[t + e] * 3 + d] * 400)).join();
      if (!kol.has(kl)) kol.set(kl, []);
      kol.get(kl).push(t / 3);
    }
  }
  const D = { P: [], N: [], M: [], I: [] },
    sb = new Map();
  for (let t = 0; t < H.length; t += 3)
    for (let e = 0; e < 3; e++) {
      const i = H[t + e],
        n0 = pl[t / 3],
        l0 = Math.hypot(...n0) || 1,
        s = [0, 0, 0];
      for (const q of kol.get([0, 1, 2].map((d) => Math.round(Q[i * 3 + d] * 400)).join())) {
        const n = pl[q],
          l = Math.hypot(...n) || 1;
        if ((n[0] * n0[0] + n[1] * n0[1] + n[2] * n0[2]) / l / l0 > 0.77) for (let d = 0; d < 3; d++) s[d] += n[d];
      }
      const l = Math.hypot(...s) || 1,
        n = s.map((v) => v / l),
        kl = i + ':' + n.map((v) => Math.round(v * 30)).join();
      let v = sb.get(kl);
      if (v === undefined) {
        sb.set(kl, (v = D.M.length));
        D.P.push(Q[i * 3], Q[i * 3 + 1], Q[i * 3 + 2]);
        D.N.push(...n);
        D.M.push(K[i]);
      }
      D.I.push(v);
    }
  lod.push(pis(D.P, D.N, D.M, D.I));
  popis[k] = { T, lod };
  console.log(k, 'podrobná', ni / 3, 'hrubá', D.I.length / 3, 'trojúhelníků');
}
fs.writeFileSync('dist/krajina/auta.bin', Buffer.concat(casti));
fs.writeFileSync(
  'src/data/auta.js',
  '// Vygenerováno tools/krajina/auta.mjs – popis dist/krajina/auta.bin (Barrandov, MIT): T = délka, šířka, výška, poloměr kola, nápravy;\n// lod = [začátek, vrcholů, indexů] podrobné a hrubé sítě. Nepřepisovat ručně.\nexport default ' +
    JSON.stringify(popis) +
    ';\n'
);
console.log('auta.bin', off, 'B');
