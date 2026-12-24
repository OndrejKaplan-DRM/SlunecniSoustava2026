// Zkouška brnknutí na strunu (P17): bez prohlížeče. Výška tónu z autokorelace, špička, délka doznění; WAV k poslechu.
// Spuštění: node tools/test/t_struna_zvuk.mjs [složka]
import fs from 'node:fs';
import { strunaVlna } from '../../src/audio/struna.js';

const SR = 48000,
  kam = process.argv[2];
let chyb = 0;
for (const f of [110, 220, 330]) {
  const y = strunaVlna(SR, f),
    od = Math.round(0.15 * SR),
    N = 8192;
  let nej = -1,
    kde = 0;
  const c = (d) => {
    let s = 0;
    for (let i = 0; i < N; i++) s += y[od + i] * y[od + i + d];
    return s;
  };
  for (let d = Math.round(SR / f / 1.3); d < (SR / f) * 1.3; d++) if (c(d) > nej) ((nej = c(d)), (kde = d));
  const [a, b, e] = [c(kde - 1), c(kde), c(kde + 1)],
    hz = SR / (kde + (a - e) / (2 * (a - 2 * b + e))),
    centy = 1200 * Math.log2(hz / f),
    sp = y.reduce((m, v) => Math.max(m, Math.abs(v)), 0),
    ef = (t) => Math.sqrt(y.slice(t * SR, t * SR + 2400).reduce((s, v) => s + v * v, 0) / 2400),
    ok = Math.abs(centy) < 8 && sp < 1 && !y.some(Number.isNaN) && ef(0.1) > 6 * ef(3);
  if (!ok) chyb++;
  console.log(
    `${f} Hz: ${hz.toFixed(2)} Hz (${centy.toFixed(1)} centu), špička ${sp.toFixed(2)}, hlasitost po 0,1 s ${ef(0.1).toFixed(3)} a po 3 s ${ef(3).toFixed(4)}  ${ok ? 'ok' : 'CHYBA'}`
  );
  if (kam) {
    fs.mkdirSync(kam, { recursive: true });
    const w = Buffer.alloc(44 + y.length * 2);
    w.write('RIFF', 0);
    w.writeUInt32LE(36 + y.length * 2, 4);
    w.write('WAVEfmt ', 8);
    w.writeUInt32LE(16, 16);
    w.writeUInt16LE(1, 20);
    w.writeUInt16LE(1, 22);
    w.writeUInt32LE(SR, 24);
    w.writeUInt32LE(SR * 2, 28);
    w.writeUInt16LE(2, 32);
    w.writeUInt16LE(16, 34);
    w.write('data', 36);
    w.writeUInt32LE(y.length * 2, 40);
    y.forEach((v, i) => w.writeInt16LE(Math.round(v * 32000), 44 + i * 2));
    fs.writeFileSync(`${kam}/struna_${f}.wav`, w);
  }
}
console.log(chyb ? `CHYB: ${chyb}` : 'bez chyb');
process.exit(chyb ? 1 : 0);
