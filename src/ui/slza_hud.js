// Soustava 200 – přístroje příběhu P14 Slza stará 13,8 miliardy let (3.2): tip „jak stará je slza“, kalendář vesmíru
// v horním pruhu kina (F-SER-01, sdílí ho i P15), tabulka původu prvků (F-SER-02) a štítek „ilustrace“ nebo „skutečný
// snímek“. Slzu, pole vodíků, odhad cizích atomů i čtyři stáří kreslí ilustrace (src/render/slza_*.js). Prvky mají třídu .pb
// (v příběhu jsou vidět jen ony). Kalendář počítá s věkem vesmíru 13,787 miliardy let (Planck 2018).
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
  TIPY = ['pár vteřin', 'tolik co já', 'tolik co Země', 'víc než Slunce'];

const CSS = `
#sl-ilu { right: calc(6vw + 12px); top: calc(9vh + 26px); font-size: 13px; letter-spacing: 0.08em; text-transform: uppercase; }
#sl-ilu.on { opacity: 0.7; }
#sl-tip { left: 50%; bottom: calc(9vh + 92px); transform: translateX(-50%); text-align: center; max-width: 94vw; }
#sl-tip.on { pointer-events: auto; } #sl-tip .ot { display: inline-block; font-size: 19px; font-weight: 600; margin-bottom: 10px; padding: 4px 14px 5px; border-radius: 12px; background: rgba(4, 8, 18, 0.5); }
#sl-tip .od { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }
#sl-tip button { min-width: 140px; padding: 12px 16px 13px; border-radius: 16px; border: 1px solid rgba(225, 236, 255, 0.55); background: rgba(8, 14, 26, 0.66); color: #f2f6ff; font-size: 18px; font-weight: 600; }
#sl-tip button:hover, #sl-tip button:focus-visible { background: rgba(80, 130, 200, 0.85); outline: none; }
#sl-tip.vybrano button { opacity: 0.25; pointer-events: none; } #sl-tip.vybrano button.ja { opacity: 1; background: rgba(90, 140, 210, 0.95); }
#sl-tt { left: calc(6vw + 18px); bottom: calc(9vh + 96px); font-size: 15px; opacity: 0; padding: 3px 11px 4px; border-radius: 11px; background: rgba(4, 8, 18, 0.5); } #sl-tt.on { opacity: 0.9; }
/* na počítači je tip v dolním pruhu kina, ať nezakrývá obraz ani popisky */
body:not(.mob) #sl-tt { left: 6vw; bottom: calc(4.5vh - 12px); padding: 0; background: none; font-size: 14px; } body:not(.mob) #sl-tt.on { opacity: 0.72; }
body.mob #sl-tt.on { animation: sl-pryc 0.6s ease 7s forwards; } @keyframes sl-pryc { to { opacity: 0; } }
body[data-pribeh="p14"].pribeh #vy-tit { text-shadow: 0 1px 2px rgba(0,0,0,0.95), 0 0 10px rgba(0,8,24,0.9), 0 0 24px rgba(0,8,24,0.6);
  width: fit-content; max-width: min(880px, 86vw); padding: 8px 34px; background: radial-gradient(ellipse at center, rgba(0,6,20,0.36) 0%, rgba(0,6,20,0.2) 45%, rgba(0,6,20,0) 72%); } /* titulky na bílém sněhu */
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
body.mob #sl-puv { top: auto; bottom: calc(9vh + 74px); transform: scale(0.82); transform-origin: right bottom; }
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
export function createSlzaHud() {
  if (!document.getElementById('sl-css')) {
    const st = document.createElement('style');
    st.id = 'sl-css';
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  const ilu = el('sl-ilu', 'ilustrace'),
    tip = el('sl-tip', [
      h('div', { class: 'ot' }, 'Jak stará je ta slza?'),
      h(
        'div',
        { class: 'od' },
        TIPY.map((t, k) => h('button', { 'data-k': k }, t))
      ),
    ]),
    tt = el('sl-tt'),
    kal = el('sl-kal', h('div', { class: 'pas' })),
    lupa = el('sl-lupa'),
    puv = el('sl-puv');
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
  /* odpověď kreslí slza_stari.js; štítek zůstane jen u tipu, ke kterému žádná odpověď nepatří */
  H.tipVysledek = () => tt.classList.toggle('on', H.tip === 1 || H.tip === 2);
  H.tipZavri = () => {
    if (ceka) ceka.hotovo(-1);
    [tip, tt].forEach((x) => x.classList.remove('on'));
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
  /* ---- štítek ilustrace; prázdný text ho schová ---- */
  H.ilu = (on, text = 'ilustrace') => {
    if (on && text && ilu.textContent !== text) ilu.textContent = text;
    ilu.classList.toggle('on', !!(on && text));
  };
  H.krok = (now) => {
    if (jizda) {
      const u = Math.min(1, (now - jizda.t0) / jizda.za),
        e = u * u * (3 - 2 * u);
      pozice(jizda.a + (jizda.b - jizda.a) * e);
      if (u >= 1) jizda = null;
    }
  };
  /* tip platí pro celé přehrání příběhu i při skoku na kapitolu; nový příběh = nový tip */
  H.novy = () => {
    H.tip = -1;
    tip.dataset.byl = '';
  };
  H.cisto = () => {
    H.tipZavri();
    jizda = null;
    [ilu, kal, lupa, puv].forEach((x) => x.classList.remove('on'));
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
