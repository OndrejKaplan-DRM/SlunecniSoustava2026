// Stromy u chodce jako skutečné sítě (3.2): node tools/krajina/stromy/blizke.mjs <složka s node_modules/meshoptimizer>
// Tytéž stromy, ze kterých je atlas (EZ-Tree, MIT; palma vlastní, bake_main.js) – zblízka se obrázek vymění za síť stejného tvaru.
// Potřebuje EZ-Tree v /tmp/eztree/package (npm pack @dgreenheck/ez-tree@1.1.0; tar xzf …), three z node_modules, pro textury Python s OpenCV a Pillow.
// Výstup: dist/krajina/stromy3d.bin (kmen: poloha int16, normála int8, uv uint16, indexy uint16; listí: 4 rohy na list int16),
// textury dist/krajina/strom_<druh>_{list,kura}.webp a popis src/data/stromy3d.js.
import { chromium } from '/home/claude/.npm-global/lib/node_modules/playwright/index.mjs';
import { execFileSync } from 'child_process';
import { createRequire } from 'module';
import http from 'http';
import fs from 'fs';
import path from 'path';
const { MeshoptSimplifier: S } = createRequire(path.resolve(process.argv[2] || '.') + '/')('meshoptimizer');
await S.ready;
/* druh v atlasu, varianta, cílový počet trojúhelníků kmene, strana textury listí a kůry */
const VYBER = [
  ['dub', 1, 2200, 512, 512],
  ['dub_z', 1, 3200, 0, 0],
  ['palma', 0, 640, 0, 0],
];
const ez = '/tmp/eztree/package/build/ez-tree.es.js';
if (!fs.existsSync(ez)) throw new Error('chybí ' + ez);
execFileSync(
  'npx',
  [
    'esbuild',
    'tools/krajina/stromy/bake_main.js',
    '--bundle',
    '--format=esm',
    '--outfile=/tmp/stromy_bake.js',
    '--alias:@dgreenheck/ez-tree=' + ez,
    '--alias:three=' + path.resolve('node_modules/three/build/three.module.js'),
    '--log-level=error',
  ],
  { stdio: 'inherit' }
);
const srv = http
  .createServer((q, r) => {
    const js = q.url.startsWith('/b.js');
    r.writeHead(200, { 'content-type': js ? 'text/javascript' : 'text/html' });
    r.end(
      js ? fs.readFileSync('/tmp/stromy_bake.js') : '<!doctype html><body><script type="module" src="/b.js"></script>'
    );
  })
  .listen(0);
const b = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const p = await b.newPage();
p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
await p.goto(`http://localhost:${srv.address().port}/`);
await p.waitForFunction(() => window.__pripraveno, null, { timeout: 60000 });

const kusy = [],
  popis = {};
let off = 0;
const pridej = (pole) => {
  const o = off,
    a = Buffer.from(pole.buffer, pole.byteOffset, pole.byteLength),
    z = (4 - (a.length % 4)) % 4;
  kusy.push(a, Buffer.alloc(z));
  off += a.length + z;
  return o;
};
/* poloha v jednotkách výšky stromu: 1 = 16 384 (koruna je širší než strom vysoký nejvýš o polovinu) */
const Q = 16384,
  i16 = (v) => Math.max(-32767, Math.min(32767, Math.round(v * Q)));
for (const [id, s, cil, nl, nk] of VYBER) {
  const r = await p.evaluate(([id, s]) => window.sitJeden(id, s), [id, s]),
    d = (popis[id] = { v: s });
  for (const c of r.casti) {
    const P = c.P.map((v) => v / r.H),
      nv = P.length / 3;
    if (c.list && id !== 'palma') {
      /* listí: čtverce po 4 vrcholech; normála, zastínění a uv se dopočtou při načtení */
      const V = new Int16Array(P.map(i16));
      if (c.I.length !== (nv / 4) * 6) throw new Error('listí nejsou čtverce');
      d.list = {
        o: pridej(V),
        n: nv / 4,
        uv: c.U.slice(0, 8).map((v) => Math.round(v * 1000) / 1000),
        I: c.I.slice(0, 6),
        tint: c.tint.map((v) => Math.round(v * 1000) / 1000),
      };
    } else {
      let I = new Uint32Array(c.I);
      if (I.length > cil * 3) [I] = S.simplify(I, new Float32Array(P), 3, cil * 3, 0.004, []);
      const nove = new Map(),
        M = [];
      const J = Uint16Array.from(I, (i) => {
        if (!nove.has(i)) {
          nove.set(i, M.length);
          M.push(i);
        }
        return nove.get(i);
      });
      const u = c.U.reduce((a, v) => Math.max(a, Math.abs(v)), 0) || 1;
      d[c.list ? 'listy' : 'kmen'] = {
        p: pridej(Int16Array.from(M.flatMap((i) => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]].map(i16)))),
        n: pridej(Int8Array.from(M.flatMap((i) => [0, 1, 2].map((q) => Math.round(c.N[i * 3 + q] * 127))))),
        u: pridej(
          Int16Array.from(M.flatMap((i) => [c.U[i * 2], c.U[i * 2 + 1]].map((v) => Math.round((v / u) * 32767))))
        ),
        i: pridej(J),
        nv: M.length,
        ni: J.length,
        us: u,
        tint: c.tint.map((v) => Math.round(v * 1000) / 1000),
      };
    }
    /* textury: zimní dub má kůru letního */
    const N = c.list ? nl : nk;
    if (id === 'dub_z') continue;
    const f = `strom_${id}_${c.list ? 'list' : 'kura'}.webp`;
    fs.writeFileSync('/tmp/strom_tex.png', Buffer.from(c.tex.split(',')[1], 'base64'));
    /* barva listí se rozlije i do průhledných míst, jinak okraje listů a zmenšeniny tmavnou do šeda */
    execFileSync(
      'python3',
      ['-I', 'tools/krajina/stromy/rozlij.py', '/tmp/strom_tex.png', 'dist/krajina/' + f, String(N)],
      {
        stdio: 'inherit',
      }
    );
    console.log(f, fs.statSync('dist/krajina/' + f).size, 'B');
  }
  console.log(
    id,
    'H',
    r.H.toFixed(1),
    JSON.stringify({ listu: d.list && d.list.n, kmen: d.kmen.ni / 3, listy: d.listy && d.listy.ni / 3 })
  );
}
await b.close();
srv.close();
fs.writeFileSync('dist/krajina/stromy3d.bin', Buffer.concat(kusy));
fs.writeFileSync(
  'src/data/stromy3d.js',
  '// Vygenerováno tools/krajina/stromy/blizke.mjs – popis dist/krajina/stromy3d.bin (EZ-Tree, MIT; palma vlastní): v = varianta v atlasu,\n// začátky polí a počty. Nepřepisovat ručně.\nexport default ' +
    JSON.stringify(popis) +
    ';\n'
);
console.log('stromy3d.bin', off, 'B');
