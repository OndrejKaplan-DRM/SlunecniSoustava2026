// Příběhy → čitelný scénář: node tools/pribehy/scenar.mjs   (sestaví se přes esbuild, viz npm run scenar)
// Z dat (src/data/pribehy/) vygeneruje docs/pribehy/<ID>_scenar.md s časováním a docs/pribehy/FUNKCE.md (funkce → scény).
// Délka repliky: změřená závislost na 487 nahrávkách hlasu Katy (17. 12. 2026): ms = −287 + 77,5·znaků + 351·vět.
import fs from 'fs';
import path from 'path';
import { PRIBEHY } from '../../src/data/pribehy/index.js';
import { ZDROJE } from '../../src/data/vypravy/zdroje.js';
import { mluvene, vety } from '../../src/core/rec.js';

const koren = process.cwd();
const FUN = JSON.parse(fs.readFileSync(path.join(koren, 'tools/pribehy/funkce.json'), 'utf8'));
export const delka = (t) => Math.max(900, -287 + 77.5 * mluvene(t).length + 351 * vety(mluvene(t)).length);
/* sekundy se zaokrouhlí dřív než minuty: 6:59,6 je 7:00, ne 6:00 (chyba do 22. 12. 2026) */
const mmss = (ms) => `${Math.floor(Math.round(ms / 1000) / 60)}:${String(Math.round(ms / 1000) % 60).padStart(2, '0')}`;
if (mmss(419600) !== '7:00' || mmss(59400) !== '0:59') throw new Error('mmss zaokrouhluje špatně');
const CEKA = {
  'tip:stari': 9000,
  'tip:watt': 12000,
  'tip:slza': 9000,
  'tip:bunka': 9000,
  'tip:prazdno': 9000,
  'folie:hra': 12000,
  'nit:hra': 14000,
  'tip:den': 9000,
  'hledacek:hledej': 8000,
  'hledacek:dolu': 4000,
  'druhy:': 3000,
  'tip:elektron': 9000,
  'spektro:hra': 5000,
  'balmer:hra': 10000,
  'pad:hra': 5000,
  'sterbiny:hra': 9000,
  'struna:hra': 8000,
  'zeptej:hra': 5000,
  'zeptej:deset': 10000,
}; /* odhad, jak dlouho posluchač tipuje, hledá nebo přepíná */
/* díl s polem `bloky` je hotový; s polem `scenar` je to scénář ke schválení (akce jsou návrh) */
const kapitoly = (p) => p.bloky || p.scenar;

for (const p of PRIBEHY.filter((x) => x && kapitoly(x))) {
  let t = 0,
    znaky = 0;
  const casti = [];
  for (const b of kapitoly(p)) {
    const od = t;
    const radky = b.r.map((r) => {
      const c = Object.entries(CEKA).reduce((x, [k, v]) => ((r.a || '').includes(k) && r.ceka ? x + v : x), 0);
      const d = delka(r.s || r.t),
        zac = t;
      t += d + c + (r.pauza ?? 420);
      znaky += mluvene(r.s || r.t).length;
      return `| ${mmss(zac)} | ${r.t}${r.pauza > 1500 ? ' *(ticho)*' : ''}${c ? ' *(čeká na posluchače)*' : ''} | ${r.o || ''} | ${
        r.a ? '`' + r.a.replace(/\|/g, '` `') + '`' : ''
      } |`;
    });
    casti.push(
      `## ${b.nazev} (${mmss(od)}–${mmss(t)})\n**K čemu scéna je:** ${b.cil}  \n**Funkce:** ${(b.fn || []).join(', ')}\n\n| Čas | Hlas | Obraz | Akce |\n|---|---|---|---|\n${radky.join(
        '\n'
      )}\n\n**Zdroje:** ${(b.z || []).map((k) => (ZDROJE[k] ? (ZDROJE[k].u ? `[${ZDROJE[k].n}](${ZDROJE[k].u.split(' ')[0]})` : ZDROJE[k].n) : `⚠ ${k}`)).join(' · ')}\n`
    );
  }
  const md = `<!-- GENEROVÁNO: npm run scenar. Text se mění v src/data/pribehy/, ne tady. -->
# ${p.id.toUpperCase()} – ${p.nazev}
*${p.podtitul}*

${p.bloky ? '' : `**Stav:** ${p.navrh || 'scénář ke schválení'}. Sloupec Akce je návrh funkcí, aplikace je zatím nezná.\n\n`}**Otázka dílu:** ${p.otazka}  
**Délka:** ${mmss(t)} (odhad z naměřené rychlosti hlasu, včetně tipování a hry) · **repliky:** ${kapitoly(p).reduce((x, b) => x + b.r.length, 0)} · **znaků k namluvení:** ${znaky}
(asi ${Math.round((znaky * 0.44) / 10) * 10} kreditů při 0,44 na znak, změřeno na P16)
${(p.poznamky || []).map((x) => '\n' + x + '\n').join('')}
${casti.join('\n')}`;
  fs.writeFileSync(path.join(koren, 'docs/pribehy', p.id.toUpperCase() + '_scenar.md'), md);
  console.log(p.id, mmss(t), 'znaků', znaky);
}
/* tabulka funkcí: díl → scéna → funkce → soubor → zkouška */
const kde = new Map(FUN.map((f) => [f.id, []]));
for (const p of PRIBEHY.filter((x) => x && kapitoly(x)))
  for (const b of kapitoly(p))
    for (const f of b.fn || []) {
      if (!kde.has(f)) throw new Error(`scéna ${b.id} chce neznámou funkci ${f}`);
      const k = `${p.id.toUpperCase()} ${b.nazev}${p.bloky ? '' : ' (návrh)'}`;
      if (!kde.get(f).includes(k)) kde.get(f).push(k);
    }
fs.writeFileSync(
  path.join(koren, 'docs/pribehy/FUNKCE.md'),
  `<!-- GENEROVÁNO: npm run scenar (z tools/pribehy/funkce.json a ze scénářů). -->
# Funkce příběhů
Žádná funkce bez scény, žádná scéna bez funkce v seznamu. Zkouška všech: \`npm run test:pribehy\` a \`node tools/test/t_pribeh.mjs\`.

| Funkce | Co dělá | Kde v příběhu | Kde zůstane | Soubor |
|---|---|---|---|---|
${FUN.map((f) => `| **${f.id}** ${f.n} | ${f.co} | ${kde.get(f.id).join(', ') || '⚠ nikde'} | ${f.potom} | \`${f.soubor}\` |`).join('\n')}
`
);
