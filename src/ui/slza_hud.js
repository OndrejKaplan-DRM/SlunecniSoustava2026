// Soustava 200 – přístroje příběhu P14 Slza stará 13,8 miliardy let (3.1): kapka na skle, tip „jak stará je slza“,
// kalendář vesmíru v horním pruhu kina (F-SER-01), tabulka původu prvků (F-SER-02), dvě misky deuteria (F-VES-02)
// a počítadlo atomů z cizích slz (F-VES-03). Prvky mají třídu .pb (v příběhu jsou vidět jen ony). Čísla: kalendář
// z věku vesmíru 13,787 miliardy let (Planck 2018); deuterium z pece 2,527 · 10⁻⁵ (Cooke 2018), v oceánu 155,76 · 10⁻⁶
// (Hagemann 1970); cizí slzy = vlastní odhad (předpoklady v src/data/pribehy/p14_slza.js, poznámky).
import { h } from './dom.js';
const VEK = 13.787e9,
  DEN = VEK / 365 /* let na den kalendáře */,
  MES = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31],
  MESG = [
    'ledna',
    'února',
    'března',
    'dubna',
    'května',
    'června',
    'července',
    'srpna',
    'září',
    'října',
    'listopadu',
    'prosince',
  ],
  MESZ = ['led', 'úno', 'bře', 'dub', 'kvě', 'čvn', 'čvc', 'srp', 'zář', 'říj', 'lis', 'pro'],
  den = (stari) => ((VEK - stari) / VEK) * 365 /* kolik dní kalendáře uplynulo v době před `stari` lety */,
  /* značky kalendáře: [id, stáří v letech (kolik let před dneškem), popisek]; kyslík v JADES-GS-z14-0 vidíme asi
     300 milionů let po Velkém třesku (ESO 2025) = 8. ledna */
  ZN = [
    ['trsk', VEK, 'Velký třesk'],
    ['kyslik', VEK - 300e6, 'kyslík v galaxii'],
    ['mracno', 4.6e9, 'led v mračnu'],
    ['slunce', 4.567e9, 'Slunce'],
    ['zeme', 4.54e9, 'Země'],
    ['lide', 3e5, 'lidé jako my'],
    ['pismo', 5200, 'písmo'],
    ['dnes', 0, 'dnes'],
  ],
  TIPY = ['pár vteřin', 'tolik co já', 'tolik co Země', 'víc než Slunce'],
  D_PEC = 2.527e-5,
  D_SLZA = 155.76e-6,
  MEZ = ' '; /* úzká mezera v číslech */

const CSS = `
#sl-ilu { right: calc(6vw + 12px); top: calc(9vh + 26px); font-size: 13px; letter-spacing: 0.08em; text-transform: uppercase; }
#sl-ilu.on { opacity: 0.7; }
#sl-kap { left: 62%; top: 44%; width: 26px; height: 36px; border-radius: 50% 50% 50% 50% / 62% 62% 38% 38%;
  background: radial-gradient(circle at 38% 34%, rgba(255,255,255,0.95) 0 9%, rgba(225,240,255,0.5) 18%, rgba(140,180,220,0.22) 55%, rgba(255,255,255,0.35) 92%);
  box-shadow: 0 0 0 1px rgba(255,255,255,0.35) inset, 0 3px 6px rgba(0,0,0,0.25); transform: translateY(-40px); transition: opacity 0.8s, transform 2.6s cubic-bezier(0.5, 0, 0.6, 1); }
#sl-kap.on { transform: translateY(0); } body.sl-scena #sl-kap { opacity: 0; }
#sl-kap::after { content: ''; position: absolute; left: 11px; top: -48px; width: 4px; height: 48px; border-radius: 2px; background: linear-gradient(rgba(255,255,255,0), rgba(220,236,255,0.28)); }
#sl-tip { left: 50%; bottom: calc(9vh + 92px); transform: translateX(-50%); text-align: center; max-width: 94vw; }
#sl-tip.on { pointer-events: auto; } #sl-tip .ot { display: inline-block; font-size: 19px; font-weight: 600; margin-bottom: 10px; padding: 4px 14px 5px; border-radius: 12px; background: rgba(4, 8, 18, 0.5); }
#sl-tip .od { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }
#sl-tip button { min-width: 140px; padding: 12px 16px 13px; border-radius: 16px; border: 1px solid rgba(225, 236, 255, 0.55); background: rgba(8, 14, 26, 0.66); color: #f2f6ff; font-size: 18px; font-weight: 600; }
#sl-tip button:hover, #sl-tip button:focus-visible { background: rgba(80, 130, 200, 0.85); outline: none; }
#sl-tip.vybrano button { opacity: 0.25; pointer-events: none; } #sl-tip.vybrano button.ja { opacity: 1; background: rgba(90, 140, 210, 0.95); }
#sl-tt { left: calc(6vw + 18px); bottom: calc(9vh + 96px); font-size: 15px; opacity: 0; padding: 3px 11px 4px; border-radius: 11px; background: rgba(4, 8, 18, 0.5); } #sl-tt.on { opacity: 0.9; }
body[data-pribeh="p14"].pribeh #vy-tit { text-shadow: 0 1px 2px rgba(0,0,0,0.95), 0 0 10px rgba(0,8,24,0.9), 0 0 24px rgba(0,8,24,0.6);
  width: fit-content; max-width: min(880px, 86vw); padding: 8px 34px; background: radial-gradient(ellipse at center, rgba(0,6,20,0.36) 0%, rgba(0,6,20,0.2) 45%, rgba(0,6,20,0) 72%); } /* titulky na bílém sněhu */
#sl-vys { left: 50%; top: calc(9vh + 70px); transform: translateX(-50%); width: min(560px, 92vw); padding: 14px 18px; border-radius: 16px; background: rgba(6, 10, 20, 0.62); }
#sl-vys .r { display: flex; justify-content: space-between; gap: 18px; padding: 6px 0; font-size: 17px; border-bottom: 1px solid rgba(255,255,255,0.1); }
#sl-vys .r:last-child { border: 0; } #sl-vys .r b { font-weight: 650; text-align: right; } #sl-vys .r.sk b { color: #ffd98a; }
#sl-vys .r.ja span { opacity: 0.75; font-style: italic; }
#sl-kal { left: 50%; top: calc(9vh - 52px); transform: translateX(-50%); width: min(1100px, 92vw); height: 48px; z-index: 62; }
#sl-kal .pas { position: absolute; left: 0; right: 0; top: 18px; height: 13px; border-radius: 4px; background: rgba(255,255,255,0.12); overflow: hidden; }
#sl-kal .pas i { position: absolute; top: 0; bottom: 0; border-right: 1px solid rgba(0,0,0,0.55); }
#sl-kal .pas i:nth-child(odd) { background: rgba(255,255,255,0.09); }
#sl-kal .pas u { position: absolute; top: 0; bottom: 0; background: linear-gradient(90deg, rgba(255,170,70,0.65), rgba(255,200,110,0.65)); opacity: 0; transition: opacity 0.8s; }
#sl-kal .pas u.on { opacity: 1; }
#sl-kal .pas b { position: absolute; top: 4px; height: 5px; border-radius: 3px; background: linear-gradient(90deg, rgba(150,235,195,0.45), #dcffee); box-shadow: 0 0 6px rgba(140,240,200,0.85); opacity: 0; transition: opacity 0.6s; }
#sl-kal .pas b.on { opacity: 1; }
#sl-kal .m { position: absolute; top: 18px; height: 13px; line-height: 13px; font-size: 11px; opacity: 0.7; transform: translateX(-50%); letter-spacing: 0.04em; }
#sl-kal .z { position: absolute; top: 15px; width: 2px; height: 19px; margin-left: -1px; background: #ffe3a6; opacity: 0; transition: opacity 0.6s; }
#sl-kal .z.on { opacity: 1; } #sl-kal .z span { position: absolute; top: -14px; left: 50%; transform: translateX(-50%); font-size: 11.5px; line-height: 13px; white-space: nowrap; color: #ffe9bd; }
#sl-kal .z.vpravo span { left: auto; right: 0; transform: none; } #sl-kal .z.vlevo span { left: 0; transform: none; }
#sl-kal .k { position: absolute; top: 13px; width: 4px; height: 23px; margin-left: -2px; border-radius: 2px; background: #9ed2ff; box-shadow: 0 0 8px #9ed2ff; }
#sl-kal .kd { position: absolute; top: 34px; font-size: 12px; line-height: 14px; font-weight: 600; color: #cfe8ff; white-space: nowrap; transform: translateX(-50%); }
@media (max-height: 560px) { #sl-kal { top: calc(9vh - 34px); height: 32px; } #sl-kal .m, #sl-kal .kd { display: none; } }
#sl-kal .kd.vpravo { transform: translateX(-100%); } #sl-kal .kd.vlevo { transform: none; }
#sl-lupa { right: 6vw; top: calc(9vh + 12px); width: 300px; padding: 10px 14px 12px; border-radius: 14px; background: rgba(6, 10, 20, 0.66); }
#sl-lupa .t { font-size: 13px; opacity: 0.8; margin-bottom: 40px; } #sl-lupa .p { position: relative; height: 7px; border-radius: 4px; background: rgba(255,255,255,0.13); }
#sl-lupa .p i { position: absolute; top: -6px; width: 2px; height: 19px; background: #ffe3a6; transition: opacity 0.6s; } #sl-lupa .p i[data-z="lide"] { top: -20px; height: 33px; } #sl-lupa .p i span { position: absolute; top: -17px; left: 50%; transform: translateX(-50%); font-size: 11.5px; white-space: nowrap; color: #ffe9bd; }
#sl-lupa .p i.d span { left: auto; right: 0; transform: none; } #sl-lupa .h { display: flex; justify-content: space-between; margin-top: 8px; font-size: 11px; opacity: 0.6; }
#sl-puv { right: calc(6vw + 4px); top: calc(9vh + 58px); padding: 12px 14px 10px; border-radius: 16px; background: rgba(6, 10, 20, 0.64); }
#sl-puv .g { display: grid; grid-template-columns: repeat(3, 64px); gap: 7px; }
#sl-puv .e { position: relative; height: 64px; border-radius: 10px; background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.16); text-align: center; transition: background 0.9s, box-shadow 0.9s; }
#sl-puv .e b { display: block; margin-top: 7px; font-size: 24px; line-height: 1.15; font-weight: 700; } #sl-puv .e small { display: block; font-size: 11px; line-height: 1.15; opacity: 0.85; } /* dva řádky (vodík, deuterium) se vejdou do 64 px */
#sl-puv .e.vt { background: rgba(70, 130, 230, 0.75); } #sl-puv .e.hv { background: rgba(232, 132, 40, 0.85); }
#sl-puv .e.blik { animation: slBlik 1.1s ease-in-out infinite; } @keyframes slBlik { 50% { box-shadow: 0 0 0 3px rgba(255, 214, 140, 0.9); } }
#sl-puv .e .ty { position: absolute; right: -6px; top: -7px; padding: 1px 6px 2px; border-radius: 8px; background: #fff3d6; color: #3a2408; font-size: 11px; font-weight: 700; text-shadow: none; opacity: 0; transition: opacity 0.6s; }
#sl-puv .e.tvuj .ty { opacity: 1; }
#sl-puv .l { margin-top: 10px; font-size: 11.5px; line-height: 1.55; opacity: 0.9; } #sl-puv .l i { display: inline-block; width: 10px; height: 10px; margin: 0 5px -1px 0; border-radius: 3px; }
#sl-mis { left: 50%; top: 50%; transform: translate(-50%, -54%); display: flex; gap: 38px; padding: 18px 26px 16px; border-radius: 18px; background: rgba(4, 8, 16, 0.9); }
#sl-mis .k { text-align: center; } #sl-mis canvas { display: block; width: 210px; height: 210px; }
#sl-mis .k b { display: block; margin-top: 9px; font-size: 17px; } #sl-mis .k small { display: block; font-size: 14px; opacity: 0.88; }
#sl-poc { left: 50%; top: calc(9vh + 60px); transform: translateX(-50%); padding: 14px 22px 12px; border-radius: 16px; background: rgba(4, 10, 22, 0.66); text-align: center; }
#sl-poc .r { font-size: 16px; opacity: 0.9; } #sl-poc .n { margin: 4px 0 2px; font-size: clamp(26px, 3vw, 40px); font-weight: 700; font-variant-numeric: tabular-nums; letter-spacing: 0.01em; }
#sl-poc .o { font-size: 13px; opacity: 0.8; } #sl-poc .o b { padding: 1px 7px 2px; border-radius: 7px; background: rgba(255,255,255,0.16); font-weight: 600; }
body.mob #sl-puv { top: auto; bottom: calc(9vh + 74px); transform: scale(0.82); transform-origin: right bottom; }
body.mob #sl-mis { gap: 16px; padding: 12px; } body.mob #sl-mis canvas { width: 150px; height: 150px; }
body.mob #sl-kal .m { display: none; } body.mob #sl-lupa { width: 240px; }
`;

const el = (id, obsah, cls) => {
  const e = h('div', { id, class: 'pb' + (cls ? ' ' + cls : '') }, obsah);
  document.body.appendChild(e);
  return e;
};
/* datum v kalendáři vesmíru z uplynulých dní (0–365) */
export function datum(d) {
  let m = 0,
    zb = Math.max(0, Math.min(364.99999, d));
  while (zb >= MES[m]) zb -= MES[m++];
  const s = zb % 1,
    h = Math.floor(s * 24),
    min = Math.floor((s * 24 - h) * 60);
  return `${Math.floor(zb) + 1}. ${MESG[m]} ${h}:${String(min).padStart(2, '0')}`;
}
const cislo = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, MEZ); /* mezery po tisících */

export function createSlzaHud() {
  if (!document.getElementById('sl-css')) {
    const st = document.createElement('style');
    st.id = 'sl-css';
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  const ilu = el('sl-ilu', 'ilustrace'),
    kap = el('sl-kap'),
    tip = el('sl-tip', [
      h('div', { class: 'ot' }, 'Jak stará je ta slza?'),
      h(
        'div',
        { class: 'od' },
        TIPY.map((t, k) => h('button', { 'data-k': k }, t))
      ),
    ]),
    tt = el('sl-tt'),
    vys = el('sl-vys'),
    kal = el('sl-kal', h('div', { class: 'pas' })),
    lupa = el('sl-lupa'),
    puv = el('sl-puv'),
    mis = el('sl-mis'),
    poc = el('sl-poc');
  const H = { tip: -1, poloha: 365 };
  /* ---- kalendář: dvanáct měsíců, značky, kurzor s datem ---- */
  const pas = kal.querySelector('.pas'),
    proc = (d) => (d / 365) * 100;
  let x0 = 0;
  MES.forEach((n, m) => {
    const i = document.createElement('i');
    i.style.left = proc(x0) + '%';
    i.style.width = proc(n) + '%';
    pas.appendChild(i);
    const s = document.createElement('div');
    s.className = 'm';
    s.style.left = proc(x0 + n / 2) + '%';
    s.textContent = MESZ[m];
    kal.appendChild(s);
    x0 += n;
  });
  const pruh = document.createElement('u'); /* hvězdy, které uvařily kyslík: od prvních hvězd po Slunce */
  pruh.style.left = proc(den(13.587e9)) + '%';
  pruh.style.width = proc(den(4.567e9) - den(13.587e9)) + '%';
  pas.appendChild(pruh);
  const zn = {};
  const pridejZnacku = (id, st, t) => {
    const z = document.createElement('div'),
      d = den(st);
    z.className = 'z' + (d > 300 ? ' vpravo' : d < 20 ? ' vlevo' : '');
    z.style.left = proc(d) + '%';
    z.append(h('span', null, t));
    kal.appendChild(z);
    zn[id] = z;
  };
  for (const [id, st, t] of ZN) pridejZnacku(id, st, t);
  /* P15: nit rodokmenu v pásu – od kurzoru k dnešku (cesta zpátky), nebo celá od LUCA (cesta dopředu) */
  const nitEl = document.createElement('b');
  pas.appendChild(nitEl);
  let nitMod = '';
  const useky = {};
  const kur = document.createElement('div'),
    kd = document.createElement('div');
  kur.className = 'k';
  kd.className = 'kd';
  kal.append(kur, kd);
  const pozice = (d) => {
    H.poloha = d;
    if (nitMod) {
      const a = nitMod === 'cela' ? den(4.2e9) : d;
      nitEl.style.left = proc(a) + '%';
      nitEl.style.width = proc(365 - a) + '%';
    }
    kur.style.left = proc(d) + '%';
    kd.style.left = proc(d) + '%';
    kd.className = 'kd' + (d > 330 ? ' vpravo' : d < 25 ? ' vlevo' : '');
    kd.textContent = d >= 364.9999 ? '31. prosince, těsně před půlnocí' : datum(d);
  };
  pozice(365);
  let jizda = null;
  H.kal = (on) => kal.classList.toggle('on', !!on);
  H.kurzor = (d, za = 0) => {
    if (!za) return void ((jizda = null), pozice(d));
    jizda = { a: H.poloha, b: d, t0: performance.now(), za };
  };
  /* popisky značek se nesmí překrývat: blízké značky (mračno, Slunce, Země leží 2 dny od sebe) – vyhraje novější */
  let cit = 0;
  const prekryv = () => {
    const vid = Object.values(zn)
        .filter((z) => z.classList.contains('on'))
        .sort((a, b) => b._t - a._t),
      hotove = [];
    for (const z of vid) {
      const s = z.firstChild,
        r = s.getBoundingClientRect(),
        vadi = hotove.some((q) => r.left < q.right + 6 && r.right > q.left - 6);
      s.style.visibility = vadi ? 'hidden' : '';
      if (!vadi) hotove.push(r);
    }
  };
  H.znacka = (id, on = true) => {
    const z = zn[id];
    if (!z) return;
    z.classList.toggle('on', !!on);
    if (on) z._t = ++cit;
    prekryv();
  };
  H.naZnacku = (id, za) => H.kurzor(den(ZN.find((q) => q[0] === id)[1]), za);
  H.popisky = () =>
    Object.entries(zn)
      .filter(([, z]) => z.classList.contains('on') && z.firstChild.style.visibility !== 'hidden')
      .map(([id]) => id); /* zkoušky */
  H.pruhHvezd = (on) => pruh.classList.toggle('on', !!on);
  /* P15: další značky (LUCA, kyslík ve vzduchu…), úseky (druhohory, sněhová koule…) a nit rodokmenu */
  H.znackaNova = (id, st, t) => {
    if (zn[id]) return;
    ZN.push([id, st, t]);
    pridejZnacku(id, st, t);
  };
  H.usek = (id, stA, stB, on = true, barva = '') => {
    let u = useky[id];
    if (!u) {
      u = useky[id] = document.createElement('u');
      u.style.left = proc(den(stA)) + '%';
      u.style.width = proc(den(stB) - den(stA)) + '%';
      if (barva) u.style.background = barva;
      pas.appendChild(u);
    }
    u.classList.toggle('on', !!on);
  };
  H.nit = (rezim) => {
    nitMod = rezim || '';
    nitEl.classList.toggle('on', !!nitMod);
    pozice(H.poloha);
  };
  H.nitRezim = () => nitMod; /* zkoušky */
  /* lupa posledního dne: 23:00–24:00 31. prosince (lidé ve 23:48:34, písmo ve 23:59:48) */
  const lp = (st) => 100 - ((st / DEN) * 24 * 60 * 100) / 60;
  lupa.append(
    h('div', { class: 't' }, '31. prosince, poslední hodina'),
    h(
      'div',
      { class: 'p' },
      h('i', { 'data-z': 'lide', style: `left:${lp(3e5)}%` }, h('span', null, 'lidé jako my')),
      h('i', { 'data-z': 'pismo', class: 'd', style: `left:${lp(5200)}%` }, h('span', null, 'písmo'))
    ),
    h('div', { class: 'h' }, h('span', null, '23:00'), h('span', null, '23:30'), h('span', null, 'půlnoc'))
  );
  H.lupa = (on, znacky = []) => {
    lupa.classList.toggle('on', !!on);
    lupa.querySelectorAll('i').forEach((i) => (i.style.opacity = znacky.includes(i.dataset.z) ? 1 : 0));
  };
  /* ---- tip ---- */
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
  H.mamTip = () => tip.dataset.byl === '1';
  H.tipPtej = (ms = 22000) => {
    H.tip = -1;
    tip.classList.remove('vybrano');
    tip.querySelectorAll('button').forEach((b) => b.classList.remove('ja'));
    tip.classList.add('on');
    tip.dataset.byl = '1';
    document.body.classList.add('pb-vstup');
    return slib(ms, (k) => {
      document.body.classList.remove('pb-vstup');
      if (k >= 0) {
        H.tip = k;
        tip.classList.add('vybrano');
        tip.querySelectorAll('button')[k].classList.add('ja');
        tt.textContent = 'tvůj tip: ' + TIPY[k];
        setTimeout(() => (tip.classList.remove('on'), tt.classList.add('on')), 900);
      } else tip.classList.remove('on');
    });
  };
  tip.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b && ceka) ceka.hotovo(+b.dataset.k);
  });
  H.tipVysledek = () => {
    tt.classList.remove('on');
    const k = H.tip,
      r = (a, b, c) => h('div', { class: 'r' + c }, h('span', null, a), h('b', null, b));
    vys.replaceChildren(
      ...[
        k >= 0 ? r('tvůj tip', TIPY[k], ' ja') : null,
        r('slza sama', 'pár minut', k === 0 ? ' sk' : ''),
        r('voda v ní', 'možná starší než Slunce', k === 3 ? ' sk' : ''),
        r('kyslík v ní', 'ze hvězd, které umřely dřív', ''),
        r('jádra vodíku', '13,8 miliardy let', ' sk'),
      ].filter(Boolean)
    );
    vys.classList.add('on');
  };
  H.tipZavri = () => {
    if (ceka) ceka.hotovo(-1);
    [tip, tt, vys].forEach((x) => x.classList.remove('on'));
  };
  /* ---- tabulka původu: první dva řádky (H, He, Li / C, N, O) ---- */
  const PRV = [
    ['H', 'vodík', 'vt'],
    ['He', 'helium', 'vt'],
    ['Li', 'lithium', 'vt'],
    ['C', 'uhlík', ''],
    ['N', 'dusík', ''],
    ['O', 'kyslík', 'hv'],
  ];
  puv.append(
    h(
      'div',
      { class: 'g' },
      PRV.map(([z, n]) =>
        h('div', { class: 'e', 'data-z': z }, h('b', null, z), h('small', null, n), h('span', { class: 'ty' }, 'tvůj'))
      )
    ),
    h(
      'div',
      { class: 'l' },
      h('i', { style: 'background:rgba(70,130,230,0.9)' }),
      'Velký třesk',
      h('br'),
      h('i', { style: 'background:rgba(232,132,40,0.95)' }),
      'výbuchy hmotných hvězd'
    )
  );
  const prvek = (z) => puv.querySelector(`.e[data-z="${z}"]`);
  H.puvod = (k) => {
    if (k === '0') return puv.classList.remove('on');
    puv.classList.add('on');
    if (k === 'vodik') {
      ['H', 'He', 'Li'].forEach((z) => prvek(z).classList.add('vt'));
      prvek('H').classList.add('tvuj');
      prvek('H').querySelector('small').textContent = 'vodík, deuterium';
    }
    if (k === 'kyslik') prvek('O').classList.add('blik');
    if (k === 'kyslik_hotovo') {
      prvek('O').classList.remove('blik');
      prvek('O').classList.add('hv', 'tvuj');
    }
  };
  /* ---- dvě misky: na 40 000 vodíků 1 těžký (pec) × 6 těžkých (slza) ---- */
  const misKa = (nadpis, text) =>
    h('div', { class: 'k' }, h('canvas', { width: 420, height: 420 }), h('b', null, nadpis), h('small', null, text));
  mis.append(
    misKa('z pece prvních minut', `1 těžký vodík na 40${MEZ}000`),
    misKa('v tvé slze', `6 těžkých vodíků na 40${MEZ}000`)
  );
  function miska(cv, tezkych, seed) {
    const g = cv.getContext('2d'),
      R = 200;
    let s = seed;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    g.clearRect(0, 0, 420, 420);
    g.save();
    g.beginPath();
    g.arc(210, 210, R, 0, Math.PI * 2);
    g.clip();
    g.fillStyle = 'rgba(14, 22, 38, 1)';
    g.fillRect(0, 0, 420, 420);
    g.fillStyle = 'rgba(190, 210, 235, 0.55)';
    /* 40 000 vodíků: mřížka 1 bod na 1,57 bodu plátna uvnitř kruhu (π · 200² ≈ 125 664 bodů plochy) */
    let n = 0;
    while (n < 40000) {
      const x = 10 + rnd() * 400,
        y = 10 + rnd() * 400;
      if ((x - 210) ** 2 + (y - 210) ** 2 > R * R) continue;
      g.fillRect(x, y, 1, 1);
      n++;
    }
    for (let k = 0; k < tezkych; k++) {
      let x, y;
      do {
        x = 30 + rnd() * 360;
        y = 30 + rnd() * 360;
      } while ((x - 210) ** 2 + (y - 210) ** 2 > (R - 26) ** 2);
      const gr = g.createRadialGradient(x, y, 0, x, y, 16);
      gr.addColorStop(0, 'rgba(120, 230, 255, 1)');
      gr.addColorStop(0.35, 'rgba(90, 200, 255, 0.7)');
      gr.addColorStop(1, 'rgba(60, 160, 255, 0)');
      g.fillStyle = gr;
      g.fillRect(x - 16, y - 16, 32, 32);
      g.fillStyle = '#e9fbff';
      g.beginPath();
      g.arc(x, y, 4.2, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
    g.strokeStyle = 'rgba(255, 245, 225, 0.45)';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(210, 210, R, 0, Math.PI * 2);
    g.stroke();
  }
  H.misky = (on) => {
    if (on && !mis.dataset.hotovo) {
      const [a, b] = mis.querySelectorAll('canvas');
      miska(a, 1, 7);
      miska(b, Math.round(D_SLZA / D_PEC), 11);
      mis.dataset.hotovo = '1';
    }
    mis.classList.toggle('on', !!on);
  };
  /* ---- počítadlo atomů z cizích slz (odhad) ---- */
  const CIL = 1e12;
  poc.append(
    h('div', { class: 'r' }, 'v jedné kapce slzy asi 10²¹ atomů, z toho už byly ve slze někoho jiného'),
    h('div', { class: 'n' }, '0'),
    h('div', { class: 'o' }, h('b', null, 'odhad'), ' asi bilion (podle předpokladů 0,35–3,2 bilionu)')
  );
  const pn = poc.querySelector('.n');
  let pocet = null;
  H.pocitadlo = (on, rychle) => {
    poc.classList.toggle('on', !!on);
    pocet = on && !rychle ? { t0: performance.now(), za: 4200 } : null;
    pn.textContent = on && rychle ? cislo(CIL) : '0';
  };
  /* ---- kapka a štítek ilustrace ---- */
  H.kapka = (on) => kap.classList.toggle('on', !!on);
  H.ilu = (on) => ilu.classList.toggle('on', !!on);
  H.krok = (now) => {
    if (jizda) {
      const u = Math.min(1, (now - jizda.t0) / jizda.za),
        e = u * u * (3 - 2 * u);
      pozice(jizda.a + (jizda.b - jizda.a) * e);
      if (u >= 1) jizda = null;
    }
    if (pocet) {
      const u = Math.min(1, (now - pocet.t0) / pocet.za);
      /* logaritmicky: čísla rostou po řádech, ať je vidět, jak velké je to číslo */
      pn.textContent = cislo(u >= 1 ? CIL : Math.pow(10, 12 * (1 - Math.pow(1 - u, 2))) - 1);
      if (u >= 1) pocet = null;
    }
  };
  /* tip platí pro celé přehrání příběhu i při skoku na kapitolu; nový příběh = nový tip */
  H.novy = () => {
    H.tip = -1;
    tip.dataset.byl = '';
  };
  H.cisto = () => {
    H.tipZavri();
    jizda = pocet = null;
    [ilu, kap, kal, lupa, puv, mis, poc].forEach((x) => x.classList.remove('on'));
    Object.values(zn).forEach((z) => (z.classList.remove('on'), (z._t = 0), (z.firstChild.style.visibility = '')));
    pruh.classList.remove('on');
    Object.values(useky).forEach((u) => u.classList.remove('on'));
    nitMod = '';
    nitEl.classList.remove('on');
    puv.querySelectorAll('.e').forEach((e) => e.classList.remove('vt', 'hv', 'tvuj', 'blik'));
    prvek('H').querySelector('small').textContent = 'vodík';
    pozice(365);
  };
  H.den = den;
  H.prvky = () => Array.from(puv.querySelectorAll('.e')).map((e) => e.className); /* zkoušky */
  return H;
}
