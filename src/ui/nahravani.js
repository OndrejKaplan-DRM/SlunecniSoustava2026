/* 2.4b: nahrávání testu – Screenshoter (repo OndrejKaplan-DRM/Screenshoter, kopie v src/vendor/screenshoter.js).
   2.6: Screenshoter 0.3.0 – zapnutí rovnou nahrává (bez Začít), ukládá do Screenshots/ ve složce aplikace, snímek WebP s XMP,
   dvojí ťuknutí pravým Ctrl = série s klipem.
   2.5: zapíná a vypíná se poslední položkou hlavního menu ☰ („📷 Zapnout / Vypnout Screenshoter“); dál i adresou
   ?nahravani nebo #nahravani a z tajného menu. Dokud není zapnutý, nic nedělá: žádné posluchače, tlačítko ani zvuk
   (Screenshoter.start je přidá, Screenshoter.vypni je všechny odebere).
   Snímek: samotný pravý Ctrl nebo tlačítko 📷. Ke snímku se uloží, co aplikace ukazuje (okna, těleso, úkaz, čas modelu)
   a co je pod kurzorem (těleso, objekt na obloze, část kresby úkazu – pás úplného zatmění, polostín…). */
import '../vendor/screenshoter.js';
import { B } from '../core/sim.js';

const OKNA = {
  surf: 'pohled z povrchu',
  tools: 'nástroje',
  more: 'další',
  album: 'album razítek',
  uk: 'Úkazy na obloze',
  ukc: 'karta úkazu',
  tm: 'Stroj času',
  cmp: 'porovnání',
  dev: 'tajné menu',
  sk: 'Superkarta',
  mission: 'mise',
  card: 'karta tělesa',
  list: 'seznam těles',
  gamebox: 'hra',
  zv: 'zkušebna zvuků',
  sub: 'titulky',
  help: 'nápověda',
  tut: 'ukázka ovládání',
  landfacts: 'zajímavosti po přistání',
  ringinfo: 'prstence – vysvětlení',
  splash: 'úvodní obrazovka',
};
const LISTY = new Set(['top', 'dock', 'tools']); /* lišty jsou vidět pořád – do seznamu oken nepatří */

const vis = (el) => {
  if (!el) return false;
  const cs = getComputedStyle(el),
    r = el.getBoundingClientRect();
  return (
    cs.display !== 'none' &&
    cs.visibility !== 'hidden' &&
    parseFloat(cs.opacity) > 0.05 &&
    r.width > 4 &&
    r.height > 4 &&
    r.right > 0 &&
    r.bottom > 0 &&
    r.left < innerWidth &&
    r.top < innerHeight
  );
};
const jdText = (jd) => {
  const d = new Date((jd - 2440587.5) * 86400000);
  return isNaN(d) ? null : d.toISOString().slice(0, 16).replace('T', ' ') + ' UT';
};
const deg = (r) => (r == null ? undefined : Math.round(((r * 180) / Math.PI) * 10) / 10);
const raf = () => new Promise((r) => requestAnimationFrame(() => r()));

export function createNahravani(S, A, ui) {
  const SH = window.Screenshoter;
  const nm = (i) => (i != null && i >= 0 && B[i] ? B[i].cs || B[i].name : undefined);

  function okna() {
    const out = [];
    for (const el of document.querySelectorAll('.panel, #landfacts, #ringinfo, #splash.on')) {
      if (!el.id || LISTY.has(el.id) || !vis(el)) continue;
      if (el.id === 'sub' && !el.textContent.trim()) continue; /* prázdné titulky */
      const h = el.querySelector('h1, h2, h3, .title, b');
      const nadpis = h ? h.textContent.trim().replace(/\s+/g, ' ').slice(0, 50) : '';
      out.push((OKNA[el.id] || '#' + el.id) + (nadpis ? ` („${nadpis}“)` : ''));
    }
    return out;
  }

  function stav() {
    const b = document.body.classList,
      o = {
        verze: (document.querySelector('#splash .ver') || {}).textContent?.trim().split('·')[0].trim(),
        rozhrani: b.contains('kid') ? 'děti' : 'dospělí',
        rozlozeni:
          ['mob', 'tab', 'land', 'big', 'stack', 'touch', 'cine'].filter((c) => b.contains(c)).join(' ') || 'počítač',
        rezim: S.trans
          ? 'přechod (přistání nebo vzlet)'
          : S.surf
            ? S.surf.walk
              ? 'chůze po povrchu'
              : 'pohled z povrchu'
            : 'vesmír',
        ohnisko: nm(S.focus),
        vybrano: S.sel !== S.focus ? nm(S.sel) : undefined,
        cas_modelu: jdText(S.jd),
        cas: S.paused ? 'stojí' : 'běží, stupeň ' + S.rateIdx,
        vyska_kamery_km: S.surf ? undefined : Math.round(S.cam.alt),
        okna: okna(),
      };
    if (S.surf)
      o.povrch = {
        teleso: nm(S.surf.i),
        sirka: +S.surf.lat.toFixed(3),
        delka: +S.surf.lon.toFixed(3),
        azimut: deg(S.surf.az),
        vyska_pohledu: deg(S.surf.el),
        zorne_pole: Math.round(S.surf.fovNow || S.surf.fov),
      };
    try {
      const u = ui.uk && ui.uk.state();
      if (u && u.cur) o.ukaz = { id: u.cur, pohled: u.view, prehrava: u.play || undefined };
    } catch (e) {}
    return o;
  }

  /* co je pod kurzorem z pohledu aplikace: těleso, objekt na obloze, část kresby úkazu (sonda v 2D vrstvě) */
  async function pod(x, y, el) {
    const r = {};
    const scena = !el || el.tagName === 'CANVAS';
    if (scena) {
      const i = S.pick(x, y);
      if (i >= 0) r.teleso = nm(i);
      try {
        const ob = ui.obloha && ui.obloha.near && ui.obloha.near(x, y);
        if (ob) r.obloha = ob.cs || ob.id;
      } catch (e) {}
      const pr = { x, y, hits: [] };
      S.probe = [pr];
      S.wake();
      await raf();
      await raf();
      S.probe = null;
      if (pr.hits.length) r.co = pr.hits;
    }
    return Object.keys(r).length ? r : null;
  }

  /* události aplikace do záznamu relace (souvislosti mezi snímky); přihlásí se jednou – SH.log mimo nahrávání nic nedělá */
  let udalostiOn = false;
  function udalosti() {
    if (udalostiOn) return;
    udalostiOn = true;
    for (const ev of ['card', 'mode', 'surf', 'surfPick', 'fly', 'mission', 'surfLeave'])
      S.bus.on(ev, (a) =>
        SH.log('aplikace', {
          udalost: ev,
          teleso: typeof a === 'number' ? nm(a) : a && typeof a.i === 'number' ? nm(a.i) : undefined,
          rezim: ev === 'mode' ? (a ? 'děti' : 'dospělí') : undefined,
        })
      );
  }

  const zapnuto = () => !!SH.state().zapnuto;
  function popisek() {
    const b = document.getElementById('b-scrsh');
    if (b) b.textContent = zapnuto() ? '📷 Vypnout Screenshoter' : '📷 Zapnout Screenshoter';
  }

  /* volby Screenshoteru 0.3.0 (README repa Screenshoter, „Vložení do aplikace“) */
  const slozkova = () => !!window.S200_SLOZKA;
  function volby(extra) {
    return Object.assign(
      {
        app: 'S200',
        nazev: 'Sluneční soustava 200',
        verze: stav().verze,
        /* verze ve složce: složka aplikace s index.html → Screenshots/; verze v jednom souboru: libovolná složka */
        slozka: 'Screenshots',
        kotva: slozkova() ? ['index.html'] : [],
        napovedaSlozky: slozkova()
          ? '[scr] vyber složku Sluneční soustavy 200 (tu s index.html); Screenshots/ si v ní najdu nebo vytvořím'
          : '[scr] vyber složku pro snímky (třeba Obrázky); Screenshots/ si v ní najdu nebo vytvořím',
        /* stav se bere při stisku: probudit kreslení, ať je WebGL v nejbližším snímku prohlížeče vykreslené */
        stav: () => {
          S.wake();
          return stav();
        },
        pod,
        zarizeni: () => {
          const b = document.body.classList;
          if (b.contains('mob')) return { k: 'm', n: 'mobil' };
          if (b.contains('tab')) return { k: 't', n: 'tablet' };
          if (screen.width >= 2400) return { k: 'v', n: 'velká obrazovka' };
          return { k: 'p', n: 'počítač' };
        },
        vykresli: () => S.wake(),
        /* ikona 📷 vpravo dole nad lištou těles (vpravo nahoře je karta tělesa) */
        poloha: [-56, -150],
        /* schovat v kině (I) a při chůzi se zamčenou myší */
        skryt: () => document.body.classList.contains('cine') || !!document.pointerLockElement,
        poVypnuti: popisek /* ⏻ Vypnout v panelu Screenshoteru */,
      },
      extra
    );
  }
  /* zapnout (běží-li už, jen ukázat panel). Volá se PŘÍMO z kliknutí bez await před SH.start – v témže kliknutí se otevře
     výběr složky nebo dotaz na povolení uložené složky. */
  function start(extra) {
    if (zapnuto()) return SH.panel(true);
    udalosti();
    const p = SH.start(volby(extra));
    popisek();
    return Promise.resolve(p).then(() => popisek());
  }
  /* položka menu ☰ */
  function prepni() {
    if (zapnuto()) return Promise.resolve(SH.vypni()).then(() => popisek());
    return start();
  }

  /* zapnutí adresou (bez kliknutí): bez dialogu, ukládá se do paměti prohlížeče, složku jde vybrat podržením 📷 */
  if (/[?&]nahravani\b/.test(location.search) || /^#nahravani\b/.test(location.hash)) start({ vybratSlozku: false });
  S.bus.on('nahravani', () => start());
  S.bus.on('screenshoter', prepni);
  return { start, prepni, stav, pod, aktivni: zapnuto };
}
