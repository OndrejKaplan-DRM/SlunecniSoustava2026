// Repliky příběhu pro jazykovou kontrolu v repu Atelier: node tools/pribehy/export_atelier.mjs p15 > vstupy/104/p15.md
import { PRIBEHY } from '../../src/data/pribehy/index.js';
const id = process.argv[2],
  P = Object.values(PRIBEHY).find((p) => p && p.id === id);
if (!P)
  throw new Error(
    'neznámý příběh ' +
      id +
      ', známé: ' +
      Object.values(PRIBEHY)
        .map((p) => p && p.id)
        .join(' ')
  );
let n = 0;
const o = [`# ${P.nazev || id}`, ''];
for (const b of P.bloky || P.scenar) {
  o.push(`## ${b.nazev || b.id}`, '');
  for (const r of b.r) if (r.t) o.push(`[${id}:${++n}] ${r.t}`);
  o.push('');
}
console.log(o.join('\n'));
