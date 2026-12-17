// Výpis vět průvodce ovládáním (tutorial.js) k namluvení (3.0): node tools/vo/vypis_pruvodce.mjs > pruvodce.json
// Namlouvají se jen věty bez dosazovaných údajů (náhodný cíl, číslo); věta s „${…}“ zůstane jen v titulku.
// V aplikaci se text po větách vyhledá stejným klíčem (klic(mluvene(věta))), takže stačí, že se věty shodují.
import fs from 'fs';
import { klic, mluvene, vety } from '../../src/core/rec.js';

const src = fs.readFileSync(new URL('../../src/ui/tutorial.js', import.meta.url), 'utf8');
const out = new Map();
const re = /await say\(([\s\S]*?)\);\n/g;
let m;
while ((m = re.exec(src))) {
  const lit = /`((?:[^`\\]|\\.)*)`|'((?:[^'\\]|\\.)*)'/g;
  let x;
  while ((x = lit.exec(m[1]))) {
    const t = (x[1] !== undefined ? x[1] : x[2]).replace(/\\n/g, ' ');
    const vs = vety(t);
    vs.forEach((v, k) => {
      if (/\$\{/.test(v) || !v.trim()) return;
      const s = mluvene(v),
        h = klic(s);
      if (!out.has(h) && s.length > 1)
        out.set(h, {
          h,
          s,
          p: k ? mluvene(vs[k - 1]).replace(/\$\{[^}]*\}/g, '') : '',
          n: k + 1 < vs.length ? mluvene(vs[k + 1]).replace(/\$\{[^}]*\}/g, '') : '',
        });
    });
  }
}
const L = [...out.values()];
process.stderr.write(`vět ${L.length}, znaků ${L.reduce((a, r) => a + r.s.length, 0)}\n`);
process.stdout.write(JSON.stringify(L));
