// Soustava 200 – zrna na povrchu Slunce (3.2): skutečný film dalekohledu Daniela K. Inouye (NSO/AURA/NSF, CC BY 4.0, 10. 12. 2019,
// 705 nm) převedený na bezešvou dlaždici 36 500 × 36 500 km se 16 snímky po 28 sekundách (tools/slunce/granulace.py). Nahradil
// počítané buňky, které vypadaly jako popraskaná hlína. Načte se, až když je Slunce blízko; úsporná třída bere poloviční rozlišení.
import * as THREE from 'three';
import { AS } from '../core/asset.js';

const N = 1024,
  SN = 16,
  SOUBORU = 4;

export function createGranulace() {
  const tex = new THREE.DataArrayTexture(new Uint8Array(4).fill(128), 2, 2, 1);
  const nastav = (mip) => {
    tex.format = THREE.RedFormat;
    tex.type = THREE.UnsignedByteType;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
    tex.generateMipmaps = mip;
    tex.anisotropy = 4;
    tex.unpackAlignment = 1;
    tex.needsUpdate = true;
  };
  nastav(false);
  const G = { tex, stav: 'nic', ok: 0 };
  /* čtyři soubory, v každém 2 × 2 snímky; stačí jas (jeden kanál) */
  G.nacti = (maly) => {
    if (G.slib) return G.slib;
    G.stav = 'nacita';
    const n = maly ? N / 2 : N,
      D = new Uint8Array(n * n * SN),
      c = document.createElement('canvas');
    c.width = c.height = n;
    const g = c.getContext('2d', { willReadFrequently: true });
    const jeden = (k) =>
      fetch(AS(`nitro/granule_${k}.webp`))
        .then((r) => {
          if (!r.ok) throw new Error('granule ' + r.status);
          return r.blob();
        })
        .then((b) => createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }))
        .then((bm) => {
          for (let i = 0; i < 4; i++) {
            g.drawImage(bm, (i % 2) * N, (i >> 1) * N, N, N, 0, 0, n, n);
            const d = g.getImageData(0, 0, n, n).data;
            for (let p = 0, j = (k * 4 + i) * n * n; p < d.length; p += 4) D[j++] = d[p];
          }
          if (bm.close) bm.close();
        });
    G.slib = Array.from({ length: SOUBORU }, (_, k) => k)
      .reduce((s, k) => s.then(() => jeden(k)), Promise.resolve())
      .then(() => {
        tex.dispose();
        tex.image = { data: D, width: n, height: n, depth: SN };
        nastav(true);
        c.width = c.height = 1;
        G.stav = 'hotovo';
        G.ok = 1;
      })
      .catch((e) => {
        G.stav = 'chyba'; /* bez zrn zůstane hladký kotouč se skvrnami */
        G.chyba = String(e);
      });
    return G.slib;
  };
  return G;
}
