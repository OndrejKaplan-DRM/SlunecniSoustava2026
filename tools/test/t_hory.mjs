// Hory a krátery planet z oběžné dráhy (src/render/relief.js, 3.3): mapy sklonů se nahrají a zase uvolní, u rozhraní dne a noci přibudou
// stíny a svítící vrcholky, na osvětlené straně se obraz skoro nezmění, rozbalený obrázek nezůstane v paměti a po ztrátě grafiky se mapa
// vrátí. Správnost stínů proti výškám hlídá tools/maps/over_stiny.py, polohu proti barevné mapě tools/maps/sedi_relief.py.
// Použití: node tools/test/t_hory.mjs <složka snímků>
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { spustKrajinu } from './krajina_snimek.mjs';
const out = process.argv[2] || '/tmp/hory',
  W = 960,
  H = 540;
fs.mkdirSync(out, { recursive: true });
let n = 0,
  bad = 0;
const ok = (c, t) => {
  n++;
  if (!c) bad++;
  console.log((c ? '  ok   ' : '  FAIL ') + t);
};
const K = await spustKrajinu({ DIST: process.env.DIST || 'dist', W, H }),
  { page } = K;
/* oznámení nahoře má vlastní animaci: mezi dvěma stejnými snímky by se pohnulo */
await page.addStyleTag({ content: '#toast { display: none !important }' });
/* přílet nad místo s daným úhlem od Slunce (90 = rozhraní uprostřed), počkat na mapy */
const nad = (id, uhel, alt, ll, posun) =>
  page.evaluate(
    async ([id, uhel, alt, ll, posun]) => {
      const { S, sim } = window.S200,
        i = sim.idx.get(id),
        cekej = async (f, ms) => {
          const t = Date.now();
          while (!f() && Date.now() - t < ms) await new Promise((r) => setTimeout(r, 100));
          return f();
        };
      window.__stuj(false);
      S.efekty.relief = 1; /* předchozí snímek ho mohl vypnout */
      S.flyTo(i, { alt: sim.shape[i].rmax * alt });
      await cekej(() => !S.flying() && S.focus === i, 60000);
      if (ll) {
        S.polednePro(i, ll[0], ll[1]);
        S.jd += posun / 24;
        sim.updateAll(S.jd);
      }
      const [y, p] = ll ? S.smerNad(i, ll[0], ll[1]) : S.smerKeSlunci(i),
        u = ll ? 0 : (uhel * Math.PI) / 180;
      S.cam.yaw = y + u;
      S.cam.pitch = p * Math.cos(u);
      S.cam.alt = S.cam.altT = sim.shape[i].rmax * alt;
      S.wake();
      const r = S.R[i];
      await cekej(
        () => r.hi === 2 && (r.xt || []).length && r.xt.every((x) => x === 2) && r.U.uHi.value >= 1 && r.relN >= 1,
        60000
      );
      await new Promise((q) => setTimeout(q, 1500));
      const t = r.U.tRel.value;
      return {
        hi: r.hi,
        xt: r.xt,
        rel: r.U.uRel.value.toArray(),
        obrazek: t.image ? t.image.width : -1,
        textur: S.renderer ? S.renderer.info.memory.textures : -1,
      };
    },
    [id, uhel, alt, ll || null, posun || 0]
  );
const rozdil = (a, b) => {
  let k = 0,
    pribylo = 0,
    ubylo = 0;
  for (let i = 0; i < a.length; i += 3) {
    const x = a[i] + a[i + 1] + a[i + 2],
      y = b[i] + b[i + 1] + b[i + 2];
    if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 15) k++;
    if (x > 45 && y < 12) pribylo++;
    if (x < 12 && y > 45) ubylo++;
  }
  const c = 100 / (a.length / 3);
  return { zmena: k * c, svetlo: pribylo * c, stin: ubylo * c };
};
const uloz = (b, jm) =>
  sharp(b, { raw: { width: W, height: H, channels: 3 } })
    .jpeg({ quality: 88 })
    .toFile(path.join(out, jm + '.jpg'));
/* meze: polovina naměřeného 25. 12. 2026 */
const MISTA = [
  ['moon', 'Měsíc', 84, 0.9, 9, 1.2],
  ['mars', 'Mars', 84, 0.9, 1.5, 0.05],
  ['mercury', 'Merkur', 86, 0.9, 2.2, 0.2],
  ['ceres', 'Ceres', 84, 0.9, 8, 1.1],
  ['vesta', 'Vesta', 76, 1.2, 10, 1.8],
  ['earth', 'Himálaj při západu Slunce', 0, 0.5, 1.6, 0.07, [29, 86], 5.3],
];
for (const [id, jm, uhel, alt, mez, mezStin, ll, posun] of MISTA) {
  const s = await nad(id, uhel, alt, ll, posun);
  ok(
    s.hi === 2 && s.xt.every((x) => x === 2) && s.rel[0] > 0 && s.rel[3] === 1,
    `${jm}: mapa sklonů nahraná (${s.xt})`
  );
  ok(s.obrazek === 0, `${jm}: rozbalený obrázek uvolněný z paměti (šířka ${s.obrazek})`);
  const a = await K.snimek(null),
    klid = rozdil(a, await K.snimek(null)).zmena,
    b = await K.snimek('relief'),
    d = rozdil(a, b);
  await uloz(a, id + '_s');
  await uloz(b, id + '_bez');
  ok(klid < 0.05, `${jm}: dva stejné snímky se neliší (${klid.toFixed(3)} %)`);
  ok(d.zmena > mez, `${jm}: reliéf je vidět na ${d.zmena.toFixed(1)} % obrazu (aspoň ${mez} %)`);
  ok(
    d.stin >= mezStin,
    `${jm}: nové stíny ${d.stin.toFixed(2)} %, svítící vrcholky za rozhraním ${d.svetlo.toFixed(2)} % obrazu`
  );
}
/* osvětlená strana: při pohledu od Slunce skutečný reliéf stíny skoro nevrhá */
{
  await nad('mars', 8, 0.9);
  const d = rozdil(await K.snimek(null), await K.snimek('relief'));
  ok(
    d.stin < 0.02 && d.zmena < 12,
    `Mars od Slunce: žádné nové stíny (${d.stin.toFixed(3)} %), změna ${d.zmena.toFixed(1)} %`
  );
}
/* úklid: dvě kola přes čtyři tělesa, počet textur v grafice se nesmí zvětšit a opuštěné těleso mapu pustí */
{
  const kolo = async () => {
    let s;
    for (const id of ['moon', 'mars', 'mercury', 'ceres']) s = await nad(id, 80, 0.9);
    return s.textur;
  };
  const t1 = await kolo(),
    t2 = await kolo();
  /* v paměti smí být jen připíchnuté mapy (načtené na úvodu) a dvě další; kdo mapu pustil, nesmí držet ani sklony */
  const p = await page.evaluate(() => {
    const { S, sim } = window.S200,
      id = (i) => sim.B[i].id,
      velke = sim.B.map((b, i) => i).filter((i) => S.R[i].hi === 2),
      pin = S.hiPinned();
    return {
      navic: velke.filter((i) => !pin.includes(i)).map(id),
      pin: pin.map(id),
      sirotci: sim.B.map((b, i) => i).filter(
        (i) => S.R[i].hi !== 2 && (S.R[i].relief || (S.R[i].xt || []).some((x) => x === 2))
      ).length,
      mb: Math.round(S.texMem()),
      rozpocet: S.rozpocet,
    };
  });
  ok(p.mb <= p.rozpocet * 1.15, `mapy v grafice ${p.mb} MB, rozpočet třídy zařízení ${p.rozpocet} MB`);
  ok(
    t2 <= t1 && p.navic.length <= 2 && !p.sirotci,
    `úklid: textur ${t1} → ${t2}; připíchnuté ${p.pin.join(', ') || 'žádné'}, navíc ${p.navic.join(', ')}, bez majitele ${p.sirotci}; mapy ${p.mb} MB`
  );
}
/* ztráta grafiky (přetažení okna na jinou kartu, uspání): velké mapy se zahodí a po návratu znovu stáhnou */
{
  const s = await page.evaluate(async () => {
    const { S, sim } = window.S200,
      gl = S.renderer.getContext(),
      x = gl.getExtension('WEBGL_lose_context'),
      r = S.R[sim.idx.get('ceres')],
      spi = (ms) => new Promise((q) => setTimeout(q, ms));
    if (!x) return null;
    x.loseContext();
    await spi(500);
    const pri = [r.hi, r.U.uRel.value.x];
    x.restoreContext();
    const t = Date.now();
    while (Date.now() - t < 60000 && !(r.hi === 2 && (r.xt || []).every((v) => v === 2) && r.U.uRel.value.x > 0)) {
      S.wake();
      await spi(200);
    }
    return { pri, po: [r.hi, r.U.uRel.value.x > 0], ztraceno: gl.isContextLost() };
  });
  ok(s && s.pri[0] === 0 && s.po[0] === 2 && s.po[1] && !s.ztraceno, `ztráta grafiky a návrat: ${JSON.stringify(s)}`);
}
ok(!K.chyby.length, 'bez chyb stránky ' + K.chyby.slice(0, 3).join(' | '));
await K.konec();
console.log(`\n${n - bad} z ${n} v pořádku`);
process.exit(bad ? 1 : 0);
