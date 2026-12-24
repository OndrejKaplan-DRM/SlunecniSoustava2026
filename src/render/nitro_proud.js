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

/* 3D vroucí vrstva pro pohled zevnitř (tools/data/konvekce/konvekce3d.c, 4 × 4 × 1 výšky, vodorovně periodická): 64 vrstev
   256 × 256 v jednom obrázku 8 × 8 dlaždic; 128 = střední teplota, víc = horký stoupající plyn, míň = chladný klesající */
export function createVaric(onZmena) {
  const n = 256,
    v = 64,
    tex = new THREE.Data3DTexture(new Uint8Array(8).fill(128), 2, 2, 2);
  const nastav = () => {
    tex.format = THREE.RedFormat;
    tex.type = THREE.UnsignedByteType;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.wrapR = THREE.ClampToEdgeWrapping;
    tex.magFilter = tex.minFilter = THREE.LinearFilter;
    tex.unpackAlignment = 1;
    tex.needsUpdate = true;
  };
  nastav();
  const O = { tex, stav: 'nic' };
  O.nacti = () => {
    if (O.slib) return O.slib;
    O.stav = 'nacita';
    O.slib = fetch(AS('nitro/varic.webp'))
      .then((r) => {
        if (!r.ok) throw new Error('varic ' + r.status);
        return r.blob();
      })
      .then((b) => createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }))
      .then(async (bm) => {
        const c = document.createElement('canvas'),
          D = new Uint8Array(n * n * v);
        c.width = n * 8;
        c.height = n;
        const g = c.getContext('2d', { willReadFrequently: true });
        /* po řadách dlaždic, mezi nimi se kreslí dál (rozbalení naráz by na chvíli zastavilo obraz) */
        for (let r = 0; r < 8; r++) {
          g.drawImage(bm, 0, -r * n);
          const d = g.getImageData(0, 0, n * 8, n).data;
          for (let s = 0; s < 8; s++)
            for (let y = 0; y < n; y++) {
              let j = ((r * 8 + s) * n + y) * n,
                i = (y * n * 8 + s * n) * 4;
              for (let x = 0; x < n; x++, i += 4) D[j++] = d[i];
            }
          await new Promise((ok) => setTimeout(ok));
        }
        if (bm.close) bm.close();
        c.width = c.height = 1;
        tex.dispose();
        tex.image = { data: D, width: n, height: n, depth: v };
        nastav();
        tex.generateMipmaps = true;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        O.stav = 'hotovo';
        if (onZmena) onZmena();
      })
      .catch((e) => {
        O.stav = 'chyba'; /* bez dat zůstane hladký plyn */
        O.chyba = String(e);
      });
    return O.slib;
  };
  return O;
}
