// Soustava 200 – obrázky ilustrací příběhů (3.2): dist/obr/*.webp vykreslené předem v Blenderu (tools/ilustrace/, vlastní modely
// a otevřená data, viz zdroje/ILUSTRACE.md). Každý se načte jednou; dokud nedorazí, scéna kreslí jen pozadí a popisky.
import { AS } from '../../core/asset.js';

const M = new Map();
function nacti(jm) {
  let o = M.get(jm);
  if (!o) {
    o = { img: new Image(), ok: false, chyba: false };
    M.set(jm, o);
    o.slib = new Promise((hotovo) => {
      o.img.onload = () => ((o.ok = true), hotovo(o.img));
      o.img.onerror = () => ((o.chyba = true), hotovo(null));
    });
    o.img.decoding = 'async';
    o.img.src = AS(`obr/${jm}.webp`);
  }
  return o;
}
/* obrázek, nebo null, dokud není načtený */
export function obr(jm) {
  const o = nacti(jm);
  return o.ok ? o.img : null;
}
export const prednacti = (...jm) => Promise.all(jm.map((j) => nacti(j).slib));
/* postupně jeden po druhém, ať se nepřetahují s tím, co je právě vidět */
export async function prednactiPostupne(jm) {
  for (const j of jm) await nacti(j).slib;
}
/* konec příběhu: obrázky s danou předponou pustit z paměti */
export function uvolni(predpona) {
  for (const jm of [...M.keys()]) if (jm.startsWith(predpona)) M.delete(jm);
}
/* stav pro zkoušky: které obrázky chybí */
export const obrStav = () => [...M].map(([jm, o]) => ({ jm, ok: o.ok, chyba: o.chyba }));

/* vyplní obdélník obrázkem jako CSS „cover“; fx, fy = kam míří střed (0–1), zv = zvětšení navíc. Vrací převod bodu obrázku na plátno */
export function kryj(g, im, x, y, w, h, fx = 0.5, fy = 0.5, zv = 1) {
  const m = Math.max(w / im.width, h / im.height) * zv,
    iw = im.width * m,
    ih = im.height * m,
    ox = Math.min(0, Math.max(w - iw, w / 2 - fx * iw)),
    oy = Math.min(0, Math.max(h - ih, h / 2 - fy * ih));
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  g.drawImage(im, x + ox, y + oy, iw, ih);
  g.restore();
  return { x: (u) => x + ox + u * iw, y: (v) => y + oy + v * ih, m: iw };
}
