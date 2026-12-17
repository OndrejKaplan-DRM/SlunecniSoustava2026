// Pečení stromů (3.0b): node tools/krajina/stromy/bake.mjs [složka]  → <složka>/<id>_<var>_<pohled>_{a,n}.png + seznam.json
// Potřebuje EZ-Tree rozbalené v /tmp/eztree/package (npm pack @dgreenheck/ez-tree@1.1.0; tar xzf …), three z node_modules.
import { chromium } from '/home/claude/.npm-global/lib/node_modules/playwright/index.mjs';
import { execFileSync } from 'child_process';
import http from 'http';
import fs from 'fs';
import path from 'path';
const out = process.argv[2] || '/tmp/stromy_raw';
fs.mkdirSync(out, { recursive: true });
const ez = '/tmp/eztree/package/build/ez-tree.es.js';
if (!fs.existsSync(ez)) throw new Error('chybí ' + ez + ' (npm pack @dgreenheck/ez-tree@1.1.0)');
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
const html =
  '<!doctype html><html><body style="margin:0;background:#000"><script type="module" src="/b.js"></script></body></html>';
const srv = http
  .createServer((q, r) => {
    if (q.url.startsWith('/b.js')) {
      r.writeHead(200, { 'content-type': 'text/javascript' });
      return r.end(fs.readFileSync('/tmp/stromy_bake.js'));
    }
    r.writeHead(200, { 'content-type': 'text/html' });
    r.end(html);
  })
  .listen(0);
const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage({ viewport: { width: 800, height: 800 } });
page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
page.on('console', (m) => {
  if (m.type() === 'error') console.log('ERR', m.text().slice(0, 300));
});
await page.goto(`http://localhost:${srv.address().port}/`);
await page.waitForFunction(() => window.__pripraveno, null, { timeout: 60000 });
const sez = await page.evaluate(() => window.seznam());
const meta = [];
for (let k = 0; k < sez.length; k++) {
  const t0 = Date.now();
  const r = await page.evaluate((k) => window.pecJeden(k), k);
  r.views.forEach((pair, v) =>
    pair.forEach((d, j) =>
      fs.writeFileSync(
        path.join(out, `${r.id}_${r.var}_${v}_${j ? 'n' : 'a'}.png`),
        Buffer.from(d.split(',')[1], 'base64')
      )
    )
  );
  delete r.views;
  meta.push(r);
  console.log(
    sez[k],
    ((Date.now() - t0) / 1000).toFixed(1) + ' s',
    `w ${r.w.toFixed(1)} h ${r.h.toFixed(1)} H ${r.H.toFixed(1)}`
  );
}
fs.writeFileSync(path.join(out, 'seznam.json'), JSON.stringify(meta, null, 1));
await browser.close();
srv.close();
