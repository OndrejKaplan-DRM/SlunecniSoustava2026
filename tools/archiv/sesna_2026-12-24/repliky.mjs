import { pathToFileURL } from 'node:url';
const id = process.argv[2];
const m = await import(pathToFileURL('/home/claude/slunecnisoustava2026/src/data/pribehy/' + id + '.js'));
const D = Object.values(m).find((x) => x && (x.bloky || x.kapitoly || x.scenar)) || m.default;
const K = D.bloky || D.kapitoly || D.scenar;
K.forEach((k, i) => console.log(i + ' [' + k.nazev + '] ' + k.r.map((r) => r.t || r[0]).join(' | ')));
