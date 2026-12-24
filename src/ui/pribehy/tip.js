// Soustava 200 – otázka posluchači a odpověď v příbězích (3.2): jeden vzhled pro všechny díly. Otázka stojí titulkovým písmem na
// setmělém spodku obrazu, pod ní volby; vybraná zezlátne, ostatní ustoupí. Odpověď jsou velké řádky přímo v obraze (malý popis,
// velký údaj, u trefy „tvůj tip“), žádné rámečky. Dokud je otázka na obraze, titulky mlčí: říkaly by totéž.
import { h } from '../dom.js';

const PISMO = '"S200 Titul", Georgia, serif';
const CSS = `
.tp { left: 50%; bottom: calc(9vh + 5vh); transform: translateX(-50%); width: max-content; max-width: 94vw; text-align: center; }
.tp.on { pointer-events: auto; }
.tp::before { content: ''; position: absolute; inset: -110px -24vw -80px; z-index: -1; pointer-events: none; background: radial-gradient(ellipse at 50% 55%, rgba(3, 6, 14, 0.78), rgba(3, 6, 14, 0.52) 36%, rgba(3, 6, 14, 0) 69%); }
.tp .ot { font: 650 clamp(25px, 2.7vw, 50px)/1.14 ${PISMO}; color: #fff6e2; margin-bottom: clamp(14px, 1.5vw, 26px); text-shadow: 0 2px 18px rgba(0, 0, 0, 0.6); text-wrap: balance; }
.tp .od { display: flex; gap: clamp(8px, 0.8vw, 14px); justify-content: center; flex-wrap: wrap; }
.tp button { min-width: 128px; padding: 12px 24px 13px; border-radius: 99px; border: 1px solid rgba(255, 246, 226, 0.55); background: rgba(255, 246, 226, 0.12); backdrop-filter: blur(10px); color: #fffaf0;
  font-size: clamp(16px, 1.3vw, 23px); font-weight: 600; transition: background 0.2s, color 0.2s, transform 0.2s, opacity 0.4s; }
.tp button:hover, .tp button:focus-visible, .tp.vybrano button.ja { background: #ffcb5c; border-color: #ffcb5c; color: #2a1703; outline: none; }
.tp button:hover, .tp button:focus-visible { transform: translateY(-2px); }
.tp.vybrano button { opacity: 0.16; pointer-events: none; } .tp.vybrano button.ja { opacity: 1; }
.tp.on .ot { animation: tpNahoru 0.7s cubic-bezier(0.2, 0.7, 0.2, 1) backwards; } .tp.on button { animation: tpNahoru 0.55s cubic-bezier(0.2, 0.7, 0.2, 1) backwards; }
.tp.on button:nth-child(1) { animation-delay: 0.16s; } .tp.on button:nth-child(2) { animation-delay: 0.24s; } .tp.on button:nth-child(3) { animation-delay: 0.32s; } .tp.on button:nth-child(4) { animation-delay: 0.4s; }
@keyframes tpNahoru { from { opacity: 0; transform: translateY(16px); } }
body.pribeh:has(.tp.on) #vy-tit { opacity: 0; }
.tp.obr button { width: clamp(150px, 15.5vw, 250px); padding: 9px 9px 12px; border-radius: 18px; background: rgba(8, 14, 30, 0.72); font-size: clamp(14px, 1.12vw, 20px); line-height: 1.2; }
.tp.obr canvas { display: block; width: 100%; aspect-ratio: 312 / 216; margin-bottom: 9px; border-radius: 11px; background: radial-gradient(circle, #0c1730, #050912 75%); }
body.mob:not(.land) .tp.obr .od { gap: 9px; } body.mob:not(.land) .tp.obr button { flex: 1 1 44%; width: auto; padding: 7px 7px 9px; font-size: 14.5px; } body.mob:not(.land) .tp.obr canvas { margin-bottom: 6px; aspect-ratio: 312 / 190; }
body.mob.land .tp.obr button { width: 21vw; padding: 5px 5px 7px; font-size: 13px; } body.mob.land .tp.obr canvas { margin-bottom: 5px; height: 21vh; aspect-ratio: auto; object-fit: contain; }
body.kid .tp button { font-size: clamp(18px, 1.5vw, 26px); }
body.mob .tp { width: 92vw; bottom: calc(9vh + 22px); } body.mob .tp::before { inset: -80px -10vw -60px; } body.mob .tp button { flex: 1 1 40%; min-width: 0; padding: 12px 8px 13px; font-size: 16px; }
body.mob.land .tp { bottom: 46px; } body.mob.land .tp button { flex: 0 1 auto; padding: 8px 16px 9px; } body.mob.land .tp .ot { font-size: 21px; margin-bottom: 9px; }
.tp-od { inset: 9vh 0; display: flex; justify-content: space-between; align-items: center; padding: 0 6.5vw; }
.tp-od .r { position: relative; } .tp-od .r::before { content: ''; position: absolute; inset: -70px -90px; z-index: -1; background: radial-gradient(ellipse, rgba(3, 6, 14, 0.62), rgba(3, 6, 14, 0) 70%); }
.tp-od span, .tp-od b, .tp-od i { display: block; text-shadow: 0 1px 12px rgba(0, 0, 0, 0.7); }
.tp-od span { font-size: clamp(14px, 1.2vw, 21px); color: #d5deee; } .tp-od b { margin-top: 2px; font: 650 clamp(28px, 3.1vw, 58px)/1.12 ${PISMO}; color: #fff6e2; white-space: nowrap; }
.tp-od i { margin-top: 9px; font-style: normal; font-size: clamp(13px, 1.05vw, 18px); color: #a4f3c4; } .tp-od i.ne { color: #d5deee; }
.tp-od.on .r { animation: tpNahoru 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) backwards; } .tp-od.on .r:nth-child(2) { animation-delay: 0.5s; }
.tp-od .ji { position: absolute; left: 0; right: 0; bottom: 4vh; text-align: center; font-size: clamp(13px, 1.05vw, 18px); color: #d5deee; }
.tp-od.vpravo { justify-content: flex-start; align-items: flex-start; padding: 17vh 0 0 49vw; }
.tp-od.nahore { justify-content: center; align-items: flex-start; padding: 5vh 5vw 0; text-align: center; } body.mob:not(.land) .tp-od.nahore { justify-content: flex-start; align-items: center; padding: 9vh 5vw 0; }
body.mob:not(.land) .tp-od { flex-direction: column; text-align: center; padding: 9vh 5vw 8vh; } body.mob:not(.land) .tp-od.vpravo { justify-content: flex-start; align-items: center; padding: 9vh 5vw 0; }
`;
function styl() {
  if (document.getElementById('tp-css')) return;
  const st = document.createElement('style');
  st.id = 'tp-css';
  st.textContent = CSS;
  document.head.appendChild(st);
}

/** Otázka s volbami; stav drží třídy on, vybrano a u tlačítka ja (obsluhuje přístroj dílu), data-k = pořadí volby.
    kresby = nepovinně malý obrázek ke každé volbě: (g, šířka, výška) => … kreslí na plátno */
export function createOtazka(id, text, volby, kresby) {
  styl();
  const obrazek = (k) => {
    if (!kresby) return null;
    const c = h('canvas', { width: 312, height: 216, 'aria-hidden': 'true' });
    kresby[k](c.getContext('2d'), 312, 216);
    return c;
  };
  const e = h(
    'div',
    { id, class: 'pb tp' + (kresby ? ' obr' : ''), role: 'group', 'aria-label': text },
    h('div', { class: 'ot' }, text),
    h(
      'div',
      { class: 'od' },
      volby.map((t, k) => h('button', { type: 'button', 'data-k': k }, obrazek(k), kresby ? h('span', null, t) : t))
    )
  );
  document.body.appendChild(e);
  return e;
}

/** Odpověď: radky = [[popis, údaj, trefil se posluchač], …], jiny = tip, který nevyšel ('' = žádný nebo trefa) */
export function createOdpoved(id, trida = '') {
  styl();
  const e = h('div', { id, class: 'pb tp-od ' + trida });
  document.body.appendChild(e);
  return {
    ukaz(radky, jiny) {
      e.replaceChildren(
        ...radky.map(([popis, udaj, ja], i) =>
          h(
            'div',
            { class: 'r' },
            h('span', null, popis),
            h('b', null, udaj),
            ja
              ? h('i', null, '✓ tvůj tip')
              : jiny && radky.length === 1 && !i
                ? h('i', { class: 'ne' }, 'tvůj tip: ' + jiny)
                : null
          )
        ),
        jiny && radky.length > 1 ? h('div', { class: 'ji' }, 'tvůj tip: ' + jiny) : ''
      );
      e.classList.add('on');
    },
    zavri: () => e.classList.remove('on'),
  };
}
