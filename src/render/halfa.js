// Soustava 200 – Slunce v čáře H-alfa ze skutečných snímků (3.2): mapa celého povrchu a protuberance nad okrajem pro 28 pohledů kolem
// dokola, složené z denních snímků sítě GONG (NSO/NISP) z jedné otočky Slunce, 3.–30. srpna 2024 (tools/slunce/halfa.py). Načte se
// až s filtrem H-alfa nebo s koronografem; do té doby (a při chybě) kreslí shader vlastní chromosféru.
import * as THREE from 'three';
import { AS } from '../core/asset.js';

export function createHalfa(hotovo) {
  const prazdna = new THREE.DataTexture(new Uint8Array([128]), 1, 1, THREE.RedFormat);
  prazdna.needsUpdate = true;
  /* ha = povrch, pr = protuberance; oha a opr rostou od 0 do 1, aby se obraz prolnul */
  const H = { ha: prazdna, pr: prazdna, oha: 0, opr: 0, stav: 'nic' };
  const nahraj = (url) =>
    fetch(AS(url))
      .then((r) => {
        if (!r.ok) throw new Error(url + ' ' + r.status);
        return r.blob();
      })
      .then((b) =>
        createImageBitmap(b, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' })
      )
      .then((bm) => {
        const t = new THREE.Texture(bm);
        t.flipY = false;
        t.format = THREE.RedFormat;
        t.internalFormat = 'R8';
        t.colorSpace = THREE.NoColorSpace;
        t.wrapS = THREE.RepeatWrapping;
        t.anisotropy = 4;
        t.unpackAlignment = 1;
        t.needsUpdate = true;
        return t;
      });
  H.nacti = (maly) =>
    H.slib ||
    ((H.stav = 'nacita'),
    (H.slib = Promise.all([
      nahraj(maly ? 'maps/slunce_ha_m.webp' : 'maps/slunce_ha.webp'),
      nahraj('maps/slunce_prot.webp'),
    ])
      .then(([a, b]) => {
        [H.ha, H.pr, H.stav] = [a, b, 'hotovo'];
        hotovo && hotovo();
      })
      .catch((e) => {
        [H.stav, H.chyba] = ['chyba', String(e)];
      })));
  /* prolnutí po načtení; vrací true, dokud se něco mění */
  H.krok = (dt) => {
    if (H.stav !== 'hotovo' || H.opr >= 1) return false;
    H.oha = H.opr = Math.min(1, H.opr + dt * 1.6);
    return true;
  };
  return H;
}
