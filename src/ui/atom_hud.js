// Soustava 200 – přístroje příběhu P16 Kulička na Václaváku (3.1): tip „kolik prázdna je v tvé ruce“ s odpovědí v půlce dílu
// (F-SLU-06) a měřítko 10ⁿ (F-SER-03): svislý pás u pravého okraje od 10⁻¹⁸ m dole po 10²⁷ m nahoře s ukazatelem, kde
// zrovna jsme, a se závorkou „14 řádů“ dolů k jádru a nahoru za dráhu Neptunu. Prvky mají třídu .pb (v příběhu jsou vidět
// jen ony). Velikosti na měřítku: dlaň 10 cm, buňka kůže 0,01 mm, DNA 2 nm (Watson a Crick 1953), atom vodíku 2 a₀
// = 0,106 nm a proton 1,68 fm (CODATA 2018), zrnko z jader ruky 1,2 µm (výpočet v t_pribehy, CISLA5), dráha Neptunu 9·10¹² m.
import { h } from './dom.js';
const TIPY = ['nic', 'polovina', 'devět desetin', 'skoro všechno'];
const OTAZKA = 'Kolik prázdna je v tvé ruce?',
  SPRAVNE = 3,
  POPIS = ['', '', '', 'prázdno 99,999 999 999 999 5 %'];
/* měřítko: log₁₀ velikosti v metrech od N1 nahoře po N0 dole */
const N0 = -18,
  N1 = 27;
const POLOZKY = [
  [26.94, 'vesmír'],
  [20.98, 'Galaxie'],
  [15.98, 'světelný rok'],
  [12.95, 'dráha Neptunu'],
  [9.14, 'Slunce'],
  [7.11, 'Země'],
  [0.23, 'člověk'],
  [-4.7, 'buňka'],
  [-9.97, 'atom'],
  [-14.78, 'jádro'],
];
const EXP = [24, 18, 12, 6, 0, -6, -12, -18];
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const mocnina = (n) => (n === 0 ? '1 m' : '10' + String(n).replace(/./g, (c) => SUP[c]) + ' m');
/* kde stojí ukazatel: [log₁₀ m, popisek] */
export const UKAZ = {
  dlan: [-1, 'dlaň · 10 cm'],
  bunka: [-5, 'buňka kůže · 0,01 mm'],
  molekula: [-8.7, 'DNA · 2 nm'],
  atom: [-9.97, 'atom vodíku · 0,1 nm'],
  zrnko: [-5.91, 'zrnko z jader ruky · 1 µm'],
  nahoru: [13, 'za dráhou Neptunu · 10¹³ m'],
};
const CSS = `
#at-tip { left: 50%; bottom: calc(9vh + 92px); transform: translateX(-50%); text-align: center; max-width: 94vw; }
#at-tip.on { pointer-events: auto; } #at-tip .ot { display: inline-block; font-size: 19px; font-weight: 600; margin-bottom: 10px; padding: 4px 14px 5px; border-radius: 12px; background: rgba(4, 10, 18, 0.55); }
#at-tip .od { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }
#at-tip button { min-width: 140px; padding: 12px 16px 13px; border-radius: 16px; border: 1px solid rgba(190, 215, 255, 0.55); background: rgba(8, 14, 30, 0.68); color: #f2f6ff; font-size: 17px; font-weight: 600; transition: background 0.2s, transform 0.2s; }
#at-tip button:hover, #at-tip button:focus-visible { background: rgba(70, 110, 190, 0.85); transform: translateY(-2px); outline: none; }
#at-tip.vybrano button { opacity: 0.25; pointer-events: none; } #at-tip.vybrano button.ja { opacity: 1; background: rgba(80, 120, 200, 0.95); }
#at-tip button small { display: none; font-size: 12.5px; font-weight: 500; opacity: 0.85; margin-top: 2px; }
#at-tip.vysledek button { opacity: 0.28; pointer-events: none; }
#at-tip.vysledek button.ok { opacity: 1; background: rgba(80, 125, 210, 0.95); box-shadow: 0 0 22px rgba(170, 200, 255, 0.5); }
#at-tip.vysledek button.ok small { display: block; }
#at-tip.vysledek button.ja { opacity: 1; outline: 2px dashed rgba(255, 255, 255, 0.85); outline-offset: 4px; }
#at-tt { left: calc(6vw + 18px); bottom: calc(9vh + 96px); font-size: 15px; opacity: 0; padding: 3px 11px 4px; border-radius: 11px; background: rgba(4, 8, 18, 0.5); } #at-tt.on { opacity: 0.9; }
/* na počítači je tip v dolním pruhu kina, ať nezakrývá obraz ani popisky */
body:not(.mob) #at-tt { left: 6vw; bottom: calc(4.5vh - 12px); padding: 0; background: none; font-size: 14px; } body:not(.mob) #at-tt.on { opacity: 0.72; }
#at-mer { right: max(16px, 1.8vw); top: calc(9vh + 56px); bottom: calc(9vh + 112px); width: 168px; }
#at-mer::before { content: ""; position: absolute; inset: -12px -8px -12px -6px; border-radius: 14px; background: rgba(4, 8, 18, 0.5); }
#at-mer .osa { position: absolute; right: 52px; top: 0; bottom: 0; width: 2px; border-radius: 1px; background: linear-gradient(#9fb4ff, #ffe3a8 55%, #ffb38a); opacity: 0.85; }
#at-mer .tk { position: absolute; right: 50px; width: 6px; height: 1px; background: rgba(255,255,255,0.55); }
#at-mer .tk.v { width: 12px; right: 47px; background: rgba(255,255,255,0.85); }
#at-mer .ex { position: absolute; right: 0; width: 44px; font-size: 11px; line-height: 12px; margin-top: -6px; opacity: 0.75; white-space: nowrap; }
#at-mer .po { position: absolute; right: 64px; font-size: 12px; line-height: 13px; margin-top: -7px; opacity: 0.72; white-space: nowrap; text-align: right; }
#at-mer .us { position: absolute; right: 57px; width: 4px; border-radius: 2px; background: rgba(255, 214, 120, 0.9); box-shadow: 0 0 10px rgba(255, 214, 120, 0.7); opacity: 0; transition: opacity 0.6s; }
#at-mer .us.on { opacity: 1; } #at-mer .us b { position: absolute; right: 9px; top: 50%; transform: translateY(-50%); font-size: 13px; font-weight: 700; white-space: nowrap; color: #ffe7b0; padding: 2px 8px 3px; border-radius: 10px; background: rgba(8, 12, 24, 0.7); }
#at-mer .uk { position: absolute; right: 40px; height: 0; transition: top 1.6s cubic-bezier(0.45, 0, 0.25, 1); }
#at-mer.rychle .uk { transition: none; }
#at-mer .uk i { position: absolute; right: 0; top: -7px; width: 0; height: 0; border-top: 7px solid transparent; border-bottom: 7px solid transparent; border-right: 11px solid #ffe28f; filter: drop-shadow(0 0 6px rgba(255, 226, 143, 0.8)); }
#at-mer .uk span { position: absolute; right: 30px; top: -12px; font-size: 14px; font-weight: 700; white-space: nowrap; padding: 3px 10px 4px; border-radius: 11px; background: rgba(8, 12, 24, 0.94); box-shadow: 0 0 0 1px rgba(255, 226, 143, 0.35); color: #fff4d6; }
body.mob #at-mer { width: 118px; right: 8px; top: calc(9vh + 50px); bottom: calc(9vh + 150px); }
body.mob #at-mer .po { display: none; } body.mob #at-mer .uk span { font-size: 12px; right: 22px; }
body.mob #at-mer { transition: opacity 0.6s, top 0.6s; } body.mob #at-tip.on ~ #at-mer { top: calc(9vh + 280px); } /* tip na telefonu nahoře: měřítko pod něj */
body.mob #at-tip { top: calc(9vh + 44px); bottom: auto; width: 92vw; }
body.mob #at-tip .ot { font-size: 16px; margin-bottom: 6px; } body.mob #at-tip .od { gap: 6px; }
body.mob #at-tip button { min-width: 0; width: calc(50% - 6px); padding: 9px 8px 10px; font-size: 15px; border-radius: 13px; }
body.mob #at-tt.on { animation: at-pryc 0.6s ease 7s forwards; } @keyframes at-pryc { to { opacity: 0; } }
`;
const el = (id, obsah) => {
  const e = h('div', { id, class: 'pb' }, obsah);
  document.body.appendChild(e);
  return e;
};
const proc = (n) => (((N1 - n) / (N1 - N0)) * 100).toFixed(3) + '%';

export function createAtomHud() {
  if (!document.getElementById('at-css')) {
    const st = document.createElement('style');
    st.id = 'at-css';
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  const tip = el('at-tip', [
      h('div', { class: 'ot' }, OTAZKA),
      h(
        'div',
        { class: 'od' },
        TIPY.map((t, k) => h('button', { 'data-k': k }, t, POPIS[k] ? h('small', null, POPIS[k]) : null))
      ),
    ]),
    tt = el('at-tt');
  const ticky = [];
  for (let n = N0; n <= N1; n++)
    ticky.push(h('div', { class: 'tk' + (n % 6 === 0 ? ' v' : ''), style: `top:${proc(n)}` }));
  const mer = el('at-mer', [
    h('div', { class: 'osa' }),
    ticky,
    EXP.map((n) => h('div', { class: 'ex', style: `top:${proc(n)}` }, mocnina(n))),
    POLOZKY.map(([n, t]) => h('div', { class: 'po', style: `top:${proc(n)}` }, t)),
    h('div', { class: 'us d' }, h('b', null, '14 řádů')),
    h('div', { class: 'us n' }, h('b', null, '14 řádů')),
    h('div', { class: 'uk' }, h('i'), h('span')),
  ]);
  const uk = mer.querySelector('.uk'),
    usD = mer.querySelector('.us.d'),
    usN = mer.querySelector('.us.n');
  /* závorky: dlaň (10⁻¹ m) → jádro (10⁻¹⁵ m) a dlaň → 10¹³ m */
  Object.assign(usD.style, { top: proc(-1), height: `calc(${proc(-15)} - ${proc(-1)})` });
  Object.assign(usN.style, { top: proc(13), height: `calc(${proc(-1)} - ${proc(13)})` });
  const H = { tip: -1, kde: '' };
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
  H.tipPtej = (ms = 22000) => {
    H.tip = -1;
    tip.classList.remove('vybrano', 'vysledek');
    tip.querySelector('.ot').textContent = OTAZKA;
    tip.querySelectorAll('button').forEach((b) => b.classList.remove('ja', 'ok'));
    tip.classList.add('on');
    return slib(ms, (k) => {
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
  /* odpověď v půlce dílu: rozsvítí se „skoro všechno“, tip posluchače zůstane orámovaný */
  H.tipVysledek = () => {
    if (ceka) ceka.hotovo(-1);
    tt.classList.remove('on');
    const k = H.tip;
    tip.classList.remove('vybrano');
    tip.querySelector('.ot').textContent = 'Skoro všechno je prázdno';
    tip.querySelectorAll('button').forEach((b, i) => {
      b.classList.toggle('ja', i === k);
      b.classList.toggle('ok', i === SPRAVNE);
    });
    tip.classList.add('vysledek', 'on');
  };
  H.tipZavri = () => {
    if (ceka) ceka.hotovo(-1);
    [tip, tt].forEach((x) => x.classList.remove('on'));
  };
  /* měřítko: zapnout, ukazatel na místo (plynule po řádech, nebo rychle), závorky */
  H.meritko = (on) => {
    mer.classList.toggle('on', !!on);
    if (!on) {
      usD.classList.remove('on');
      usN.classList.remove('on');
      H.kde = '';
    }
  };
  H.ukaz = (kde, rychle) => {
    const u = UKAZ[kde];
    if (!u) return;
    mer.classList.toggle('rychle', !!rychle || !mer.classList.contains('on'));
    mer.classList.add('on');
    H.kde = kde;
    uk.style.top = proc(u[0]);
    uk.querySelector('span').textContent = u[1];
    if (rychle) void mer.offsetHeight; /* bez přechodu: styl se použije hned */
    requestAnimationFrame(() => mer.classList.remove('rychle'));
  };
  H.usek = (kt, on) => (kt === 'dolu' ? usD : usN).classList.toggle('on', !!on);
  H.stav = () => ({ meritko: mer.classList.contains('on'), kde: H.kde, tip: H.tip }); /* zkoušky */
  H.novy = () => {
    H.tip = -1;
  };
  H.cisto = () => {
    H.tipZavri();
    H.meritko(false);
  };
  return H;
}
