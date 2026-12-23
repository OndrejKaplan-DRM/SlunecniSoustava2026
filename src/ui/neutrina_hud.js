// Soustava 200 – přístroje příběhu P02 Slunce o půlnoci (3.2): hledáček fotoaparátu (F-NEU-01), odhad „kolik neutrin nádrž za
// den zachytí“ (F-SLU-06) a přepínač tří druhů neutrin (F-NEU-06). Všechno ostatní (snímek z teček, nádrž, koule, nástěnka)
// kreslí celoobrazové scény src/render/neu_*.js. Prvky mají třídu .pb (v příběhu jsou vidět jen ony).
import { h } from './dom.js';

const CSS = `
#ne-hled { inset: calc(9vh + 14px) 6vw calc(9vh + 74px) 6vw; }
#ne-hled i { position: absolute; width: 46px; height: 46px; border: 0 solid rgba(255, 246, 226, 0.85); }
#ne-hled i:nth-child(1) { left: 0; top: 0; border-width: 2px 0 0 2px; } #ne-hled i:nth-child(2) { right: 0; top: 0; border-width: 2px 2px 0 0; }
#ne-hled i:nth-child(3) { left: 0; bottom: 0; border-width: 0 0 2px 2px; } #ne-hled i:nth-child(4) { right: 0; bottom: 0; border-width: 0 2px 2px 0; }
#ne-hled .kr { position: absolute; left: 50%; top: 50%; width: 54px; height: 54px; margin: -27px 0 0 -27px; border-radius: 50%; border: 1.5px solid rgba(255, 246, 226, 0.55); }
#ne-hled .kr::before { content: ''; position: absolute; left: 50%; top: 50%; width: 4px; height: 4px; margin: -2px; border-radius: 50%; background: rgba(255, 246, 226, 0.95); }
#ne-hled .sip { position: absolute; left: 50%; bottom: 14px; transform: translateX(-50%); text-align: center; font-size: 18px; font-weight: 600; white-space: nowrap; opacity: 0; transition: opacity 0.5s; }
#ne-hled .sip span { padding: 5px 14px 6px; border-radius: 13px; background: rgba(4, 8, 18, 0.6); }
#ne-hled .sip.on { opacity: 1; animation: neSip 1.3s ease-in-out infinite; }
#ne-hled .sip svg { display: block; width: 34px; height: 26px; margin: 9px auto 0; fill: none; stroke: currentColor; stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
@keyframes neSip { 50% { transform: translate(-50%, 8px); } }
#ne-cvak { inset: 0; background: #fff; z-index: 61; transition: opacity 0.6s; }
#ne-od, #ne-dr { left: 50%; bottom: calc(9vh + 92px); transform: translateX(-50%); text-align: center; max-width: 94vw; }
#ne-od.on, #ne-dr.on { pointer-events: auto; }
#ne-od .ot { display: inline-block; font-size: 19px; font-weight: 600; margin-bottom: 10px; padding: 4px 14px 5px; border-radius: 12px; background: rgba(4, 8, 18, 0.55); }
#ne-od .od, #ne-dr .od { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }
#ne-od button { min-width: 132px; padding: 12px 16px 13px; border-radius: 16px; border: 1px solid rgba(255, 236, 190, 0.6); background: rgba(16, 10, 4, 0.72); color: #fff4dc; font-size: 18px; font-weight: 600; }
#ne-od button:hover, #ne-od button:focus-visible { background: rgba(214, 130, 24, 0.9); outline: none; }
#ne-od.vybrano button { opacity: 0.25; pointer-events: none; } #ne-od.vybrano button.ja { opacity: 1; background: rgba(226, 142, 30, 0.95); }
#ne-tt { left: calc(6vw + 18px); bottom: calc(9vh + 96px); font-size: 15px; opacity: 0; padding: 3px 11px 4px; border-radius: 11px; background: rgba(4, 8, 18, 0.5); } #ne-tt.on { opacity: 0.9; }
body:not(.mob) #ne-tt { left: 6vw; bottom: calc(4.5vh - 12px); padding: 0; background: none; font-size: 14px; } body:not(.mob) #ne-tt.on { opacity: 0.72; }
body.mob #ne-tt.on { animation: ne-pryc 0.6s ease 7s forwards; } @keyframes ne-pryc { to { opacity: 0; } }
#ne-dr button { --b: 112, 184, 255; display: flex; align-items: center; gap: 11px; padding: 11px 20px 12px 14px; border-radius: 24px; border: 1.5px solid rgba(var(--b), 0.6); background: rgba(4, 9, 18, 0.74); color: #eef6ff; font-size: 17px; font-weight: 600; transition: background 0.3s, box-shadow 0.4s; }
#ne-dr button:nth-child(2) { --b: 120, 228, 140; } #ne-dr button:nth-child(3) { --b: 255, 170, 80; }
#ne-dr button u { width: 22px; height: 22px; border-radius: 50%; border: 2px solid rgba(var(--b), 0.95); transition: background 0.3s, box-shadow 0.4s; }
#ne-dr button.ma { background: rgba(var(--b), 0.26); } #ne-dr button.ma u { background: radial-gradient(circle, #fff 0 22%, rgb(var(--b)) 60%); box-shadow: 0 0 16px 3px rgba(var(--b), 0.75); }
#ne-dr button.chci { animation: neChci 1.3s ease-in-out infinite; } @keyframes neChci { 50% { box-shadow: 0 0 0 5px rgba(var(--b), 0.4), 0 0 26px rgba(var(--b), 0.7); } }
#ne-dr button:focus-visible { outline: 2px solid rgb(var(--b)); outline-offset: 3px; }
#ne-dr .po { margin-top: 9px; font-size: 13px; opacity: 0.85; min-height: 17px; }
body.mob #ne-od, body.mob #ne-dr { bottom: calc(9vh + 104px); width: 94vw; } body.mob #ne-od button { min-width: 42%; padding: 11px 10px; }
body.mob #ne-dr .od { gap: 7px; flex-wrap: nowrap; } body.mob #ne-dr button { gap: 7px; padding: 9px 11px 10px 9px; font-size: 13.5px; } body.mob #ne-dr button u { width: 16px; height: 16px; }
`;
const MOZ = ['milion', 'tisíc', 'sto', 'dvacet'],
  JM = ['elektronová', 'mionová', 'tauonová'];

export function createNeutrinaHud() {
  if (!document.getElementById('ne-css')) document.head.appendChild(h('style', { id: 'ne-css' }, CSS));
  const el = (id, ...deti) => {
    const e = h('div', { id, class: 'pb' }, ...deti);
    document.body.appendChild(e);
    return e;
  };
  const NS = 'http://www.w3.org/2000/svg',
    svg = document.createElementNS(NS, 'svg'),
    cara = document.createElementNS(NS, 'path');
  svg.setAttribute('viewBox', '0 0 34 26');
  cara.setAttribute('d', 'M4 5 L17 18 L30 5');
  svg.appendChild(cara);
  const sipT = h('span'),
    sip = h('div', { class: 'sip' }, sipT, svg),
    hled = el('ne-hled', h('i'), h('i'), h('i'), h('i'), h('div', { class: 'kr' }), sip),
    cvak = el('ne-cvak'),
    odB = MOZ.map((t) => h('button', { type: 'button' }, t)),
    od = el('ne-od', h('div', { class: 'ot' }, 'Kolik neutrin nádrž za den zachytí?'), h('div', { class: 'od' }, odB)),
    tt = el('ne-tt'),
    drB = JM.map((t) => h('button', { type: 'button', 'aria-pressed': 'false' }, h('u'), t)),
    po = h('div', { class: 'po' }),
    dr = el('ne-dr', h('div', { class: 'od' }, drB), po);
  const N = { tip: -1 };
  let ceka = null;
  /* čekání na posluchače: hotovo(i) = co vybral, −1 = nevybral (čas nebo přeskočení) */
  const cekej = (ms, potom) =>
    new Promise((ok) => {
      const t = setTimeout(() => ceka && ceka(-1), ms);
      ceka = (i) => {
        clearTimeout(t);
        ceka = null;
        potom(i);
        ok();
      };
    });
  /* ---- hledáček ---- */
  N.hledacek = (on, stred = true) => {
    hled.classList.toggle('on', !!on);
    hled.querySelector('.kr').style.display = stred ? '' : 'none';
    if (!on) sip.classList.remove('on');
  };
  N.sipka = (txt) => {
    sipT.textContent = txt || '';
    sip.classList.toggle('on', !!txt);
  };
  N.cvak = () => {
    cvak.style.transition = 'none';
    cvak.style.opacity = '0.85';
    cvak.classList.add('on');
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        cvak.style.transition = '';
        cvak.style.opacity = '';
        cvak.classList.remove('on');
      })
    );
  };
  /* ---- odhad: kolik nádrž za den zachytí ---- */
  odB.forEach((b, i) => (b.onclick = () => ceka && od.classList.contains('on') && ceka(i)));
  N.odhad = () => {
    od.classList.remove('vybrano');
    odB.forEach((b) => b.classList.remove('ja'));
    od.classList.add('on');
    return cekej(20000, (i) => {
      N.tip = i;
      if (i >= 0) {
        od.classList.add('vybrano');
        odB[i].classList.add('ja');
        N.stitekTipu();
      }
      setTimeout(() => od.classList.remove('on'), i >= 0 ? 1100 : 0);
    });
  };
  N.stitekTipu = (vysledek) => {
    if (N.tip < 0) return;
    tt.textContent = `tvůj tip: ${MOZ[N.tip]}${vysledek ? ' · skutečnost: asi 22' : ''}`;
    tt.classList.add('on');
  };
  N.tipPryc = () => tt.classList.remove('on');
  /* ---- přepínač tří druhů: k-té tlačítko čeká na ťuknutí ---- */
  const nastav = (n) => {
    drB.forEach((b, i) => {
      b.classList.toggle('ma', i < n);
      b.classList.remove('chci');
      b.setAttribute('aria-pressed', String(i < n));
    });
    po.textContent = n > 1 ? 'mionová a tauonová jsou tu napůl, přesný poměr se zatím měří' : '';
  };
  drB.forEach((b, i) => (b.onclick = () => ceka && b.classList.contains('chci') && ceka(i)));
  N.druhy = (n) => {
    dr.classList.toggle('on', n >= 0);
    if (n >= 0) nastav(n);
  };
  N.druhyPtej = (k) => {
    N.druhy(k - 1);
    drB[k - 1].classList.add('chci');
    return cekej(14000, () => nastav(k));
  };
  N.ceka = () => !!ceka;
  N.preskoc = () => ceka && ceka(-1);
  N.novy = () => (N.tip = -1);
  N.cisto = () => {
    if (ceka) ceka(-1);
    N.hledacek(false);
    N.tipPryc();
    od.classList.remove('on', 'vybrano');
    dr.classList.remove('on');
  };
  return N;
}
