// Soupis obrazů příběhů: z src/data/obrazy.js vyrobí zdroje/ILUSTRACE.md (npm run obrazy). Ručně se mění jen seznam a zdroje/siluety.json.
import fs from 'fs';
import { OBRAZY, PODKLADY, soubory } from '../../src/data/obrazy.js';

/* PhyloPic: původ siluet (druh, autor, licence, identifikátor obrázku) */
const SILUETY = JSON.parse(fs.readFileSync(new URL('../../zdroje/siluety.json', import.meta.url), 'utf8'));

const pole = (t) => t.split(' ').filter(Boolean);
const znam = soubory(),
  disk = fs.readdirSync(new URL('../../dist/obr/', import.meta.url)).map((f) => f.replace(/\.webp$/, ''));
const chybi = disk.filter((f) => !znam.has(f));
if (chybi.length) console.error('v src/data/obrazy.js chybí:', chybi.join(' '));
const cizi = OBRAZY.filter((o) => o.z),
  vlastni = OBRAZY.filter((o) => !o.z);
const radek = (o) =>
  `| ${o.co} | ${
    pole(o.s)
      .map((f) => '`' + f + '`')
      .join(' ') || '–'
  } | ${pole(o.k).join(', ') || '–'} | ${
    o.z
      ? pole(o.z)
          .map((k) => PODKLADY[k].n)
          .join('; ')
      : 'vlastní model a kresba'
  } | \`tools/${o.jak}\` |`;
const hlava = '| Co je na obraze | Soubory v `dist/obr/` | Kapitoly | Podklad | Nástroj |\n|---|---|---|---|---|';
const md = `# Obrazy v příbězích: odkud jsou a co je ilustrace (verze 3.2)

Tvoří se příkazem \`npm run obrazy\` ze seznamu \`src/data/obrazy.js\` – ručně neupravovat. Tentýž seznam ukazuje v aplikaci tlačítko 📚
u každé kapitoly.

## Cizí podklady
| Podklad | Licence | Adresa |
|---|---|---|
${Object.values(PODKLADY)
  .map((p) => `| ${p.n} | ${p.l} | ${p.u} |`)
  .join('\n')}

Úpravy: výřez, zmenšení, převod do WebP, u panoramat tónování a u dvou z nich přesvícení na noc, u snímků vesmíru ztmavené okraje.

## Obrazy z cizích podkladů
${hlava}
${cizi.map(radek).join('\n')}

## Obrazy celé vlastní
Modely v Blenderu (bpy, Cycles) nebo kresba na plátně. Jsou to ilustrace podle rozměrů a popisů z pramenů, které má každá kapitola pod 📚.

${hlava}
${vlastni.map(radek).join('\n')}

## Siluety z PhyloPic
| Jméno v \`src/data/siluety.json\` | Druh | Autor | Licence | Stránka |
|---|---|---|---|---|
${Object.entries(SILUETY)
  .map(([k, v]) => `| ${k} | ${v.druh} | ${v.autor} | ${v.licence} | https://www.phylopic.org/images/${v.id} |`)
  .join('\n')}
`;
fs.writeFileSync(new URL('../../zdroje/ILUSTRACE.md', import.meta.url), md);
console.log(
  `zdroje/ILUSTRACE.md: ${OBRAZY.length} skupin, ${znam.size} souborů, ${Object.keys(PODKLADY).length} podkladů; na disku ${disk.length}, neznámých ${chybi.length}`
);
process.exitCode = chybi.length ? 1 : 0;
