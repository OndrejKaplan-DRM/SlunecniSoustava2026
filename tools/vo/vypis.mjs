// Výpis replik výprav k namluvení (3.0): node tools/vo/vypis.mjs [--dily 1,2] [--vse] [--pribeh p01] > radky.json
// Každá položka: h = klíč nahrávky (jako v aplikaci: klic(mluvene(text))), s = mluvený text, p/n = text předchozí a další
// repliky v témže bloku (ElevenLabs je dostane jako souvislost pro intonaci, neplatí se za ně).
import { epizoda } from '../../src/ui/vyprava_sklad.js';
import { klic, mluvene } from '../../src/core/rec.js';
import { pribeh } from '../../src/data/pribehy/index.js';
import p00 from '../../src/data/pribehy/p00_pruvodce.js'; /* představení Kristíny (není to díl) */

const a = process.argv.slice(2);
/* 3.1: vyprávěné příběhy (src/data/pribehy/) – stejné klíče nahrávek, jen jiný zdroj textu */
const PB = a.includes('--pribeh') ? a[a.indexOf('--pribeh') + 1].split(',') : [];
const dily = PB.length
  ? PB
  : a.includes('--vse')
    ? Array.from({ length: 100 }, (_, i) => i + 1)
    : (a[a.indexOf('--dily') + 1] || '1').split(',').map(Number);
const out = new Map();
const pridej = (t, p, n) => {
  const s = mluvene(t);
  const h = klic(s);
  if (!out.has(h)) out.set(h, { h, s, p: p ? mluvene(p) : '', n: n ? mluvene(n) : '' });
};
for (const c of dily) {
  const e = typeof c === 'string' ? (c === 'p00' ? p00 : pribeh(c)) : epizoda(c);
  /* příběh jmenovaný v --pribeh se smí namluvit i jako schválený scénář (pole `scenar`, funkce ještě nehotové) –
     výchozí výpis bez --pribeh bere jen hotové díly */
  const kap = e && (e.bloky || (typeof c === 'string' ? e.scenar : null));
  if (!kap) continue;
  for (const b of kap) {
    b.r.forEach((q, k) =>
      pridej(q.s || q.t, k ? b.r[k - 1].s || b.r[k - 1].t : '', k + 1 < b.r.length ? b.r[k + 1].s || b.r[k + 1].t : '')
    );
    if (b.kviz) {
      pridej(b.kviz.qs || b.kviz.q);
      for (const p of ['Správně!', 'Přesně tak!', 'Výborně!', 'Odpověď zní:', 'Tentokrát ne.'])
        pridej(p, '', b.kviz.vysv);
      pridej(b.kviz.vysv, 'Správně!');
    }
  }
}
const L = [...out.values()];
process.stderr.write(`replik ${L.length}, znaků ${L.reduce((x, r) => x + r.s.length, 0)}\n`);
process.stdout.write(JSON.stringify(L, null, 0));
