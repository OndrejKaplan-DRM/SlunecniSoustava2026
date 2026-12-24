// Soustava 200 – Průvodce (3.2): výběr příběhů a výprav, titulní a závěrečná karta příběhu. Každý příběh má plakát ze své vlastní
// scény (dist/pribehy/<id>.webp, tools/pribehy/plakaty.mjs). Velká karta nabízí příběh, který posluchač ještě neslyšel; pod
// příběhy jsou jen připravené výpravy. Prvky staví h() z dom.js, ne innerHTML (standard I4).
import { h } from './dom.js';
import { AS } from '../core/asset.js';
import { PRIBEHY } from '../data/pribehy/index.js';
import { seznam, epizoda } from './vyprava_sklad.js';

const PRO = { deti: '🧒 pro děti', vsichni: '🔭 pro zvídavé', znalci: '🎓 pro znalce' };
const CSS = `
#vy-vyber { inset: 0; display: none; overflow: auto; overscroll-behavior: contain; color: #ece6d8;
  padding: clamp(16px, 2.6vw, 44px) max(18px, calc((100vw - 1440px) / 2)) 44px;
  background: radial-gradient(120% 80% at 50% -10%, rgba(38, 50, 92, 0.55), rgba(6, 9, 18, 0) 60%), rgba(5, 8, 16, 0.95); border: none; border-radius: 0; }
#vy-vyber.on { display: block; animation: vyIn 0.35s ease-out; }
#vy-vyber h3 { margin: 0 0 4px; font: 650 clamp(27px, 2.7vw, 44px)/1.12 "S200 Titul", Georgia, serif; color: #fff3d8; }
#vy-vyber h4 { margin: 34px 0 4px; font: 650 clamp(20px, 1.7vw, 27px)/1.2 "S200 Titul", Georgia, serif; color: #ffe3a6; }
#vy-vyber .sub { margin: 0 0 18px; font-size: 15px; line-height: 1.45; color: #b4bccd; max-width: 62em; }
#vy-vyber button { cursor: pointer; }
#vy-vyber .x { position: fixed; right: max(16px, calc((100vw - 1440px) / 2)); top: clamp(12px, 2.2vw, 34px); z-index: 3; width: 44px; height: 44px; border-radius: 50%; font-size: 21px; padding: 0; background: rgba(20, 28, 48, 0.86); }
.pb-plak { display: grid; grid-template-columns: repeat(var(--sl, 4), 1fr); gap: 14px; }
.pbh { position: relative; display: block; width: 100%; aspect-ratio: 16 / 9; margin: 0; padding: 0; overflow: hidden; text-align: left; border: none; border-radius: 18px; background: #0a0f1c; color: #fff8ea; cursor: pointer; box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.1); transition: box-shadow 0.35s; }
.pbh.hl { grid-column: span 2; grid-row: span 2; aspect-ratio: auto; background: #0a0f1c; border: none; }
.pbh img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: transform 1.4s cubic-bezier(0.2, 0.6, 0.2, 1); }
.pbh::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(3, 5, 12, 0) 34%, rgba(3, 5, 12, 0.62) 68%, rgba(3, 5, 12, 0.9)); }
/* velká dlaždice: závoj jen pod textem vlevo dole, Slunce uprostřed zůstane zářivé */
.pbh.hl::after { background: radial-gradient(88% 96% at 0% 100%, rgba(6, 4, 4, 0.88) 18%, rgba(6, 4, 4, 0.5) 52%, rgba(6, 4, 4, 0) 100%); }
.pbh:hover img, .pbh:focus-visible img { transform: scale(1.055); }
.pbh:hover, .pbh:focus-visible { box-shadow: 0 0 0 2px #ffc857, 0 14px 44px rgba(0, 0, 0, 0.5); outline: none; background: #0a0f1c; }
.pbh .tx { position: absolute; z-index: 1; left: 16px; right: 16px; bottom: 13px; text-shadow: 0 1px 10px rgba(0, 0, 0, 0.85); }
.pbh b { display: block; font: 650 clamp(18px, 1.45vw, 23px)/1.14 "S200 Titul", Georgia, serif; text-wrap: balance; }
.pbh em { display: block; margin: 4px 0 0; font-style: normal; font-size: 13.5px; line-height: 1.35; opacity: 0.9; }
.pbh .sp { display: inline-block; margin-top: 7px; font-size: 13px; color: #ffe3a6; }
.pbh .st { display: inline-block; margin-bottom: 6px; padding: 2px 10px 3px; border-radius: 10px; font-size: 12.5px; background: rgba(8, 14, 26, 0.66); color: #b6f5d6; }
.pbh.hl .tx { left: clamp(18px, 2vw, 34px); right: clamp(18px, 3vw, 60px); bottom: clamp(16px, 1.9vw, 32px); }
.pbh.hl b { font-size: clamp(28px, 3.1vw, 50px); }
.pbh.hl em { font-size: clamp(15px, 1.2vw, 19px); margin: 8px 0 14px; max-width: 34em; }
.pbh.hl .sp { margin: 0; padding: 9px 20px 10px; border-radius: 22px; font-size: 16px; font-weight: 600; background: #ffc857; color: #2a1600; text-shadow: none; }
#vy-vyber .chys { margin: 14px 0 0; font-size: 14px; color: #a9b2c4; }
#vy-vyber .fil { display: flex; gap: 7px; flex-wrap: wrap; margin: 0 0 14px; }
#vy-vyber .fil button { padding: 7px 14px; font-size: 14px; }
#vy-vyber .fil button.on { background: rgba(255, 200, 87, 0.3); border-color: rgba(255, 200, 87, 0.8); }
#vy-vyber .g { display: grid; grid-template-columns: repeat(auto-fill, minmax(222px, 1fr)); gap: 9px; }
#vy-vyber .e { text-align: left; padding: 11px 13px 12px; border-radius: 13px; font-size: 13px; line-height: 1.35; min-height: 74px; background: rgba(255, 255, 255, 0.045); border-color: rgba(255, 255, 255, 0.09); }
#vy-vyber .e b { display: block; font-size: 15px; font-weight: 600; color: #fff1cf; margin: 2px 0 3px; }
#vy-vyber .e i { font-style: normal; color: #a3adc0; }
#vy-vyber .e.hot { border-color: rgba(120, 220, 140, 0.5); }
#vy-vyber .det { position: sticky; bottom: 0; margin: 14px 0 0; padding: 14px 18px; border-radius: 15px; background: rgba(20, 28, 48, 0.97); border: 1px solid rgba(255, 200, 87, 0.5); font-size: 14.5px; line-height: 1.5; display: none; }
#vy-vyber .det.on { display: block; }
#vy-vyber .det .pl { margin-top: 10px; font-size: 15.5px; font-weight: 600; padding: 9px 20px; border-radius: 20px; background: #ffc857; border-color: #ffc857; color: #2a1600; }
#vy-titul { inset: 0; z-index: 70; background: #030306; overflow: hidden; opacity: 0; pointer-events: none; transition: opacity 1.1s; color: #fff6e2; }
#vy-titul.on { opacity: 1; pointer-events: auto; transition: opacity 0.25s; }
#vy-titul .ob { position: absolute; inset: -1px; background: center / cover no-repeat; }
#vy-titul.on .ob { animation: vyPlak 9s cubic-bezier(0.16, 0.6, 0.3, 1) both; }
#vy-titul .ob::after { content: ''; position: absolute; inset: 0; background: linear-gradient(8deg, rgba(3, 4, 10, 0.9) 6%, rgba(3, 4, 10, 0.42) 42%, rgba(3, 4, 10, 0) 74%); }
@keyframes vyPlak { from { transform: scale(1.12); opacity: 0; } 14% { opacity: 1; } to { transform: none; opacity: 1; } }
#vy-titul .tx { position: absolute; left: max(6vw, 26px); right: max(6vw, 26px); bottom: 15vh; text-shadow: 0 2px 22px rgba(0, 0, 0, 0.75); }
#vy-titul small, #vy-titul b, #vy-titul .ot { display: block; }
#vy-titul.on small, #vy-titul.on b, #vy-titul.on .ot { animation: vyNapis 1.1s cubic-bezier(0.2, 0.7, 0.2, 1) both; }
#vy-titul.on b { animation-delay: 0.18s; } #vy-titul.on .ot { animation-delay: 0.42s; }
@keyframes vyNapis { from { transform: translateY(16px); opacity: 0; } to { transform: none; opacity: 1; } }
#vy-titul small { font-size: 14px; letter-spacing: 0.14em; text-transform: uppercase; color: #ffd98a; }
#vy-titul b { margin: 8px 0 0; font: 650 clamp(36px, 6vw, 92px)/1.04 "S200 Titul", Georgia, serif; max-width: 13em; text-wrap: balance; }
#vy-titul .ot { margin-top: 16px; font-size: clamp(16px, 1.6vw, 25px); line-height: 1.35; max-width: 32em; opacity: 0.94; }
body.mob:not(.land) #vy-titul .tx { bottom: 17vh; } body.mob:not(.land) #vy-titul b { font-size: 40px; }
body.mob:not(.land) .pb-plak { grid-template-columns: 1fr; } body.mob:not(.land) #vy-vyber .pbh.hl { aspect-ratio: 5 / 4; grid-area: auto; }
body.mob.land .pb-plak { grid-template-columns: 1fr 1fr; } body.mob.land #vy-vyber .pbh.hl { aspect-ratio: 16 / 9; grid-area: auto; } body.mob.land #vy-vyber .pbh.hl b { font-size: 22px; } body.mob.land #vy-vyber .pbh.hl em { font-size: 13px; margin-bottom: 7px; }
@media (max-width: 900px) { body:not(.mob) .pb-plak { grid-template-columns: 1fr 1fr; } body:not(.mob) #vy-vyber .pbh.hl { grid-column: span 2; grid-row: auto; aspect-ratio: 2 / 1; } body:not(.mob) .pb-plak .pbh:last-child:nth-child(even) { grid-column: span 2; aspect-ratio: 3 / 1; } }
#vy-konec.pb-zaver.on { display: grid; grid-template-columns: 1fr 1fr; gap: 0; width: min(900px, 94vw); padding: 0; overflow: hidden; border-radius: 22px; border-color: rgba(255, 255, 255, 0.14); background: rgba(9, 13, 24, 0.97); }
#vy-konec.pb-zaver .lv { padding: 26px 26px 24px; } #vy-konec.pb-zaver .lv small { font-size: 13px; letter-spacing: 0.12em; text-transform: uppercase; color: #ffd98a; }
#vy-konec.pb-zaver h4 { margin: 6px 0 10px; font: 650 30px/1.12 "S200 Titul", Georgia, serif; color: #fff3d8; }
#vy-konec.pb-zaver p { margin: 0 0 18px; font-size: 15px; line-height: 1.5; color: #d5d9e4; } #vy-konec.pb-zaver .lv button { margin: 0 6px 8px 0; padding: 8px 16px; border-radius: 18px; }
#vy-konec.pb-zaver .pbh { height: 100%; min-height: 250px; aspect-ratio: auto; border-radius: 0; box-shadow: none; }
#vy-konec.pb-zaver .pbh b { font-size: 26px; } #vy-konec.pb-zaver .pbh .tx { left: 22px; bottom: 20px; }
body.mob:not(.land) #vy-konec.pb-zaver.on { grid-template-columns: 1fr; } body.mob:not(.land) #vy-konec.pb-zaver .pbh { min-height: 210px; }
`;

/* vyb, ttl, kon = prvky přehrávače; H = hlas (délky vět), pamet = co už posluchač slyšel, spust(id, bi, ri) */
export function createPruvodce({ vyb, ttl, kon, H, pamet, spust, nitro }) {
  const st = document.createElement('style');
  st.textContent = CSS;
  document.head.appendChild(st);
  const hratelne = PRIBEHY.filter((p) => p.bloky),
    minut = (p) =>
      Math.round(
        p.bloky.reduce((x, b) => x + b.r.reduce((y, r) => y + H.info(r.t, r.s).ms + (r.pauza || 420), 0), 0) / 60000
      ),
    minuty = (n) => `${n} ${n < 5 ? 'minuty' : 'minut'}`,
    slysel = (id) => pamet.hotove.includes(id),
    neslysel = (krom) => hratelne.find((p) => p.id !== krom && !slysel(p.id));
  const karta = (p, velka, stitek) =>
    h(
      'button',
      { class: 'pbh' + (velka ? ' hl' : ''), 'data-p': p.id, 'aria-label': `${p.nazev}. ${p.otazka} Pustit příběh.` },
      h('img', { src: AS(`pribehy/${p.id}.webp`), alt: '', draggable: 'false' }),
      h(
        'span',
        { class: 'tx' },
        stitek || (slysel(p.id) ? h('span', { class: 'st' }, '✓ slyšeno') : null),
        h('b', null, p.nazev),
        h('em', null, p.otazka),
        h('span', { class: 'sp' }, velka ? `▶ Pustit · ${minuty(minut(p))}` : `▶ ${minuty(minut(p))}`)
      )
    );
  const btn = (t, v, x = {}) => h('button', { 'data-v': v, ...x }, t);
  let filtr = 'vse';
  const vFiltru = (x) =>
    filtr === 'vse' || x.pro === filtr || (filtr === 'vsichni' && x.pro !== 'znalci' && x.pro !== 'deti');
  /* rozsah délek „7 až 9“ spočítaný z dílů, ať text a dlaždice říkají totéž */
  const delky = (a) => {
    const m = a.map((x) => Math.round(x.min)),
      [p, q] = [Math.min(...m), Math.max(...m)];
    return p === q ? `${p}` : `${p} až ${q}`;
  };
  function otevri() {
    const hot = seznam().filter((x) => x.ok),
      rc = pamet.rozehrano && pamet.rozehrano.c,
      roz = rc && (hot.find((x) => x.c === rc) || hratelne.find((p) => p.id === rc)),
      hlavni = (roz && roz.id && roz) || neslysel() || hratelne[0],
      ch = PRIBEHY.filter((p) => !p.bloky);
    vyb.replaceChildren(
      btn('×', 'x', { class: 'x', 'aria-label': 'Zavřít' }),
      h('h3', null, 'Příběhy'),
      h(
        'p',
        { class: 'sub' },
        'Posaď se a poslouchej. Příběh jde kdykoli zastavit mezerníkem, rozhlédnout se a pokračovat. ',
        roz ? btn(`⏯ Pokračovat: ${roz.nazev}`, 'roz') : null
      ),
      h(
        'div',
        /* velká karta zabere 2 × 2 pole; počet sloupců se volí tak, aby poslední řada byla plná (5 příběhů → 4, 6 → 3) */
        { class: 'pb-plak', style: `--sl: ${hratelne.length % 3 ? 4 : 3}` },
        [hlavni, ...hratelne.filter((p) => p !== hlavni)].map((p, i) => karta(p, !i))
      ),
      ch.length ? h('p', { class: 'chys' }, `Další příběhy se píšou: ${ch.map((p) => p.nazev).join(', ')}.`) : null,
      h('h4', null, 'Výpravy po planetách'),
      h(
        'p',
        { class: 'sub' },
        `${hot.length} okružních letů Sluneční soustavou, každý na jiné téma a dlouhý asi ${delky(hot)} minut. Kdykoli můžeš převzít řízení.`
      ),
      h(
        'div',
        { class: 'fil' },
        ['vse', 'deti', 'vsichni', 'znalci'].map((f) =>
          h('button', { 'data-f': f, class: filtr === f ? 'on' : '' }, f === 'vse' ? 'Všechny' : PRO[f])
        ),
        btn('🎲 Náhodná výprava', 'nahoda')
      ),
      h(
        'div',
        { class: 'g' },
        hot
          .filter(vFiltru)
          .map((x) =>
            h(
              'button',
              { class: 'e' + (slysel(x.c) ? ' hot' : ''), 'data-c': x.c },
              h('i', null, `${x.c}${slysel(x.c) ? ' · ✓' : ''} · ${Math.round(x.min)} min`),
              h('b', null, x.nazev),
              h('i', null, x.podtitul || '')
            )
          )
      ),
      h('div', { class: 'det' })
    );
    vyb.classList.add('on');
  }
  const zavri = () => vyb.classList.remove('on');
  function podrobnosti(c) {
    const e = epizoda(c),
      det = vyb.querySelector('.det');
    det.replaceChildren(
      h('b', null, `${e.c} · ${e.nazev}`),
      ` – ${e.podtitul || ''}`,
      h('br'),
      e.popis || '',
      h('br'),
      h(
        'i',
        { style: 'color:#a3adc0;font-style:normal' },
        `${PRO[e.pro] || ''} · ${e.bloky
          .filter((x) => x.druh !== 'most')
          .map((x) => x.nazev)
          .join(' → ')}`
      ),
      h('br'),
      h('button', { class: 'pl', 'data-v': 'hraj', 'data-c': e.c }, `▶ Spustit výpravu ${e.c}`)
    );
    det.classList.add('on');
  }
  vyb.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const v = b.dataset.v;
    if (v === 'x') return zavri();
    if (b.dataset.p) return spust(b.dataset.p);
    if (b.dataset.f) {
      const y = vyb.scrollTop;
      filtr = b.dataset.f;
      otevri();
      vyb.scrollTop = y;
      return;
    }
    if (v === 'nahoda') {
      const s = seznam().filter((x) => x.ok),
        n = s.filter((x) => !slysel(x.c)),
        z = n.length ? n : s;
      return spust(z[Math.floor(Math.random() * z.length)].c);
    }
    if (v === 'roz' && pamet.rozehrano) return spust(pamet.rozehrano.c, pamet.rozehrano.bi, pamet.rozehrano.ri);
    if (v === 'hraj') return spust(+b.dataset.c);
    if (b.dataset.c) podrobnosti(+b.dataset.c);
  });
  /* titulní karta: plakát s pomalým nájezdem, název a otázka */
  function titul(ep) {
    /* po dohasnutí plakát uklidit: velký obrázek jinak zůstal v paměti a Screenshoter ho hlásil jako vynechaný */
    ttl.ontransitionend = (e) => {
      if (e.target === ttl && !ttl.classList.contains('on')) ttl.replaceChildren();
    };
    ttl.replaceChildren(
      h('div', { class: 'ob', style: `background-image:url("${AS(`pribehy/${ep.id}.webp`)}")` }),
      h(
        'div',
        { class: 'tx' },
        h('small', null, `Příběh · ${minuty(minut(ep))}`),
        h('b', null, ep.nazev),
        h('span', { class: 'ot' }, ep.otazka)
      )
    );
  }
  /* závěr příběhu: vlevo rozloučení, vpravo plakát dalšího příběhu, který posluchač ještě neslyšel */
  function zaver(ep) {
    const dal = neslysel(ep.id),
      /* „Otevřít nitro Slunce“ jen po příběhu, který nástroje nitra půjčil (P01) */
      sNitrem = (ep.nastroje || []).some((n) => ['rez', 'ponor', 'sklenice'].includes(n));
    kon.replaceChildren(
      h(
        'div',
        { class: 'lv' },
        h('small', null, 'Konec příběhu'),
        h('h4', null, ep.nazev),
        h('p', null, ep.zaver),
        sNitrem ? btn('Otevřít nitro Slunce', 'nitro') : null,
        btn('Všechny příběhy', 'vyber'),
        btn('Zavřít', 'x')
      ),
      dal ? karta(dal, false, h('span', { class: 'st' }, 'Další příběh')) : ''
    );
    kon.classList.add('on', 'pb-zaver');
    kon.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      kon.classList.remove('on', 'pb-zaver');
      if (b.dataset.p) spust(b.dataset.p);
      if (b.dataset.v === 'vyber') otevri();
      if (b.dataset.v === 'nitro') nitro();
    };
  }
  /* řada plakátů na úvodní obrazovce počítače; pust(tlačítko, id) spustí příběh, jakmile je aplikace připravená */
  function rada(kam, pust) {
    kam.style.setProperty('--n', hratelne.length); /* tolik plakátů stojí na počítači v řadě */
    kam.replaceChildren(h('h2', null, 'Příběhy'), ...hratelne.map((p) => karta(p, false)));
    kam.addEventListener('click', (e) => {
      const b = e.target.closest('.pbh');
      if (b) pust(b, b.dataset.p);
    });
  }
  return { otevri, zavri, titul, zaver, rada };
}
