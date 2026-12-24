// Soustava 200 – Slunce ve filtrech H-alfa a 304 Å ze skutečných snímků (3.2): mapa celého povrchu a protuberance nad okrajem pro 28
// pohledů kolem dokola, složené z denních snímků jedné otočky Slunce, 3.–30. srpna 2024 (tools/slunce/filtry.py). H-alfa ze sítě GONG
// (NSO/NISP), ultrafialové světlo ze sondy SDO (NASA). Načtou se až s filtrem; do té doby (a při chybě) kreslí shader vlastní obraz.
import * as THREE from 'three';
import { AS } from '../core/asset.js';

/* okraj: soubor, výška pásu nad okrajem v poloměrech Slunce, výška spodního řádku, sloupců kolem dokola */
const SADY = {
  ha: { povrch: 'maps/slunce_ha', okraj: 'maps/slunce_prot.webp', pas: [0.12, 1.002, 4096] },
  uv: { povrch: 'maps/slunce_uv', okraj: 'maps/slunce_uvok.webp', pas: [0.24, 1.0, 3072] },
};
/* režim Slunce → sada: 1 H-alfa, 2 ultrafialové, 3 koronograf (u okraje růžové protuberance z H-alfa) */
const REZIM = { 1: 'ha', 2: 'uv', 3: 'ha' };

export function createFiltry(hotovo) {
  const prazdna = new THREE.DataTexture(new Uint8Array([128]), 1, 1, THREE.RedFormat);
  prazdna.needsUpdate = true;
  const F = { sady: {} },
    nic = { tp: prazdna, to: prazdna, podil: 0, pas: [0.12, 1.002, 4096], stav: 'nic' };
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
  /* sada pro režim Slunce; podil roste po načtení od 0 do 1, aby se obraz prolnul */
  F.sada = (rezim) => F.sady[REZIM[rezim]] || nic;
  F.nacti = (rezim, maly) => {
    const k = REZIM[rezim];
    if (!k) return null;
    if (F.sady[k]) return F.sady[k].slib;
    const z = SADY[k],
      s = (F.sady[k] = { ...nic, pas: z.pas, stav: 'nacita' });
    s.slib = Promise.all([nahraj(z.povrch + (maly ? '_m' : '') + '.webp'), nahraj(z.okraj)])
      .then(([a, b]) => {
        Object.assign(s, { tp: a, to: b, stav: 'hotovo' });
        hotovo && hotovo();
      })
      .catch((e) => Object.assign(s, { stav: 'chyba', chyba: String(e) }));
    return s.slib;
  };
  /* prolnutí po načtení; vrací true, dokud se něco mění */
  F.krok = (dt) => {
    let meni = false;
    for (const s of Object.values(F.sady))
      if (s.stav === 'hotovo' && s.podil < 1) {
        s.podil = Math.min(1, s.podil + dt * 1.6);
        meni = true;
      }
    return meni;
  };
  return F;
}
