// Soustava 200 – proudění ve vařící vrstvě Slunce (3.1): předem spočítaná smyčka (tools/data/konvekce/, Rayleighova–Bénardova
// konvekce, Ra = 2e8) jako 3D textura: x = délka vrstvy (periodicky), y = výška (0 dno), z = čas (smyčka). Používá ji řez
// (nitro_rez.js) i pohled zevnitř (nitro_objem.js). Dřív běžela malá simulace za chodu (512 × 64) – zblízka byla rozmazaná.
import * as THREE from 'three';
import { AS } from '../core/asset.js';

export const SMYCKA = { w: 1024, h: 160, n: 160, delka: 6.4, sekund: 44 };
const SOUBORU = 4;

export function createProud(onZmena) {
  const { w, h, n } = SMYCKA,
    tex = new THREE.Data3DTexture(new Uint8Array(8).fill(128), 2, 2, 2);
  const nastav = (t) => {
    t.format = THREE.RedFormat;
    t.type = THREE.UnsignedByteType;
    t.wrapS = t.wrapR = THREE.RepeatWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearFilter;
    t.unpackAlignment = 1;
    t.needsUpdate = true;
  };
  nastav(tex);
  const P = { tex, stav: 'nic', cas: 0 };
  /* načte čtyři obrázky po sobě (každý 40 snímků pod sebou), rozbalí do jednoho pole a jednou je pošle na grafiku */
  P.nacti = () => {
    if (P.slib) return P.slib;
    P.stav = 'nacita';
    const D = new Uint8Array(w * h * n),
      c = document.createElement('canvas');
    c.width = w;
    c.height = (h * n) / SOUBORU;
    const g = c.getContext('2d', { willReadFrequently: true });
    const jeden = (k) =>
      fetch(AS(`nitro/konvekce_${k}.webp`))
        .then((r) => {
          if (!r.ok) throw new Error('konvekce ' + r.status);
          return r.blob();
        })
        .then((b) => createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }))
        .then((bm) => {
          g.drawImage(bm, 0, 0);
          if (bm.close) bm.close();
          const o = k * w * c.height;
          for (let y = 0; y < c.height; y += 1600) {
            const d = g.getImageData(0, y, w, 1600).data;
            for (let i = 0, j = o + y * w; i < d.length; i += 4) D[j++] = d[i];
          }
        });
    P.slib = [0, 1, 2, 3]
      .reduce((s, k) => s.then(() => jeden(k)), Promise.resolve())
      .then(() => {
        tex.dispose();
        tex.image = { data: D, width: w, height: h, depth: n };
        nastav(tex);
        tex.generateMipmaps = true;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        c.width = c.height = 1;
        P.stav = 'hotovo';
        if (onZmena) onZmena();
      })
      .catch((e) => {
        P.stav = 'chyba'; /* bez proudění zůstane hladký plyn, nic dalšího se nerozbije */
        P.chyba = String(e);
      });
    return P.slib;
  };
  P.bez = (dt) => {
    P.cas = (P.cas + dt / SMYCKA.sekund) % 1;
  };
  return P;
}
