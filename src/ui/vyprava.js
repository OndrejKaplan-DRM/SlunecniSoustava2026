// Soustava 200 – Výpravy vesmírem (3.0): namluvené prohlídky 001–100 s průvodkyní.
// Výprava začne s čistým rozhraním (kino), sama si volá okna a zase je uklidí. Jakmile uživatel sáhne na myš, klávesnici
// nebo obrazovku, převezme řízení: hlas se zastaví a rozhraní se vrátí jako po konci herní scény. Tlačítkem ▶ Pokračovat
// se výprava vrátí přesně do rozehrané věty (scéna se obnoví skokem). Občas výprava „navnadí“: Vyzkoušej sám.
// Obsah (scény, repliky, akce, zdroje): src/data/vypravy/, skládání dílů: src/ui/vyprava_sklad.js.
import { createHlas } from '../audio/hlas.js';
import { AS } from '../core/asset.js';
import { createAkce, rozeber } from './vyprava_akce.js';
import { vety } from '../core/rec.js';
import { seznam, epizoda, ZDROJE } from './vyprava_sklad.js';
import { FOTO as FOTKY } from '../data/vypravy/foto.js';
import { PRIBEHY, pribeh } from '../data/pribehy/index.js';
import { createPribehAkce } from './pribeh_akce.js';
import { h } from './dom.js';

const CSS = `
.vy-ui { position: fixed; z-index: 60; font-family: inherit; }
#vy-tit { left: 0; right: 0; margin: 0 auto; bottom: calc(9vh + 18px); width: fit-content; max-width: min(880px, 86vw); text-align: center; text-wrap: balance;
  font-size: clamp(17px, 1.5vw, 27px); line-height: 1.42; color: #f8f5ec; text-shadow: 0 1px 3px #000, 0 0 12px rgba(0,0,0,0.9);
  pointer-events: none; opacity: 0; transition: opacity 0.35s; }
/* měkký stín pod titulky: na tmavém obraze není vidět, na sněhu a na Slunci drží čitelnost */
#vy-tit::before { content: ''; position: absolute; inset: -9px -34px -11px; z-index: -1; border-radius: 30px; background: rgba(3, 5, 12, 0.46); filter: blur(13px); }
#vy-tit.on { opacity: 1; }
body.kid #vy-tit { font-size: clamp(20px, 1.75vw, 31px); }
body.mob #vy-tit { font-size: 15.5px; bottom: calc(9vh + 8px); max-width: 92vw; }
#vy-pill { left: 50%; top: calc(9vh + 10px); transform: translateX(-50%); display: none; gap: 8px; align-items: center;
  padding: 6px 10px; border-radius: 22px; background: rgba(8, 12, 22, 0.72); border: 1px solid rgba(255, 200, 87, 0.35);
  color: #e9e4d6; font-size: 13px; backdrop-filter: blur(6px); }
#vy-pill.on { display: flex; }
#vy-pill b { color: #ffd98a; font-weight: 600; }
#vy-pill button, #vy-konec button, #vy-vyber button, #vy-kviz button, #vy-nav button, #vy-zdroje button {
  font: inherit; color: inherit; background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 14px; padding: 4px 11px; cursor: pointer; }
#vy-pill button:hover, #vy-konec button:hover, #vy-vyber button:hover, #vy-kviz button:hover, #vy-nav button:hover { background: rgba(255, 200, 87, 0.22); }
#vy-pill .bar { width: 120px; height: 3px; border-radius: 2px; background: rgba(255,255,255,0.15); overflow: hidden; }
#vy-pill .bar i { display: block; height: 100%; width: 0; background: #ffc857; transition: width 0.6s; }
#vy-pill.pauza { top: auto; bottom: 18px; padding: 9px 14px; font-size: 14px; border-color: rgba(255, 200, 87, 0.7); }
#vy-pill.pauza .hl { background: rgba(255, 200, 87, 0.28); border-color: rgba(255, 200, 87, 0.8); color: #fff3d4; font-weight: 600; }
#vy-nav { right: 22px; bottom: calc(9vh + 86px); display: none; padding: 9px 12px; border-radius: 14px; max-width: 300px;
  background: rgba(10, 16, 30, 0.86); border: 1px solid rgba(120, 200, 255, 0.55); color: #e8f4ff; font-size: 13.5px; }
#vy-nav.on { display: block; animation: vyIn 0.45s ease-out; }
#vy-nav button { margin-top: 6px; border-color: rgba(120, 200, 255, 0.6); }
#vy-okno { right: 24px; top: 50%; transform: translateY(-50%); width: min(430px, 40vw); display: none; padding: 10px;
  border-radius: 14px; background: rgba(8, 12, 22, 0.82); border: 1px solid rgba(255, 255, 255, 0.16); color: #ddd; }
#vy-okno.on { display: block; animation: vyIn 0.5s ease-out; }
#vy-okno img { width: 100%; border-radius: 8px; display: block; }
#vy-okno .t { margin: 7px 2px 2px; font-size: 14px; color: #f3eddc; }
#vy-okno .z { margin: 3px 2px 0; font-size: 11px; color: #9aa3b5; }
body.mob #vy-okno { width: 70vw; right: 15vw; top: 14vh; transform: none; }
#vy-kviz, #vy-konec, #vy-zdroje { left: 50%; top: 50%; transform: translate(-50%, -50%); display: none; width: min(560px, 90vw);
  padding: 16px 18px; border-radius: 16px; background: rgba(8, 12, 22, 0.92); border: 1px solid rgba(255, 200, 87, 0.5); color: #eee; }
#vy-kviz.on, #vy-konec.on, #vy-zdroje.on { display: block; animation: vyIn 0.4s ease-out; }
#vy-kviz h4, #vy-konec h4, #vy-zdroje h4 { margin: 0 0 10px; font-size: 17px; color: #ffd98a; }
#vy-kviz .od { display: grid; gap: 7px; }
#vy-kviz .od button { text-align: left; padding: 8px 12px; font-size: 15px; }
#vy-kviz .od button.ok { background: rgba(90, 200, 120, 0.35); border-color: rgba(90, 220, 130, 0.9); }
#vy-kviz .od button.ne { background: rgba(230, 90, 80, 0.3); border-color: rgba(240, 110, 100, 0.8); }
#vy-zdroje ol { margin: 0; padding-left: 20px; max-height: 50vh; overflow: auto; font-size: 13px; line-height: 1.45; }
#vy-zdroje a { color: #8fd0ff; word-break: break-all; }
#vy-vyber { left: 50%; top: 50%; transform: translate(-50%, -50%); display: none; width: min(980px, 94vw); max-height: 86vh;
  overflow: auto; padding: 16px 18px 18px; border-radius: 16px; background: rgba(8, 12, 22, 0.95);
  border: 1px solid rgba(255, 200, 87, 0.45); color: #e8e4d8; }
#vy-vyber.on { display: block; animation: vyIn 0.35s ease-out; }
#vy-vyber h3 { margin: 0 0 4px; font-size: 20px; color: #ffd98a; }
#vy-vyber .sub { margin: 0 0 10px; font-size: 13px; color: #a9b0c0; }
#vy-vyber .fil { display: flex; gap: 6px; flex-wrap: wrap; margin: 0 0 12px; }
#vy-vyber .fil button.on { background: rgba(255, 200, 87, 0.3); border-color: rgba(255, 200, 87, 0.8); }
#vy-vyber .g { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 8px; }
#vy-vyber .e { text-align: left; padding: 8px 10px; border-radius: 12px; font-size: 12.5px; line-height: 1.3; min-height: 62px; }
#vy-vyber .e b { display: block; font-size: 13.5px; color: #fff1cf; margin: 1px 0 2px; }
#vy-vyber .e i { font-style: normal; color: #9aa3b5; }
#vy-vyber .e.hot { border-color: rgba(120, 220, 140, 0.55); }
#vy-vyber .e.zam { opacity: 0.42; cursor: default; }
#vy-vyber .x { position: absolute; right: 12px; top: 10px; }
#vy-vyber .det { margin: 12px 0 0; padding: 10px 12px; border-radius: 12px; background: rgba(255, 255, 255, 0.05); font-size: 13.5px; display: none; }
#vy-vyber .det.on { display: block; }
#vy-vyber .det .pl { margin-top: 8px; font-size: 15px; padding: 7px 16px; background: rgba(255, 200, 87, 0.25); border-color: rgba(255, 200, 87, 0.8); }
/* 3.1: příběhy – čisté plátno: viditelné je jen to, co je v seznamu povoleného (obraz, titulky, přístroje příběhu) */
body.pribeh:not(.pb-ui) > *:not(#gl):not(#ov):not(#skyair):not(.vy-ui):not(.pb):not(svg.pb):not(script):not(style):not(#toast) { visibility: hidden !important; pointer-events: none !important; }
body.pribeh #cineoff { display: none !important; }
body.pribeh #vy-pill { top: auto; bottom: 10px; transition: opacity 0.5s; background: rgba(8, 12, 22, 0.55); border-color: rgba(255, 255, 255, 0.14); z-index: 61; }
body.pribeh.vy-klid { cursor: none; } body.pribeh.vy-klid #vy-pill { opacity: 0; }
#vy-pill .kap { display: inline-flex; gap: 5px; align-items: center; padding: 0 4px; }
/* 3.1 F-PRU-01 „Počkám na tebe“: nápis a tenký odpočet, který se plní jen při nečinnosti */
#vy-pill .zk { position: relative; padding: 2px 8px 5px; font-size: 13.5px; color: #ffe7b0; white-space: nowrap; }
#vy-pill .zk .cd { position: absolute; left: 8px; right: 8px; bottom: 0; height: 2px; border-radius: 1px; background: rgba(255, 255, 255, 0.12); overflow: hidden; }
#vy-pill .zk .cd::after { content: ''; position: absolute; inset: 0 auto 0 0; width: calc(var(--zk, 0) * 100%); background: rgba(255, 200, 87, 0.85); transition: width 0.2s linear; }
#vy-pill .kap button { width: 26px; height: 9px; padding: 0; border-radius: 5px; border: none; background: rgba(255, 255, 255, 0.24); position: relative; }
#vy-pill .kap button::before { content: ""; position: absolute; inset: -9px -2px; } #vy-pill .kap button.ted { background: #ffc857; } #vy-pill .kap button.byl { background: rgba(255, 200, 87, 0.55); }
#vy-titul { inset: 0; z-index: 70; background: #030303; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; opacity: 0; pointer-events: none; transition: opacity 1.1s; color: #fbeed2; }
#vy-titul.on { opacity: 1; pointer-events: auto; transition: opacity 0.25s; }
#vy-titul b { font-size: clamp(30px, 4.6vw, 68px); font-weight: 600; line-height: 1.1; letter-spacing: 0; max-width: 15em; text-wrap: balance; } #vy-titul span { margin-top: 14px; font-size: clamp(15px, 1.5vw, 22px); opacity: 0.75; max-width: 34em; }
#vy-titul i { width: 64px; height: 64px; margin: 0 0 26px; border-radius: 50%; background: radial-gradient(circle, #fff 0 6%, #ffd98a 12%, rgba(255, 170, 50, 0.45) 30%, transparent 66%); animation: vyZar 2.6s ease-in-out infinite alternate; }
@keyframes vyZar { from { transform: scale(0.85); } to { transform: scale(1.2); } }
#vy-vyber .pbh { display: grid; grid-template-columns: minmax(230px, 1.1fr) 1.4fr; gap: 18px; align-items: center; margin: 4px 0 8px; padding: 0; width: 100%; text-align: left; border-radius: 16px; overflow: hidden; border: 1px solid rgba(255, 200, 87, 0.45); background: #120a04; }
#vy-vyber .pbh:hover { background: #1d1006; } #vy-vyber .pbh .ob { aspect-ratio: 16/9; background: #1b0d04 center/cover; } #vy-vyber .pbh .tx { padding: 14px 18px 14px 0; font-size: 14px; line-height: 1.45; color: #e9dcc2; }
#vy-vyber .pbh .tx b { display: block; font-size: 23px; line-height: 1.15; color: #ffe3a6; margin-bottom: 6px; } #vy-vyber .pbh .tx em { display: block; font-style: normal; margin-bottom: 9px; } #vy-vyber .pbh .tx .sp { display: inline-block; padding: 7px 16px; border-radius: 14px; background: #ffc857; color: #2a1600; font-weight: 600; }
#vy-vyber .chys { margin: 0 0 18px; font-size: 13px; color: #a9b0c0; } #vy-vyber h4 { margin: 18px 0 4px; font-size: 16.5px; color: #ffd98a; }
body.mob #vy-pill .kap button { width: 13px; } body.mob #vy-pill .jmk { display: none; } body.mob.land.pribeh #vy-tit { bottom: 54px; } body.mob:not(.land).pribeh #vy-tit { bottom: calc(9vh + 14px); }
body.mob:not(.land) #vy-vyber .pbh { grid-template-columns: 1fr; } body.mob:not(.land) #vy-vyber .pbh .tx { padding: 0 14px 14px; }
@keyframes vyIn { from { opacity: 0; transform: translateY(8px) translateX(var(--vx, 0)); } }
body.cine.vy #toast { opacity: 0 !important; }
body.cine.vy-ov #ov { opacity: 1; }
body.cine.vy-karta #card { opacity: 1; pointer-events: auto; }
body.cine.vy-cmp #cmp { opacity: 1; pointer-events: auto; }
`;

const PRO = { deti: '🧒 pro děti', vsichni: '🔭 pro zvídavé', znalci: '🎓 pro znalce' };

export function createVyprava(S, A, ui, povrch, obloha) {
  const H = createHlas(A);
  const $ = (s) => document.querySelector(s);
  const el = (tag, id, html) => {
    const e = document.createElement(tag);
    e.id = id;
    e.className = 'vy-ui';
    if (html) e.innerHTML = html;
    document.body.appendChild(e);
    return e;
  };
  /* prvek s textem (ne HTML) a případně s akcí data-v */
  const prv = (t, text, v) => {
    const x = document.createElement(t);
    if (text) x.textContent = text;
    if (v) x.dataset.v = v;
    return x;
  };
  const st = document.createElement('style');
  st.textContent = CSS;
  document.head.appendChild(st);
  const tit = el('div', 'vy-tit'),
    pill = el('div', 'vy-pill'),
    nav = el('div', 'vy-nav'),
    okno = el('div', 'vy-okno'),
    kviz = el('div', 'vy-kviz'),
    kon = el('div', 'vy-konec'),
    zdr = el('div', 'vy-zdroje'),
    vyb = el('div', 'vy-vyber'),
    ttl = el('div', 'vy-titul', '<i></i><b></b><span></span>');
  vyb.classList.add('panel');

  /* okna, která si výprava volá a zase uklízí */
  const OK = {
    foto(id, o = {}) {
      const f = FOTO[id];
      if (!f) return console.warn('výprava: neznámá fotka', id);
      okno.innerHTML = `<img alt=""><div class="t"></div><div class="z"></div>`;
      okno.querySelector('img').src = f.src();
      okno.querySelector('.t').textContent = o.t || f.t;
      okno.querySelector('.z').textContent = f.z;
      okno.classList.add('on');
    },
    zavri() {
      okno.classList.remove('on');
    },
    karta(i) {
      if (i < 0) return document.body.classList.remove('vy-karta');
      S.select(i);
      document.body.classList.add('vy-karta');
    },
  };
  const FOTO = Object.assign({}, FOTKY); /* src/data/vypravy/foto.js */
  const ak = createAkce(S, A, ui, povrch, obloha, OK),
    pb = createPribehAkce(S, A, ui, povrch, ak); /* 3.1: akce vyprávěných příběhů */
  /* díl: číslo = výprava ze skladače, text = příběh (p01 …) */
  const dil = (c) => {
    if (/^\d+$/.test(c)) return epizoda(+c);
    const p = pribeh(c);
    return p && p.bloky ? Object.assign({ c: p.id, pribeh: true, z: [] }, p) : null;
  };

  const V = { hry: {}, H };
  let ep = null,
    bi = 0,
    ri = 0,
    beh = 0,
    stav = 'nic' /* nic | hraje | pauza | hra | kviz */,
    ovl = null,
    ulozeno = null,
    navT = 0,
    navAkce = null,
    pokrok = 0,
    zk = null /* 3.1 F-PRU-01 „Počkám na tebe“: { last, kam, auto } – posluchač si zkouší scénu */,
    cekam = null /* příběh čeká na tip, hru nebo rozhlížení posluchače: zásah je odpověď, ne zkoušení */,
    tlum = null /* hlas se právě tlumí (Promise) */,
    zkT = 0;
  /* jak dlouho počkat po posledním zásahu, než příběh sám pokračuje (s; 0 = dokud neklepnu); pamatuje se */
  const CEK = [12, 30, 0];
  let cekIdx = (() => {
    try {
      const v = localStorage.getItem('s200cekej'),
        k = v === null ? 0 : CEK.indexOf(+v);
      return k < 0 ? 0 : k;
    } catch (e) {
      return 0;
    }
  })();
  const pamet = (() => {
    try {
      return JSON.parse(localStorage.getItem('s200vy') || '{}') || {};
    } catch (e) {
      return {};
    }
  })();
  pamet.hotove = pamet.hotove || [];
  const uloz = () => {
    try {
      localStorage.setItem('s200vy', JSON.stringify(pamet));
    } catch (e) {
      /* nic */
    }
  };

  const titulek = (text) => {
    tit.textContent = text;
    tit.classList.toggle('on', !!text);
  };
  const celkem = () => ep.bloky.reduce((x, b) => x + b.r.reduce((y, r) => y + H.info(r.t, r.s).ms + 400, 0), 0);
  function kreslPill() {
    if (!ep) return pill.classList.remove('on');
    const b = ep.bloky[bi];
    pill.classList.add('on');
    pill.classList.toggle('pauza', stav === 'pauza' && !ep.pribeh);
    if (ep.pribeh && stav === 'pauza' && zk) {
      const c = CEK[cekIdx];
      pill.replaceChildren(
        h('button', { class: 'hl', 'data-v': 'dal', title: 'Pokračovat (mezerník)' }, '▶ Pokračovat'),
        h('span', { class: 'zk' }, 'Zkoušíš si – počkám', zk.auto && c ? h('i', { class: 'cd' }) : null),
        h(
          'button',
          { 'data-v': 'cekej', title: 'Jak dlouho počkat, než budu pokračovat sama' },
          '⏱ ' + (c ? c + ' s' : 'až klepneš')
        ),
        h('button', { 'data-v': 'zdroje', title: 'Zdroje této kapitoly' }, '📚'),
        h('button', { 'data-v': 'konec', title: 'Ukončit příběh' }, '✕')
      );
      return;
    }
    if (ep.pribeh) {
      const st = stav === 'pauza';
      pill.innerHTML = `<button class="${st ? 'hl' : ''}" data-v="${st ? 'dal' : 'pauza'}" title="${st ? 'Pokračovat' : 'Pozastavit'} (mezerník)">${st ? '▶ Pokračovat' : '⏸'}</button><span class="kap">${ep.bloky
        .map(
          (x, k) =>
            `<button data-kap="${k}" class="${k === bi ? 'ted' : k < bi ? 'byl' : ''}" title="${x.nazev}" aria-label="Kapitola ${k + 1}: ${x.nazev}"></button>`
        )
        .join(
          ''
        )}</span><span class="jmk">${b ? b.nazev : ''}</span><button data-v="dalsi" title="Další věta (→)">⏭</button><button data-v="zdroje" title="Zdroje této kapitoly">📚</button><button data-v="konec" title="Ukončit příběh">✕</button>`;
      return;
    }
    if (stav === 'pauza') {
      pill.innerHTML = `<span>🎧 Výprava <b>${ep.c}</b> · ${b ? b.nazev : ''}</span>
        <button class="hl" data-v="dal">▶ Pokračovat</button><button data-v="blok">⟲ Blok znovu</button>
        <button data-v="zdroje">📚 Zdroje</button><button data-v="konec">✕ Ukončit</button>`;
    } else {
      pill.innerHTML = `<span>🎧 <b>${ep.c}</b> ${ep.nazev}</span><span class="bar"><i style="width:${Math.round(
        pokrok * 100
      )}%"></i></span><button data-v="pauza" title="Pozastavit (mezerník)">⏸</button><button data-v="dalsi" title="Další věta (→)">⏭</button><button data-v="zdroje" title="Zdroje této části">📚</button><button data-v="konec" title="Ukončit výpravu">✕</button>`;
    }
  }
  pill.addEventListener('click', (e) => {
    const bt = e.target.closest('button'),
      v = bt && bt.dataset.v;
    if (bt && bt.dataset.kap) return naKapitolu(+bt.dataset.kap);
    if (v === 'dal') pokracuj();
    if (v === 'pauza') pauza('tlacitko');
    if (v === 'dalsi') dalsi();
    if (v === 'blok') {
      ri = 0;
      pokracuj();
    }
    if (v === 'zdroje') ukazZdroje();
    if (v === 'konec') konec(false);
    if (v === 'cekej') {
      cekIdx = (cekIdx + 1) % CEK.length;
      try {
        localStorage.setItem('s200cekej', String(CEK[cekIdx]));
      } catch (er) {
        /* nic */
      }
      if (zk) zk.last = performance.now();
      kreslPill();
    }
  });

  function kino(on) {
    document.body.classList.toggle('cine', on);
    document.body.classList.toggle('vy', on);
    document.body.classList.toggle('pribeh', !!(on && ep && ep.pribeh));
    /* 3.1: id příběhu pro styly jednoho dílu (P14: titulky na sněhu) */
    if (on && ep && ep.pribeh) document.body.dataset.pribeh = ep.id;
    else delete document.body.dataset.pribeh;
    if (!on) document.body.classList.remove('vy-karta', 'vy-ov', 'vy-cmp');
  }
  function ulozUI() {
    ulozeno = {
      rateIdx: S.rateIdx,
      paused: S.paused,
      orb: S.orbMode,
      lab: S.labMode,
      con: S.conMode,
      sun: S.sunMode,
      rot: S.autoRot,
      cine: document.body.classList.contains('cine'),
      gam: S.gamma,
      real: S.realBright,
      grid: !!(ui.X && ui.X.grid),
    };
    if (ep && ep.pribeh)
      /* 3.1: příběh po sobě vrátí i čas a místo, kde uživatel byl */
      ulozeno.misto = {
        jd: S.jd,
        focus: S.focus,
        alt: S.cam.alt,
        yaw: S.cam.yaw,
        pitch: S.cam.pitch,
        surf: S.surf
          ? { i: S.surf.i, lat: S.surf.lat, lon: S.surf.lon, az: S.surf.az, el: S.surf.el, fov: S.surf.fov }
          : null,
      };
  }
  function obnovUI() {
    if (!ulozeno) return;
    S.rateIdx = ulozeno.rateIdx;
    S.paused = ulozeno.paused;
    S.orbMode = ulozeno.orb;
    S.labMode = ulozeno.lab;
    S.conMode = ulozeno.con;
    if (S.sunMode !== ulozeno.sun) S.setSunMode(ulozeno.sun);
    S.autoRot = ulozeno.rot;
    /* 3.0b: nástroje, které si výprava půjčila (zesvětlení noční strany, bílé Slunce, porovnání velikostí), vrátit */
    if (S.gamma !== ulozeno.gam) S.setGamma(ulozeno.gam);
    if (S.sunWhite) S.setSunWhite(false);
    S.realBright = ulozeno.real;
    if (ui.X && !!ui.X.grid !== ulozeno.grid && ui.act) ui.act('grid');
    if (ui.toggle && document.querySelector('#cmp.on')) ui.toggle('#cmp', false);
    const m = ulozeno.misto;
    if (m) {
      if (S.surf) povrch.exit({ now: true });
      S.jd = m.jd;
      S.jump(m.focus);
      Object.assign(S.cam, { alt: m.alt, altT: m.alt, yaw: m.yaw, pitch: m.pitch });
      if (m.surf)
        povrch.enter(m.surf.i, m.surf.lat, m.surf.lon, {
          az: (m.surf.az * 180) / Math.PI,
          el: (m.surf.el * 180) / Math.PI,
          fov: m.surf.fov,
        });
    }
    ulozeno = null;
    if (ui.refresh) ui.refresh();
  }

  async function hraj(moje) {
    while (moje === beh && ep && bi < ep.bloky.length) {
      const b = ep.bloky[bi];
      if (b.druh === 'kviz' && ri === 0) {
        await otazka(b, moje);
        if (moje !== beh) return;
        bi++;
        ri = 0;
        continue;
      }
      if (ri >= b.r.length) {
        if (b.hra && V.hry[b.hra] && stav === 'hraje') {
          stav = 'hra';
          titulek('');
          await V.hry[b.hra]({ vyprava: true }).catch(() => {});
          if (moje !== beh) return;
          stav = 'hraje';
          kino(true);
        }
        bi++;
        ri = 0;
        continue;
      }
      const r = b.r[ri];
      if (!ri) kreslPill(); /* název kapitoly hned na jejím začátku, ne až po první větě */
      /* 3.0b: když věta míří kamerou na konkrétní místo, kamera se během ní neunáší */
      if (/(^|\|)(nad|strana|skvrna|velikost|pristat|pohled|obloha):/.test(r.a || ''))
        drzet = performance.now() + H.info(r.t, r.s).ms + 600;
      pb.info = H.info(r.t, r.s);
      pb.veta = pb.info.ms;
      /* první scénu příběhu připravila titulní karta, letadlo z oběžné dráhy by sem nepatřilo */
      const cek = ak.proved(r.a, prvni);
      prvni = false;
      if (r.ceka && !ep.pribeh) await cek;
      if (moje !== beh) return;
      if (r.n) navnada(r.n);
      /* titulky po větách: věta titulku odpovídá větě řeči, když jich je stejně */
      const vt = vety(r.t);
      ovl = H.rekni(r.t, r.s, (k, n) => titulek(vt.length === n ? vt[k] : r.t));
      H.predem(dalsiRepliky(3));
      const d = await ovl.hotovo;
      if (moje !== beh) return;
      if (d === 'stop') return;
      if (r.ceka && ep.pribeh) {
        /* příběh: průvodkyně nejdřív domluví, pak čeká na tip nebo na hru (má vlastní časový limit) */
        ukazOvladani();
        const tok = (cekam = {});
        await cek;
        if (cekam === tok) cekam = null;
        if (moje !== beh) return;
      }
      if (r.po) ak.proved(r.po);
      pokrok = Math.min(1, pokrok + (H.info(r.t, r.s).ms + 400) / Math.max(1, ep.ms));
      kreslPill();
      await new Promise((res) => setTimeout(res, r.pauza !== undefined ? r.pauza : 420));
      if (moje !== beh) return;
      ri++;
      pamet.rozehrano = { c: ep.c, bi, ri, t: Date.now() };
      uloz();
    }
    if (moje === beh && ep) konec(true);
  }
  function dalsiRepliky(n) {
    const o = [];
    let b = bi,
      r = ri + 1;
    while (ep && b < ep.bloky.length && o.length < n) {
      const bl = ep.bloky[b];
      if (r < bl.r.length) o.push([bl.r[r].t, bl.r[r].s]);
      r++;
      if (r >= bl.r.length) {
        b++;
        r = 0;
      }
    }
    return o;
  }
  function otazka(b, moje) {
    return new Promise((done) => {
      const q = b.kviz;
      stav = 'kviz';
      titulek('');
      const od = prv('div');
      od.className = 'od';
      q.a.forEach((x, k) => {
        const bt = prv('button', x);
        bt.dataset.k = k;
        od.append(bt);
      });
      kviz.replaceChildren(prv('h4', `❓ ${q.q}`), od);
      kviz.classList.add('on');
      const ot = H.rekni(q.q, q.qs, () => {});
      let hotovo = false;
      const odpovez = async (k) => {
        if (hotovo) return;
        hotovo = true;
        ot.stop();
        kviz.querySelectorAll('button').forEach((x, j) => x.classList.add(j === q.ok ? 'ok' : j === k ? 'ne' : 'x'));
        A.play(k === q.ok ? 'success' : 'click');
        /* 3.0: předpona („Správně!“) a vysvětlení jako dvě nahrávky za sebou (kombinace se nenamlouvají zvlášť) */
        const pre =
          k === q.ok ? pick(['Správně!', 'Přesně tak!', 'Výborně!']) : k < 0 ? 'Odpověď zní:' : 'Tentokrát ne.';
        stav = 'hraje';
        const o1 = H.rekni(pre, null, () => titulek(pre));
        ovl = o1;
        const d1 = await o1.hotovo;
        if (d1 !== 'stop' && moje === beh) {
          const vs = vety(q.vysv);
          const o2 = H.rekni(q.vysv, null, (i, n) => titulek(vs.length === n ? vs[i] : q.vysv));
          ovl = o2;
          await o2.hotovo;
        }
        kviz.classList.remove('on');
        titulek('');
        if (moje === beh) done();
      };
      kviz.onclick = (e) => {
        const x = e.target.closest('button');
        if (x) odpovez(+x.dataset.k);
      };
      setTimeout(() => !hotovo && moje === beh && odpovez(-1), 16000);
    });
  }
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  function navnada(n) {
    navAkce = n;
    nav.replaceChildren('👉 ', prv('b', 'Vyzkoušej si:'), ` ${n.t}`, prv('br'), prv('button', 'Ano, ukaž mi to'));
    nav.classList.add('on');
    clearTimeout(navT);
    navT = setTimeout(() => nav.classList.remove('on'), 11000);
  }
  nav.addEventListener('click', (e) => {
    if (!e.target.closest('button') || !navAkce) return;
    nav.classList.remove('on');
    pauza('navnada');
    ak.proved(navAkce.a);
    if (ui.toast) ui.toast('🧭 Teď ovládáš ty. Do výpravy se vrátíš tlačítkem ▶ Pokračovat dole.');
  });

  function spust(c, odBloku = 0, odRepliky = 0) {
    const e = dil(c);
    if (!e) return;
    zavriVyber();
    if (stav !== 'nic') zastav();
    A.unlock();
    H.nacti().then(() => {
      ep = e;
      ep.ms = celkem();
      bi = odBloku;
      ri = odRepliky;
      pokrok = 0;
      stav = 'hraje';
      ulozUI();
      kino(true);
      kreslPill();
      if (ep.pribeh) return zacniPribeh(++beh);
      if (bi || ri) obnovScenu();
      hraj(++beh);
    });
  }
  /* 3.1: titulní karta, pod ní se připraví první scéna; potom teprve začne vyprávění */
  async function zacniPribeh(moje) {
    if (ui.closePops) ui.closePops();
    if (ui.nitro) ui.nitro.zavri();
    S.autoRot = false;
    S.orbMode = 2;
    S.labMode = 0;
    S.conMode = 0;
    S.setGamma(0);
    S.setSunMode(0);
    ttl.querySelector('b').textContent = ep.nazev;
    ttl.querySelector('span').textContent = ep.otazka;
    ttl.classList.add('on');
    pb.zacni();
    pb.predem();
    const t0 = performance.now();
    obnovScenu();
    if (!bi && !ri) ak.proved(ep.bloky[0].r[0].a, true);
    let krajina = !S.surf || !S.krajina;
    if (!krajina) S.krajina.prep(S.surf.i).then(() => (krajina = true));
    await new Promise((res) => {
      const ceka = () => {
        if (moje !== beh) return res();
        const t = performance.now() - t0;
        if ((t > 3000 && krajina && pb.zahrato) || t > 14000) return res();
        S.wake();
        setTimeout(ceka, 120);
      };
      ceka();
    });
    ttl.classList.remove('on');
    if (moje !== beh) return;
    prvni = !bi && !ri;
    await new Promise((r) => setTimeout(r, 900));
    if (moje !== beh) return;
    ukazOvladani(4200);
    hraj(moje);
  }
  let prvni = false,
    klidT = 0;
  /* ovládání příběhu se po chvíli schová; pohyb myši, dotyk nebo klávesa ho vrátí */
  function ukazOvladani(ms = 3200) {
    document.body.classList.remove('vy-klid');
    clearTimeout(klidT);
    if (ep && ep.pribeh && stav === 'hraje')
      klidT = setTimeout(
        () =>
          stav === 'hraje' &&
          !pill.matches(':hover, :focus-within') &&
          !pb.ceka() &&
          document.body.classList.add('vy-klid'),
        ms
      );
  }
  window.addEventListener('pointermove', () => ep && ep.pribeh && ukazOvladani(), { passive: true });
  function naKapitolu(k) {
    if (!ep || !ep.bloky[k]) return;
    zkKonec();
    cekam = null;
    if (ovl) ovl.stop();
    H.stop();
    pb.preskoc();
    titulek('');
    bi = k;
    ri = 0;
    stav = 'hraje';
    const celk = ep.bloky.reduce((x, b) => x + b.r.length, 0);
    pokrok = ep.bloky.slice(0, k).reduce((x, b) => x + b.r.length, 0) / celk;
    obnovScenu();
    kreslPill();
    ukazOvladani();
    hraj(++beh);
  }
  function obnovScenu() {
    /* scéna bloku až po rozehranou repliku: akce rychle (skokem), jen ty, které mění stav */
    const b = ep.bloky[bi];
    if (!b) return;
    if (ep.pribeh) {
      pb.info = null;
      pb.cisto();
      ak.proved(b.od, true); /* výchozí stav kapitoly */
    }
    for (let k = 0; k < Math.min(ri, b.r.length); k++) {
      ak.proved(b.r[k].a, true);
      if (b.r[k].po) ak.proved(b.r[k].po, true); /* 3.0b: i úklid po dořečené větě (zavřít porovnání, vrátit jas) */
    }
    if (b.r[ri]) {
      /* akce aktuální repliky provede hraj() znovu normálně */
    }
  }
  function pauza(duvod) {
    if (stav !== 'hraje' && stav !== 'kviz') return;
    beh++;
    cekam = null;
    if (duvod === 'zkousi' && ovl) tlum = H.ztlum(600, ovl).then(() => (tlum = null));
    else {
      if (ovl) ovl.stop();
      H.stop();
    }
    stav = 'pauza';
    if (ep && ep.pribeh) {
      /* příběh zůstane stát na plátně; rozhraní aplikace se neukazuje, jen ovládání příběhu */
      pb.preskoc();
      kreslPill();
      ukazOvladani();
      return;
    }
    titulek('');
    kviz.classList.remove('on');
    kino(false);
    OK.zavri();
    kreslPill();
    if (duvod === 'uzivatel' && ui.toast) ui.toast('🧭 Výprava čeká. Pokračovat můžeš tlačítkem ▶ dole.');
  }
  function pokracuj() {
    if (!ep) return;
    if (zk) {
      const k = zk.kam;
      zkKonec();
      kreslPill();
      return vratKameru(k).then(() => ep && stav === 'pauza' && pokracuj());
    }
    nav.classList.remove('on');
    zdr.classList.remove('on');
    stav = 'hraje';
    kino(true);
    if (!ep.pribeh) obnovScenu(); /* příběh stojí tam, kde se zastavil; větu zopakuje i s jejími akcemi */
    kreslPill();
    ukazOvladani();
    const b = ++beh;
    if (tlum) tlum.then(() => b === beh && hraj(b));
    else hraj(b);
  }
  function dalsi() {
    if (stav !== 'hraje' || !ovl) return;
    if (ep.pribeh && ep.bloky[bi] && ep.bloky[bi].r[ri] && ep.bloky[bi].r[ri].po)
      ak.proved(ep.bloky[bi].r[ri].po, true);
    pb.preskoc();
    ovl.stop();
    beh++;
    ri++;
    hraj(++beh);
  }
  function zastav() {
    beh++;
    zkKonec();
    cekam = null;
    if (ovl) ovl.stop();
    H.stop();
    titulek('');
    [nav, kviz, zdr, okno, kon, ttl].forEach((x) => x.classList.remove('on'));
    document.body.classList.remove('vy-klid');
    clearTimeout(klidT);
    if (ep && ep.pribeh) pb.skonci();
    kino(false);
    obnovUI();
    stav = 'nic';
  }
  function konec(dohrano) {
    const c = ep && ep.c,
      pribehu = ep && ep.pribeh,
      zaver = ep && ep.zaver;
    zastav();
    pill.classList.remove('on');
    if (dohrano && c) {
      if (!pamet.hotove.includes(c)) pamet.hotove.push(c);
      pamet.rozehrano = null;
      uloz();
      if (pribehu) {
        /* 3.1: „Otevřít nitro Slunce“ jen po příběhu, který nástroje nitra půjčil (P01) – po slze nebo neutrinech nedává smysl */
        const nitro = (ep.nastroje || []).some((n) => ['rez', 'ponor', 'sklenice'].includes(n));
        kon.replaceChildren(
          prv('h4', 'Konec příběhu'),
          prv('p', zaver),
          ...(nitro ? [prv('button', 'Otevřít nitro Slunce', 'nitro'), ' '] : []),
          prv('button', '🎧 Průvodce', 'vyber'),
          ' ',
          prv('button', 'Zavřít', 'x')
        );
        kon.classList.add('on');
        kon.onclick = (e) => {
          const v = e.target.closest('button') && e.target.closest('button').dataset.v;
          if (!v) return;
          kon.classList.remove('on');
          if (v === 'vyber') otevri();
          if (v === 'nitro' && ui.nitro) ui.nitro.otevri();
        };
        ep = null;
        return;
      }
      const dal = dalsiDil(c);
      kon.replaceChildren(
        prv('h4', `✨ Konec výpravy ${c}`),
        prv('p', ep.zaver || 'Díky, že jsi letěl se mnou.'),
        ...(dal ? [prv('button', `▶ Další výprava: ${dal.c} ${dal.nazev}`, 'dal'), ' '] : []),
        prv('button', '🗂 Všechny výpravy', 'vyber'),
        ' ',
        prv('button', 'Zavřít', 'x')
      );
      kon.classList.add('on');
      kon.onclick = (e) => {
        const v = e.target.closest('button') && e.target.closest('button').dataset.v;
        if (!v) return;
        kon.classList.remove('on');
        if (v === 'dal') spust(dal.c);
        if (v === 'vyber') otevri();
      };
    }
    ep = null;
  }
  const dalsiDil = (c) => {
    const s = seznam().filter((x) => x.ok);
    const k = s.findIndex((x) => x.c === c);
    return s.slice(k + 1).find((x) => !pamet.hotove.includes(x.c)) || null;
  };
  function ukazZdroje() {
    const b = ep && ep.bloky[bi];
    const z = [...new Set((b ? b.z || [] : []).concat(ep ? ep.z || [] : []))];
    zdr.innerHTML = `<h4>📚 Zdroje: ${b ? b.nazev : ''}</h4>${
      z.length
        ? `<ol>${z
            .map((k) => ZDROJE[k])
            .filter(Boolean)
            .map((x) => `<li>${x.n}${x.u ? ` – <a href="${x.u}" target="_blank" rel="noopener">${x.u}</a>` : ''}</li>`)
            .join('')}</ol>`
        : '<p>K této části nejsou zvláštní zdroje (obecně známá fakta, údaje z karet těles).</p>'
    }<p style="font-size:12px;color:#9aa3b5">Hlas: ${H.popisZdroje()}. Údaje těles: NASA fact sheets, JPL Horizons (viz Nápověda → Zdroje).</p><button data-v="x">Zavřít</button>`;
    zdr.classList.add('on');
    zdr.onclick = (e) => e.target.closest('button') && zdr.classList.remove('on');
  }

  /* převzetí řízení: jakýkoli zásah mimo ovládání výpravy výpravu pozastaví */
  const MOD = /^(Control|Alt|Shift|Meta|AltGraph|CapsLock)$/;
  const zasah = (e) => {
    if (ep && ep.pribeh && stav !== 'nic') return zasahPribeh(e);
    if (stav !== 'hraje' && stav !== 'kviz') return;
    if (e.target && e.target.closest && e.target.closest('.vy-ui')) return;
    if (e.type === 'keydown') {
      if (MOD.test(e.key)) return;
      if (e.code === 'Space') {
        e.preventDefault();
        e.stopImmediatePropagation();
        return pauza('tlacitko');
      }
      if (e.code === 'ArrowRight' && stav === 'hraje') {
        e.preventDefault();
        e.stopImmediatePropagation();
        return dalsi();
      }
    }
    pauza('uzivatel');
  };
  /* 3.1: v příběhu se vstup nedostane k aplikaci pod ním: klik ukáže ovládání (ve hře pošle foton), mezerník a Esc zastaví,
     šipky posouvají; uvnitř Slunce se dá tahem rozhlížet */
  let tah = null;
  /* 3.1 F-PRU-01 „Počkám na tebe“ (bible série, oddíl 9): tah nebo kolečko ve scéně příběh pozastaví, hlas se ztiší
     a scéna je volná (rozhlížení, přiblížení). Po CEK s bez činnosti (nebo po ▶) se kamera plynule vrátí a věta zazní
     od začátku. Nevyrušuje: během čekání na tip, hru nebo rozhlížení je zásah odpovědí; v ilustraci s vlastní kamerou
     a během letu kamery se nezkouší. */
  const replika = () => ep && ep.bloky[bi] && ep.bloky[bi].r[ri];
  const ilustraceKryje = () =>
    !!(
      (S.ilustrace && S.ilustrace.on() && !S.ilustrace.volna) ||
      (S.zakryto && S.zakryto() && !(S.zakrytoVolne && S.zakrytoVolne()))
    ); /* i 2D scény P14 a P15; strom života P15 si posluchač otáčí */
  function mozeZkouset() {
    if (!ep || !ep.pribeh || S.trans || (S.cam && S.cam.fly) || ilustraceKryje()) return false;
    if (stav === 'pauza') return true;
    return stav === 'hraje' && !cekam && !(replika() && replika().ceka);
  }
  const kamera = () => ({
    focus: S.focus,
    cam: { alt: S.cam.altT, yaw: S.cam.yaw, pitch: S.cam.pitch, ly: S.cam.ly, lp: S.cam.lp },
    surf: S.surf
      ? {
          i: S.surf.i,
          az: S.surf.az,
          el: S.surf.el,
          fov: S.surf.fov,
          track: S.surf.track,
          ox: S.surf.ox,
          oy: S.surf.oy,
        }
      : null,
    nit: S.nitro.uvnitr() && S.nitro.pohled ? S.nitro.pohled() : null,
  });
  const uhel = (d) => Math.atan2(Math.sin(d), Math.cos(d));
  function vratKameru(k, ms = 1200) {
    return new Promise((done) => {
      if (!k) return done();
      const c = S.cam,
        q = S.surf,
        a0 = { yaw: c.yaw, pitch: c.pitch, ly: c.ly, lp: c.lp },
        vesmir = S.focus === k.focus && !q && !k.surf && !c.fly,
        s0 = q && k.surf && q.i === k.surf.i ? { az: q.az, el: q.el, fov: q.fov } : null,
        t0 = performance.now();
      if (k.nit && S.nitro.uvnitr()) S.nitro.mir(k.nit.yaw, k.nit.pitch); /* uvnitř Slunce se kamera dotočí sama */
      if (vesmir) c.altT = k.cam.alt; /* výšku vyhlazuje engine sám */
      const krok = () => {
        const u = Math.min(1, (performance.now() - t0) / ms),
          e = u * u * (3 - 2 * u);
        if (vesmir && !c.fly) {
          c.yaw = a0.yaw + uhel(k.cam.yaw - a0.yaw) * e;
          c.pitch = a0.pitch + uhel(k.cam.pitch - a0.pitch) * e;
          c.ly = a0.ly + (k.cam.ly - a0.ly) * e;
          c.lp = a0.lp + (k.cam.lp - a0.lp) * e;
        }
        if (s0 && S.surf === q) {
          q.az = s0.az + uhel(k.surf.az - s0.az) * e;
          q.el = s0.el + (k.surf.el - s0.el) * e;
          q.fov = s0.fov + (k.surf.fov - s0.fov) * e;
        }
        S.wake();
        if (u < 1) return requestAnimationFrame(krok);
        /* rozhlížení zrušilo sledování tělesa (Slunce v hledáčku): vrátit i to */
        if (s0 && S.surf === q && k.surf.track >= 0 && q.track !== k.surf.track) {
          Object.assign(q, { track: k.surf.track, ox: k.surf.ox || 0, oy: k.surf.oy || 0 });
          S.bus.emit('surf', q);
        }
        done();
      };
      requestAnimationFrame(krok);
    });
  }
  function zkKonec() {
    zk = null;
    clearInterval(zkT);
    zkT = 0;
  }
  function zkus() {
    const now = performance.now();
    if (zk) return void (zk.last = now);
    zk = { last: now, kam: kamera(), auto: stav === 'hraje' };
    clearInterval(zkT);
    zkT = setInterval(() => {
      if (!zk || stav !== 'pauza') return zkKonec();
      const lim = CEK[cekIdx] * 1000,
        u = zk.auto && lim ? Math.min(1, (performance.now() - zk.last) / lim) : 0;
      pill.style.setProperty('--zk', u.toFixed(3));
      if (u >= 1) pokracuj();
    }, 200);
    pill.style.setProperty('--zk', '0');
    if (zk.auto) pauza('zkousi');
    else kreslPill();
  }
  function zasahPribeh(e) {
    const v = e.target && e.target.closest && e.target.closest('.vy-ui, .pb button, #pb-watt');
    if (zk) zk.last = performance.now(); /* kdo něco dělá, na toho se čeká dál */
    if (e.type === 'keydown') {
      if (MOD.test(e.key) || /^F\d+$/.test(e.key)) return;
      if (v && /^(Enter|Space|Tab|Arrow)/.test(e.code)) return;
      if (e.code === 'Tab') return;
      e.preventDefault();
      e.stopImmediatePropagation();
      ukazOvladani();
      if (e.code === 'Space' || e.code === 'Escape')
        return stav === 'hraje' ? pauza('tlacitko') : stav === 'pauza' && e.code === 'Space' ? pokracuj() : null;
      if (stav === 'hraje' && e.code === 'ArrowRight') return dalsi();
      if (e.code === 'ArrowLeft') return naKapitolu(ri > 0 ? bi : Math.max(0, bi - 1));
      return;
    }
    if (v) return;
    e.stopImmediatePropagation();
    if (e.cancelable && e.type === 'wheel') e.preventDefault();
    if (e.type === 'wheel') {
      if (!mozeZkouset()) return;
      zkus();
      return S.zoom(e.deltaY > 0 ? 1.12 : 1 / 1.12);
    }
    if (e.type !== 'pointerdown') return;
    ukazOvladani();
    /* cizi: tah si vede přístroj příběhu sám (rozhlížení hledáčkem v P02); tady se jen pozná, že posluchač zkouší */
    const cizi = !!pb.klik(e);
    tah = { x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, jede: false, cizi };
  }
  window.addEventListener('pointermove', (e) => {
    if (!tah) return;
    if (!tah.jede) {
      if (Math.hypot(e.clientX - tah.x0, e.clientY - tah.y0) < 8) return;
      tah.jede = true;
      if (mozeZkouset()) zkus();
    }
    if (tah.cizi) return void (zk && (zk.last = performance.now()));
    const dx = e.clientX - tah.x,
      dy = e.clientY - tah.y;
    tah.x = e.clientX;
    tah.y = e.clientY;
    if (zk) {
      zk.last = performance.now();
      S.rotate(dx, dy); /* vesmír, povrch i nitro Slunce (engine rozhodne sám) */
    } else if (S.nitro.uvnitr()) S.nitro.toc(dx, dy);
  });
  window.addEventListener('pointerup', () => (tah = null));
  document.addEventListener(
    'visibilitychange',
    () => document.hidden && ep && ep.pribeh && stav === 'hraje' && pauza('tlacitko')
  );
  for (const t of ['pointerdown', 'wheel', 'keydown', 'touchstart'])
    window.addEventListener(t, zasah, { capture: true, passive: false });
  window.addEventListener(
    'keydown',
    (e) => {
      if (
        stav === 'pauza' &&
        !(ep && ep.pribeh) &&
        e.code === 'Space' &&
        !(e.target && /INPUT|TEXTAREA/.test(e.target.tagName))
      ) {
        e.preventDefault();
        e.stopImmediatePropagation();
        pokracuj();
      }
    },
    { capture: true }
  );

  /* výběr dílu */
  let filtr = 'vse';
  /* rozsah délek „7 až 9“ spočítaný z dílů, ať text a dlaždice říkají totéž */
  const delkyV = (a) => {
    const m = a.map((x) => Math.round(x.min)),
      [p, q] = [Math.min(...m), Math.max(...m)];
    return p === q ? `${p}` : `${p} až ${q}`;
  };
  function otevri() {
    const hot = seznam().filter((x) => x.ok),
      rc = pamet.rozehrano && pamet.rozehrano.c,
      roz = rc && (hot.find((x) => x.c === rc) || (pribeh(rc) && { c: rc, nazev: pribeh(rc).nazev }));
    /* 3.1: nahoře příběhy (velká karta), pod nimi jen připravené výpravy – dřív tu bylo 100 dlaždic a většina zamčená */
    const P = PRIBEHY.filter((p) => p.bloky),
      ch = PRIBEHY.filter((p) => !p.bloky);
    vyb.innerHTML = `<button class="x" data-v="x" aria-label="Zavřít">×</button><h3>🎧 Průvodce</h3>
      <p class="sub">Kdykoli jde zastavit mezerníkem a pak pokračovat.${roz ? ` <button data-v="roz">⏯ Pokračovat: ${roz.nazev}</button>` : ''}</p>
      <h4>Příběhy</h4>
      ${P.map(
        (p) =>
          `<button class="pbh" data-p="${p.id}"><span class="ob" style="background-image:url('${AS('pribehy/' + p.id + '.webp')}')"></span><span class="tx"><b>${p.nazev}</b><em>${p.otazka}</em><span class="sp">${pamet.hotove.includes(p.id) ? '▶ Pustit znovu' : '▶ Pustit'}</span> &nbsp;asi ${Math.round(p.bloky.reduce((x, b) => x + b.r.reduce((y, r) => y + H.info(r.t, r.s).ms + (r.pauza || 420), 0), 0) / 60000)} minut</span></button>`
      ).join('')}
      ${ch.length ? `<p class="chys">Další příběhy se píšou: ${ch.map((p) => p.nazev).join(', ')}.</p>` : ''}
      <h4>Výpravy po planetách</h4><p class="sub">${hot.length} okružních letů Sluneční soustavou, každý na jiné téma a dlouhý asi ${delkyV(hot)} minut. Kdykoli můžeš převzít řízení.</p>
      <div class="fil">${['vse', 'deti', 'vsichni', 'znalci']
        .map(
          (f) => `<button data-f="${f}" class="${filtr === f ? 'on' : ''}">${f === 'vse' ? 'Všechny' : PRO[f]}</button>`
        )
        .join('')}<button data-v="nahoda">🎲 Náhodná výprava</button></div>
      <div class="g">${hot
        .filter(
          (x) => filtr === 'vse' || x.pro === filtr || (filtr === 'vsichni' && x.pro !== 'znalci' && x.pro !== 'deti')
        )
        .map(
          (x) =>
            `<button class="e${pamet.hotove.includes(x.c) ? ' hot' : ''}" data-c="${x.c}"><i>${x.c}${pamet.hotove.includes(x.c) ? ' · ✓' : ''} · ${Math.round(x.min)} min</i><b>${x.nazev}</b><i>${x.podtitul || ''}</i></button>`
        )
        .join('')}</div><div class="det"></div>`;
    vyb.classList.add('on');
  }
  function zavriVyber() {
    vyb.classList.remove('on');
  }
  vyb.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.v === 'x') return zavriVyber();
    if (b.dataset.p) return spust(b.dataset.p);
    if (b.dataset.f) {
      filtr = b.dataset.f;
      return otevri();
    }
    if (b.dataset.v === 'nahoda') {
      const s = seznam().filter((x) => x.ok && !pamet.hotove.includes(x.c));
      const vse = s.length ? s : seznam().filter((x) => x.ok);
      return spust(pick(vse).c);
    }
    if (b.dataset.v === 'roz' && pamet.rozehrano)
      return spust(pamet.rozehrano.c, pamet.rozehrano.bi, pamet.rozehrano.ri);
    if (b.dataset.v === 'hraj') return spust(+b.dataset.c);
    if (b.dataset.c) {
      const e2 = epizoda(+b.dataset.c);
      const det = vyb.querySelector('.det');
      const cesta = prv(
          'i',
          `${PRO[e2.pro] || ''} · ${e2.bloky
            .filter((x) => x.druh !== 'most')
            .map((x) => x.nazev)
            .join(' → ')}`
        ),
        pust = prv('button', `▶ Spustit výpravu ${e2.c}`, 'hraj');
      cesta.style.color = '#9aa3b5';
      pust.className = 'pl';
      pust.dataset.c = e2.c;
      det.replaceChildren(
        prv('b', `${e2.c} · ${e2.nazev}`),
        ` – ${e2.podtitul || ''}`,
        prv('br'),
        e2.popis || '',
        prv('br'),
        cesta,
        prv('br'),
        pust
      );
      det.classList.add('on');
      det.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  });

  /* 3.0b (Ondřej 17. 12.: „ať scéna není tak statická, planetou občas otáčej“): při vyprávění kamera pomalu obíhá těleso
     (asi 2° za sekundu, s mírným houpáním nahoru a dolů); ne na povrchu, při letu, při zapnutém otáčení a během vět, které
     míří na konkrétní místo */
  let drzet = 0,
    tD = 0;
  const unaseni = (t) => {
    const dt = tD ? Math.min(0.1, (t - tD) / 1000) : 0;
    tD = t;
    if (
      stav === 'hraje' &&
      !(ep && ep.pribeh) &&
      !S.surf &&
      !S.trans &&
      !S.flying() &&
      !S.autoRot &&
      t > drzet &&
      S.cam
    ) {
      S.cam.yaw += dt * 0.035;
      S.cam.pitch = Math.max(-1.2, Math.min(1.2, S.cam.pitch + Math.sin(t / 7000) * dt * 0.006));
      S.wake();
    }
    requestAnimationFrame(unaseni);
  };
  requestAnimationFrame(unaseni);
  V.otevri = otevri;
  V.spust = spust;
  V.pauza = pauza;
  V.pokracuj = pokracuj;
  V.konec = () => konec(false);
  V.stav = () => ({ stav, c: ep && ep.c, bi, ri, blok: ep && ep.bloky[bi] && ep.bloky[bi].id, pokrok });
  V.hraje = () => stav === 'hraje' || stav === 'kviz' || stav === 'hra';
  V.fotky = (f) => Object.assign(FOTO, f);
  V.OK = OK;
  V.akce = ak;
  V.rozeber = rozeber;
  V.pribeh = pb;
  V.delky = (c) => dil(c).bloky.map((b) => b.r.map((r) => H.info(r.t, r.s).ms)); /* zkoušky: délky replik */
  V.kapitola = naKapitolu;
  V.zkousi = () => ({
    zk: !!zk,
    auto: !!(zk && zk.auto),
    last: zk ? zk.last : 0,
    cekam: !!cekam,
    cekej: CEK[cekIdx],
    muze: mozeZkouset(),
  }); /* zkoušky F-PRU-01 */
  return V;
}
