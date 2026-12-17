// Soustava 200 – přístroje příběhu (3.1): hodiny, hloubkoměr s teploměrem, sklenice v rohu, tipy, popisky přístrojů, počítadla,
// záblesk a odpaření rozhraní (F-SLU-01, 06, 07, 08, 11). Prvky mají třídu .pb a jsou vidět, jen když je akce příběhu nebo
// panel „Nitro Slunce“ zapne. V bílém světle jádra se písmo převrátí na tmavé (body.pb-svetlo). Ikony jsou vlastní kresba.
import { nitro, vzorek } from '../core/slunce_nitro.js';

const CSS = `
.pb { position: fixed; z-index: 58; color: #fbf3e2; font-family: inherit; transition: opacity 0.6s, color 0.8s; opacity: 0; pointer-events: none; text-shadow: 0 1px 2px rgba(0,0,0,0.55), 0 0 18px rgba(0,0,0,0.35); }
.pb.on { opacity: 1; }
body.pb-svetlo .pb, body.pb-svetlo #vy-tit { color: #3a1d06; text-shadow: 0 0 10px rgba(255,255,255,0.9); }
body.pb-stin #vy-tit { color: #fff6e0 !important; text-shadow: 0 1px 2px rgba(0,0,0,0.95), 0 0 10px rgba(30,10,0,0.85) !important; }
.pb .n { font-variant-numeric: tabular-nums; }
#pb-hod { left: max(26px, 2.4vw); top: calc(9vh + 18px); }
#pb-hod .l { display: block; font-size: 12.5px; letter-spacing: 0.04em; opacity: 0.78; margin: 0 0 1px 1px; }
#pb-hod .h { font-size: clamp(22px, 2.5vw, 38px); line-height: 1.08; font-weight: 600; white-space: nowrap; }
#pb-hod .t { display: block; margin-top: 5px; font-size: 13.5px; opacity: 0; transition: opacity 0.6s; }
#pb-hod .t.on { opacity: 0.9; }
#pb-hl { left: max(30px, 2.6vw); top: 50%; height: min(44vh, 400px); transform: translateY(-46%); width: 250px; }
#pb-hl .osa { position: absolute; left: 0; top: 0; bottom: 0; width: 5px; border-radius: 3px; overflow: hidden; background: linear-gradient(#8a2f08 0 28.7%, #d9791a 28.7% 75%, #ffe9b0 75% 100%); box-shadow: 0 0 0 1px rgba(0,0,0,0.25); }
#pb-hl .z { position: absolute; left: 16px; font-size: 12px; opacity: 0.62; white-space: nowrap; transition: opacity 0.35s; }
#pb-hl .z i { font-style: normal; } .pb .dt, #nb .dt { display: none; } body.kid .pb .dt, body.kid #nb .dt { display: inline; } body.kid .pb .do, body.kid #nb .do { display: none; }
#pb-hl .uk { position: absolute; left: -5px; top: 0; transform: translateY(-50%); display: flex; align-items: center; gap: 9px; white-space: nowrap; }
#pb-hl .uk i { width: 15px; height: 15px; border-radius: 50%; background: #fff7e0; box-shadow: 0 0 0 3px rgba(60,20,0,0.6), 0 0 16px 5px rgba(255,210,110,0.75); flex: none; }
#pb-hl .uk .b { background: rgba(28, 10, 2, 0.46); border-radius: 12px; padding: 5px 12px 6px; text-shadow: none; transition: background 0.8s; }
body.pb-svetlo #pb-hl .uk .b { background: rgba(255, 255, 255, 0.72); }
#pb-hl .uk b { display: block; font-size: clamp(17px, 1.5vw, 23px); font-weight: 600; line-height: 1.15; }
#pb-hl .uk small { font-size: 12.5px; opacity: 0.85; }
#pb-skl { left: 50%; top: 46%; width: 190px; height: 250px; margin: -125px 0 0 -95px; transform: translateY(60vh) rotate(24deg) scale(0.8); transition: transform 1.15s cubic-bezier(.3,.9,.35,1), opacity 0.5s, left 0.9s cubic-bezier(.6,0,.2,1), top 0.9s cubic-bezier(.6,0,.2,1); filter: drop-shadow(0 8px 22px rgba(0,0,0,0.45)); }
#pb-skl svg { width: 100%; height: 100%; display: block; }
#pb-skl.stred { transform: none; }
#pb-skl.roh { left: calc(max(26px, 2.4vw) + clamp(270px, 25vw, 430px)); top: calc(9vh + 44px); transform: scale(0.24); }
.pb-tip { left: 50%; bottom: calc(9vh + 92px); transform: translateX(-50%); max-width: 94vw; text-align: center; }
.pb-tip.on { pointer-events: auto; }
#pb-stari .od { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }
.pb button { font: inherit; text-shadow: none; cursor: pointer; }
#pb-stari button { min-width: 168px; padding: 13px 18px 14px; border-radius: 16px; border: 1px solid rgba(255, 236, 190, 0.55); background: rgba(22, 12, 4, 0.62); color: #fff4dc; font-size: 18px; font-weight: 600; transition: background 0.2s, transform 0.2s, opacity 0.5s; }
#pb-stari button:hover, #pb-stari button:focus-visible { background: rgba(214, 130, 24, 0.85); transform: translateY(-2px); outline: none; }
#pb-stari.vybrano button { opacity: 0.25; pointer-events: none; }
#pb-stari.vybrano button.ja { opacity: 1; background: rgba(226, 142, 30, 0.95); }
#pb-vys { left: max(26px, 2.4vw); top: calc(9vh + 96px); width: min(420px, 80vw); }
#pb-vys .r { display: flex; justify-content: space-between; gap: 14px; font-size: 16px; padding: 7px 13px; border-radius: 11px; background: rgba(16, 10, 4, 0.5); margin-bottom: 6px; text-shadow: none; }
#pb-vys .r b { font-weight: 600; white-space: nowrap; }
#pb-vys .r.sk { background: rgba(204, 120, 20, 0.82); }
#pb-watt { width: min(860px, 90vw); bottom: calc(9vh + 84px); }
#pb-watt .os { position: relative; height: 112px; margin: 0 10px; }
#pb-watt .li { position: absolute; left: 0; right: 0; top: 72px; height: 6px; border-radius: 3px; background: linear-gradient(90deg, #7a4a1c, #e08a1e 55%, #c2410c); }
#pb-watt .v { position: absolute; top: 0; height: 62px; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; justify-content: flex-end; text-align: center; font-size: 12px; line-height: 1.15; width: 92px; }
#pb-watt .v::after { content: ''; position: absolute; left: 50%; top: 65px; width: 2px; height: 7px; margin-left: -1px; background: currentColor; opacity: 0.45; }
#pb-watt .v svg { display: block; width: 28px; height: 28px; margin: 0 0 3px; flex: none; }
#pb-watt .uk { position: absolute; top: 75px; width: 30px; height: 30px; margin: -15px 0 0 -15px; border-radius: 50%; background: #fffaf0; border: 5px solid #8a2c0a; box-shadow: 0 2px 8px rgba(80,30,0,0.45); }
#pb-watt .uk::after { content: attr(data-v); position: absolute; left: 50%; bottom: -35px; transform: translateX(-50%); font-size: 17px; font-weight: 700; white-space: nowrap; color: #5a1d05; background: rgba(255,255,255,0.86); padding: 1px 9px; border-radius: 9px; }
#pb-watt.hra .uk { cursor: grab; }
#pb-watt .tl { margin-top: 20px; min-height: 42px; }
#pb-watt button { padding: 9px 20px; border-radius: 14px; border: none; background: #8a2c0a; color: #fff6e6; font-size: 16px; font-weight: 600; }
#pb-watt button:hover, #pb-watt button:focus-visible { background: #b23c10; outline: none; }
#pb-watt:not(.hra) .tl { visibility: hidden; }
.pb-pr { font-size: clamp(20px, 2.1vw, 32px); font-weight: 650; line-height: 1.1; white-space: nowrap; transition: opacity 0.45s; }
.pb-pr small { display: block; font-size: 14px; font-weight: 500; opacity: 0.82; }
.pb-pr.vl { text-align: right; }
#pb-poc { left: 50%; bottom: calc(9vh + 96px); transform: translateX(-50%); text-align: center; }
#pb-poc b { display: block; font-size: clamp(24px, 3vw, 46px); font-weight: 600; line-height: 1.1; }
#pb-poc small { font-size: 14.5px; opacity: 0.85; }
#pb-vrs { inset: 0; width: 100%; height: 100%; z-index: 57; }
#pb-vrs text { font-size: 19px; fill: #fff3da; font-weight: 600; paint-order: stroke; stroke: rgba(0,0,0,0.55); stroke-width: 4px; }
#pb-vrs text.m { font-size: 13.5px; font-weight: 500; opacity: 0.85; }
#pb-vrs g { opacity: 0.28; transition: opacity 0.5s; }
#pb-vrs g.on { opacity: 1; }
#pb-vrs path { fill: none; stroke: #fff3da; stroke-width: 1.5; }
#pb-blesk { inset: 0; background: #fffbf0; opacity: 0; transition: none; z-index: 56; }
#pb-zrno { left: 0; top: 0; width: 220px; height: 220px; margin: -110px 0 0 -110px; border-radius: 50%; transition: none; mix-blend-mode: screen; background: radial-gradient(circle, #fff 0 3%, rgba(255,232,170,0.95) 5%, rgba(255,186,70,0.42) 16%, rgba(255,150,40,0.12) 38%, transparent 62%); }
#pb-neu { inset: 0; width: 100%; height: 100%; z-index: 55; transition: opacity 0.9s; }
#pb-jis { inset: 0; width: 100%; height: 100%; opacity: 1; transition: none; z-index: 59; }
/* odpaření rozhraní: na chvíli se ukáže celé rozhraní (bez vstupu), rozžhaví se a zmizí */
body.pb-ui > *:not(.vy-ui):not(.pb) { pointer-events: none !important; }
body.cine.pb-ui::before, body.cine.pb-ui::after { height: 0; }
body.cine.pb-ui #dockwrap, body.cine.pb-ui #dock, body.cine.pb-ui #top, body.cine.pb-ui #tools, body.cine.pb-ui #time, body.cine.pb-ui:not(.mob) #card, body.cine.pb-ui #mini { opacity: 1; visibility: visible !important; pointer-events: none !important; translate: none; }
body.pb-ui #vy-tit, body.mob.pb-ui #vy-tit { bottom: calc(var(--dk, 120px) + 22px); } body.pb-ui #vy-pill { opacity: 0; pointer-events: none; }
@keyframes pbVypar { 0% { filter: none; opacity: 1; transform: none; } 22% { filter: sepia(1) saturate(5) hue-rotate(-12deg) brightness(1.5); opacity: 1; transform: translateY(1px) scaleY(1.015); } 55% { filter: sepia(1) saturate(7) hue-rotate(-18deg) brightness(2.6) blur(1.5px); opacity: 0.95; transform: translateY(-5px) scaleY(1.05) skewX(-2deg); } 100% { filter: sepia(1) saturate(4) brightness(4) blur(13px); opacity: 0; transform: translateY(-46px) scaleY(1.35) skewX(4deg); } }
body.pb-ui .pb-hori { animation: pbVypar 1.5s cubic-bezier(.5,0,.8,.6) both; transform-origin: 50% 100%; }
body.mob #pb-hl { width: 190px; } body.mob.land #pb-hl { top: 52%; height: 38vh; } body.mob.land:has(#pb-hl.on) #pb-hod .t { display: none; } body.mob #pb-hod .h { font-size: 21px; } body.mob #pb-stari button { min-width: 128px; padding: 10px 12px; font-size: 15.5px; } body.mob #pb-watt .v span { display: none; } body.mob .pb-pr { font-size: 18px; }
body.pb-hra, body.pb-hra canvas { cursor: crosshair !important; }
.pb-ruk { position: fixed; z-index: 57; width: 54px; height: 54px; margin: -27px 0 0 -27px; border-radius: 50%; border: 2px solid #ffe3a6; pointer-events: none; animation: pbRuk 0.6s ease-out both; }
@keyframes pbRuk { from { transform: scale(0.2); opacity: 1; } to { transform: scale(1); opacity: 0; } }
body.kid #pb-stari button { font-size: 20px; } body.kid #pb-hod .h { font-size: clamp(25px, 2.9vw, 44px); }
@media (prefers-reduced-motion: reduce) { #pb-skl, .pb { transition-duration: 0.01s; } }
`;

/* ---- čísla a čas česky ---- */
const MEZ = '\u00a0',
  tis = (x) => String(Math.round(x)).replace(/\B(?=(\d{3})+$)/g, MEZ),
  des = (x, n) => x.toFixed(n).replace('.', ','),
  trida = (x, p) => {
    const m = Math.pow(10, Math.floor(Math.log10(x)) - p + 1);
    return Math.round(x / m) * m;
  };
export const ROK = 31557600,
  DEN = 86400;
/* kolik času zbývá do dopadu fotonu (hodiny příběhu), slova podle čísla */
const tvar = (n, a, b, c) => `${tis(n)}${MEZ}${n === 1 ? a : n > 1 && n < 5 ? b : c}`;
export function zbyva(s) {
  if (s < 0.05) return 'právě teď';
  if (s < 59.5) return `${s < 10 ? des(s, 1) : Math.round(s)}${MEZ}s`;
  if (s < 3600) {
    const v = Math.round(s);
    return `${Math.floor(v / 60)}${MEZ}min ${String(v % 60).padStart(2, '0')}${MEZ}s`;
  }
  if (s < 1.5 * DEN) return `${Math.round(s / 3600)}${MEZ}h`;
  if (s < 14 * DEN) return tvar(Math.round(s / DEN), 'den', 'dny', 'dní');
  if (s < 46 * DEN) return 'asi měsíc';
  if (s < 2 * ROK) return tvar(Math.round(s / DEN / 30.44), 'měsíc', 'měsíce', 'měsíců');
  const r = s / ROK;
  return tvar(r < 1000 ? Math.round(r) : trida(r, 3), 'rok', 'roky', 'let');
}
export const stupne = (K) => {
  const c = K - 273.15;
  return c >= 1e6 ? `${des(c / 1e6, c < 1e7 ? 2 : 1)}${MEZ}mil.${MEZ}°C` : `${tis(trida(c, c < 1e4 ? 2 : 3))}${MEZ}°C`;
};
export const watty = (w) => {
  const J = [
    [1e12, 'TW'],
    [1e9, 'GW'],
    [1e6, 'MW'],
    [1e3, 'kW'],
    [1, 'W'],
  ];
  for (const [k, j] of J)
    if (w >= k * 0.9995)
      return `${w / k < 10 ? des(w / k, w / k < 9.95 && (w / k) % 1 > 0.04 ? 1 : 0) : tis(trida(w / k, 2))}${MEZ}${j}`;
  return `${des(w, 2)}${MEZ}W`;
};

const IKO = {
  sklenice: `<svg viewBox="0 0 190 250"><defs><linearGradient id="pbg" x1="0" x2="1"><stop offset="0" stop-color="#cfe6e8" stop-opacity=".55"/><stop offset=".2" stop-color="#fff" stop-opacity=".16"/><stop offset=".8" stop-color="#dff0f1" stop-opacity=".2"/><stop offset="1" stop-color="#a9c9cc" stop-opacity=".6"/></linearGradient></defs>
<path d="M44 52h102v14c0 10 22 14 22 36v118c0 14-9 22-22 22H44c-13 0-22-8-22-22V102c0-22 22-26 22-36z" fill="url(#pbg)" stroke="#e9f6f6" stroke-width="4"/><rect x="38" y="20" width="114" height="34" rx="7" fill="#c9a24a" stroke="#7c5f20" stroke-width="3"/><path d="M50 22v30M66 22v30M82 22v30M98 22v30M114 22v30M130 22v30" stroke="#8f7029" stroke-width="3"/>
<rect x="38" y="122" width="114" height="72" rx="4" fill="#f7f1de" stroke="#3d6b4a" stroke-width="4"/><text x="95" y="158" text-anchor="middle" font-size="27" font-weight="700" fill="#2f6b3f">OKURKY</text><text x="95" y="182" text-anchor="middle" font-size="18" fill="#3a3a3a">1 litr</text><path d="M36 96v112" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".75"/></svg>`,
  dioda:
    '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M13 22v-7a7 7 0 0 1 14 0v7zM11 22h18M17 22v13M23 22v9M31 9l4-3M33 15h4M9 9 5 6"/></svg>',
  zarovka:
    '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 27c0-4-5-6-5-13a10 10 0 0 1 20 0c0 7-5 9-5 13zM16 32h8M18 36h4M17 18l3 3 3-3v9"/></svg>',
  konvice:
    '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 12h14l3 20H9zM12 17 5 13l3 9 3 2M28 15c7 0 7 12 2 12M16 12V8h6v4M14 4c0 1-1 1-1 2M22 3c0 1-1 1-1 2"/></svg>',
  lokomotiva:
    '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 28V14l5-5h24l3 5v14zM9 14h7v7H9zM22 14h9M22 20h9M4 25h32"/><circle cx="11" cy="32" r="3"/><circle cx="20" cy="32" r="3"/><circle cx="29" cy="32" r="3"/></svg>',
  elektrarna:
    '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 35c4-8 4-13 2-20h12c-2 7-2 12 2 20zM24 35V23h11v12M28 23v-8h4v8M8 10c2-4 6-2 7-5M3 35h34"/></svg>',
};
/* stupnice tipu ve wattech: 0,01 W až 1 TW (14 řádů) */
const W0 = -2,
  W1 = 12,
  polW = (w) => ((Math.log10(w) - W0) / (W1 - W0)) * 100,
  VECI = [
    [0.05, 'dioda', 'svítící dioda'],
    [60, 'zarovka', 'žárovka'],
    [2000, 'konvice', 'rychlovarná konvice'],
    [6.4e6, 'lokomotiva', 'lokomotiva'],
    [2.2e9, 'elektrarna', 'jaderná elektrárna'],
  ];
export const TIPY = ['osm minut', 'rok', 'tisíc let', 'víc než sto tisíc let'];

export function createHud(S) {
  const st = document.createElement('style');
  st.textContent = CSS;
  document.head.appendChild(st);
  const el = (id, html = '', tr = 'pb', tag = 'div') => {
    const e = document.createElement(tag);
    e.id = id;
    e.className = tr;
    e.innerHTML = html;
    document.body.appendChild(e);
    return e;
  };
  const hod = el('pb-hod', '<span class="l">foton dopadl</span><span class="h n"></span><span class="t"></span>'),
    hl = el(
      'pb-hl',
      '<div class="osa"></div><span class="z" style="top:14.3%;transform:translateY(-50%)"><i class="do">konvektivní zóna</i><i class="dt">tady to vře</i></span><span class="z" style="top:52%;transform:translateY(-50%)"><i class="do">zářivá zóna</i><i class="dt">tady to jen září</i></span><span class="z" style="top:87.5%;transform:translateY(-50%)">jádro</span><div class="uk"><i></i><span class="b"><b class="n"></b><small class="n"></small></span></div>'
    ),
    skl = el('pb-skl', IKO.sklenice),
    sta = el(
      'pb-stari',
      `<div class="od">${TIPY.map((t, k) => `<button data-k="${k}">${t}</button>`).join('')}</div>`,
      'pb pb-tip'
    ),
    vys = el('pb-vys'),
    wat = el(
      'pb-watt',
      `<div class="os"><div class="li"></div>${VECI.map(([w, i, t]) => `<div class="v" style="left:${polW(w)}%">${IKO[i]}<span>${t}</span></div>`).join('')}<div class="uk" tabindex="0" role="slider" aria-label="Tvůj tip ve wattech na litr"></div></div><div class="tl"><button>To je můj tip</button></div>`,
      'pb pb-tip'
    ),
    pT = el('pb-tep', '', 'pb pb-pr vl'),
    pV = el('pb-vah', '', 'pb pb-pr'),
    pW = el('pb-wat1', '', 'pb pb-pr'),
    pC = el('pb-wat2', '', 'pb pb-pr'),
    poc = el('pb-poc', '<b class="n"></b><small></small>'),
    ble = el('pb-blesk'),
    zrn = el('pb-zrno');
  const vrs = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  vrs.id = 'pb-vrs';
  vrs.setAttribute('class', 'pb');
  document.body.appendChild(vrs);
  const kl = document.body.classList,
    H = { tip: { stari: -1, watt: 0 } };
  const ease = (u) => u * u * (3 - 2 * u),
    cl = (x) => Math.max(0, Math.min(1, x));

  /* ---- hodiny: kolik času zbývá do dopadu (sekundy) ---- */
  const C = { t: 0, a: 0, b: 0, t0: 0, T: 0, zdroj: null };
  H.hodiny = (s, za = 0, skryt = false) => {
    C.zdroj = null;
    C.a = C.t;
    C.b = s;
    C.t0 = performance.now();
    C.T = za;
    if (!za) C.t = s;
    hod.classList.toggle('on', !skryt);
    kresliHod();
  };
  H.hodinyPodle = (f) => {
    C.zdroj = f;
    hod.classList.add('on');
  };
  H.hodinyCas = () => C.t;
  const hT = hod.querySelector('.h'),
    hP = hod.querySelector('.l'),
    tT = hod.querySelector('.t');
  function kresliHod() {
    const t = zbyva(C.t),
      l = C.t < 0.05 ? 'foton dopadl' : 'do dopadu na tvou tvář zbývá';
    if (hT.textContent !== t) hT.textContent = t;
    if (hP.textContent !== l) hP.textContent = l;
  }
  /* ---- hloubkoměr ---- */
  const D = { on: false };
  H.hloubka = (on) => {
    D.on = on;
  };
  const zonyH = [...hl.querySelectorAll('.z')];
  const ukH = hl.querySelector('.uk'),
    hA = hl.querySelector('b'),
    hB = hl.querySelector('small');
  /* ---- sklenice v rohu ---- */
  H.sklenka = (m, rychle) => {
    skl.classList.toggle('on', m === 'vezmi' || m === 'roh');
    skl.classList.remove('stred', 'roh');
    clearTimeout(H.tSk);
    if (m === 'vezmi' && !rychle) {
      requestAnimationFrame(() => requestAnimationFrame(() => skl.classList.add('stred')));
      H.tSk = setTimeout(() => (skl.classList.remove('stred'), skl.classList.add('roh')), 2300);
    } else if (m) skl.classList.add('roh');
  };
  /* ---- tipy ---- */
  let ceka = null;
  const slib = (ms, f) =>
    new Promise((ok) => {
      const t = setTimeout(() => ceka && ceka.hotovo(-1), ms);
      ceka = {
        hotovo(v) {
          clearTimeout(t);
          ceka = null;
          f(v);
          ok(v);
        },
      };
    });
  H.ceka = () => !!ceka;
  H.preskoc = () => ceka && ceka.hotovo(-1);
  H.tipStari = (ms = 22000) => {
    sta.classList.remove('vybrano');
    sta.querySelectorAll('button').forEach((b) => b.classList.remove('ja'));
    sta.classList.add('on');
    kl.add('pb-vstup');
    return slib(ms, (k) => {
      kl.remove('pb-vstup');
      if (k >= 0) {
        H.tip.stari = k;
        sta.classList.add('vybrano');
        sta.querySelectorAll('button')[k].classList.add('ja');
        tT.textContent = 'tvůj tip: ' + TIPY[k];
        setTimeout(() => (sta.classList.remove('on'), tT.classList.add('on')), 900);
      } else sta.classList.remove('on');
    });
  };
  sta.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b && ceka) ceka.hotovo(+b.dataset.k);
  });
  H.tipVysledek = () => {
    tT.classList.remove('on');
    /* dvě poctivé odpovědi: poslední foton letěl osm minut, štafeta fotonů ze středu 170 000 let; zvýrazní se ta, kterou
       posluchač tipl (bez tipu nebo při jiném tipu štafeta) */
    const k = H.tip.stari,
      r = (a, b, c) => `<div class="r${c ? ' sk' : ''}"><span>${a}</span><b class="n">${b}</b></div>`;
    vys.innerHTML =
      (k >= 0 ? r('tvůj tip', TIPY[k], 0) : '') +
      r('štafeta fotonů ze středu Slunce', `170${MEZ}000 let`, k !== 0) +
      r('proudem plynu na povrch', 'asi měsíc', 0) +
      r('poslední foton k tobě', zbyva(H.letMin || 499), k === 0);
    vys.classList.add('on');
  };
  H.tipZavri = () => {
    if (ceka) ceka.hotovo(-1);
    [sta, vys, wat].forEach((x) => x.classList.remove('on'));
    tT.classList.remove('on');
  };
  /* ---- watty: posuvník tipu, potom ukazatel skutečnosti ---- */
  const ukW = wat.querySelector('.uk'),
    W = { p: 50, a: 50, b: 50, t0: 0, T: 0, w: 0 };
  const zW = (p) => Math.pow(10, W0 + ((W1 - W0) * p) / 100);
  const kresliW = () => {
    ukW.style.left = W.p + '%';
    ukW.dataset.v = watty(W.b === W.p && W.w ? W.w : zW(W.p));
    ukW.setAttribute('aria-valuetext', ukW.dataset.v);
  };
  H.tipWatt = (ms = 26000) => {
    W.p = W.a = W.b = polW(2000) + 8;
    W.w = W.T = 0;
    kresliW();
    wat.classList.add('on', 'hra');
    kl.add('pb-vstup');
    return slib(ms, (k) => {
      kl.remove('pb-vstup');
      wat.classList.remove('hra');
      H.tip.watt = zW(W.p);
    });
  };
  const osW = wat.querySelector('.os');
  let tah = false;
  const naOse = (e) => {
    const r = osW.getBoundingClientRect();
    W.p = W.a = W.b = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100));
    kresliW();
  };
  osW.addEventListener('pointerdown', (e) => {
    if (!wat.classList.contains('hra')) return;
    tah = true;
    osW.setPointerCapture(e.pointerId);
    naOse(e);
  });
  osW.addEventListener('pointermove', (e) => tah && naOse(e));
  osW.addEventListener('pointerup', () => (tah = false));
  ukW.addEventListener('keydown', (e) => {
    const k = { ArrowLeft: -2, ArrowRight: 2, ArrowDown: -2, ArrowUp: 2 }[e.key];
    if (!k || !wat.classList.contains('hra')) return;
    W.p = W.a = W.b = Math.max(0, Math.min(100, W.p + k));
    kresliW();
    e.preventDefault();
  });
  wat.querySelector('button').addEventListener('click', () => ceka && ceka.hotovo(1));
  H.wattSkutecnost = (w, za) => {
    wat.classList.add('on');
    wat.classList.remove('hra');
    W.a = za ? W.p : polW(w);
    W.b = polW(w);
    W.w = w;
    W.t0 = performance.now();
    W.T = za;
    if (!za) W.p = W.b;
    kresliW();
  };
  H.wattZavri = () => wat.classList.remove('on');

  /* ---- popisky přístrojů u sklenice ---- */
  const PR = { tep: null, vah: null, wat: null, dr: null };
  const citac = (e, f, b, za, pod) => {
    const t0 = performance.now();
    const s = document.createElement('span'),
      m = document.createElement('small');
    s.className = 'n';
    m.textContent = pod;
    e.replaceChildren(s, m);
    e.classList.add('on');
    return (now) => {
      const u = za ? cl((now - t0) / za) : 1;
      const x = f(b * (1 - Math.pow(1 - u, 3)));
      if (s.textContent !== x) s.textContent = x;
    };
  };
  H.pristroj = (jm, rychle) => {
    const n = vzorek(0);
    const uzky = innerWidth < innerHeight; /* telefon na výšku: kratší zápis, při srovnání jen watty */
    if (jm === 'druha' && uzky) {
      PR.tep = PR.vah = null;
      [pT, pV].forEach((e) => e.classList.remove('on'));
    }
    if (jm === 'teplota')
      PR.tep = citac(
        pT,
        (x) => (uzky ? des(x / 1e6, 1) + MEZ + 'mil.' : tis(Math.round(x / 1e5) * 1e5)) + MEZ + '°C',
        n.T,
        rychle ? 0 : 1700,
        'teplota'
      );
    if (jm === 'vaha')
      PR.vah = citac(pV, (x) => Math.round(x) + MEZ + 'kg', n.rho, rychle ? 0 : 1500, 'hmotnost 1 litru');
    if (jm === 'watt') PR.wat = citac(pW, (x) => des(x, 2) + MEZ + 'W', n.W, 0, 'nové teplo z 1 litru');
    if (jm === 'druha')
      PR.dr = citac(pC, (x) => des(x, 1) + MEZ + 'W', 100 / 75, rychle ? 0 : 900, 'z 1 litru lidského těla');
    if (!jm) {
      PR.tep = PR.vah = PR.wat = PR.dr = null;
      [pT, pV, pW, pC].forEach((e) => e.classList.remove('on'));
    }
  };
  /* hotové texty (panel Nitro Slunce: vzorek z libovolné hloubky) */
  H.pristrojR = (r, T) => {
    PR.tep = citac(pT, () => T.teplota, 1, 0, 'teplota');
    PR.vah = citac(pV, () => T.vaha, 1, 0, 'hmotnost 1 litru');
    PR.wat = citac(pW, () => T.watt, 1, 0, 'nové teplo z 1 litru');
  };
  /* ---- počítadlo ---- */
  H.pocitadlo = (a, b) => {
    poc.classList.toggle('on', !!a);
    if (!a) return;
    const x = poc.firstChild,
      y = poc.lastChild;
    if (x.textContent !== a) x.textContent = a;
    if (y.textContent !== (b || '')) y.textContent = b || '';
  };
  /* ---- tři vrstvy v řezu: popisky s čárou k místu v řezu ---- */
  const VR = { on: false, k: 0 };
  H.vrstvy = (on) => {
    VR.on = on;
    vrs.classList.toggle('on', on);
    VR.k = 0;
    if (on && !vrs.childElementCount)
      vrs.innerHTML = [
        ['konvektivní zóna', `plyn vře, 200${MEZ}000 km`],
        ['zářivá zóna', `teplo nese záření, 320${MEZ}000 km`],
        ['jádro', `vzniká teplo, poloměr 174${MEZ}000 km`],
      ]
        .map(([a, b]) => `<g><path/><text>${a}</text><text class="m">${b}</text></g>`)
        .join('');
  };
  H.vrstva = (k) => (VR.k = k);
  function kresliVrs() {
    const s = S.R && S.R[0];
    if (!s || !s.pr) return;
    const pr = Math.min(s.pr, innerHeight * 0.5),
      P = [
        [0.62, -0.6, 1.16, -0.62],
        [0.42, -0.12, 1.22, -0.12],
        [0.1, 0.03, 1.16, 0.42],
      ];
    [...vrs.children].forEach((g, k) => {
      const [x, y, u, v] = P[k],
        X = s.sx + x * pr,
        Y = s.sy + y * pr,
        Q = Math.min(innerWidth - 240, s.sx + u * pr),
        R = s.sy + v * pr,
        [c, t1, t2] = g.children;
      c.setAttribute('d', `M${X.toFixed(1)} ${Y.toFixed(1)}L${(Q - 10).toFixed(1)} ${R.toFixed(1)}`);
      t1.setAttribute('x', Q);
      t1.setAttribute('y', R + 2);
      t2.setAttribute('x', Q);
      t2.setAttribute('y', R + 21);
      g.classList.toggle('on', !VR.k || VR.k === k + 1);
    });
  }
  /* ---- záblesk a foton, který dopadne na tvář ---- */
  const B = { v: 0, rych: 1 };
  H.blesk = (v = 1, ms = 1400) => {
    B.v = v;
    B.rych = 1 / ms;
    ble.style.opacity = v;
  };
  const G = { t0: 0 };
  H.dopad = (x, y) => {
    G.t0 = performance.now();
    G.x = x === undefined ? innerWidth / 2 : x;
    G.y = y === undefined ? innerHeight * 0.47 : y;
    zrn.classList.add('on');
  };
  /* ---- odpaření rozhraní ---- */
  const UI = ['#tools', '#top', '#card', '#dockwrap', '#mini'];
  let jis = null;
  H.rozhrani = (on) => {
    document
      .querySelectorAll('.pb-hori')
      .forEach((e) => (e.classList.remove('pb-hori'), (e.style.animationDelay = '')));
    kl.toggle('pb-ui', on);
  };
  H.vypar = (rychle) => {
    if (rychle || !kl.contains('pb-ui')) return H.rozhrani(false);
    const J = [];
    UI.forEach((q, k) => {
      const e = document.querySelector(q);
      if (!e) return;
      const r = e.getBoundingClientRect();
      if (r.width < 4 || getComputedStyle(e).opacity === '0') return;
      e.style.animationDelay = k * 0.11 + 's';
      e.classList.add('pb-hori');
      for (let i = 0; i < Math.min(70, 14 + (r.width * r.height) / 5200); i++)
        J.push({
          x: r.left + Math.random() * r.width,
          y: r.top + Math.random() * r.height,
          z: k * 0.11 + 0.45 + Math.random() * 0.7,
          v: 60 + 130 * Math.random(),
          f: Math.random() * 7,
          s: 0.8 + 2 * Math.random(),
        });
    });
    jis = jis || el('pb-jis', '', 'pb', 'canvas');
    jis.width = innerWidth;
    jis.height = innerHeight;
    H.J = { J, t0: performance.now() };
    setTimeout(() => H.rozhrani(false), 2500);
  };
  function kresliJis(now) {
    const t = (now - H.J.t0) / 1000,
      g = jis.getContext('2d');
    g.clearRect(0, 0, jis.width, jis.height);
    if (t > 3.4) return (H.J = null);
    g.globalCompositeOperation = 'lighter';
    for (const p of H.J.J) {
      const u = t - p.z;
      if (u < 0 || u > 1.7) continue;
      const a = Math.min(1, u * 8) * (1 - u / 1.7),
        x = p.x + Math.sin(u * 5 + p.f) * 9,
        y = p.y - p.v * u * (0.6 + u * 0.5);
      g.fillStyle = `rgba(255,${Math.round(210 - 110 * u)},${Math.round(120 - 70 * u)},${a.toFixed(3)})`;
      g.beginPath();
      g.arc(x, y, p.s * (1 + a), 0, 7);
      g.fill();
    }
  }
  /* ---- neutrina: čáry od zdroje přes obrazovku; zdroj se plynule přesune (Slunce na obzoru → pod Zemí) ---- */
  const NE = { on: false, p: [], c: [0, 0], cil: [0, 0] };
  let neu = null;
  H.neutrina = (zdroj, rychle) => {
    if (!zdroj) {
      NE.on = false;
      NE.konec = performance.now();
      if (neu) neu.classList.remove('on');
      return;
    }
    if (!neu) neu = el('pb-neu', '', 'pb', 'canvas');
    if (!NE.on || rychle) NE.c = zdroj.slice();
    NE.cil = zdroj.slice();
    NE.on = true;
    if (!NE.p.length)
      for (let i = 0; i < 130; i++)
        NE.p.push({ s: Math.random(), v: 0.7 + 0.6 * Math.random(), x: Math.random(), y: Math.random() });
    neu.classList.add('on');
  };
  function kresliNeu(now) {
    const w = innerWidth,
      h = innerHeight,
      dt = (H.dt || 16) / 1000,
      g = neu.getContext('2d'),
      K = Math.min(1, dt * 2.1);
    if (neu.width !== w || neu.height !== h) ((neu.width = w), (neu.height = h));
    g.clearRect(0, 0, w, h);
    if (!NE.on && now - NE.konec > 1000) return;
    NE.c[0] += (NE.cil[0] - NE.c[0]) * K;
    NE.c[1] += (NE.cil[1] - NE.c[1]) * K;
    const [X, Y] = NE.c,
      r0 = Math.max(9, Math.hypot(Math.max(0, -X, X - w), Math.max(0, -Y, Y - h))),
      r1 = Math.hypot(Math.max(X, w - X), Math.max(Y, h - Y)),
      lq = Math.log(r1 / r0);
    g.globalCompositeOperation = 'lighter';
    g.lineCap = 'round';
    for (const p of NE.p) {
      p.s += dt * p.v * 1.15;
      if (p.s > 1) ((p.s = 0), (p.x = Math.random()), (p.y = Math.random()));
      const a = Math.atan2(p.y * h - Y, p.x * w - X),
        ra = r0 * Math.exp(lq * Math.max(0, p.s - 0.085)),
        rb = r0 * Math.exp(lq * p.s),
        j = Math.sin(Math.PI * p.s) ** 0.7;
      g.strokeStyle = `rgba(176,218,255,${(0.5 * j).toFixed(3)})`;
      g.lineWidth = 0.8 + 1.1 * p.s;
      g.beginPath();
      g.moveTo(X + ra * Math.cos(a), Y + ra * Math.sin(a));
      g.lineTo(X + rb * Math.cos(a), Y + rb * Math.sin(a));
      g.stroke();
    }
  }
  /* ---- snímek ---- */
  H.krok = (now) => {
    if (C.zdroj) {
      C.t = C.zdroj();
      kresliHod();
    } else if (C.T) {
      const u = cl((now - C.t0) / C.T);
      /* dlouhé časy logaritmicky, ať je vidět, jak se řády mění */
      C.t =
        u >= 1
          ? C.b
          : C.a > 60 && C.b > 60
            ? Math.exp(Math.log(C.a) + (Math.log(C.b) - Math.log(C.a)) * ease(u))
            : C.a + (C.b - C.a) * ease(u);
      if (u >= 1) C.T = 0;
      kresliHod();
    }
    const N = S.nitro,
      uv = N && N.uvnitr(),
      s = uv ? N.stav() : null;
    hl.classList.toggle('on', !!(D.on && uv && s.rezim === 'plyn' && !(N.ma().sklenice && N.sklenice().viditelna())));
    if (uv) {
      const n = nitro(Math.min(1, s.r));
      ukH.style.top = (1 - s.r) * 100 + '%';
      /* jméno zóny, přes které právě jede údaj o teplotě, ustoupí */
      for (const z of zonyH) z.style.opacity = Math.abs((1 - s.r) * 100 - parseFloat(z.style.top)) < 10.5 ? 0 : '';
      const a = s.r >= 0.9995 ? `5${MEZ}500${MEZ}°C` : stupne(n.T),
        b = s.r < 0.004 ? 'střed Slunce' : `hloubka ${tis(trida(Math.max(1, (1 - s.r) * 695700), 3))}${MEZ}km`;
      if (hA.textContent !== a) hA.textContent = a;
      if (hB.textContent !== b) hB.textContent = b;
    }
    kl.toggle('pb-svetlo', !!(uv && s.r < 0.22 && s.tma < 0.45));
    if (W.T) {
      const u = cl((now - W.t0) / W.T);
      W.p = W.a + (W.b - W.a) * (u < 1 ? 1 - Math.pow(1 - u, 2.2) : 1);
      if (u >= 1) {
        W.T = 0;
        W.p = W.b;
      }
      kresliW();
    }
    for (const k in PR) if (PR[k]) PR[k](now);
    if (PR.tep || PR.vah || PR.wat || PR.dr) {
      const q = N.sklenice(),
        s1 = q.kotva('stred'),
        s2 = q.kotva('cifernik'),
        s3 = q.kotva('vicko'),
        s4 = q.kotva('druha'),
        m = q.bodu();
      pT.style.cssText = `right:${innerWidth - s1[0] + m * 0.56 + 8}px;top:${s1[1] - 24}px`;
      pV.style.cssText = `right:${innerWidth - s2[0] + m * 0.74 + 8}px;top:${s2[1] - 20}px;text-align:right`;
      /* oba popisky ve stejné výšce nad víčky; druhá sklenice stojí o kousek výš (prázdná váha se neprohne) */
      const yv = s3[1] - m * (PR.dr ? 0.17 : 0.12) - Math.min(14, m * 0.09) - (pW.offsetHeight || 46);
      pW.style.cssText = `left:${s3[0]}px;top:${yv}px;transform:translateX(-50%);text-align:center`;
      pC.style.cssText = `left:${s4[0]}px;top:${yv}px;transform:translateX(-50%);text-align:center`;
    }
    if (VR.on) kresliVrs();
    if (B.v > 0) {
      B.v = Math.max(0, B.v - (H.dt || 16) * B.rych);
      ble.style.opacity = B.v * B.v * (3 - 2 * B.v);
    }
    if (G.t0) {
      const u = (now - G.t0) / 2300;
      if (u >= 1) {
        G.t0 = 0;
        zrn.classList.remove('on');
        zrn.style.opacity = '';
      } else {
        const e = cl(u / 0.62),
          q = e * e * e,
          x = G.x + (innerWidth * 0.5 - G.x) * q,
          y = G.y + (innerHeight * 0.74 - G.y) * q,
          k = u < 0.62 ? 0.1 + 1.9 * q : 2.0 + 5.5 * ((u - 0.62) / 0.38);
        zrn.style.transform = `translate(${x}px, ${y}px) scale(${k.toFixed(3)})`;
        zrn.style.opacity = u < 0.62 ? Math.min(1, u * 9) : Math.max(0, 1 - (u - 0.62) / 0.38) ** 1.5;
      }
    }
    if (H.J) kresliJis(now);
    if (neu && (NE.on || now - NE.konec < 1200)) kresliNeu(now);
  };
  H.cisto = () => {
    if (ceka) ceka.hotovo(-1);
    [hod, hl, skl, sta, vys, wat, pT, pV, pW, pC, poc, vrs, zrn].forEach((e) => e.classList.remove('on'));
    skl.classList.remove('stred', 'roh');
    tT.classList.remove('on');
    clearTimeout(H.tSk);
    H.pristroj(null);
    H.vrstvy(false);
    H.neutrina(null);
    H.rozhrani(false);
    H.J = null;
    D.on = false;
    C.zdroj = null;
    C.T = W.T = 0;
    B.v = 0;
    ble.style.opacity = 0;
    zrn.style.opacity = '';
    G.t0 = 0;
    kl.remove('pb-svetlo', 'pb-vstup');
  };
  H.prvky = { hod, hl, skl, sta, vys, wat, poc };
  H.tis = tis;
  H.des = des;
  return H;
}
