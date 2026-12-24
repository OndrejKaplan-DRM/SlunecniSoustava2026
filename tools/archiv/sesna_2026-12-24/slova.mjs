import { klic, mluvene } from '/home/claude/slunecnisoustava2026/src/core/rec.js';
import fs from 'fs';
const t = process.argv[2];
const I = JSON.parse(fs.readFileSync('/home/claude/slunecnisoustava2026/dist/vo/index.json', 'utf8'));
for (const k of new Set([klic(t), klic(mluvene(t))])) console.log(k, JSON.stringify(I[k] || (I.r && I.r[k]) || null), fs.existsSync('/home/claude/slunecnisoustava2026/dist/vo/' + k + '.mp3'));
